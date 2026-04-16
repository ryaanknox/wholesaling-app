'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, hasValidConfig } from '@/lib/supabase'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    if (!hasValidConfig) {
      console.error('Supabase configuration is missing')
      router.push('/auth')
      return
    }

    const checkAuth = async () => {
      try {
        // Add 3-second timeout for auth check
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Auth check timeout')), 3000)
        )
        
        const sessionPromise = supabase.auth.getSession()
        const { data: { session } } = await Promise.race([
          sessionPromise,
          timeoutPromise,
        ]) as any
        
        if (session) {
          router.push('/dashboard')
        } else {
          router.push('/auth')
        }
      } catch (error) {
        console.error('Auth check error:', error)
        // On timeout or error, redirect to auth page
        router.push('/auth')
      }
    }

    checkAuth()
  }, [router])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-gray-400">Loading...</p>
    </div>
  )
}
