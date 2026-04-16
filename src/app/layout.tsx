import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Wholesaling Command Center',
  description: 'Real estate deal pipeline and analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-background text-white">
        {children}
      </body>
    </html>
  )
}
