
import { auth } from "@/auth";
import { getUserCars } from "@/src/app/features/cars/service";
import Link from "next/link";
import Image from "next/image";

export default async function Home() {
  const session = await auth();

  // Si no está auth, mandarlo a login o mostrar un banner
  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Bienvenido a Wheelers</h2>
          <p className="mt-2 text-sm text-gray-600">
            Inicia sesión para gestionar tus autos.
          </p>
          <div className="mt-6">
            <Link href="/login" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Traer todos los autos asociados al UserId usando nuestro nuevo servicio
  const cars = await getUserCars(session.user?.id as string);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mi Garaje</h1>
          <div className="flex gap-4">
            <Link
              href={`/garage/${session.user?.name || ''}`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 bg-opacity-70 backdrop-blur-md"
              target="_blank"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Ver Garaje Público
            </Link>
            <Link
              href="/cars/new"
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              + Añadir Auto
            </Link>
          </div>
        </div>

        {cars.length === 0 ? (
          <div className="text-center bg-white rounded-xl shadow-sm p-12 mt-8">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Sin autos</h3>
            <p className="mt-1 text-sm text-gray-500">Comienza agregando tu primer auto al garaje.</p>
            <div className="mt-6">
              <Link href="/cars/new" className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                Añadir Auto
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => (
              <div key={car.id} className="bg-white overflow-hidden shadow rounded-lg">
                <div className="relative h-48 w-full">
                  <Image
                    src={car.imageUrl}
                    alt={`${car.brand} ${car.model} `}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{car.brand}</h3>
                      <p className="text-sm text-gray-500">{car.model}</p>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {car.color}
                    </span>
                  </div>
                  {car.notes && (
                    <p className="mt-3 text-sm text-gray-600 line-clamp-2">{car.notes}</p>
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
