'use client'

import { useEffect, useState } from 'react'
import { getStreetViewUrl } from '@/lib/googleMaps'

interface StreetViewImageProps {
  address: string
  userId: string
  width?: number
  height?: number
}

export default function StreetViewImage({
  address,
  userId,
  width = 600,
  height = 400,
}: StreetViewImageProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadStreetView = async () => {
      try {
        const url = await getStreetViewUrl(address, userId, width, height)
        setImageUrl(url)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadStreetView()
  }, [address, userId, width, height])

  if (loading) {
    return (
      <div
        className="bg-background border border-border rounded-lg flex items-center justify-center"
        style={{ width, height }}
      >
        <p className="text-gray-400">Loading Street View...</p>
      </div>
    )
  }

  if (error || !imageUrl) {
    return (
      <div
        className="bg-background border border-border rounded-lg flex items-center justify-center"
        style={{ width, height }}
      >
        <p className="text-gray-400 text-sm">Street View unavailable</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg overflow-hidden border border-border">
      <img
        src={imageUrl}
        alt={`Street view of ${address}`}
        width={width}
        height={height}
        className="w-full h-auto"
      />
    </div>
  )
}
