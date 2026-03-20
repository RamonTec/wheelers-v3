'use client'

import { useState } from 'react'

// Defining the shape of the data we expect back from our Route Handler
interface ScannedCar {
    brand: string
    model: string
    color: string
}

interface Match {
    id: string
    brand: string
    model: string
    color: string
    imageUrl: string
}

export function CameraScanner({ username }: { username: string }) {
    const [loading, setLoading] = useState(false)
    const [scannedData, setScannedData] = useState<ScannedCar | null>(null)
    const [matches, setMatches] = useState<Match[]>([])
    const [error, setError] = useState<string | null>(null)

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Reset previous states
        setLoading(true)
        setError(null)
        setScannedData(null)
        setMatches([])

        const formData = new FormData()
        formData.append('image', file)
        formData.append('username', username)

        try {
            const response = await fetch('/api/scan', {
                method: 'POST',
                body: formData,
            })

            const data = await response.json()

            if (!response.ok) {
                console.log(data)
                setError('No se pudo procesar la imagen')
            }

            setScannedData(data.scannedData)
            setMatches(data.matches)

        } catch (err: any) {
            console.error("Scanning failed:", err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col items-center w-full max-w-md mx-auto p-4 space-y-6">

            {/* 1. The Magic Camera Button */}
            <label className="relative flex items-center justify-center w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg cursor-pointer transition-all active:scale-95">
                {loading ? (
                    <span className="animate-pulse">Analyzing box... 🔍</span>
                ) : (
                    <span>📷 Scan Car Box</span>
                )}
                <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={loading}
                />
            </label>

            {/* 2. Error State */}
            {error && (
                <div className="p-4 bg-red-100 text-red-700 rounded-lg text-sm text-center w-full">
                    {error}
                </div>
            )}

            {/* 3. The Results UI */}
            {scannedData && !loading && (
                <div className="w-full bg-white border rounded-xl shadow-sm p-5 space-y-4">
                    <div className="text-center border-b pb-3">
                        <p className="text-sm text-gray-500">I read this from the box:</p>
                        <p className="font-bold text-lg text-gray-800">
                            {scannedData.brand} {scannedData.model}
                        </p>
                    </div>

                    <div>
                        {matches.length > 0 ? (
                            <div className="space-y-3">
                                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-center font-semibold">
                                    ⚠️ Wait! They already have this car!
                                </div>
                                {matches.map((car) => (
                                    <div key={car.id} className="flex items-center space-x-4 bg-gray-50 p-3 rounded-lg">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={car.imageUrl} alt={car.model} className="w-16 h-16 object-cover rounded-md" />
                                        <div>
                                            <p className="font-medium text-gray-800">{car.model}</p>
                                            <p className="text-sm text-gray-500 capitalize">Color: {car.color}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-green-50 text-green-700 p-4 rounded-lg text-center font-bold">
                                ✅ Clear to buy! This car is not in their collection.
                            </div>
                        )}
                    </div>
                </div>
            )}

        </div>
    )
}