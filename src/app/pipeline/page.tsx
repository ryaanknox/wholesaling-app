'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getLeads, updateLead } from '@/lib/leads'
import { Lead } from '@/types'
import Link from 'next/link'

const STAGES = [
  'new',
  'contacted',
  'responded',
  'analyzing',
  'offer_sent',
  'under_contract',
  'closed',
  'dead',
]

const STAGE_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  responded: 'Responded',
  analyzing: 'Analyzing',
  offer_sent: 'Offer Sent',
  under_contract: 'Under Contract',
  closed: 'Closed',
  dead: 'Dead',
}

export default function PipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [draggedLead, setDraggedLead] = useState<Lead | null>(null)

  useEffect(() => {
    const loadLeads = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const data = await getLeads(session.user.id)
        setLeads(data)
      }
      setLoading(false)
    }

    loadLeads()
  }, [])

  const handleDragStart = (lead: Lead) => {
    setDraggedLead(lead)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (stage: string) => {
    if (!draggedLead || draggedLead.stage === stage) {
      setDraggedLead(null)
      return
    }

    try {
      const updated = await updateLead(draggedLead.id, {
        stage: stage as any,
        last_contact_date: new Date().toISOString(),
      })

      setLeads(leads.map((l) => (l.id === draggedLead.id ? updated : l)))
      setDraggedLead(null)
    } catch (error) {
      console.error('Failed to update lead:', error)
    }
  }

  const getMotivationColor = (score: number | null) => {
    if (!score) return 'bg-gray-600'
    if (score >= 7) return 'bg-green-600'
    if (score >= 4) return 'bg-yellow-600'
    return 'bg-red-600'
  }

  const leadsByStage = STAGES.reduce(
    (acc, stage) => {
      acc[stage] = leads.filter((l) => l.stage === stage)
      return acc
    },
    {} as Record<string, Lead[]>
  )

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-accent">Lead Pipeline</h1>
        <Link
          href="/pipeline/new"
          className="px-4 py-2 bg-accent hover:bg-accent/90 text-black font-semibold rounded-lg transition"
        >
          + Add Lead
        </Link>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map((stage) => (
          <div
            key={stage}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(stage)}
            className="flex-shrink-0 w-80 bg-card border border-border rounded-lg p-4"
          >
            <h2 className="font-semibold text-white mb-4">
              {STAGE_LABELS[stage]} ({leadsByStage[stage].length})
            </h2>

            <div className="space-y-3 kanban-column">
              {leadsByStage[stage].map((lead) => (
                <Link
                  key={lead.id}
                  href={`/pipeline/${lead.id}`}
                  draggable
                  onDragStart={() => handleDragStart(lead)}
                  className="lead-card block p-4 bg-background border border-border rounded-lg hover:border-accent cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-white flex-1">{lead.address}</h3>
                    {lead.motivation_score && (
                      <span
                        className={`${getMotivationColor(
                          lead.motivation_score
                        )} text-white text-xs font-bold px-2 py-1 rounded`}
                      >
                        {lead.motivation_score}/10
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-gray-400 mb-3">
                    {lead.city}, {lead.state} {lead.zip}
                  </p>

                  <div className="flex gap-2 mb-3">
                    <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded">
                      {lead.deal_type}
                    </span>
                    {lead.source && (
                      <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-1 rounded">
                        {lead.source}
                      </span>
                    )}
                  </div>

                  {lead.arv_estimate && (
                    <div className="text-sm text-gray-400">
                      <p>ARV: ${lead.arv_estimate.toLocaleString()}</p>
                      {lead.mao && <p>MAO: ${lead.mao.toLocaleString()}</p>}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
