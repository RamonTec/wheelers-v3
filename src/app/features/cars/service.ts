import { prisma } from '@/src/app/lib/prisma';

/**
 * Recupera todos los autos asociados a un ID de usuario específico.
 */
export async function getUserCars(userId: string) {
    if (!userId) return [];

    try {
        const cars = await prisma.car.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
        return cars;
    } catch (error) {
        console.error('Error fetching user cars:', error);
        return [];
    }
}

/**
 * Busca un garaje público localizado por el nombre de usuario (username),
 * e incluye los autos del mismo, filtrados opcionalmente por query string.
 */
export async function getPublicGarage(username: string, query: string = '') {
    try {
        const user = await prisma.user.findUnique({
            where: { username },
            select: {
                id: true,
                name: true,
                username: true,
                email: true,
            },
        });

        if (!user) {
            return { user: null, cars: [] };
        }

        const cars = await prisma.car.findMany({
            where: {
                userId: user.id,
                OR: [
                    { brand: { contains: query, mode: 'insensitive' } },
                    { model: { contains: query, mode: 'insensitive' } },
                ],
            },
            orderBy: { createdAt: 'desc' },
        });

        return { user, cars };
    } catch (error) {
        console.error('Error fetching public garage details:', error);
        return { user: null, cars: [] };
    }
}
