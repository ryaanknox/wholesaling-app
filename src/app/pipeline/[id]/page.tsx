'use client'

import { useEffect, useState } from 'react'
import { getLead, updateLead } from '@/lib/leads'
import { Lead } from '@/types'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useARV } from '@/lib/useARV'
import { supabase } from '@/lib/supabase'
import { analyzeDeal } from '@/lib/dealAnalyzer'
import StreetViewImage from '@/components/StreetViewImage'
import InteractiveMap from '@/components/InteractiveMap'

export default function LeadDetailPage() {
  const params = useParams()
  const leadId = params.id as string
  const [lead, setLead] = useState<Lead | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<Lead>>({})
  const [user, setUser] = useState<any>(null)
  const [calculating, setCalculating] = useState(false)
  const [repairsLoading, setRepairsLoading] = useState(false)
  const { calculateARV } = useARV(user?.id || '')

  useEffect(() => {
    const loadLead = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        setUser(session?.user)

        const data = await getLead(leadId)
        setLead(data)
        setFormData(data || {})
      } catch (error) {
        console.error('Failed to load lead:', error)
      } finally {
        setLoading(false)
      }
    }

    loadLead()
  }, [leadId])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSave = async () => {
    try {
      const updated = await updateLead(leadId, formData)
      setLead(updated)
      setEditing(false)
    } catch (error) {
      console.error('Failed to update lead:', error)
    }
  }

  const handleCalculateARV = async () => {
    if (!lead?.address || !user) return

    setCalculating(true)
    try {
      const result = await calculateARV(lead.address)
      if (result) {
        const updated = await updateLead(leadId, {
          arv_estimate: result.arv_estimate,
          arv_confidence: result.confidence,
          comp_data: result.comp_array,
        })
        setLead(updated)
      }
    } catch (error) {
      console.error('Failed to calculate ARV:', error)
    } finally {
      setCalculating(false)
    }
  }

  const handleEstimateRepairs = async () => {
    if (!lead?.address || !user) return

    setRepairsLoading(true)
    try {
      const response = await fetch('/api/repairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: lead.address,
          yearBuilt: lead.year_built,
          sqft: lead.sqft,
          userId: user.id,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to estimate repairs')
      }

      const repairEstimate = await response.json()
      const updated = await updateLead(leadId, {
        repairs_estimate: repairEstimate.grand_total,
        repair_line_items: repairEstimate,
      })
      setLead(updated)
    } catch (error) {
      console.error('Failed to estimate repairs:', error)
    } finally {
      setRepairsLoading(false)
    }
  }

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  if (!lead) {
    return <div className="p-6">Lead not found</div>
  }

  const getMotivationColor = (score: number | null) => {
    if (!score) return 'bg-gray-600'
    if (score >= 7) return 'bg-green-600'
    if (score >= 4) return 'bg-yellow-600'
    return 'bg-red-600'
  }

  // Calculate deal analysis
  const deal = analyzeDeal(lead.arv_estimate, lead.repairs_estimate)

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <Link href="/pipeline" className="text-accent hover:underline">
          ← Back to Pipeline
        </Link>
        <button
          onClick={() => (editing ? handleSave() : setEditing(true))}
          className="px-4 py-2 bg-accent hover:bg-accent/90 text-black font-semibold rounded-lg transition"
        >
          {editing ? 'Save' : 'Edit'}
        </button>
      </div>

      <div className="bg-card border border-border rounded-lg p-8 space-y-6">
        {/* Header */}
        <div className="border-b border-border pb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white">{lead.address}</h1>
              <p className="text-gray-400">
                {lead.city}, {lead.state} {lead.zip}
              </p>
            </div>
            {lead.motivation_score && (
              <span className={`${getMotivationColor(lead.motivation_score)} text-white text-lg font-bold px-4 py-2 rounded`}>
                Motivation: {lead.motivation_score}/10
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <span className="text-sm bg-accent/20 text-accent px-3 py-1 rounded">{lead.deal_type}</span>
            <span className="text-sm bg-blue-600/20 text-blue-400 px-3 py-1 rounded">{lead.source}</span>
            <span className="text-sm bg-purple-600/20 text-purple-400 px-3 py-1 rounded">{lead.stage}</span>
          </div>
        </div>

        {/* ARV & Repairs Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleCalculateARV}
            disabled={calculating}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
          >
            {calculating ? 'Calculating ARV...' : '📊 Get ARV & Comps'}
          </button>
          <button
            onClick={handleEstimateRepairs}
            disabled={repairsLoading}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition disabled:opacity-50"
          >
            {repairsLoading ? 'Estimating...' : '🔧 Estimate Repairs'}
          </button>
        </div>

        {/* Deal Analysis */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Deal Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-background p-4 rounded-lg border border-border">
              <p className="text-gray-400 text-sm">ARV Estimate</p>
              <p className="text-2xl font-bold text-accent">
                {lead.arv_estimate ? `$${lead.arv_estimate.toLocaleString()}` : 'N/A'}
              </p>
              {lead.arv_confidence && (
                <p className="text-xs text-gray-500 mt-1">Confidence: {lead.arv_confidence}</p>
              )}
            </div>
            <div className="bg-background p-4 rounded-lg border border-border">
              <p className="text-gray-400 text-sm">Repairs</p>
              <p className="text-2xl font-bold text-accent">
                {lead.repairs_estimate ? `$${lead.repairs_estimate.toLocaleString()}` : 'N/A'}
              </p>
            </div>
            <div className="bg-background p-4 rounded-lg border border-border">
              <p className="text-gray-400 text-sm">MAO (70% Rule)</p>
              <p className="text-2xl font-bold text-accent">
                {deal.mao ? `$${deal.mao.toLocaleString()}` : 'N/A'}
              </p>
            </div>
            <div className="bg-background p-4 rounded-lg border border-border">
              <p className="text-gray-400 text-sm">Assignment Fee</p>
              <p className="text-2xl font-bold text-accent">
                ${deal.assignmentFee.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="mt-4 p-4 bg-background rounded-lg border border-border">
            <p className="text-gray-400 text-sm mb-2">Verdict</p>
            <p className="text-xl font-bold text-accent">{deal.verdict}</p>
          </div>

          {/* Offer Options */}
          {deal.verdict !== 'Incomplete' && (
            <div className="mt-6 space-y-4">
              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="text-sm text-gray-400 mb-2">Option A: Cash Offer</p>
                <p className="text-white font-mono text-sm">{deal.cashOffer}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(deal.cashOffer)}
                  className="mt-2 text-xs bg-accent/20 text-accent px-2 py-1 rounded hover:bg-accent/30"
                >
                  Copy to Clipboard
                </button>
              </div>

              <div className="bg-background p-4 rounded-lg border border-border">
                <p className="text-sm text-gray-400 mb-2">Option B: Seller Carry</p>
                <p className="text-white font-mono text-sm">{deal.sellerCarryOffer}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(deal.sellerCarryOffer)}
                  className="mt-2 text-xs bg-accent/20 text-accent px-2 py-1 rounded hover:bg-accent/30"
                >
                  Copy to Clipboard
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Street View & Map */}
        {lead.address && (
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">Property Location</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-400 mb-2">Street View</p>
                <StreetViewImage address={lead.address} userId={user?.id} width={400} height={300} />
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-2">Map</p>
                <InteractiveMap address={lead.address} userId={user?.id} height="300px" />
              </div>
            </div>
          </div>
        )}

        {/* Comparable Sales */}
        {lead.comp_data && Array.isArray(lead.comp_data) && lead.comp_data.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">Comparable Sales</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2 text-gray-400">Address</th>
                    <th className="text-right py-2 px-2 text-gray-400">Price</th>
                    <th className="text-right py-2 px-2 text-gray-400">$/SqFt</th>
                    <th className="text-right py-2 px-2 text-gray-400">Distance</th>
                    <th className="text-right py-2 px-2 text-gray-400">Weight</th>
                  </tr>
                </thead>
                <tbody>
                  {lead.comp_data.map((comp: any, idx: number) => (
                    <tr key={idx} className="border-b border-border/50">
                      <td className="py-2 px-2 text-white">{comp.address}</td>
                      <td className="py-2 px-2 text-right text-accent">${comp.sold_price.toLocaleString()}</td>
                      <td className="py-2 px-2 text-right text-gray-400">${comp.price_per_sqft.toFixed(0)}</td>
                      <td className="py-2 px-2 text-right text-gray-400">{comp.distance.toFixed(2)} mi</td>
                      <td className="py-2 px-2 text-right text-gray-400">{(comp.weight * 100).toFixed(0)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Property Details */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Property Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Year Built</label>
              {editing ? (
                <input
                  type="number"
                  name="year_built"
                  value={formData.year_built || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg"
                />
              ) : (
                <p className="text-white">{lead.year_built || 'N/A'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Square Feet</label>
              {editing ? (
                <input
                  type="number"
                  name="sqft"
                  value={formData.sqft || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg"
                />
              ) : (
                <p className="text-white">{lead.sqft ? lead.sqft.toLocaleString() : 'N/A'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Beds</label>
              <p className="text-white">{lead.beds || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Baths</label>
              <p className="text-white">{lead.baths || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Notes</h2>
          {editing ? (
            <textarea
              name="notes"
              value={formData.notes || ''}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg"
            />
          ) : (
            <p className="text-gray-400 whitespace-pre-wrap">{lead.notes || 'No notes'}</p>
          )}
        </div>
      </div>
    </div>
  )
}
