/*
  # File Management and Document Storage

  1. New Tables
    - `file_uploads` - General file uploads for consultations
    - `lawyer_files` - Lawyer-specific files (templates, portfolio)
    - `file_access_logs` - Track file access for security
    - `file_sharing` - Secure file sharing between parties

  2. Security
    - Enable RLS with strict access controls
    - Encrypted file storage
    - Access logging and audit trail

  3. Features
    - Secure file sharing
    - File categorization
    - Access control and permissions
    - File versioning support
*/

-- General file uploads table
CREATE TABLE IF NOT EXISTS file_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  consultation_id uuid REFERENCES consultations(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  original_name text NOT NULL,
  file_size integer NOT NULL,
  mime_type text NOT NULL,
  file_path text NOT NULL, -- Supabase storage path
  file_url text, -- Public URL if applicable
  thumbnail_url text, -- For images/videos
  is_encrypted boolean DEFAULT true,
  encryption_key_id text,
  upload_status text DEFAULT 'completed',
  virus_scan_status text DEFAULT 'pending',
  virus_scan_result text,
  is_public boolean DEFAULT false,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_upload_status CHECK (upload_status IN ('uploading', 'completed', 'failed', 'deleted')),
  CONSTRAINT valid_virus_scan_status CHECK (virus_scan_status IN ('pending', 'clean', 'infected', 'failed')),
  CONSTRAINT valid_file_size CHECK (file_size > 0 AND file_size <= 100 * 1024 * 1024) -- 100MB max
);

-- Lawyer-specific files (templates, portfolio, etc.)
CREATE TABLE IF NOT EXISTS lawyer_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  file_upload_id uuid NOT NULL REFERENCES file_uploads(id) ON DELETE CASCADE,
  category text NOT NULL,
  title text NOT NULL,
  description text,
  is_template boolean DEFAULT false,
  is_portfolio_item boolean DEFAULT false,
  is_public boolean DEFAULT false,
  download_count integer DEFAULT 0,
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_category CHECK (category IN (
    'client_documents', 'templates', 'certificates', 'portfolio', 
    'marketing_materials', 'legal_forms', 'contracts', 'other'
  ))
);

-- File access logs for security and analytics
CREATE TABLE IF NOT EXISTS file_access_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_upload_id uuid NOT NULL REFERENCES file_uploads(id) ON DELETE CASCADE,
  accessed_by uuid NOT NULL REFERENCES user_profiles(id),
  access_type text NOT NULL,
  ip_address inet,
  user_agent text,
  success boolean DEFAULT true,
  failure_reason text,
  accessed_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_access_type CHECK (access_type IN ('view', 'download', 'share', 'delete'))
);

-- File sharing permissions
CREATE TABLE IF NOT EXISTS file_sharing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_upload_id uuid NOT NULL REFERENCES file_uploads(id) ON DELETE CASCADE,
  shared_by uuid NOT NULL REFERENCES user_profiles(id),
  shared_with uuid REFERENCES user_profiles(id), -- NULL for public sharing
  consultation_id uuid REFERENCES consultations(id),
  permission_type text DEFAULT 'view',
  expires_at timestamptz,
  access_count integer DEFAULT 0,
  max_access_count integer,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_permission_type CHECK (permission_type IN ('view', 'download', 'edit')),
  CONSTRAINT valid_access_count CHECK (access_count >= 0),
  CONSTRAINT valid_max_access CHECK (max_access_count IS NULL OR max_access_count > 0)
);

-- File versions for document management
CREATE TABLE IF NOT EXISTS file_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_upload_id uuid NOT NULL REFERENCES file_uploads(id) ON DELETE CASCADE,
  version_number integer NOT NULL,
  file_path text NOT NULL,
  file_size integer NOT NULL,
  uploaded_by uuid NOT NULL REFERENCES user_profiles(id),
  change_notes text,
  is_current boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(file_upload_id, version_number)
);

-- Enable RLS
ALTER TABLE file_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_sharing ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_versions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for file_uploads
CREATE POLICY "Users can manage own files"
  ON file_uploads
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Consultation participants can access shared files"
  ON file_uploads
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    (consultation_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM consultations c
      JOIN lawyer_profiles lp ON lp.id = c.lawyer_id
      WHERE c.id = consultation_id 
      AND (c.user_id = auth.uid() OR lp.user_id = auth.uid())
    )) OR
    EXISTS (
      SELECT 1 FROM file_sharing fs
      WHERE fs.file_upload_id = id
      AND (fs.shared_with = auth.uid() OR fs.shared_with IS NULL)
      AND fs.is_active = true
      AND (fs.expires_at IS NULL OR fs.expires_at > now())
    )
  );

-- RLS Policies for lawyer_files
CREATE POLICY "Public can read public lawyer files"
  ON lawyer_files
  FOR SELECT
  TO authenticated, anon
  USING (
    is_public = true AND
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.is_verified = true
    )
  );

CREATE POLICY "Lawyers can manage own files"
  ON lawyer_files
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for file_access_logs
CREATE POLICY "Users can read own access logs"
  ON file_access_logs
  FOR SELECT
  TO authenticated
  USING (accessed_by = auth.uid());

CREATE POLICY "File owners can read access logs"
  ON file_access_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM file_uploads fu 
      WHERE fu.id = file_upload_id 
      AND fu.user_id = auth.uid()
    )
  );

-- RLS Policies for file_sharing
CREATE POLICY "File owners can manage sharing"
  ON file_sharing
  FOR ALL
  TO authenticated
  USING (shared_by = auth.uid());

CREATE POLICY "Shared users can read sharing permissions"
  ON file_sharing
  FOR SELECT
  TO authenticated
  USING (shared_with = auth.uid() OR shared_with IS NULL);

-- Updated at triggers
CREATE TRIGGER update_lawyer_files_updated_at
  BEFORE UPDATE ON lawyer_files
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to log file access
CREATE OR REPLACE FUNCTION log_file_access(
  p_file_id uuid,
  p_access_type text,
  p_ip_address inet DEFAULT NULL,
  p_user_agent text DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  INSERT INTO file_access_logs (
    file_upload_id, accessed_by, access_type, ip_address, user_agent
  ) VALUES (
    p_file_id, auth.uid(), p_access_type, p_ip_address, p_user_agent
  );
  
  -- Update access count for shared files
  UPDATE file_sharing 
  SET access_count = access_count + 1
  WHERE file_upload_id = p_file_id 
  AND (shared_with = auth.uid() OR shared_with IS NULL)
  AND is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to share file
CREATE OR REPLACE FUNCTION share_file(
  p_file_id uuid,
  p_shared_with uuid DEFAULT NULL,
  p_permission_type text DEFAULT 'view',
  p_expires_hours integer DEFAULT NULL,
  p_max_access_count integer DEFAULT NULL
)
RETURNS uuid AS $$
DECLARE
  sharing_id uuid;
  expires_at_time timestamptz;
BEGIN
  -- Calculate expiration time
  IF p_expires_hours IS NOT NULL THEN
    expires_at_time := now() + (p_expires_hours || ' hours')::interval;
  END IF;
  
  -- Create sharing record
  INSERT INTO file_sharing (
    file_upload_id, shared_by, shared_with, permission_type, 
    expires_at, max_access_count
  ) VALUES (
    p_file_id, auth.uid(), p_shared_with, p_permission_type,
    expires_at_time, p_max_access_count
  ) RETURNING id INTO sharing_id;
  
  RETURN sharing_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up expired files and sharing
CREATE OR REPLACE FUNCTION cleanup_expired_files()
RETURNS void AS $$
BEGIN
  -- Deactivate expired file sharing
  UPDATE file_sharing 
  SET is_active = false
  WHERE expires_at < now() AND is_active = true;
  
  -- Mark expired files for deletion
  UPDATE file_uploads 
  SET upload_status = 'deleted'
  WHERE expires_at < now() AND upload_status != 'deleted';
  
  -- Clean up old access logs (keep 90 days)
  DELETE FROM file_access_logs 
  WHERE accessed_at < now() - interval '90 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;