import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/src/app/lib/prisma"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
    adapter: PrismaAdapter(prisma),
    session: { strategy: "jwt" }, // JWT is required when using Credentials provider
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email", placeholder: "tu@email.com" },
                password: { label: "Contraseña", type: "password" }
            },
            async authorize(credentials) {

                if (!credentials?.email || !credentials?.password) {
                    return null
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email as string }
                })

                if (!user || !user.passwordHash) {
                    // Usuario no encontrado o no se registró con credenciales (ej. OAuth)
                    return null
                }

                const isPasswordValid = await bcrypt.compare(
                    credentials.password as string,
                    user.passwordHash
                )

                if (!isPasswordValid) {
                    return null
                }

                // Devolvemos el objeto que se guardará en el token JWT
                return {
                    id: user.id,
                    email: user.email,
                    name: user.name ?? user.username,
                }
            }
        })
    ],
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            // Retornamos true siempre para que el middleware en `middleware.ts` 
            // se encargue de validar las rutas públicas vs privadas manualmente.
            // De lo contrario, NextAuth bloquea *todo* y causa redirecciones infinitas al /login.
            return true;
        },
        async jwt({ token, user }) {
            // When user first signs in, 'user' object is populated from authorize()
            if (user) {
                token.id = user.id
            }
            return token
        },
        async session({ session, token }) {
            // Attach the user ID from the JWT to the session
            if (token && session.user) {
                session.user.id = token.id as string
            }
            return session
        }
    },
    pages: {
        signIn: '/login', // Redirigir a nuestra página personalizada
    },
})
