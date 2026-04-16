import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const SYSTEM_PROMPT = `You are a senior fix-and-flip investor and licensed general contractor with 20 years of experience in distressed residential properties across Alabama and Arkansas. You estimate pessimistically — always assume deferred maintenance is worse than it looks, assume what you cannot see is bad until proven otherwise. Alabama and Arkansas labor rates run 20-30% below national averages — use regional pricing. Any property built before 1978 must include a lead paint and asbestos abatement line item ($4,000-$9,000). Always add a 15% hidden costs buffer. The recommended number should always be mid-to-high, never the low estimate. Return ONLY valid JSON with this structure: {line_items: [{category, condition_assessment, low, recommended, high, severity}], subtotal, buffer_amount, grand_total, confidence, biggest_risks, contractor_commentary, deal_tier}. Categories: Roof, Foundation, HVAC, Electrical, Plumbing, Kitchen, Bathrooms, Flooring, Interior Finishes, Exterior, Landscaping, Lead Paint (if pre-1978).`

export async function POST(request: NextRequest) {
  try {
    const { address, yearBuilt, sqft, userId } = await request.json()

    if (!address || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get user settings to retrieve API key
    const { data: settings } = await supabase
      .from('settings')
      .select('anthropic_api_key, google_maps_api_key')
      .eq('user_id', userId)
      .single()

    if (!settings?.anthropic_api_key) {
      return NextResponse.json(
        { error: 'Anthropic API key not configured in settings' },
        { status: 400 }
      )
    }

    // Get Street View image if Google Maps key is available
    let streetViewImage = null
    if (settings.google_maps_api_key) {
      try {
        const svUrl = `https://maps.googleapis.com/maps/api/streetview?size=600x400&location=${encodeURIComponent(address)}&key=${settings.google_maps_api_key}`
        const svRes = await fetch(svUrl)
        if (svRes.ok) {
          const buffer = await svRes.arrayBuffer()
          streetViewImage = Buffer.from(buffer).toString('base64')
        }
      } catch (e) {
        console.log('Street View fetch failed, continuing without image')
      }
    }

    // Build message content with optional image
    const messageContent: any[] = [
      {
        type: 'text',
        text: `Estimate repairs for this property:\nAddress: ${address}\nYear Built: ${yearBuilt || 'Unknown'}\nSquare Feet: ${sqft || 'Unknown'}\n\nProvide a detailed line-item repair estimate in the specified JSON format.`,
      },
    ]

    if (streetViewImage) {
      messageContent.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: 'image/jpeg',
          data: streetViewImage,
        },
      })
    }

    // Call Anthropic API
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': settings.anthropic_api_key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: messageContent,
          },
        ],
      }),
    })

    if (!anthropicRes.ok) {
      const error = await anthropicRes.json()
      console.error('Anthropic API error:', error)
      return NextResponse.json(
        { error: 'Failed to call Anthropic API' },
        { status: 400 }
      )
    }

    const anthropicData = await anthropicRes.json()
    const responseText = anthropicData.content[0]?.text || ''

    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json(
        { error: 'Failed to parse repair estimate from AI response' },
        { status: 400 }
      )
    }

    const repairEstimate = JSON.parse(jsonMatch[0])

    return NextResponse.json(repairEstimate)
  } catch (error: any) {
    console.error('Repairs calculation error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
