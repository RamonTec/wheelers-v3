import Link from 'next/link'
import { auth, signOut } from '@/auth'

export default async function Navbar() {
    const session = await auth()

    return (
        <nav className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link href="/" className="flex flex-shrink-0 items-center">
                            <span className="font-extrabold text-xl tracking-tighter text-gray-900">WHEELERS</span>
                        </Link>
                    </div>
                    <div className="flex items-center space-x-4">
                        {session?.user ? (
                            <div className="flex items-center gap-4">
                                <span className="text-sm font-medium text-gray-700">
                                    Hola, {session.user.name ?? session.user.email}
                                </span>
                                <form action={async () => {
                                    'use server'
                                    await signOut()
                                }}>
                                    <button type="submit" className="text-sm text-red-600 hover:text-red-800 font-medium transition-colors">
                                        Cerrar sesión
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/login"
                                    className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                                >
                                    Ingresar
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
                                >
                                    Registrarse
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}
