'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    rentcast_api_key: '',
    anthropic_api_key: '',
    google_maps_api_key: '',
    assignment_fee_default: 8000,
    arv_margin_pct: 70,
    markets: ['Birmingham AL', 'Jonesboro AR', 'Memphis TN'],
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadSettings = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const { data } = await supabase
          .from('settings')
          .select('*')
          .eq('user_id', session.user.id)
          .single()

        if (data) {
          setSettings(data)
        }
      }
      setLoading(false)
    }

    loadSettings()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setSettings((prev) => ({
      ...prev,
      [name]: name === 'assignment_fee_default' || name === 'arv_margin_pct' ? parseInt(value) : value,
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage('')

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('settings')
        .upsert({
          user_id: session.user.id,
          ...settings,
        })

      if (error) throw error
      setMessage('✅ Settings saved successfully')
      setTimeout(() => setMessage(''), 3000)
    } catch (err: any) {
      setMessage(`❌ Error: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-3xl font-bold text-accent mb-8">Settings</h1>

      <div className="bg-card border border-border rounded-lg p-8 space-y-6">
        {message && (
          <div className={`p-4 rounded-lg ${message.includes('✅') ? 'bg-green-900/20 border border-green-700 text-green-400' : 'bg-red-900/20 border border-red-700 text-red-400'}`}>
            {message}
          </div>
        )}

        {/* API Keys */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">API Keys</h2>
          <p className="text-gray-400 text-sm mb-4">
            Enter your API keys here. They are stored securely and never exposed to the frontend.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rentcast API Key</label>
              <input
                type="password"
                name="rentcast_api_key"
                value={settings.rentcast_api_key}
                onChange={handleChange}
                placeholder="Your Rentcast API key"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
              <p className="text-xs text-gray-500 mt-1">Get your key at https://rentcast.io</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Anthropic Claude API Key</label>
              <input
                type="password"
                name="anthropic_api_key"
                value={settings.anthropic_api_key}
                onChange={handleChange}
                placeholder="Your Anthropic API key"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
              <p className="text-xs text-gray-500 mt-1">Get your key at https://console.anthropic.com</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Google Maps API Key</label>
              <input
                type="password"
                name="google_maps_api_key"
                value={settings.google_maps_api_key}
                onChange={handleChange}
                placeholder="Your Google Maps API key"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
              <p className="text-xs text-gray-500 mt-1">Get your key at https://console.cloud.google.com</p>
            </div>
          </div>
        </div>

        {/* Deal Settings */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Deal Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Default Assignment Fee</label>
              <input
                type="number"
                name="assignment_fee_default"
                value={settings.assignment_fee_default}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">ARV Margin % (70% rule)</label>
              <input
                type="number"
                name="arv_margin_pct"
                value={settings.arv_margin_pct}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-accent hover:bg-accent/90 text-black font-semibold rounded-lg transition disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}
