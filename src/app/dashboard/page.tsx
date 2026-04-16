'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { testDatabaseConnection } from '@/lib/test-db'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/auth')
      } else {
        setUser(session.user)
      }
      setLoading(false)
    }

    getUser()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  const handleTest = async () => {
    setTesting(true)
    const result = await testDatabaseConnection()
    setTestResult(result)
    setTesting(false)
  }

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-accent">Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg transition"
          >
            Logout
          </button>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Phase 1: Infrastructure Status</h2>
          <p className="text-gray-400 mb-2">Logged in as: <span className="text-accent">{user?.email}</span></p>
          <p className="text-gray-400 mb-4">User ID: <span className="font-mono text-sm">{user?.id}</span></p>
          
          <button
            onClick={handleTest}
            disabled={testing}
            className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg transition disabled:opacity-50"
          >
            {testing ? 'Testing...' : 'Test Database Connection & RLS'}
          </button>
        </div>

        {testResult && (
          <div className={`bg-card border rounded-lg p-6 ${testResult.success ? 'border-green-600' : 'border-red-600'}`}>
            <h3 className="text-lg font-semibold mb-2">
              {testResult.success ? '✅ Test Passed' : '❌ Test Failed'}
            </h3>
            <p className="text-gray-400 mb-4">{testResult.message || testResult.error}</p>
            {testResult.testLead && (
              <div className="bg-background p-4 rounded border border-border text-sm font-mono">
                <p className="text-gray-400">Test Lead Created:</p>
                <p className="text-accent">{testResult.testLead.address}</p>
                <p className="text-gray-500">{testResult.testLead.city}, {testResult.testLead.state} {testResult.testLead.zip}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
