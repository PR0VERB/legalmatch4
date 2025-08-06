/*
  # Lawyer Onboarding System

  1. New Tables
    - `onboarding_sessions` - Track onboarding progress
    - `onboarding_step_data` - Store data for each step
    - `onboarding_documents` - Document uploads during onboarding
    - `professional_references` - Professional references

  2. Security
    - Enable RLS with user-specific access
    - Secure document handling
    - Session management

  3. Features
    - 9-step onboarding process
    - Auto-save functionality
    - Document verification
    - Progress tracking
*/

-- Onboarding sessions table
CREATE TABLE IF NOT EXISTS onboarding_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  session_token text UNIQUE NOT NULL,
  current_step integer DEFAULT 1,
  total_steps integer DEFAULT 9,
  completed_steps integer[] DEFAULT '{}',
  status text DEFAULT 'in_progress',
  completion_percentage integer DEFAULT 0,
  terms_agreed boolean DEFAULT false,
  terms_agreed_at timestamptz,
  ip_address inet,
  user_agent text,
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  last_activity timestamptz DEFAULT now(),
  submitted_at timestamptz,
  approved_at timestamptz,
  rejected_at timestamptz,
  rejection_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_status CHECK (status IN ('in_progress', 'completed', 'submitted', 'approved', 'rejected', 'expired', 'abandoned')),
  CONSTRAINT valid_current_step CHECK (current_step >= 1 AND current_step <= total_steps),
  CONSTRAINT valid_completion_percentage CHECK (completion_percentage >= 0 AND completion_percentage <= 100)
);

-- Onboarding step data storage
CREATE TABLE IF NOT EXISTS onboarding_step_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES onboarding_sessions(id) ON DELETE CASCADE,
  step_number integer NOT NULL,
  step_name text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}',
  is_completed boolean DEFAULT false,
  is_valid boolean DEFAULT false,
  validation_errors jsonb DEFAULT '[]',
  auto_saved_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_step_number CHECK (step_number >= 1 AND step_number <= 9),
  UNIQUE(session_id, step_number)
);

-- Onboarding documents table
CREATE TABLE IF NOT EXISTS onboarding_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES onboarding_sessions(id) ON DELETE CASCADE,
  step_number integer NOT NULL,
  document_type text NOT NULL,
  file_upload_id uuid NOT NULL REFERENCES file_uploads(id) ON DELETE CASCADE,
  is_required boolean DEFAULT true,
  verification_status text DEFAULT 'pending',
  verified_at timestamptz,
  verified_by uuid REFERENCES user_profiles(id),
  verification_notes text,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_document_type CHECK (document_type IN (
    'bar_certificate', 'professional_license', 'malpractice_insurance',
    'law_degree', 'professional_headshot', 'resume_cv', 'office_photos',
    'additional_certifications', 'sample_work'
  )),
  CONSTRAINT valid_verification_status CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  CONSTRAINT valid_step_number CHECK (step_number >= 1 AND step_number <= 9)
);

-- Professional references table
CREATE TABLE IF NOT EXISTS professional_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES onboarding_sessions(id) ON DELETE CASCADE,
  name text NOT NULL,
  title text NOT NULL,
  organization text NOT NULL,
  email text NOT NULL,
  phone text,
  relationship text NOT NULL,
  years_known integer NOT NULL,
  reference_type text DEFAULT 'professional',
  contact_permission boolean DEFAULT false,
  contacted_at timestamptz,
  response_received boolean DEFAULT false,
  response_rating integer,
  response_comments text,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_reference_type CHECK (reference_type IN ('professional', 'academic', 'client', 'colleague')),
  CONSTRAINT valid_years_known CHECK (years_known >= 0 AND years_known <= 50),
  CONSTRAINT valid_response_rating CHECK (response_rating IS NULL OR (response_rating >= 1 AND response_rating <= 5))
);

-- Onboarding progress tracking
CREATE TABLE IF NOT EXISTS onboarding_progress_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES onboarding_sessions(id) ON DELETE CASCADE,
  step_number integer NOT NULL,
  action text NOT NULL,
  data jsonb DEFAULT '{}',
  ip_address inet,
  user_agent text,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_action CHECK (action IN ('step_started', 'step_completed', 'data_saved', 'document_uploaded', 'validation_failed'))
);

-- Enable RLS
ALTER TABLE onboarding_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_step_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE professional_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_progress_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for onboarding_sessions
CREATE POLICY "Users can manage own onboarding session"
  ON onboarding_sessions
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can read all onboarding sessions"
  ON onboarding_sessions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'ADMIN' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for onboarding_step_data
CREATE POLICY "Users can manage own step data"
  ON onboarding_step_data
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM onboarding_sessions os 
      WHERE os.id = session_id 
      AND os.user_id = auth.uid()
    )
  );

-- RLS Policies for onboarding_documents
CREATE POLICY "Users can manage own onboarding documents"
  ON onboarding_documents
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM onboarding_sessions os 
      WHERE os.id = session_id 
      AND os.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can review onboarding documents"
  ON onboarding_documents
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'ADMIN' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for professional_references
CREATE POLICY "Users can manage own references"
  ON professional_references
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM onboarding_sessions os 
      WHERE os.id = session_id 
      AND os.user_id = auth.uid()
    )
  );

-- RLS Policies for notifications
CREATE POLICY "Users can read own notifications"
  ON notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for notification_preferences
CREATE POLICY "Users can manage own notification preferences"
  ON notification_preferences
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

-- Updated at triggers
CREATE TRIGGER update_onboarding_sessions_updated_at
  BEFORE UPDATE ON onboarding_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_onboarding_step_data_updated_at
  BEFORE UPDATE ON onboarding_step_data
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_email_templates_updated_at
  BEFORE UPDATE ON email_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to start onboarding session
CREATE OR REPLACE FUNCTION start_onboarding_session(p_terms_agreed boolean)
RETURNS uuid AS $$
DECLARE
  session_id uuid;
  session_token text;
BEGIN
  -- Generate session token
  session_token := encode(gen_random_bytes(32), 'base64');
  
  -- Create or update session
  INSERT INTO onboarding_sessions (user_id, session_token, terms_agreed, terms_agreed_at)
  VALUES (auth.uid(), session_token, p_terms_agreed, CASE WHEN p_terms_agreed THEN now() ELSE NULL END)
  ON CONFLICT (user_id) DO UPDATE SET
    session_token = EXCLUDED.session_token,
    terms_agreed = EXCLUDED.terms_agreed,
    terms_agreed_at = EXCLUDED.terms_agreed_at,
    status = 'in_progress',
    last_activity = now(),
    updated_at = now()
  RETURNING id INTO session_id;
  
  -- Log the action
  INSERT INTO onboarding_progress_log (session_id, step_number, action, data)
  VALUES (session_id, 1, 'step_started', json_build_object('terms_agreed', p_terms_agreed));
  
  RETURN session_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to save step data
CREATE OR REPLACE FUNCTION save_onboarding_step_data(
  p_session_token text,
  p_step_number integer,
  p_step_name text,
  p_data jsonb
)
RETURNS jsonb AS $$
DECLARE
  session_record onboarding_sessions%ROWTYPE;
  validation_result jsonb;
  is_step_valid boolean := true;
  validation_errors text[] := '{}';
BEGIN
  -- Get session
  SELECT * INTO session_record 
  FROM onboarding_sessions 
  WHERE session_token = p_session_token AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid session token';
  END IF;
  
  -- Basic validation based on step
  CASE p_step_number
    WHEN 1 THEN
      IF NOT (p_data->>'terms_agreed')::boolean THEN
        is_step_valid := false;
        validation_errors := array_append(validation_errors, 'Terms must be agreed to continue');
      END IF;
    WHEN 2 THEN
      IF p_data->>'bar_number' IS NULL OR length(p_data->>'bar_number') < 5 THEN
        is_step_valid := false;
        validation_errors := array_append(validation_errors, 'Valid bar number is required');
      END IF;
    -- Add more step validations as needed
  END CASE;
  
  -- Save or update step data
  INSERT INTO onboarding_step_data (
    session_id, step_number, step_name, data, is_completed, is_valid, validation_errors
  ) VALUES (
    session_record.id, p_step_number, p_step_name, p_data, is_step_valid, is_step_valid, to_jsonb(validation_errors)
  )
  ON CONFLICT (session_id, step_number) DO UPDATE SET
    data = EXCLUDED.data,
    is_completed = EXCLUDED.is_completed,
    is_valid = EXCLUDED.is_valid,
    validation_errors = EXCLUDED.validation_errors,
    completed_at = CASE WHEN EXCLUDED.is_completed THEN now() ELSE NULL END,
    updated_at = now();
  
  -- Update session progress
  IF is_step_valid THEN
    UPDATE onboarding_sessions 
    SET 
      current_step = GREATEST(current_step, p_step_number + 1),
      completed_steps = array_append(
        array_remove(completed_steps, p_step_number), 
        p_step_number
      ),
      completion_percentage = (array_length(array_append(array_remove(completed_steps, p_step_number), p_step_number), 1) * 100) / total_steps,
      last_activity = now(),
      updated_at = now()
    WHERE id = session_record.id;
  END IF;
  
  -- Log the action
  INSERT INTO onboarding_progress_log (session_id, step_number, action, data)
  VALUES (session_record.id, p_step_number, 'data_saved', p_data);
  
  -- Return validation result
  validation_result := json_build_object(
    'is_valid', is_step_valid,
    'can_proceed', is_step_valid,
    'validation_errors', validation_errors,
    'next_step', CASE WHEN is_step_valid AND p_step_number < 9 THEN p_step_number + 1 ELSE NULL END
  );
  
  RETURN validation_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to submit completed onboarding
CREATE OR REPLACE FUNCTION submit_onboarding(p_session_token text)
RETURNS jsonb AS $$
DECLARE
  session_record onboarding_sessions%ROWTYPE;
  lawyer_profile_id uuid;
  submission_result jsonb;
BEGIN
  -- Get session
  SELECT * INTO session_record 
  FROM onboarding_sessions 
  WHERE session_token = p_session_token AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid session token';
  END IF;
  
  -- Check if all required steps are completed
  IF array_length(session_record.completed_steps, 1) < 6 THEN -- Minimum required steps
    RAISE EXCEPTION 'Please complete all required steps before submitting';
  END IF;
  
  -- Create lawyer profile from onboarding data
  INSERT INTO lawyer_profiles (user_id, verification_status, can_accept_clients)
  VALUES (session_record.user_id, 'pending', false)
  RETURNING id INTO lawyer_profile_id;
  
  -- Update session status
  UPDATE onboarding_sessions 
  SET 
    status = 'submitted',
    completion_percentage = 100,
    submitted_at = now(),
    updated_at = now()
  WHERE id = session_record.id;
  
  -- Add lawyer role to user
  INSERT INTO user_roles (user_id, role)
  VALUES (session_record.user_id, 'LAWYER')
  ON CONFLICT (user_id, role) DO NOTHING;
  
  -- Create notification for admin review
  PERFORM create_notification(
    session_record.user_id,
    'verification_submitted',
    'Application Submitted for Review',
    'Your lawyer application has been submitted and is under review. You will be notified once the review is complete.',
    json_build_object('lawyer_profile_id', lawyer_profile_id)
  );
  
  -- Log the submission
  INSERT INTO onboarding_progress_log (session_id, step_number, action, data)
  VALUES (session_record.id, 9, 'step_completed', json_build_object('submitted_at', now()));
  
  submission_result := json_build_object(
    'submission_id', session_record.id,
    'status', 'submitted',
    'estimated_review_time', '3-5 business days',
    'lawyer_profile_id', lawyer_profile_id
  );
  
  RETURN submission_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get onboarding progress
CREATE OR REPLACE FUNCTION get_onboarding_progress(p_session_token text)
RETURNS jsonb AS $$
DECLARE
  session_record onboarding_sessions%ROWTYPE;
  step_summaries jsonb;
  progress_result jsonb;
BEGIN
  -- Get session
  SELECT * INTO session_record 
  FROM onboarding_sessions 
  WHERE session_token = p_session_token AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid session token';
  END IF;
  
  -- Get step summaries
  SELECT json_agg(
    json_build_object(
      'step_number', step_number,
      'step_name', step_name,
      'is_completed', is_completed,
      'is_valid', is_valid,
      'completion_percentage', CASE WHEN is_completed THEN 100 ELSE 0 END
    )
  ) INTO step_summaries
  FROM onboarding_step_data
  WHERE session_id = session_record.id
  ORDER BY step_number;
  
  progress_result := json_build_object(
    'current_step', session_record.current_step,
    'total_steps', session_record.total_steps,
    'completion_percentage', session_record.completion_percentage,
    'completed_steps', session_record.completed_steps,
    'status', session_record.status,
    'step_summaries', COALESCE(step_summaries, '[]'::json),
    'estimated_time_remaining', GREATEST(0, (9 - array_length(session_record.completed_steps, 1)) * 8) -- 8 min per step
  );
  
  RETURN progress_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check session recovery
CREATE OR REPLACE FUNCTION check_onboarding_session_recovery()
RETURNS jsonb AS $$
DECLARE
  session_record onboarding_sessions%ROWTYPE;
  recovery_data jsonb;
BEGIN
  -- Look for existing session
  SELECT * INTO session_record 
  FROM onboarding_sessions 
  WHERE user_id = auth.uid() 
  AND status IN ('in_progress', 'completed')
  AND expires_at > now()
  ORDER BY updated_at DESC
  LIMIT 1;
  
  IF FOUND THEN
    recovery_data := json_build_object(
      'hasExistingSession', true,
      'canResume', session_record.status = 'in_progress',
      'lastStep', session_record.current_step,
      'completionPercentage', session_record.completion_percentage,
      'sessionToken', session_record.session_token
    );
  ELSE
    recovery_data := json_build_object(
      'hasExistingSession', false,
      'canResume', false
    );
  END IF;
  
  RETURN recovery_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to auto-save step data
CREATE OR REPLACE FUNCTION auto_save_step_data(
  p_session_token text,
  p_step_number integer,
  p_data jsonb
)
RETURNS void AS $$
DECLARE
  session_record onboarding_sessions%ROWTYPE;
BEGIN
  -- Get session
  SELECT * INTO session_record 
  FROM onboarding_sessions 
  WHERE session_token = p_session_token AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid session token';
  END IF;
  
  -- Update step data with auto-save timestamp
  INSERT INTO onboarding_step_data (
    session_id, step_number, step_name, data, auto_saved_at
  ) VALUES (
    session_record.id, p_step_number, 'step_' || p_step_number, p_data, now()
  )
  ON CONFLICT (session_id, step_number) DO UPDATE SET
    data = EXCLUDED.data,
    auto_saved_at = now(),
    updated_at = now();
  
  -- Update session activity
  UPDATE onboarding_sessions 
  SET last_activity = now()
  WHERE id = session_record.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;