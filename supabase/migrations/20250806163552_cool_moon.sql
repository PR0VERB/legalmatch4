/*
  # Analytics and Reporting System

  1. New Tables
    - `user_activity_logs` - Track user actions and engagement
    - `consultation_analytics` - Consultation metrics and KPIs
    - `lawyer_performance_metrics` - Lawyer performance tracking
    - `system_metrics` - Platform-wide metrics
    - `audit_logs` - Security and compliance audit trail

  2. Security
    - Enable RLS with role-based access
    - Secure sensitive analytics data
    - Audit trail for compliance

  3. Features
    - User behavior tracking
    - Performance analytics
    - Business intelligence
    - Compliance reporting
*/

-- User activity logs
CREATE TABLE IF NOT EXISTS user_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  session_id text,
  action text NOT NULL,
  resource_type text,
  resource_id text,
  details jsonb DEFAULT '{}',
  ip_address inet,
  user_agent text,
  referrer text,
  duration_ms integer,
  success boolean DEFAULT true,
  error_message text,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_action CHECK (action IN (
    'login', 'logout', 'register', 'profile_update', 'role_switch',
    'consultation_book', 'consultation_cancel', 'consultation_complete',
    'message_send', 'file_upload', 'file_download', 'payment_create',
    'review_submit', 'dispute_create', 'search_lawyers', 'view_profile'
  ))
);

-- Consultation analytics
CREATE TABLE IF NOT EXISTS consultation_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id uuid UNIQUE NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  booking_to_consultation_hours integer, -- Time from booking to consultation
  consultation_duration_actual integer, -- Actual duration vs scheduled
  client_satisfaction_score integer, -- 1-10 scale
  lawyer_preparation_time integer, -- Minutes spent preparing
  follow_up_required boolean DEFAULT false,
  outcome_category text,
  resolution_type text,
  client_retention_likelihood numeric(3,2), -- AI-predicted retention score
  revenue_impact numeric(10,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_satisfaction_score CHECK (client_satisfaction_score IS NULL OR (client_satisfaction_score >= 1 AND client_satisfaction_score <= 10)),
  CONSTRAINT valid_retention_likelihood CHECK (client_retention_likelihood IS NULL OR (client_retention_likelihood >= 0 AND client_retention_likelihood <= 1))
);

-- Lawyer performance metrics
CREATE TABLE IF NOT EXISTS lawyer_performance_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  period_start date NOT NULL,
  period_end date NOT NULL,
  total_consultations integer DEFAULT 0,
  completed_consultations integer DEFAULT 0,
  cancelled_consultations integer DEFAULT 0,
  no_show_consultations integer DEFAULT 0,
  total_revenue numeric(12,2) DEFAULT 0,
  average_consultation_fee numeric(10,2) DEFAULT 0,
  average_rating numeric(3,2) DEFAULT 0,
  response_time_avg integer DEFAULT 0, -- minutes
  client_retention_rate numeric(5,2) DEFAULT 0, -- percentage
  consultation_completion_rate numeric(5,2) DEFAULT 0, -- percentage
  dispute_rate numeric(5,2) DEFAULT 0, -- percentage
  referral_rate numeric(5,2) DEFAULT 0, -- percentage
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(lawyer_id, period_start, period_end)
);

-- System-wide metrics
CREATE TABLE IF NOT EXISTS system_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_name text NOT NULL,
  metric_value numeric(15,4) NOT NULL,
  metric_type text NOT NULL,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  dimensions jsonb DEFAULT '{}', -- Additional metric dimensions
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_metric_type CHECK (metric_type IN (
    'count', 'sum', 'average', 'percentage', 'ratio', 'rate'
  )),
  UNIQUE(metric_name, period_start, period_end)
);

-- Audit logs for compliance
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id text,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  user_agent text,
  success boolean DEFAULT true,
  error_message text,
  compliance_category text,
  retention_period interval DEFAULT '7 years',
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_compliance_category CHECK (compliance_category IS NULL OR compliance_category IN (
    'data_protection', 'financial_transaction', 'user_management', 
    'content_moderation', 'security_event', 'legal_compliance'
  ))
);

-- Search analytics for improving matching
CREATE TABLE IF NOT EXISTS search_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  search_query text,
  practice_area_id uuid REFERENCES practice_areas(id),
  filters_applied jsonb DEFAULT '{}',
  results_count integer DEFAULT 0,
  results_clicked integer DEFAULT 0,
  consultation_booked boolean DEFAULT false,
  search_duration_ms integer,
  ai_confidence numeric(3,2),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultation_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_activity_logs
CREATE POLICY "Users can read own activity logs"
  ON user_activity_logs
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can read all activity logs"
  ON user_activity_logs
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

-- RLS Policies for consultation_analytics
CREATE POLICY "Consultation participants can read analytics"
  ON consultation_analytics
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM consultations c
      JOIN lawyer_profiles lp ON lp.id = c.lawyer_id
      WHERE c.id = consultation_id 
      AND (c.user_id = auth.uid() OR lp.user_id = auth.uid())
    )
  );

-- RLS Policies for lawyer_performance_metrics
CREATE POLICY "Lawyers can read own performance metrics"
  ON lawyer_performance_metrics
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for system_metrics
CREATE POLICY "Admins can read system metrics"
  ON system_metrics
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

-- RLS Policies for audit_logs
CREATE POLICY "Admins can read audit logs"
  ON audit_logs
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

-- Function to log user activity
CREATE OR REPLACE FUNCTION log_user_activity(
  p_action text,
  p_resource_type text DEFAULT NULL,
  p_resource_id text DEFAULT NULL,
  p_details jsonb DEFAULT '{}',
  p_duration_ms integer DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  INSERT INTO user_activity_logs (
    user_id, action, resource_type, resource_id, details, duration_ms
  ) VALUES (
    auth.uid(), p_action, p_resource_type, p_resource_id, p_details, p_duration_ms
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate lawyer performance metrics
CREATE OR REPLACE FUNCTION calculate_lawyer_performance_metrics(
  p_lawyer_id uuid,
  p_period_start date,
  p_period_end date
)
RETURNS void AS $$
DECLARE
  metrics_data record;
BEGIN
  -- Calculate metrics for the period
  SELECT 
    COUNT(*) as total_consultations,
    COUNT(*) FILTER (WHERE status = 'completed') as completed_consultations,
    COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled_consultations,
    COUNT(*) FILTER (WHERE status = 'no_show') as no_show_consultations,
    COALESCE(SUM(fee), 0) as total_revenue,
    COALESCE(AVG(fee), 0) as average_consultation_fee
  INTO metrics_data
  FROM consultations
  WHERE lawyer_id = p_lawyer_id
  AND scheduled_at::date BETWEEN p_period_start AND p_period_end;
  
  -- Insert or update metrics
  INSERT INTO lawyer_performance_metrics (
    lawyer_id, period_start, period_end,
    total_consultations, completed_consultations, cancelled_consultations, no_show_consultations,
    total_revenue, average_consultation_fee,
    consultation_completion_rate
  ) VALUES (
    p_lawyer_id, p_period_start, p_period_end,
    metrics_data.total_consultations, metrics_data.completed_consultations, 
    metrics_data.cancelled_consultations, metrics_data.no_show_consultations,
    metrics_data.total_revenue, metrics_data.average_consultation_fee,
    CASE WHEN metrics_data.total_consultations > 0 
         THEN (metrics_data.completed_consultations::numeric / metrics_data.total_consultations) * 100 
         ELSE 0 END
  )
  ON CONFLICT (lawyer_id, period_start, period_end) DO UPDATE SET
    total_consultations = EXCLUDED.total_consultations,
    completed_consultations = EXCLUDED.completed_consultations,
    cancelled_consultations = EXCLUDED.cancelled_consultations,
    no_show_consultations = EXCLUDED.no_show_consultations,
    total_revenue = EXCLUDED.total_revenue,
    average_consultation_fee = EXCLUDED.average_consultation_fee,
    consultation_completion_rate = EXCLUDED.consultation_completion_rate;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate system metrics
CREATE OR REPLACE FUNCTION generate_system_metrics(
  p_period_start timestamptz,
  p_period_end timestamptz
)
RETURNS void AS $$
BEGIN
  -- Total users metric
  INSERT INTO system_metrics (metric_name, metric_value, metric_type, period_start, period_end)
  SELECT 
    'total_users',
    COUNT(*),
    'count',
    p_period_start,
    p_period_end
  FROM user_profiles
  WHERE created_at BETWEEN p_period_start AND p_period_end
  ON CONFLICT (metric_name, period_start, period_end) DO UPDATE SET
    metric_value = EXCLUDED.metric_value;
  
  -- Total consultations metric
  INSERT INTO system_metrics (metric_name, metric_value, metric_type, period_start, period_end)
  SELECT 
    'total_consultations',
    COUNT(*),
    'count',
    p_period_start,
    p_period_end
  FROM consultations
  WHERE created_at BETWEEN p_period_start AND p_period_end
  ON CONFLICT (metric_name, period_start, period_end) DO UPDATE SET
    metric_value = EXCLUDED.metric_value;
  
  -- Total revenue metric
  INSERT INTO system_metrics (metric_name, metric_value, metric_type, period_start, period_end)
  SELECT 
    'total_revenue',
    COALESCE(SUM(amount), 0),
    'sum',
    p_period_start,
    p_period_end
  FROM payments
  WHERE status = 'completed' AND created_at BETWEEN p_period_start AND p_period_end
  ON CONFLICT (metric_name, period_start, period_end) DO UPDATE SET
    metric_value = EXCLUDED.metric_value;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;