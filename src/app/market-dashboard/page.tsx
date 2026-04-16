'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getLeads } from '@/lib/leads'
import { Lead } from '@/types'

interface MarketStats {
  market: string
  totalLeads: number
  newLeads: number
  underContract: number
  closed: number
  avgARV: number
  totalPotentialProfit: number
  avgMotivationScore: number
}

export default function MarketDashboardPage() {
  const [stats, setStats] = useState<MarketStats[]>([])
  const [loading, setLoading] = useState(true)
  const [leads, setLeads] = useState<Lead[]>([])

  useEffect(() => {
    const loadData = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const data = await getLeads(session.user.id)
        setLeads(data)

        // Calculate market stats
        const marketMap = new Map<string, Lead[]>()
        data.forEach((lead) => {
          const market = `${lead.city}, ${lead.state}`
          if (!marketMap.has(market)) {
            marketMap.set(market, [])
          }
          marketMap.get(market)!.push(lead)
        })

        const calculatedStats = Array.from(marketMap.entries()).map(([market, marketLeads]) => {
          const underContract = marketLeads.filter((l) => l.stage === 'under_contract').length
          const closed = marketLeads.filter((l) => l.stage === 'closed').length
          const newLeads = marketLeads.filter((l) => l.stage === 'new').length

          const avgARV =
            marketLeads.reduce((sum, l) => sum + (l.arv_estimate || 0), 0) / marketLeads.length

          const totalPotentialProfit = marketLeads.reduce((sum, l) => {
            if (!l.arv_estimate || !l.repairs_estimate) return sum
            const mao = l.arv_estimate * 0.7 - l.repairs_estimate
            return sum + Math.max(0, mao - 8000) // 8k assignment fee
          }, 0)

          const avgMotivationScore =
            marketLeads.reduce((sum, l) => sum + (l.motivation_score || 0), 0) / marketLeads.length

          return {
            market,
            totalLeads: marketLeads.length,
            newLeads,
            underContract,
            closed,
            avgARV,
            totalPotentialProfit,
            avgMotivationScore: Math.round(avgMotivationScore * 10) / 10,
          }
        })

        setStats(calculatedStats.sort((a, b) => b.totalLeads - a.totalLeads))
      }
      setLoading(false)
    }

    loadData()
  }, [])

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  if (stats.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold text-accent mb-8">Market Dashboard</h1>
        <div className="bg-card border border-border rounded-lg p-12 text-center">
          <p className="text-gray-400">No leads yet. Add your first lead to see market statistics.</p>
        </div>
      </div>
    )
  }

  const totalLeads = stats.reduce((sum, s) => sum + s.totalLeads, 0)
  const totalUnderContract = stats.reduce((sum, s) => sum + s.underContract, 0)
  const totalClosed = stats.reduce((sum, s) => sum + s.closed, 0)
  const totalPotentialProfit = stats.reduce((sum, s) => sum + s.totalPotentialProfit, 0)

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-accent mb-8">Market Dashboard</h1>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">Total Leads</p>
          <p className="text-3xl font-bold text-accent">{totalLeads}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">Under Contract</p>
          <p className="text-3xl font-bold text-green-400">{totalUnderContract}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">Closed</p>
          <p className="text-3xl font-bold text-blue-400">{totalClosed}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">Potential Profit</p>
          <p className="text-3xl font-bold text-accent">${(totalPotentialProfit / 1000).toFixed(0)}k</p>
        </div>
      </div>

      {/* Per-Market Stats */}
      <div className="overflow-x-auto mb-12">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-gray-400">Market</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-400">Total</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-400">New</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-400">Under Contract</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-400">Closed</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-400">Avg ARV</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-400">Potential Profit</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-400">Avg Motivation</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((stat, idx) => (
              <tr key={idx} className="border-b border-border/50 hover:bg-background/50">
                <td className="py-3 px-4 text-white font-semibold">{stat.market}</td>
                <td className="py-3 px-4 text-center text-accent font-bold">{stat.totalLeads}</td>
                <td className="py-3 px-4 text-center text-gray-400">{stat.newLeads}</td>
                <td className="py-3 px-4 text-center text-green-400 font-semibold">{stat.underContract}</td>
                <td className="py-3 px-4 text-center text-blue-400 font-semibold">{stat.closed}</td>
                <td className="py-3 px-4 text-right text-accent">${(stat.avgARV / 1000).toFixed(0)}k</td>
                <td className="py-3 px-4 text-right text-accent font-semibold">
                  ${(stat.totalPotentialProfit / 1000).toFixed(0)}k
                </td>
                <td className="py-3 px-4 text-center">
                  <span className="text-sm font-semibold text-yellow-400">{stat.avgMotivationScore}/10</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Daily Action Priority */}
      <div className="mt-12">
        <h2 className="text-2xl font-semibold text-white mb-6">Daily Action Priority</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* High Motivation Leads */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-400 mb-4">🔥 High Motivation (7+)</h3>
            <div className="space-y-3">
              {leads
                .filter((l) => (l.motivation_score || 0) >= 7 && l.stage !== 'closed' && l.stage !== 'dead')
                .slice(0, 5)
                .map((lead) => (
                  <div key={lead.id} className="text-sm">
                    <p className="text-white font-semibold">{lead.address}</p>
                    <p className="text-gray-400 text-xs">
                      {lead.city}, {lead.state} • {lead.motivation_score}/10
                    </p>
                  </div>
                ))}
              {leads.filter((l) => (l.motivation_score || 0) >= 7 && l.stage !== 'closed' && l.stage !== 'dead').length === 0 && (
                <p className="text-gray-500 text-sm">No high motivation leads</p>
              )}
            </div>
          </div>

          {/* Follow-ups Due */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-yellow-400 mb-4">📞 Follow-ups Due</h3>
            <div className="space-y-3">
              {leads
                .filter((l) => l.follow_up_date && new Date(l.follow_up_date) <= new Date())
                .slice(0, 5)
                .map((lead) => (
                  <div key={lead.id} className="text-sm">
                    <p className="text-white font-semibold">{lead.address}</p>
                    <p className="text-gray-400 text-xs">
                      {lead.city}, {lead.state} • Due {new Date(lead.follow_up_date!).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              {leads.filter((l) => l.follow_up_date && new Date(l.follow_up_date) <= new Date()).length === 0 && (
                <p className="text-gray-500 text-sm">No overdue follow-ups</p>
              )}
            </div>
          </div>

          {/* Best Deals */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-4">💰 Best Deals (Highest Profit)</h3>
            <div className="space-y-3">
              {leads
                .filter((l) => l.arv_estimate && l.repairs_estimate)
                .map((l) => ({
                  ...l,
                  profit: (l.arv_estimate! * 0.7 - l.repairs_estimate! - 8000),
                }))
                .filter((l) => l.profit > 0)
                .sort((a, b) => b.profit - a.profit)
                .slice(0, 5)
                .map((lead) => (
                  <div key={lead.id} className="text-sm">
                    <p className="text-white font-semibold">{lead.address}</p>
                    <p className="text-accent text-xs font-bold">
                      ${(lead.profit / 1000).toFixed(0)}k profit • {lead.city}, {lead.state}
                    </p>
                  </div>
                ))}
              {leads.filter((l) => l.arv_estimate && l.repairs_estimate && (l.arv_estimate * 0.7 - l.repairs_estimate - 8000) > 0).length === 0 && (
                <p className="text-gray-500 text-sm">No profitable deals yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
