'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { createLead } from '@/lib/leads'
import { createFollowUpSchedule } from '@/lib/followUpScheduler'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { calculateMotivationScore } from '@/lib/scoring'

export default function NewLeadPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: 'AL',
    zip: '',
    owner_name: '',
    owner_phone: '',
    owner_email: '',
    source: 'other',
    list_price: '',
    arv_estimate: '',
    repairs_estimate: '',
    deal_type: 'wholesale',
    stage: 'new',
    notes: '',
    year_built: '',
    sqft: '',
    beds: '',
    baths: '',
    days_on_market: '',
    price_reductions: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')

      // Calculate motivation score
      const motivationScore = calculateMotivationScore(
        formData.days_on_market ? parseInt(formData.days_on_market) : null,
        formData.price_reductions ? parseInt(formData.price_reductions) : null,
        formData.notes,
        formData.source
      )

      const lead = await createLead({
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        lat: null,
        lng: null,
        owner_name: formData.owner_name || null,
        owner_phone: formData.owner_phone || null,
        owner_email: formData.owner_email || null,
        source: formData.source as any,
        list_price: formData.list_price ? parseFloat(formData.list_price) : null,
        arv_estimate: formData.arv_estimate ? parseFloat(formData.arv_estimate) : null,
        arv_confidence: null,
        repairs_estimate: formData.repairs_estimate ? parseFloat(formData.repairs_estimate) : null,
        repair_line_items: null,
        mao: null,
        assignment_fee: null,
        deal_type: formData.deal_type as any,
        stage: formData.stage as any,
        notes: formData.notes || null,
        year_built: formData.year_built ? parseInt(formData.year_built) : null,
        sqft: formData.sqft ? parseInt(formData.sqft) : null,
        beds: formData.beds ? parseInt(formData.beds) : null,
        baths: formData.baths ? parseInt(formData.baths) : null,
        motivation_score: motivationScore,
        days_on_market: formData.days_on_market ? parseInt(formData.days_on_market) : null,
        price_reductions: formData.price_reductions ? parseInt(formData.price_reductions) : null,
        listing_keywords: null,
        follow_up_date: null,
        last_contact_date: null,
        comp_data: null,
        created_by: session.user.id,
      })

      // Create follow-up schedule
      await createFollowUpSchedule(lead.id, session.user.id)

      router.push(`/pipeline/${lead.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/pipeline" className="text-accent hover:underline">
          ← Back to Pipeline
        </Link>
        <h1 className="text-3xl font-bold text-accent">Add New Lead</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-900/20 border border-red-700 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Property Information */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Property Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Address *</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="518 Columbia St"
                required
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Birmingham"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">State</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="AL"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">ZIP</label>
              <input
                type="text"
                name="zip"
                value={formData.zip}
                onChange={handleChange}
                placeholder="35208"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Year Built</label>
              <input
                type="number"
                name="year_built"
                value={formData.year_built}
                onChange={handleChange}
                placeholder="1995"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Square Feet</label>
              <input
                type="number"
                name="sqft"
                value={formData.sqft}
                onChange={handleChange}
                placeholder="1500"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Beds</label>
              <input
                type="number"
                name="beds"
                value={formData.beds}
                onChange={handleChange}
                placeholder="3"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Baths</label>
              <input
                type="number"
                name="baths"
                value={formData.baths}
                onChange={handleChange}
                placeholder="2"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        {/* Owner Information */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Owner Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Owner Name</label>
              <input
                type="text"
                name="owner_name"
                value={formData.owner_name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone</label>
              <input
                type="tel"
                name="owner_phone"
                value={formData.owner_phone}
                onChange={handleChange}
                placeholder="(205) 555-1234"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                name="owner_email"
                value={formData.owner_email}
                onChange={handleChange}
                placeholder="john@example.com"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        {/* Deal Information */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Deal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Source</label>
              <select
                name="source"
                value={formData.source}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              >
                <option value="other">Other</option>
                <option value="zillow">Zillow</option>
                <option value="redfin">Redfin</option>
                <option value="probate">Probate</option>
                <option value="tax_delinquent">Tax Delinquent</option>
                <option value="facebook">Facebook</option>
                <option value="driving_for_dollars">Driving for Dollars</option>
                <option value="agent">Agent</option>
                <option value="craigslist">Craigslist</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Deal Type</label>
              <select
                name="deal_type"
                value={formData.deal_type}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              >
                <option value="wholesale">Wholesale</option>
                <option value="creative_finance">Creative Finance</option>
                <option value="keep">Keep</option>
                <option value="pass">Pass</option>
                <option value="unsure">Unsure</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">List Price</label>
              <input
                type="number"
                name="list_price"
                value={formData.list_price}
                onChange={handleChange}
                placeholder="150000"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Days on Market</label>
              <input
                type="number"
                name="days_on_market"
                value={formData.days_on_market}
                onChange={handleChange}
                placeholder="45"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Price Reductions</label>
              <input
                type="number"
                name="price_reductions"
                value={formData.price_reductions}
                onChange={handleChange}
                placeholder="2"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">ARV Estimate</label>
              <input
                type="number"
                name="arv_estimate"
                value={formData.arv_estimate}
                onChange={handleChange}
                placeholder="180000"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Repairs Estimate</label>
              <input
                type="number"
                name="repairs_estimate"
                value={formData.repairs_estimate}
                onChange={handleChange}
                placeholder="35000"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium mb-2">Notes</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add any notes about this lead (motivated seller, probate, estate, divorce, etc.)"
            rows={4}
            className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
          />
          <p className="text-xs text-gray-500 mt-1">Keywords like 'motivated', 'probate', 'divorce' will boost motivation score</p>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-accent hover:bg-accent/90 text-black font-semibold rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Lead'}
          </button>
          <Link
            href="/pipeline"
            className="px-6 py-2 bg-background border border-border hover:border-accent text-white rounded-lg transition"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
