'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Sidebar() {
  const pathname = usePathname()

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/pipeline', label: 'Lead Pipeline', icon: '📋' },
    { href: '/deal-analyzer', label: 'Deal Analyzer', icon: '🔍' },
    { href: '/agents', label: 'Agent Tracker', icon: '👥' },
    { href: '/follow-ups', label: 'Follow-Ups', icon: '⏰' },
    { href: '/market-dashboard', label: 'Market Dashboard', icon: '🗺️' },
    { href: '/settings', label: 'Settings', icon: '⚙️' },
  ]

  return (
    <aside className="w-64 bg-card border-r border-border min-h-screen p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-accent">WCC</h1>
        <p className="text-xs text-gray-500">Wholesaling Command Center</p>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition ${
                isActive
                  ? 'bg-accent text-black font-semibold'
                  : 'text-gray-400 hover:bg-background hover:text-white'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
