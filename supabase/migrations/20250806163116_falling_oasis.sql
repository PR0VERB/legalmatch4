/*
  # Consultations and Legal Queries

  1. New Tables
    - `legal_queries` - Client legal intake and AI matching
    - `consultations` - Scheduled consultations between clients and lawyers
    - `consultation_notes` - Private notes for consultations
    - `lawyer_availability` - Lawyer availability schedules

  2. Security
    - Enable RLS with participant-based access
    - Secure consultation data

  3. Features
    - AI matching confidence scores
    - Consultation lifecycle management
    - Availability scheduling
*/

-- Legal queries (intake forms)
CREATE TABLE IF NOT EXISTS legal_queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  description text NOT NULL,
  practice_area_id uuid REFERENCES practice_areas(id),
  urgency text DEFAULT 'medium',
  budget_min integer,
  budget_max integer,
  preferred_contact_method text DEFAULT 'email',
  additional_info text,
  ai_confidence numeric(3,2) DEFAULT 0.0,
  status text DEFAULT 'pending',
  matched_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_urgency CHECK (urgency IN ('low', 'medium', 'high')),
  CONSTRAINT valid_contact_method CHECK (preferred_contact_method IN ('email', 'phone', 'chat')),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'matched', 'completed', 'cancelled')),
  CONSTRAINT valid_budget CHECK (budget_min IS NULL OR budget_max IS NULL OR budget_min <= budget_max),
  CONSTRAINT valid_confidence CHECK (ai_confidence >= 0 AND ai_confidence <= 1)
);

-- Consultations table
CREATE TABLE IF NOT EXISTS consultations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  query_id uuid REFERENCES legal_queries(id),
  scheduled_at timestamptz NOT NULL,
  duration integer DEFAULT 60, -- in minutes
  status text DEFAULT 'scheduled',
  meeting_type text DEFAULT 'virtual',
  meeting_link text,
  location_address text,
  notes text,
  private_notes text, -- Only visible to lawyer
  fee numeric(10,2) NOT NULL,
  payment_status text DEFAULT 'pending',
  payment_id uuid,
  cancellation_reason text,
  cancelled_by uuid REFERENCES user_profiles(id),
  cancelled_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_status CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'no_show')),
  CONSTRAINT valid_meeting_type CHECK (meeting_type IN ('virtual', 'in_person', 'phone')),
  CONSTRAINT valid_payment_status CHECK (payment_status IN ('pending', 'paid', 'refunded', 'failed')),
  CONSTRAINT valid_duration CHECK (duration > 0 AND duration <= 480), -- Max 8 hours
  CONSTRAINT valid_fee CHECK (fee >= 0)
);

-- Consultation notes (separate for better organization)
CREATE TABLE IF NOT EXISTS consultation_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id uuid NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES user_profiles(id),
  content text NOT NULL,
  is_private boolean DEFAULT false, -- Private to lawyer only
  note_type text DEFAULT 'general',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_note_type CHECK (note_type IN ('general', 'follow_up', 'billing', 'legal_advice'))
);

-- Lawyer availability schedules
CREATE TABLE IF NOT EXISTS lawyer_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  day_of_week integer, -- 0-6 (Sunday-Saturday) for recurring
  specific_date date, -- For one-time availability
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_recurring boolean DEFAULT true,
  hourly_rate integer, -- Override default rate
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_day_of_week CHECK (day_of_week IS NULL OR (day_of_week >= 0 AND day_of_week <= 6)),
  CONSTRAINT valid_time_range CHECK (start_time < end_time),
  CONSTRAINT availability_type_check CHECK (
    (is_recurring = true AND day_of_week IS NOT NULL AND specific_date IS NULL) OR
    (is_recurring = false AND specific_date IS NOT NULL AND day_of_week IS NULL)
  )
);

-- Calendar events for lawyers
CREATE TABLE IF NOT EXISTS lawyer_calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  consultation_id uuid REFERENCES consultations(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  event_type text DEFAULT 'consultation',
  is_available boolean DEFAULT false, -- True for availability blocks
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_event_type CHECK (event_type IN ('consultation', 'availability', 'blocked', 'personal')),
  CONSTRAINT valid_time_range CHECK (start_time < end_time)
);

-- Enable RLS
ALTER TABLE legal_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultation_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_calendar_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for legal_queries
CREATE POLICY "Users can manage own legal queries"
  ON legal_queries
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Lawyers can read matched queries"
  ON legal_queries
  FOR SELECT
  TO authenticated
  USING (
    status = 'matched' AND
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'LAWYER' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for consultations
CREATE POLICY "Consultation participants can access consultations"
  ON consultations
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

CREATE POLICY "Clients can create consultations"
  ON consultations
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Lawyers can update their consultations"
  ON consultations
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for consultation_notes
CREATE POLICY "Consultation participants can read notes"
  ON consultation_notes
  FOR SELECT
  TO authenticated
  USING (
    (is_private = false) OR
    (author_id = auth.uid()) OR
    EXISTS (
      SELECT 1 FROM consultations c
      JOIN lawyer_profiles lp ON lp.id = c.lawyer_id
      WHERE c.id = consultation_id 
      AND (c.user_id = auth.uid() OR lp.user_id = auth.uid())
    )
  );

CREATE POLICY "Consultation participants can add notes"
  ON consultation_notes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    author_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM consultations c
      JOIN lawyer_profiles lp ON lp.id = c.lawyer_id
      WHERE c.id = consultation_id 
      AND (c.user_id = auth.uid() OR lp.user_id = auth.uid())
    )
  );

-- RLS Policies for lawyer_availability
CREATE POLICY "Lawyer availability is publicly readable"
  ON lawyer_availability
  FOR SELECT
  TO authenticated, anon
  USING (
    is_active = true AND
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.is_verified = true 
      AND lp.is_available = true
    )
  );

CREATE POLICY "Lawyers can manage own availability"
  ON lawyer_availability
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for calendar events
CREATE POLICY "Lawyers can manage own calendar events"
  ON lawyer_calendar_events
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
CREATE TRIGGER update_legal_queries_updated_at
  BEFORE UPDATE ON legal_queries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_consultations_updated_at
  BEFORE UPDATE ON consultations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_consultation_notes_updated_at
  BEFORE UPDATE ON consultation_notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to book consultation
CREATE OR REPLACE FUNCTION book_consultation(
  p_lawyer_id uuid,
  p_scheduled_at timestamptz,
  p_duration integer,
  p_meeting_type text,
  p_notes text DEFAULT NULL
)
RETURNS uuid AS $$
DECLARE
  consultation_id uuid;
  lawyer_fee numeric(10,2);
BEGIN
  -- Get lawyer's consultation fee
  SELECT consultation_fee INTO lawyer_fee
  FROM lawyer_profiles
  WHERE id = p_lawyer_id AND is_verified = true AND is_available = true;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Lawyer not available for consultations';
  END IF;
  
  -- Check for scheduling conflicts
  IF EXISTS (
    SELECT 1 FROM consultations
    WHERE lawyer_id = p_lawyer_id
    AND status IN ('scheduled', 'in_progress')
    AND (
      (scheduled_at <= p_scheduled_at AND scheduled_at + (duration || ' minutes')::interval > p_scheduled_at) OR
      (p_scheduled_at <= scheduled_at AND p_scheduled_at + (p_duration || ' minutes')::interval > scheduled_at)
    )
  ) THEN
    RAISE EXCEPTION 'Time slot is not available';
  END IF;
  
  -- Create consultation
  INSERT INTO consultations (
    user_id, lawyer_id, scheduled_at, duration, meeting_type, notes, fee
  ) VALUES (
    auth.uid(), p_lawyer_id, p_scheduled_at, p_duration, p_meeting_type, p_notes, lawyer_fee
  ) RETURNING id INTO consultation_id;
  
  RETURN consultation_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;