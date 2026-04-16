'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getAgents, createAgent, updateAgent, deleteAgent } from '@/lib/agents'
import { Agent } from '@/types'

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',

    buy_box: '',
    preferred_markets: '',
    proof_of_funds: false,
    deals_sent: 0,
    deals_closed: 0,
  })

  useEffect(() => {
    const loadAgents = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUser(session.user)
        const data = await getAgents(session.user.id)
        setAgents(data)
      }
      setLoading(false)
    }

    loadAgents()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as any
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (editingId) {
        const updated = await updateAgent(editingId, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          buy_box: formData.buy_box || null,
          preferred_markets: formData.preferred_markets ? formData.preferred_markets.split(',').map(m => m.trim()) : null,
          proof_of_funds: formData.proof_of_funds,
          notes: null,
          last_contact_date: new Date().toISOString(),
          market: null,
          specialties: null,
          next_follow_up: null,
        })
        setAgents(agents.map((a) => (a.id === editingId ? updated : a)))
        setEditingId(null)
      } else {
        const newAgent = await createAgent({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          buy_box: formData.buy_box || null,
          preferred_markets: formData.preferred_markets ? formData.preferred_markets.split(',').map(m => m.trim()) : null,
          proof_of_funds: formData.proof_of_funds,
          deals_sent: 0,
          deals_closed: 0,
          notes: null,
          last_contact_date: new Date().toISOString(),
          market: null,
          specialties: null,
          next_follow_up: null,
          created_by: user.id,
        })
        setAgents([newAgent, ...agents])
      }

      setFormData({
        name: '',
        email: '',
        phone: '',
    
        buy_box: '',
        preferred_markets: '',
        proof_of_funds: false,
        deals_sent: 0,
        deals_closed: 0,
      })
      setShowForm(false)
    } catch (error) {
      console.error('Failed to save agent:', error)
    }
  }

  const handleEdit = (agent: Agent) => {
    setFormData({
      name: agent.name || '',
      email: agent.email || '',
      phone: agent.phone || '',
      buy_box: agent.buy_box || '',
      preferred_markets: agent.preferred_markets?.join(', ') || '',
      proof_of_funds: agent.proof_of_funds || false,
      deals_sent: agent.deals_sent || 0,
      deals_closed: agent.deals_closed || 0,
    })
    setEditingId(agent.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this agent?')) {
      try {
        await deleteAgent(id)
        setAgents(agents.filter((a) => a.id !== id))
      } catch (error) {
        console.error('Failed to delete agent:', error)
      }
    }
  }

  const getDaysColor = (lastContactDate: string | null) => {
    if (!lastContactDate) return 'text-red-400'
    const days = Math.floor((Date.now() - new Date(lastContactDate).getTime()) / (1000 * 60 * 60 * 24))
    if (days <= 7) return 'text-green-400'
    if (days <= 30) return 'text-yellow-400'
    return 'text-red-400'
  }

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-accent">Agent Tracker</h1>
        <button
          onClick={() => {
            setShowForm(!showForm)
            setEditingId(null)
            setFormData({
              name: '',
              email: '',
              phone: '',
          
              buy_box: '',
              preferred_markets: '',
              proof_of_funds: false,
              deals_sent: 0,
              deals_closed: 0,
            })
          }}
          className="px-4 py-2 bg-accent hover:bg-accent/90 text-black font-semibold rounded-lg transition"
        >
          {showForm ? 'Cancel' : '+ Add Agent'}
        </button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">
            {editingId ? 'Edit Agent' : 'Add New Agent'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Buy Box</label>
                <textarea
                  name="buy_box"
                  value={formData.buy_box}
                  onChange={handleChange}
                  placeholder="e.g., 2-3 bed, under $150k, needs work"
                  rows={2}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Preferred Markets</label>
                <textarea
                  name="preferred_markets"
                  value={formData.preferred_markets}
                  onChange={handleChange}
                  placeholder="e.g., Birmingham AL, Memphis TN"
                  rows={2}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="proof_of_funds"
                    checked={formData.proof_of_funds}
                    onChange={handleChange}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium">Has Proof of Funds</span>
                </label>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                className="px-6 py-2 bg-accent hover:bg-accent/90 text-black font-semibold rounded-lg transition"
              >
                {editingId ? 'Update Agent' : 'Add Agent'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2 bg-background border border-border hover:border-accent text-white rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {agents.length === 0 ? (
        <div className="bg-card border border-border rounded-lg p-12 text-center">
          <p className="text-gray-400 mb-4">No agents yet. Add your first buyer or agent.</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-accent hover:bg-accent/90 text-black font-semibold rounded-lg transition"
          >
            + Add Agent
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-gray-400">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-400">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-400">Phone</th>

                <th className="text-left py-3 px-4 font-semibold text-gray-400">POF</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-400">Deals</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-400">Last Contact</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => (
                <tr key={agent.id} className="border-b border-border/50 hover:bg-background/50">
                  <td className="py-3 px-4 text-white font-semibold">{agent.name}</td>
                  <td className="py-3 px-4 text-gray-400 text-sm">{agent.email || 'N/A'}</td>
                  <td className="py-3 px-4 text-gray-400 text-sm">{agent.phone || 'N/A'}</td>

                  <td className="py-3 px-4">
                    {agent.proof_of_funds ? (
                      <span className="text-xs bg-green-600/20 text-green-400 px-2 py-1 rounded">Yes</span>
                    ) : (
                      <span className="text-xs bg-gray-600/20 text-gray-400 px-2 py-1 rounded">No</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-sm">
                    <span className="text-accent">{agent.deals_closed || 0}</span> / {agent.deals_sent || 0}
                  </td>
                  <td className={`py-3 px-4 text-sm font-semibold ${getDaysColor(agent.last_contact_date)}`}>
                    {agent.last_contact_date
                      ? Math.floor((Date.now() - new Date(agent.last_contact_date).getTime()) / (1000 * 60 * 60 * 24)) + 'd'
                      : 'Never'}
                  </td>
                  <td className="py-3 px-4 text-sm">
                    <button
                      onClick={() => handleEdit(agent)}
                      className="text-accent hover:underline mr-3"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(agent.id)}
                      className="text-red-400 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
