export function calculateMotivationScore(
  daysOnMarket: number | null,
  priceReductions: number | null,
  notes: string | null,
  source: string | null
): number {
  let score = 5

  // Days on market
  if (daysOnMarket && daysOnMarket > 60) score += 2
  if (daysOnMarket && daysOnMarket > 90) score += 1

  // Price reductions
  if (priceReductions) {
    score += Math.min(priceReductions, 3)
  }

  // Keywords in notes
  const keywords = [
    'estate',
    'probate',
    'inherited',
    'divorce',
    'relocation',
    'must sell',
    'as-is',
    'motivated',
    'price reduced',
    'cash only',
    'vacant',
    'behind on taxes',
    'foreclosure',
  ]

  if (notes) {
    const lowerNotes = notes.toLowerCase()
    keywords.forEach((keyword) => {
      if (lowerNotes.includes(keyword)) score += 1
    })
  }

  // Source
  if (source === 'probate' || source === 'tax_delinquent') score += 1
  if (source === 'driving_for_dollars') score += 0.5

  return Math.min(Math.round(score), 10)
}

export function getMotivationColor(score: number | null): string {
  if (!score) return 'bg-gray-600'
  if (score >= 7) return 'bg-green-600'
  if (score >= 4) return 'bg-yellow-600'
  return 'bg-red-600'
}
