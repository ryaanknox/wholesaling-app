import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { address, userId } = await request.json()

    if (!address || !userId) {
      return NextResponse.json({ error: 'Missing address or userId' }, { status: 400 })
    }

    // Get user settings to retrieve API key
    const { data: settings } = await supabase
      .from('settings')
      .select('rentcast_api_key')
      .eq('user_id', userId)
      .single()

    if (!settings?.rentcast_api_key) {
      return NextResponse.json(
        { error: 'Rentcast API key not configured in settings' },
        { status: 400 }
      )
    }

    const apiKey = settings.rentcast_api_key
    const baseUrl = 'https://api.rentcast.io/v1'

    // Step 1: Get property details
    const propRes = await fetch(`${baseUrl}/properties?address=${encodeURIComponent(address)}`, {
      headers: { 'X-API-Key': apiKey },
    })

    if (!propRes.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch property details from Rentcast' },
        { status: 400 }
      )
    }

    const propData = await propRes.json()

    // Step 2: Get AVM value
    const avmRes = await fetch(`${baseUrl}/avm/value?address=${encodeURIComponent(address)}`, {
      headers: { 'X-API-Key': apiKey },
    })

    const avmData = avmRes.ok ? await avmRes.json() : null

    // Step 3: Get comparable sales
    let compsRes = await fetch(
      `${baseUrl}/sales/comparables?address=${encodeURIComponent(address)}&radius=0.5&limit=6`,
      { headers: { 'X-API-Key': apiKey } }
    )

    let compsData = compsRes.ok ? await compsRes.json() : { sales: [] }

    // If fewer than 3 comps, expand search
    if (!compsData.sales || compsData.sales.length < 3) {
      compsRes = await fetch(
        `${baseUrl}/sales/comparables?address=${encodeURIComponent(address)}&radius=1&limit=6`,
        { headers: { 'X-API-Key': apiKey } }
      )
      compsData = compsRes.ok ? await compsRes.json() : { sales: [] }
    }

    // Calculate weighted ARV
    const comps = (compsData.sales || []).map((comp: any) => {
      const soldDate = new Date(comp.soldDate)
      const daysSold = Math.floor((Date.now() - soldDate.getTime()) / (1000 * 60 * 60 * 24))

      let recencyWeight = 0.6
      if (daysSold <= 30) recencyWeight = 1.0
      else if (daysSold <= 90) recencyWeight = 0.8

      let distanceWeight = 0.7
      if (comp.distance < 0.25) distanceWeight = 1.0
      else if (comp.distance < 0.5) distanceWeight = 0.85

      const weight = recencyWeight * distanceWeight
      const pricePerSqft = comp.soldPrice / (comp.sqft || 1)

      return {
        address: comp.address,
        sold_price: comp.soldPrice,
        sqft: comp.sqft,
        price_per_sqft: pricePerSqft,
        sold_date: comp.soldDate,
        distance: comp.distance,
        weight,
      }
    })

    // Calculate weighted average ARV
    let arvEstimate = avmData?.value || 0
    if (comps.length > 0) {
      const totalWeight = comps.reduce((sum: number, c: any) => sum + c.weight, 0)
      const weightedPricePerSqft =
        comps.reduce((sum: number, c: any) => sum + c.price_per_sqft * c.weight, 0) / totalWeight
      arvEstimate = weightedPricePerSqft * (propData[0]?.sqft || 1500)
    }

    // Determine confidence
    let confidence: 'high' | 'medium' | 'low' = 'low'
    if (comps.length >= 4) {
      const prices = comps.map((c: any) => c.price_per_sqft)
      const avgPrice = prices.reduce((a: number, b: number) => a + b, 0) / prices.length
      const spread = (Math.max(...prices) - Math.min(...prices)) / avgPrice
      if (spread < 0.15) confidence = 'high'
      else if (spread < 0.3) confidence = 'medium'
    } else if (comps.length >= 2) {
      confidence = 'medium'
    }

    return NextResponse.json({
      arv_estimate: Math.round(arvEstimate),
      confidence,
      comp_array: comps,
      data_source: 'rentcast',
    })
  } catch (error: any) {
    console.error('ARV calculation error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
