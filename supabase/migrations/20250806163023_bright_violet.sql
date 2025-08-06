/*
  # Practice Areas and Legal Categories

  1. New Tables
    - `practice_areas` - Legal practice areas and specializations
    - `practice_area_categories` - Hierarchical categorization

  2. Security
    - Enable RLS with public read access
    - Admin-only write access

  3. Data
    - Seed with common practice areas
*/

-- Practice area categories for organization
CREATE TABLE IF NOT EXISTS practice_area_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  slug text UNIQUE NOT NULL,
  icon text,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Practice areas table
CREATE TABLE IF NOT EXISTS practice_areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text NOT NULL,
  slug text UNIQUE NOT NULL,
  category_id uuid REFERENCES practice_area_categories(id),
  icon text,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE practice_area_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_areas ENABLE ROW LEVEL SECURITY;

-- Public read access for practice areas
CREATE POLICY "Practice area categories are publicly readable"
  ON practice_area_categories
  FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

CREATE POLICY "Practice areas are publicly readable"
  ON practice_areas
  FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

-- Admin write access
CREATE POLICY "Admins can manage practice area categories"
  ON practice_area_categories
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'ADMIN' 
      AND ur.is_active = true
    )
  );

CREATE POLICY "Admins can manage practice areas"
  ON practice_areas
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'ADMIN' 
      AND ur.is_active = true
    )
  );

-- Updated at trigger
CREATE TRIGGER update_practice_areas_updated_at
  BEFORE UPDATE ON practice_areas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert practice area categories
INSERT INTO practice_area_categories (name, description, slug, icon, sort_order) VALUES
  ('Business Law', 'Corporate and commercial legal matters', 'business-law', '🏢', 1),
  ('Personal Law', 'Individual and family legal matters', 'personal-law', '👨‍👩‍👧‍👦', 2),
  ('Criminal Law', 'Criminal defense and prosecution', 'criminal-law', '⚖️', 3),
  ('Property Law', 'Real estate and property matters', 'property-law', '🏠', 4),
  ('Specialized Law', 'Specialized legal areas', 'specialized-law', '🎯', 5)
ON CONFLICT (slug) DO NOTHING;

-- Insert practice areas
INSERT INTO practice_areas (name, description, slug, category_id, sort_order) VALUES
  ('Corporate Law', 'Business formation, contracts, mergers and acquisitions', 'corporate-law', 
   (SELECT id FROM practice_area_categories WHERE slug = 'business-law'), 1),
  ('Family Law', 'Divorce, custody, adoption, domestic relations', 'family-law',
   (SELECT id FROM practice_area_categories WHERE slug = 'personal-law'), 1),
  ('Criminal Law', 'Criminal defense, DUI, white collar crime', 'criminal-law',
   (SELECT id FROM practice_area_categories WHERE slug = 'criminal-law'), 1),
  ('Personal Injury', 'Motor vehicle accidents, medical malpractice, slip and fall', 'personal-injury',
   (SELECT id FROM practice_area_categories WHERE slug = 'personal-law'), 2),
  ('Employment Law', 'Workplace disputes, discrimination, wrongful termination', 'employment-law',
   (SELECT id FROM practice_area_categories WHERE slug = 'business-law'), 2),
  ('Real Estate Law', 'Property transactions, landlord-tenant, zoning', 'real-estate-law',
   (SELECT id FROM practice_area_categories WHERE slug = 'property-law'), 1),
  ('Immigration Law', 'Visa applications, citizenship, deportation defense', 'immigration-law',
   (SELECT id FROM practice_area_categories WHERE slug = 'specialized-law'), 1),
  ('Intellectual Property', 'Patents, trademarks, copyrights, trade secrets', 'intellectual-property',
   (SELECT id FROM practice_area_categories WHERE slug = 'specialized-law'), 2),
  ('Tax Law', 'Tax planning, disputes, compliance', 'tax-law',
   (SELECT id FROM practice_area_categories WHERE slug = 'business-law'), 3),
  ('Estate Planning', 'Wills, trusts, probate, estate administration', 'estate-planning',
   (SELECT id FROM practice_area_categories WHERE slug = 'personal-law'), 3)
ON CONFLICT (slug) DO NOTHING;