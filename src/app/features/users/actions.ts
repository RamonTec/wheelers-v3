'use server'

import { prisma } from '@/src/app/lib/prisma'
import bcrypt from 'bcryptjs'
import { redirect } from 'next/navigation'
import { userAuthSchema } from '@/src/app/lib/schemas'

export async function registerUser(formData: FormData) {
    const username = formData.get('username') as string
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    // Zod validation
    const parsed = userAuthSchema.safeParse({ username, email, password });
    if (!parsed.success) {
        // Devuelve el primer mensaje de error que Zod encuentre
        return { error: parsed.error.issues[0].message };
    }

    // Usar datos saneados
    const { username: validUsername, email: validEmail, password: validPassword } = parsed.data;

    // Verificar si el usuario o email ya existe
    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [
                { email: validEmail },
                { username: validUsername }
            ]
        }
    })

    if (existingUser) {
        return { error: 'El correo o nombre de usuario ya está registrado' }
    }

    // Hashear contraseña
    const passwordHash = await bcrypt.hash(validPassword, 10)

    // Crear usuario
    try {
        await prisma.user.create({
            data: {
                username: validUsername,
                email: validEmail,
                passwordHash,
            }
        })
    } catch (error) {
        console.error('Error al registrar usuario:', error)
        return { error: 'Ocurrió un error al registrar la cuenta' }
    }

    // Redirigir al login después de un registro exitoso
    redirect('/login')
}
