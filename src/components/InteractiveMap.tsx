'use client'

import { useEffect, useRef, useState } from 'react'
import { initializeMap } from '@/lib/googleMaps'

interface InteractiveMapProps {
  address: string
  userId: string
  containerId?: string
  height?: string
}

export default function InteractiveMap({
  address,
  userId,
  containerId = 'map-container',
  height = '400px',
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadMap = async () => {
      try {
        if (containerRef.current) {
          await initializeMap(containerRef.current.id, address, userId)
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadMap()
  }, [address, userId])

  return (
    <div className="rounded-lg overflow-hidden border border-border">
      {loading && (
        <div
          className="bg-background flex items-center justify-center"
          style={{ height }}
        >
          <p className="text-gray-400">Loading map...</p>
        </div>
      )}

      {error && (
        <div
          className="bg-background flex items-center justify-center"
          style={{ height }}
        >
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <div
        ref={containerRef}
        id={containerId}
        style={{ height, display: loading || error ? 'none' : 'block' }}
        className="w-full"
      />
    </div>
  )
}
