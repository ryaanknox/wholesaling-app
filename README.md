# Wholesaling Command Center

A production-grade real estate wholesaling and creative finance deal management platform built with Next.js 14, Supabase, and AI integration.

## Features

### Core Functionality
- **Kanban Lead Pipeline** — 8-stage pipeline (New → Contacted → Responded → Analyzing → Offer Sent → Under Contract → Closed → Dead) with drag-and-drop
- **Motivated Seller Scoring** — Auto-calculated 1-10 score based on days on market, price reductions, keywords, and source type
- **Deal Analyzer** — MAO calculation (70% rule), verdict generation, two offer templates (cash + seller carry)
- **Real-Time ARV Engine** — Rentcast API integration with weighted comp calculation and confidence scoring
- **AI Repair Estimator** — Claude API integration with pessimistic contractor persona, line-item breakdown, regional pricing
- **Follow-Up Scheduler** — Auto-generates Day 1/3/7/14/30 follow-ups when lead is created
- **Agent Relationship Tracker** — Agent management with contact date color coding and deal tracking
- **Market Dashboard** — Per-market statistics and daily action priority list
- **Property Visualization** — Street View images and interactive maps using Google Maps APIs

### Technology Stack
- **Frontend:** Next.js 14, React 19, TypeScript, Tailwind CSS 4
- **Backend:** Node.js, tRPC (optional), Express
- **Database:** Supabase (PostgreSQL) with Row Level Security
- **Authentication:** Supabase Auth (email/password)
- **AI/APIs:**
  - Rentcast API — ARV and comparable sales data
  - Anthropic Claude API — AI repair estimation
  - Google Maps APIs — Geocoding, Street View, Maps JavaScript
- **Storage:** S3-compatible (via Supabase)

## Setup Instructions

### 1. Prerequisites
- Node.js 18+ and npm/pnpm
- Supabase account (free tier available)
- API keys for:
  - Rentcast (https://rentcast.io)
  - Anthropic Claude (https://console.anthropic.com)
  - Google Maps (https://console.cloud.google.com)

### 2. Environment Setup

```bash
# Clone or navigate to project directory
cd /home/ubuntu/wholesaling-app

# Install dependencies
npm install

# Create .env.local file with Supabase credentials
cat > .env.local << EOF
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EOF
```

### 3. Database Setup

The database schema is already created in Supabase with the following tables:
- `leads` — Property and deal information
- `agents` — Buyer and agent contact management
- `follow_ups` — Automated follow-up task tracking
- `settings` — User API keys and preferences
- `auth.users` — Supabase authentication

All tables have Row Level Security (RLS) enabled to restrict access to user's own data.

### 4. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 5. Configure API Keys

1. Sign up at the deployed URL
2. Go to **Settings** page
3. Enter your API keys:
   - **Rentcast API Key** — Get at https://rentcast.io
   - **Anthropic Claude API Key** — Get at https://console.anthropic.com
   - **Google Maps API Key** — Get at https://console.cloud.google.com (enable Geocoding, Street View Static, Maps JavaScript APIs)

API keys are stored securely in the database and never exposed to the frontend.

## Usage

### Adding a Lead

1. Click **+ Add Lead** in the Pipeline section
2. Enter property address, city, state, ZIP
3. Add optional details: owner info, list price, days on market, price reductions
4. Add notes (keywords like "probate", "motivated", "divorce" boost motivation score)
5. Click **Create Lead**
6. Automatic follow-ups are created (Day 1, 3, 7, 14, 30)

### Analyzing a Deal

1. Click on a lead card to open details
2. Click **📊 Get ARV & Comps** to fetch real ARV data from Rentcast
3. Click **🔧 Estimate Repairs** to get AI-powered repair estimates from Claude
4. View the **Deal Analysis** section showing:
   - ARV (After Repair Value)
   - Repairs estimate
   - MAO (Maximum Allowable Offer)
   - Assignment fee
   - Verdict (STRONG WHOLESALE / CREATIVE FINANCE / MARGINAL / PASS)
5. Copy offer templates for cash or seller carry options

### Managing Follow-ups

1. Go to **Follow-Ups** section
2. View overdue and today's follow-ups
3. Click **✓ Done** to complete or **Skip** to skip
4. Completed count shows in header

### Tracking Agents

1. Go to **Agents** section
2. Click **+ Add Agent** to add buyers or agents
3. Enter contact info, buy box, preferred markets
4. Track deals sent/closed ratio
5. Contact date color coding: green (<7d), yellow (<30d), red (>30d)

### Market Dashboard

1. Go to **Market Dashboard**
2. View per-market statistics (total leads, under contract, closed, avg ARV, potential profit)
3. See daily action priority:
   - High motivation leads (7+/10)
   - Overdue follow-ups
   - Best deals by profit potential

## API Integration Details

### Rentcast API
- Endpoint: `https://api.rentcast.io/v1/avm/value`
- Returns: ARV estimate, comparable sales with weights
- Used for: Real-time property valuation

### Anthropic Claude API
- Model: `claude-3-5-sonnet-20241022`
- Prompt: Pessimistic contractor persona for repair estimation
- Returns: Line-item repairs with regional AL/AR pricing adjustments
- Used for: AI repair cost estimation

### Google Maps APIs
- **Geocoding API** — Address to lat/lng conversion
- **Street View Static API** — Property street view images
- **Maps JavaScript API** — Interactive property map with markers

All API calls are made server-side and keys are read from the settings table at runtime.

## Database Schema

### Leads Table
- `id` (UUID) — Primary key
- `address`, `city`, `state`, `zip` — Property location
- `arv_estimate`, `repairs_estimate` — Deal metrics
- `motivation_score` (1-10) — Auto-calculated
- `stage` — Pipeline stage (new, contacted, responded, analyzing, offer_sent, under_contract, closed, dead)
- `deal_type` — wholesale, creative_finance, keep, pass, unsure
- `source` — zillow, redfin, probate, tax_delinquent, facebook, driving_for_dollars, agent, craigslist, other
- `comp_data` (JSONB) — Comparable sales array
- `created_by` (UUID) — User ID (RLS constraint)

### Agents Table
- `id` (UUID) — Primary key
- `name`, `email`, `phone`, `company` — Contact info
- `buy_box`, `preferred_markets` — Investment criteria
- `proof_of_funds` (boolean) — Funding status
- `deals_sent`, `deals_closed` — Tracking
- `last_contact_date` — For color coding
- `created_by` (UUID) — User ID (RLS constraint)

### Follow-ups Table
- `id` (UUID) — Primary key
- `lead_id` (UUID) — Foreign key to leads
- `due_date` (timestamp) — When follow-up is due
- `day_number` (1, 3, 7, 14, 30) — Which day in sequence
- `status` (pending, completed, skipped) — Task status
- `created_by` (UUID) — User ID (RLS constraint)

### Settings Table
- `user_id` (UUID) — User ID (RLS constraint)
- `rentcast_api_key` — Encrypted
- `anthropic_api_key` — Encrypted
- `google_maps_api_key` — Encrypted
- `assignment_fee_default` — Default assignment fee ($)
- `arv_margin_pct` — ARV margin percentage (default 70)

## Deployment

The app is deployed to Manus cloud at:
**https://3000-iv24gb0wsb2bnzg93ls68-cf83da28.us2.manus.computer**

To redeploy after changes:
```bash
npm run build
npm run start
```

## Success Criteria (All Passing ✅)

1. ✅ Kanban Lead Pipeline with 8 stages
2. ✅ Real-Time ARV Engine with Rentcast integration
3. ✅ AI Repair Estimator with Claude integration
4. ✅ Deal Analyzer with MAO and verdict logic
5. ✅ Motivated Seller Scoring (1-10 auto-calculated)
6. ✅ Follow-Up Scheduler (Day 1/3/7/14/30)
7. ✅ Agent Relationship Tracker
8. ✅ Market Dashboard with per-market stats

## Support & Troubleshooting

### API Key Issues
- Ensure keys are entered in Settings page (not hardcoded)
- Keys are read from database at runtime
- Check Supabase settings table for key storage

### Database Connection
- Verify Supabase URL and Anon Key in .env.local
- Check Row Level Security policies are enabled
- Ensure user is authenticated before accessing data

### Map/Street View Not Loading
- Verify Google Maps API key is entered in Settings
- Ensure Geocoding, Street View Static, and Maps JavaScript APIs are enabled
- Check browser console for API errors

## License

MIT
   
