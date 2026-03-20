'use server' // Esta directiva es obligatoria al inicio del archivo

import { prisma } from '@/src/app/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'

import path from 'path'
import crypto from 'crypto'
import { writeFile } from 'fs/promises'
import { carRegistrationSchema } from '@/src/app/lib/schemas'

export async function registerCar(formData: FormData) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: 'No autorizado' }
        }

        const brand = formData.get('brand') as string
        const model = formData.get('model') as string
        const color = formData.get('color') as string
        const notes = formData.get('notes') as string
        const image = formData.get('image') as File

        // Zod validation
        const parsed = carRegistrationSchema.safeParse({ brand, model, color, notes });
        if (!parsed.success) {
            return { error: parsed.error.issues[0].message };
        }

        const { brand: validBrand, model: validModel, color: validColor, notes: validNotes } = parsed.data;

        // Validar el archivo de imagen
        if (!image || image.size === 0) {
            return { error: 'Se requiere una imagen del auto' }
        }

        // Limit a 5MB
        const MAX_FILE_SIZE = 5 * 1024 * 1024;
        if (image.size > MAX_FILE_SIZE) {
            return { error: 'La imagen excede el límite de 5MB' }
        }

        // Check mime type (debe ser imagen)
        if (!image.type.startsWith('image/')) {
            return { error: 'El archivo debe ser una imagen válida' }
        }

        // Generar un nombre de archivo único usando UUID para evitar colisiones
        const uniqueSuffix = crypto.randomUUID()
        const extension = path.extname(image.name)
        const filename = `${uniqueSuffix}${extension}`

        // Convertir el archivo a un Buffer
        const bytes = await image.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Definir la ruta donde se guardará localmente (public/uploads/cars)
        const publicDir = path.join(process.cwd(), 'public', 'uploads', 'cars')
        const filepath = path.join(publicDir, filename)

        // Guardar el archivo
        await writeFile(filepath, buffer)

        // La URL que se guardará en la base de datos (relativa a public)
        const imageUrl = `/uploads/cars/${filename}`

        const newCar = await prisma.car.create({
            data: {
                userId: session.user.id,
                brand: validBrand,
                model: validModel,
                color: validColor,
                imageUrl,
                notes: validNotes || null,
            },
        })

        revalidatePath('/')
        return { success: true, car: newCar }

    } catch (error) {
        console.error('Error al registrar el auto:', error)
        return { error: 'Ocurrió un error al guardar tu auto.' }
    }
}