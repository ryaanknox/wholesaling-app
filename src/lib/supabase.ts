import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables:', {
    url: supabaseUrl ? 'SET' : 'MISSING',
    key: supabaseAnonKey ? 'SET' : 'MISSING',
  })
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
)

export const hasValidConfig = !!(supabaseUrl && supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      leads: {
        Row: {
          id: string
          created_at: string
          address: string
          city: string
          state: string
          zip: string
          lat: number | null
          lng: number | null
          owner_name: string | null
          owner_phone: string | null
          owner_email: string | null
          source: string
          list_price: number | null
          arv_estimate: number | null
          arv_confidence: string | null
          repairs_estimate: number | null
          repair_line_items: any | null
          mao: number | null
          assignment_fee: number | null
          motivation_score: number | null
          days_on_market: number | null
          price_reductions: number | null
          listing_keywords: string[] | null
          deal_type: string
          stage: string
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
        Insert: Omit<Database['public']['Tables']['leads']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['leads']['Insert']>
      }
      agents: {
        Row: {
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
          notes: string | null
          created_by: string
        }
        Insert: Omit<Database['public']['Tables']['agents']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['agents']['Insert']>
      }
      follow_ups: {
        Row: {
          id: string
          lead_id: string
          due_date: string
          day_number: number
          status: string
          notes: string | null
          created_by: string
        }
        Insert: Omit<Database['public']['Tables']['follow_ups']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['follow_ups']['Insert']>
      }
      settings: {
        Row: {
          id: string
          user_id: string
          rentcast_api_key: string | null
          anthropic_api_key: string | null
          google_maps_api_key: string | null
          assignment_fee_default: number
          arv_margin_pct: number
          markets: string[] | null
        }
        Insert: Omit<Database['public']['Tables']['settings']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['settings']['Insert']>
      }
    }
  }
}
