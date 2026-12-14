-- OnMyNumber Database Schema
-- Run this in Supabase SQL Editor

-- Buildings table
CREATE TABLE IF NOT EXISTS buildings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building_number TEXT NOT NULL UNIQUE,
  building_name TEXT NOT NULL,
  makani_number TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  phone_number_normalized TEXT NOT NULL,
  area TEXT NOT NULL,
  city TEXT NOT NULL,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  photo_url TEXT,
  photos TEXT[] DEFAULT '{}',
  amenities TEXT[] DEFAULT '{}',
  building_rules TEXT,
  pm_name TEXT NOT NULL,
  pm_company TEXT NOT NULL,
  pm_whatsapp TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  qr_code_url TEXT,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Units table
CREATE TABLE IF NOT EXISTS units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  unit_number TEXT NOT NULL,
  type TEXT NOT NULL,
  rent_yearly INTEGER NOT NULL,
  available_from DATE NOT NULL,
  cheques TEXT NOT NULL,
  furnishing TEXT NOT NULL CHECK (furnishing IN ('Unfurnished', 'Furnished')),
  size_sqft INTEGER NOT NULL,
  floor INTEGER NOT NULL,
  tower_name TEXT,
  photos TEXT[] DEFAULT '{}',
  floor_plan_url TEXT,
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Reserved', 'Occupied')),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(building_id, unit_number)
);

ALTER TABLE units ADD COLUMN IF NOT EXISTS tower_name TEXT;

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  unit_id UUID REFERENCES units(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  move_in_date TEXT NOT NULL,
  budget TEXT NOT NULL,
  cheques_preferred TEXT NOT NULL,
  furnishing_preferred TEXT NOT NULL,
  occupants TEXT NOT NULL,
  viewing TEXT NOT NULL,
  message TEXT,
  whatsapp_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin OTPs table
CREATE TABLE IF NOT EXISTS admin_otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Building claims (public "suggest this building" form)
CREATE TABLE IF NOT EXISTS building_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building_number TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  proof TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_building_claims_number ON building_claims(building_number);
CREATE INDEX IF NOT EXISTS idx_building_claims_created_at ON building_claims(created_at DESC);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_buildings_building_number ON buildings(building_number);
CREATE INDEX IF NOT EXISTS idx_buildings_makani ON buildings(makani_number);
CREATE INDEX IF NOT EXISTS idx_buildings_phone_normalized ON buildings(phone_number_normalized);
CREATE INDEX IF NOT EXISTS idx_buildings_area_city ON buildings(area, city);
CREATE INDEX IF NOT EXISTS idx_units_building_id ON units(building_id);
CREATE INDEX IF NOT EXISTS idx_units_status ON units(status);
CREATE INDEX IF NOT EXISTS idx_leads_building_id ON leads(building_id);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_otps_email ON admin_otps(email);

-- RLS Policies (adjust as needed)
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE building_claims ENABLE ROW LEVEL SECURITY;

-- Public read access for buildings and units
CREATE POLICY "Public can view buildings" ON buildings FOR SELECT USING (true);
CREATE POLICY "Public can view units" ON units FOR SELECT USING (true);
CREATE POLICY "Public can insert leads" ON leads FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can submit building claims" ON building_claims FOR INSERT WITH CHECK (true);

-- Admin policies (using service role)
CREATE POLICY "Admin can manage buildings" ON buildings FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Admin can manage units" ON units FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Admin can view leads" ON leads FOR SELECT USING (auth.role() = 'service_role');
CREATE POLICY "Admin can manage OTPs" ON admin_otps FOR ALL USING (auth.role() = 'service_role');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_units_updated_at BEFORE UPDATE ON units
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();