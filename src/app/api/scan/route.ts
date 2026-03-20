import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { prisma } from '@/src/lib/prisma';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('image') as File | null;
        const username = formData.get('username') as string | null;

        if (!file || !username) {
            return NextResponse.json(
                { error: 'La imagen y el nombre de usuario son obligatorios.' },
                { status: 400 }
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const base64Image = Buffer.from(arrayBuffer).toString('base64');

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `
      Eres un experto en autos a escala y Hot Wheels. 
      Analiza esta imagen del empaque (blister) de un auto. 
      Devuelve ÚNICAMENTE un objeto JSON válido con estas tres propiedades exactas: 
      "brand" (ej. Hot Wheels, Matchbox, Mini GT), 
      "model" (el nombre específico del auto), y 
      "color" (el color principal del auto).
      No incluyas texto adicional ni formato markdown.
    `;

        const result = await model.generateContent([
            prompt,
            { inlineData: { data: base64Image, mimeType: file.type } }
        ]);

        let textResponse = result.response.text().trim();
        textResponse = textResponse.replace(/```json|```/g, '').trim();

        const carData = JSON.parse(textResponse);

        console.log(carData);

        const user = await prisma.user.findUnique({
            where: { username }
        });

        if (!user) {
            return NextResponse.json(
                { error: 'Usuario no encontrado.' },
                { status: 404 }
            );
        }

        const searchString = `${carData.brand} ${carData.model}`;
        const foundCars = await prisma.$queryRaw`
          SELECT id, brand, model, color, image_url as "imageUrl",
                 similarity(brand || ' ' || model, ${searchString}) as sim
          FROM cars 
          WHERE user_id = ${user.id}::uuid
            AND similarity(brand || ' ' || model, ${searchString}) > 0.3
          ORDER BY (brand || ' ' || model) <-> ${searchString}
          LIMIT 5
        `;

        console.log(foundCars);

        return NextResponse.json({
            success: true,
            scannedData: carData,
            matches: foundCars
        });

    } catch (error) {
        console.error('Error en el escaneo:', error);
        return NextResponse.json(
            { error: 'Hubo un problema al procesar la imagen.' },
            { status: 500 }
        );
    }
}