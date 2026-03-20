import AddCarForm from '../../../components/cars/AddCarForm'

export default function NewCarPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Registra tu Auto
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Añade un auto a tu garaje subiendo su información e imagen.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    <AddCarForm />
                </div>
            </div>
        </div>
    )
}
