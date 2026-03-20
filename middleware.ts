import { auth } from "@/auth"
import { NextResponse } from "next/server"

// Lista de rutas públicas donde cualquiera puede entrar
const publicRoutes = ["/login", "/register"]
// Rutas dinámicas que son públicas (ej: /garage/username)
const publicPrefixes = ["/garage"]

export default auth((req) => {
    const { nextUrl } = req
    const isAuthenticated = !!req.auth

    const isPublicRoute = publicRoutes.includes(nextUrl.pathname)
    const isPublicPrefix = publicPrefixes.some((prefix) => nextUrl.pathname.startsWith(prefix))

    console.log(`[MIDDLEWARE] Path: ${nextUrl.pathname} | Auth: ${isAuthenticated} | Public: ${isPublicRoute}`);

    // Si la ruta es privada (no es de auth ni prefijo público) y el usuario NO está autenticado
    if (!isPublicRoute && !isPublicPrefix && !isAuthenticated) {
        console.log(`[MIDDLEWARE] Redirecting to /login`);
        return NextResponse.redirect(new URL('/login', nextUrl))
    }

    // Si ya está autenticado y trata de entrar a login o registro, mandarlo al dashboard
    if (isPublicRoute && isAuthenticated) {
        console.log(`[MIDDLEWARE] Redirecting to /`);
        return NextResponse.redirect(new URL('/', nextUrl))
    }

    console.log(`[MIDDLEWARE] Proceeding normally`);
    return NextResponse.next()
})

// Especificar qué rutas debe interceptar el middleware (todo menos archivos estáticos/internos)
export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
