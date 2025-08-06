/*
  # Lawyer Profiles and Professional Information

  1. New Tables
    - `lawyer_profiles` - Core lawyer information
    - `lawyer_practice_areas` - Many-to-many relationship for practice areas
    - `lawyer_education` - Educational background
    - `lawyer_certifications` - Professional certifications
    - `lawyer_verification` - Verification status and documents

  2. Security
    - Enable RLS with appropriate access controls
    - Lawyers can manage their own profiles
    - Public read access for verified lawyers

  3. Features
    - Professional verification workflow
    - Practice area expertise levels
    - Rating and review system integration
*/

-- Lawyer profiles table
CREATE TABLE IF NOT EXISTS lawyer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  lpc_number text UNIQUE,
  years_experience integer DEFAULT 0,
  firm_name text,
  firm_address text,
  position text,
  bio text,
  hourly_rate integer DEFAULT 0,
  consultation_fee integer DEFAULT 0,
  minimum_session_duration integer DEFAULT 60,
  rating numeric(3,2) DEFAULT 0.0,
  review_count integer DEFAULT 0,
  is_verified boolean DEFAULT false,
  is_available boolean DEFAULT false,
  location text,
  languages text[] DEFAULT '{}',
  specializations text[] DEFAULT '{}',
  sla_compliance integer DEFAULT 0,
  response_time integer DEFAULT 0, -- in minutes
  verification_status text DEFAULT 'pending',
  can_accept_clients boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_verification_status CHECK (verification_status IN ('pending', 'partial', 'verified', 'rejected')),
  CONSTRAINT valid_rating CHECK (rating >= 0 AND rating <= 5),
  CONSTRAINT valid_sla_compliance CHECK (sla_compliance >= 0 AND sla_compliance <= 100)
);

-- Lawyer practice areas junction table
CREATE TABLE IF NOT EXISTS lawyer_practice_areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  practice_area_id uuid NOT NULL REFERENCES practice_areas(id) ON DELETE CASCADE,
  expertise_level text DEFAULT 'intermediate',
  years_experience integer DEFAULT 0,
  specialization_notes text,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_expertise_level CHECK (expertise_level IN ('beginner', 'intermediate', 'expert')),
  UNIQUE(lawyer_id, practice_area_id)
);

-- Lawyer education table
CREATE TABLE IF NOT EXISTS lawyer_education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  institution text NOT NULL,
  degree text NOT NULL,
  graduation_year integer NOT NULL,
  honors text,
  is_law_degree boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_graduation_year CHECK (graduation_year >= 1950 AND graduation_year <= EXTRACT(YEAR FROM now()))
);

-- Lawyer certifications table
CREATE TABLE IF NOT EXISTS lawyer_certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  certification_name text NOT NULL,
  issuing_organization text NOT NULL,
  issue_date date,
  expiry_date date,
  credential_id text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Lawyer verification documents
CREATE TABLE IF NOT EXISTS lawyer_verification_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  document_type text NOT NULL,
  file_name text NOT NULL,
  file_url text NOT NULL,
  file_size integer,
  mime_type text,
  status text DEFAULT 'pending',
  uploaded_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES user_profiles(id),
  review_notes text,
  
  CONSTRAINT valid_document_type CHECK (document_type IN (
    'lpc_certificate', 'id_document', 'qualification', 'certification',
    'malpractice_insurance', 'professional_headshot'
  )),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'approved', 'rejected'))
);

-- Bank details for payouts
CREATE TABLE IF NOT EXISTS lawyer_bank_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid UNIQUE NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  account_holder text NOT NULL,
  bank_name text NOT NULL,
  account_number text NOT NULL,
  branch_code text NOT NULL,
  account_type text DEFAULT 'checking',
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE lawyer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_practice_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_bank_details ENABLE ROW LEVEL SECURITY;

-- RLS Policies for lawyer_profiles
CREATE POLICY "Verified lawyers are publicly readable"
  ON lawyer_profiles
  FOR SELECT
  TO authenticated, anon
  USING (is_verified = true AND is_available = true);

CREATE POLICY "Lawyers can manage own profile"
  ON lawyer_profiles
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can manage all lawyer profiles"
  ON lawyer_profiles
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

-- RLS Policies for lawyer_practice_areas
CREATE POLICY "Practice areas are publicly readable for verified lawyers"
  ON lawyer_practice_areas
  FOR SELECT
  TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.is_verified = true
    )
  );

CREATE POLICY "Lawyers can manage own practice areas"
  ON lawyer_practice_areas
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for lawyer_education
CREATE POLICY "Education is publicly readable for verified lawyers"
  ON lawyer_education
  FOR SELECT
  TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.is_verified = true
    )
  );

CREATE POLICY "Lawyers can manage own education"
  ON lawyer_education
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for lawyer_certifications
CREATE POLICY "Certifications are publicly readable for verified lawyers"
  ON lawyer_certifications
  FOR SELECT
  TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.is_verified = true
    )
  );

CREATE POLICY "Lawyers can manage own certifications"
  ON lawyer_certifications
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for verification documents (restricted access)
CREATE POLICY "Lawyers can manage own verification documents"
  ON lawyer_verification_documents
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all verification documents"
  ON lawyer_verification_documents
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

-- RLS Policies for bank details (private)
CREATE POLICY "Lawyers can manage own bank details"
  ON lawyer_bank_details
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- Updated at triggers
CREATE TRIGGER update_lawyer_profiles_updated_at
  BEFORE UPDATE ON lawyer_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lawyer_bank_details_updated_at
  BEFORE UPDATE ON lawyer_bank_details
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to get lawyer with practice areas
CREATE OR REPLACE FUNCTION get_lawyer_with_details(lawyer_user_id uuid)
RETURNS json AS $$
DECLARE
  lawyer_data json;
BEGIN
  SELECT json_build_object(
    'profile', row_to_json(lp.*),
    'practice_areas', COALESCE(practice_areas.areas, '[]'::json),
    'education', COALESCE(education.degrees, '[]'::json),
    'certifications', COALESCE(certs.certifications, '[]'::json)
  ) INTO lawyer_data
  FROM lawyer_profiles lp
  LEFT JOIN (
    SELECT 
      lpa.lawyer_id,
      json_agg(json_build_object(
        'id', pa.id,
        'name', pa.name,
        'description', pa.description,
        'expertise_level', lpa.expertise_level,
        'years_experience', lpa.years_experience,
        'is_primary', lpa.is_primary
      )) as areas
    FROM lawyer_practice_areas lpa
    JOIN practice_areas pa ON pa.id = lpa.practice_area_id
    WHERE pa.is_active = true
    GROUP BY lpa.lawyer_id
  ) practice_areas ON practice_areas.lawyer_id = lp.id
  LEFT JOIN (
    SELECT 
      le.lawyer_id,
      json_agg(json_build_object(
        'institution', le.institution,
        'degree', le.degree,
        'graduation_year', le.graduation_year,
        'honors', le.honors,
        'is_law_degree', le.is_law_degree
      )) as degrees
    FROM lawyer_education le
    GROUP BY le.lawyer_id
  ) education ON education.lawyer_id = lp.id
  LEFT JOIN (
    SELECT 
      lc.lawyer_id,
      json_agg(json_build_object(
        'certification_name', lc.certification_name,
        'issuing_organization', lc.issuing_organization,
        'issue_date', lc.issue_date,
        'expiry_date', lc.expiry_date
      )) as certifications
    FROM lawyer_certifications lc
    WHERE lc.is_active = true
    GROUP BY lc.lawyer_id
  ) certs ON certs.lawyer_id = lp.id
  WHERE lp.user_id = lawyer_user_id;
  
  RETURN lawyer_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;