'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function TestSupabasePage() {
  const [status, setStatus] = useState('Testing Supabase connection...')
  const [error, setError] = useState('')

  useEffect(() => {
    const testConnection = async () => {
      try {
        console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
        console.log('Supabase Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20) + '...')

        // Test 1: Check if supabase client is initialized
        if (!supabase) {
          throw new Error('Supabase client not initialized')
        }
        setStatus('✓ Supabase client initialized')

        // Test 2: Try to get session
        console.log('Attempting to get session...')
        const { data, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) {
          throw sessionError
        }
        setStatus('✓ Session check successful (no active session)')

        // Test 3: Try to query a table
        console.log('Attempting to query leads table...')
        const { data: leads, error: queryError } = await supabase
          .from('leads')
          .select('*')
          .limit(1)

        if (queryError) {
          throw queryError
        }
        setStatus('✓ All tests passed! Supabase is working correctly.')
      } catch (err: any) {
        console.error('Supabase test error:', err)
        setError(err.message || 'Unknown error')
        setStatus('✗ Connection failed')
      }
    }

    testConnection()
  }, [])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-lg p-8">
          <h1 className="text-2xl font-bold text-accent mb-4">Supabase Connection Test</h1>
          <p className="text-gray-300 mb-4">{status}</p>
          {error && (
            <div className="bg-red-900/20 border border-red-700 rounded p-4 text-red-300 text-sm">
              <p className="font-bold">Error:</p>
              <p>{error}</p>
            </div>
          )}
          <div className="mt-6 text-sm text-gray-400">
            <p>Env vars loaded:</p>
            <p className="font-mono text-xs mt-2">
              URL: {process.env.NEXT_PUBLIC_SUPABASE_URL?.substring(0, 30)}...
            </p>
            <p className="font-mono text-xs">
              Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20)}...
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
