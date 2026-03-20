import { notFound } from 'next/navigation';
import Image from 'next/image';
import SearchBar from '@/src/components/SearchBar';
import { getPublicGarage } from '@/src/app/features/cars/service';
import { CameraScanner } from '@/src/app/components/cars/CammeraScanner'

export default async function PublicGaragePage({
    params,
    searchParams,
}: {
    params: Promise<{ username: string }>;
    searchParams: Promise<{ q?: string }>;
}) {
    // Await the params and searchParams
    const resolvedParams = await params;
    const resolvedSearchParams = await searchParams;
    const query = resolvedSearchParams.q || '';

    // Llamar al nuevo servicio centralizado
    const { user, cars } = await getPublicGarage(resolvedParams.username, query);

    // Si el usuario no existe, mandamos a 404
    if (!user) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-6 sm:px-12 lg:px-24">

            {/* Perfil del Usuario */}
            <header className="w-full max-w-5xl mb-12 text-center md:text-left flex flex-col md:flex-row items-center gap-6">
                <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold uppercase shadow-sm">
                    {user.name?.[0] || user.username?.[0] || user.email[0]}
                </div>
                <div>
                    <h1 className="text-4xl font-extrabold text-gray-900">
                        Garaje de {user.name || user.username}
                    </h1>
                    <p className="text-lg text-gray-500 mt-2">
                        Explorando los vehículos de su colección
                    </p>
                </div>
            </header>

            <CameraScanner username={resolvedParams.username} />

            <div className="w-full max-w-5xl">
                {/* Componente Buscador que actualiza la URL dinámicamente */}
                <SearchBar />

                {/* Grid de Autos */}
                {cars.length === 0 ? (
                    <div className="text-center bg-white rounded-2xl shadow-sm p-16 mt-8 border border-gray-100">
                        <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No se encontraron autos</h3>
                        <p className="mt-2 text-md text-gray-500">
                            {query ? `Ningún auto coincide con "${query}"` : "Este usuario aún no tiene autos en su garaje."}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {cars.map((car) => (
                            <div key={car.id} className="bg-white overflow-hidden shadow-lg rounded-2xl border border-gray-100 transition hover:shadow-xl hover:-translate-y-1">
                                <div className="relative h-56 w-full">
                                    <Image
                                        src={car.imageUrl}
                                        alt={`${car.brand} ${car.model}`}
                                        fill
                                        className="object-cover"
                                    />
                                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-black/70 text-white backdrop-blur-sm">
                                        {car.color}
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-900">{car.brand} {car.model}</h3>
                                    {car.notes && (
                                        <p className="mt-3 text-sm text-gray-600 line-clamp-3 leading-relaxed">
                                            {car.notes}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
