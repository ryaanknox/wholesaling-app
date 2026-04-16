'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getFollowUpsDueToday, getOverdueFollowUps, completeFollowUp, skipFollowUp } from '@/lib/followUpScheduler'
import Link from 'next/link'

interface FollowUp {
  id: string
  lead_id: string
  due_date: string
  day_number: number
  status: string
  leads: {
    address: string
    city: string
    state: string
  }
}

export default function FollowUpsPage() {
  const [todayFollowUps, setTodayFollowUps] = useState<FollowUp[]>([])
  const [overdueFollowUps, setOverdueFollowUps] = useState<FollowUp[]>([])
  const [loading, setLoading] = useState(true)
  const [completedCount, setCompletedCount] = useState(0)

  useEffect(() => {
    const loadFollowUps = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        try {
          const today = await getFollowUpsDueToday(session.user.id)
          const overdue = await getOverdueFollowUps(session.user.id)

          setTodayFollowUps(today as FollowUp[])
          setOverdueFollowUps(overdue as FollowUp[])

          // Count completed today
          const { data: completed } = await supabase
            .from('follow_ups')
            .select('*', { count: 'exact' })
            .eq('created_by', session.user.id)
            .eq('status', 'completed')
            .gte('updated_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())

          setCompletedCount(completed?.length || 0)
        } catch (error) {
          console.error('Failed to load follow-ups:', error)
        }
      }
      setLoading(false)
    }

    loadFollowUps()
  }, [])

  const handleComplete = async (followUpId: string) => {
    try {
      await completeFollowUp(followUpId)
      setTodayFollowUps(todayFollowUps.filter((f) => f.id !== followUpId))
      setOverdueFollowUps(overdueFollowUps.filter((f) => f.id !== followUpId))
      setCompletedCount(completedCount + 1)
    } catch (error) {
      console.error('Failed to complete follow-up:', error)
    }
  }

  const handleSkip = async (followUpId: string) => {
    try {
      await skipFollowUp(followUpId)
      setTodayFollowUps(todayFollowUps.filter((f) => f.id !== followUpId))
      setOverdueFollowUps(overdueFollowUps.filter((f) => f.id !== followUpId))
    } catch (error) {
      console.error('Failed to skip follow-up:', error)
    }
  }

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  const totalFollowUps = todayFollowUps.length + overdueFollowUps.length

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-accent">Follow-Up Scheduler</h1>
        <div className="text-right">
          <p className="text-gray-400 text-sm">Completed Today</p>
          <p className="text-2xl font-bold text-green-400">{completedCount}</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">Overdue</p>
          <p className="text-3xl font-bold text-red-400">{overdueFollowUps.length}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">Due Today</p>
          <p className="text-3xl font-bold text-yellow-400">{todayFollowUps.length}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">Total Pending</p>
          <p className="text-3xl font-bold text-accent">{totalFollowUps}</p>
        </div>
      </div>

      {/* Overdue Follow-ups */}
      {overdueFollowUps.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-red-400 mb-6">🔴 Overdue Follow-ups</h2>
          <div className="space-y-4">
            {overdueFollowUps.map((followUp) => (
              <div key={followUp.id} className="bg-card border border-red-700/30 rounded-lg p-6 flex items-start justify-between">
                <div className="flex-1">
                  <Link href={`/pipeline/${followUp.lead_id}`} className="text-white font-semibold hover:text-accent transition">
                    {followUp.leads.address}
                  </Link>
                  <p className="text-gray-400 text-sm">
                    {followUp.leads.city}, {followUp.leads.state}
                  </p>
                  <p className="text-red-400 text-sm mt-2">
                    Day {followUp.day_number} Follow-up • Due {new Date(followUp.due_date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleComplete(followUp.id)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-sm font-semibold"
                  >
                    ✓ Done
                  </button>
                  <button
                    onClick={() => handleSkip(followUp.id)}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition text-sm font-semibold"
                  >
                    Skip
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Today's Follow-ups */}
      {todayFollowUps.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-yellow-400 mb-6">🟡 Due Today</h2>
          <div className="space-y-4">
            {todayFollowUps.map((followUp) => (
              <div key={followUp.id} className="bg-card border border-yellow-700/30 rounded-lg p-6 flex items-start justify-between">
                <div className="flex-1">
                  <Link href={`/pipeline/${followUp.lead_id}`} className="text-white font-semibold hover:text-accent transition">
                    {followUp.leads.address}
                  </Link>
                  <p className="text-gray-400 text-sm">
                    {followUp.leads.city}, {followUp.leads.state}
                  </p>
                  <p className="text-yellow-400 text-sm mt-2">
                    Day {followUp.day_number} Follow-up
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleComplete(followUp.id)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-sm font-semibold"
                  >
                    ✓ Done
                  </button>
                  <button
                    onClick={() => handleSkip(followUp.id)}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition text-sm font-semibold"
                  >
                    Skip
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Follow-ups */}
      {totalFollowUps === 0 && (
        <div className="bg-card border border-border rounded-lg p-12 text-center">
          <p className="text-gray-400 mb-4">✨ All caught up! No follow-ups pending.</p>
          <Link href="/pipeline" className="text-accent hover:underline">
            Add a new lead →
          </Link>
        </div>
      )}

      {/* Follow-up Schedule Info */}
      <div className="mt-12 bg-background border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">📅 Follow-up Schedule</h3>
        <p className="text-gray-400 text-sm mb-4">
          When you create a lead, automatic follow-ups are scheduled for:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="text-center">
            <p className="text-accent font-bold">Day 1</p>
            <p className="text-gray-500 text-sm">Initial contact</p>
          </div>
          <div className="text-center">
            <p className="text-accent font-bold">Day 3</p>
            <p className="text-gray-500 text-sm">Follow-up call</p>
          </div>
          <div className="text-center">
            <p className="text-accent font-bold">Day 7</p>
            <p className="text-gray-500 text-sm">Check in</p>
          </div>
          <div className="text-center">
            <p className="text-accent font-bold">Day 14</p>
            <p className="text-gray-500 text-sm">Offer status</p>
          </div>
          <div className="text-center">
            <p className="text-accent font-bold">Day 30</p>
            <p className="text-gray-500 text-sm">Final follow-up</p>
          </div>
        </div>
      </div>
    </div>
  )
}
