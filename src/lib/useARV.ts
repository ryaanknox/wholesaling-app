import { useState } from 'react'

export function useARV(userId: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const calculateARV = async (address: string) => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/arv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, userId }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to calculate ARV')
      }

      const data = await response.json()
      return data
    } catch (err: any) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  return { calculateARV, loading, error }
}
