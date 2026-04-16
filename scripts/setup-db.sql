-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT NOT NULL,
  city TEXT,
  state TEXT,
  zip TEXT,
  lat DECIMAL(10, 8),
  lng DECIMAL(11, 8),
  owner_name TEXT,
  owner_phone TEXT,
  owner_email TEXT,
  source TEXT CHECK (source IN ('zillow', 'redfin', 'probate', 'tax_delinquent', 'facebook', 'driving_for_dollars', 'agent', 'craigslist', 'other')),
  list_price DECIMAL(12, 2),
  arv_estimate DECIMAL(12, 2),
  arv_confidence TEXT CHECK (arv_confidence IN ('high', 'medium', 'low')),
  repairs_estimate DECIMAL(12, 2),
  repair_line_items JSONB,
  mao DECIMAL(12, 2),
  assignment_fee DECIMAL(12, 2),
  motivation_score INTEGER CHECK (motivation_score >= 1 AND motivation_score <= 10),
  days_on_market INTEGER,
  price_reductions INTEGER,
  listing_keywords TEXT[],
  deal_type TEXT CHECK (deal_type IN ('wholesale', 'creative_finance', 'keep', 'pass', 'unsure')),
  stage TEXT CHECK (stage IN ('new', 'contacted', 'responded', 'analyzing', 'offer_sent', 'under_contract', 'closed', 'dead')),
  notes TEXT,
  follow_up_date TIMESTAMP WITH TIME ZONE,
  last_contact_date TIMESTAMP WITH TIME ZONE,
  year_built INTEGER,
  sqft INTEGER,
  beds INTEGER,
  baths INTEGER,
  comp_data JSONB,
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

-- Create agents table
CREATE TABLE IF NOT EXISTS agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  market TEXT,
  specialties TEXT[],
  last_contact_date TIMESTAMP WITH TIME ZONE,
  next_follow_up TIMESTAMP WITH TIME ZONE,
  deals_sent INTEGER DEFAULT 0,
  notes TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

-- Create follow_ups table
CREATE TABLE IF NOT EXISTS follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  day_number INTEGER NOT NULL,
  status TEXT CHECK (status IN ('pending', 'completed', 'skipped')),
  notes TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id),
  rentcast_api_key TEXT,
  anthropic_api_key TEXT,
  google_maps_api_key TEXT,
  assignment_fee_default DECIMAL(12, 2) DEFAULT 8000,
  arv_margin_pct INTEGER DEFAULT 70,
  markets TEXT[] DEFAULT ARRAY['Birmingham AL', 'Jonesboro AR', 'Memphis TN']
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for leads
CREATE POLICY "Users can view their own leads" ON leads
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can insert their own leads" ON leads
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own leads" ON leads
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own leads" ON leads
  FOR DELETE USING (auth.uid() = created_by);

-- Create RLS policies for agents
CREATE POLICY "Users can view their own agents" ON agents
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can insert their own agents" ON agents
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own agents" ON agents
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own agents" ON agents
  FOR DELETE USING (auth.uid() = created_by);

-- Create RLS policies for follow_ups
CREATE POLICY "Users can view their own follow_ups" ON follow_ups
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can insert their own follow_ups" ON follow_ups
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own follow_ups" ON follow_ups
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own follow_ups" ON follow_ups
  FOR DELETE USING (auth.uid() = created_by);

-- Create RLS policies for settings
CREATE POLICY "Users can view their own settings" ON settings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own settings" ON settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings" ON settings
  FOR UPDATE USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_leads_created_by ON leads(created_by);
CREATE INDEX idx_leads_stage ON leads(stage);
CREATE INDEX idx_leads_follow_up_date ON leads(follow_up_date);
CREATE INDEX idx_agents_created_by ON agents(created_by);
CREATE INDEX idx_follow_ups_lead_id ON follow_ups(lead_id);
CREATE INDEX idx_follow_ups_created_by ON follow_ups(created_by);
