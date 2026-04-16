export type Lead = {
  id: string
  created_at: string
  address: string
  city: string | null
  state: string | null
  zip: string | null
  lat: number | null
  lng: number | null
  owner_name: string | null
  owner_phone: string | null
  owner_email: string | null
  source: 'zillow' | 'redfin' | 'probate' | 'tax_delinquent' | 'facebook' | 'driving_for_dollars' | 'agent' | 'craigslist' | 'other'
  list_price: number | null
  arv_estimate: number | null
  arv_confidence: 'high' | 'medium' | 'low' | null
  repairs_estimate: number | null
  repair_line_items: any | null
  mao: number | null
  assignment_fee: number | null
  motivation_score: number | null
  days_on_market: number | null
  price_reductions: number | null
  listing_keywords: string[] | null
  deal_type: 'wholesale' | 'creative_finance' | 'keep' | 'pass' | 'unsure'
  stage: 'new' | 'contacted' | 'responded' | 'analyzing' | 'offer_sent' | 'under_contract' | 'closed' | 'dead'
  notes: string | null
  follow_up_date: string | null
  last_contact_date: string | null
  year_built: number | null
  sqft: number | null
  beds: number | null
  baths: number | null
  comp_data: any | null
  created_by: string
}

export type Agent = {
  id: string
  created_at: string
  name: string
  phone: string | null
  email: string | null
  market: string | null
  specialties: string[] | null
  last_contact_date: string | null
  next_follow_up: string | null
  deals_sent: number | null
  deals_closed: number | null
  notes: string | null
  buy_box: string | null
  preferred_markets: string[] | null
  proof_of_funds: boolean | null
  created_by: string
}

export type FollowUp = {
  id: string
  lead_id: string
  due_date: string
  day_number: number
  status: 'pending' | 'completed' | 'skipped'
  notes: string | null
  created_by: string
}

export type Settings = {
  id: string
  user_id: string
  rentcast_api_key: string | null
  anthropic_api_key: string | null
  google_maps_api_key: string | null
  assignment_fee_default: number
  arv_margin_pct: number
  markets: string[] | null
}
