/*
  # Notifications and Communication

  1. New Tables
    - `notifications` - User notifications and alerts
    - `notification_preferences` - User notification settings
    - `email_templates` - Email notification templates
    - `notification_logs` - Delivery tracking

  2. Security
    - Enable RLS with user-specific access
    - Secure notification delivery
    - Privacy controls

  3. Features
    - Multi-channel notifications (email, SMS, push)
    - User preferences and opt-out
    - Template management
    - Delivery tracking and analytics
*/

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  data jsonb DEFAULT '{}', -- Additional structured data
  action_url text,
  action_text text,
  priority text DEFAULT 'normal',
  channel text DEFAULT 'in_app',
  is_read boolean DEFAULT false,
  read_at timestamptz,
  expires_at timestamptz,
  sent_at timestamptz,
  delivery_status text DEFAULT 'pending',
  delivery_attempts integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_type CHECK (type IN (
    'consultation_reminder', 'consultation_booked', 'consultation_cancelled',
    'message_received', 'payment_confirmed', 'payment_failed',
    'review_request', 'review_received', 'dispute_created', 'dispute_resolved',
    'verification_approved', 'verification_rejected', 'payout_processed',
    'system_announcement', 'security_alert'
  )),
  CONSTRAINT valid_priority CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  CONSTRAINT valid_channel CHECK (channel IN ('in_app', 'email', 'sms', 'push')),
  CONSTRAINT valid_delivery_status CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'failed', 'bounced'))
);

-- User notification preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  email_notifications boolean DEFAULT true,
  sms_notifications boolean DEFAULT false,
  push_notifications boolean DEFAULT true,
  marketing_emails boolean DEFAULT false,
  consultation_reminders boolean DEFAULT true,
  message_notifications boolean DEFAULT true,
  payment_notifications boolean DEFAULT true,
  review_notifications boolean DEFAULT true,
  security_alerts boolean DEFAULT true,
  digest_frequency text DEFAULT 'daily',
  quiet_hours_start time DEFAULT '22:00',
  quiet_hours_end time DEFAULT '08:00',
  timezone text DEFAULT 'Africa/Johannesburg',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_digest_frequency CHECK (digest_frequency IN ('never', 'daily', 'weekly', 'monthly'))
);

-- Email templates for notifications
CREATE TABLE IF NOT EXISTS email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_key text UNIQUE NOT NULL,
  name text NOT NULL,
  subject text NOT NULL,
  html_content text NOT NULL,
  text_content text NOT NULL,
  variables jsonb DEFAULT '{}', -- Available template variables
  is_active boolean DEFAULT true,
  version integer DEFAULT 1,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Notification delivery logs
CREATE TABLE IF NOT EXISTS notification_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  channel text NOT NULL,
  recipient text NOT NULL, -- email address, phone number, etc.
  status text NOT NULL,
  provider text, -- email service, SMS provider, etc.
  provider_message_id text,
  error_message text,
  delivered_at timestamptz,
  opened_at timestamptz,
  clicked_at timestamptz,
  bounced_at timestamptz,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_log_status CHECK (status IN ('sent', 'delivered', 'opened', 'clicked', 'bounced', 'failed'))
);

-- Notification batches for bulk sending
CREATE TABLE IF NOT EXISTS notification_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  template_id uuid REFERENCES email_templates(id),
  recipient_count integer DEFAULT 0,
  sent_count integer DEFAULT 0,
  delivered_count integer DEFAULT 0,
  failed_count integer DEFAULT 0,
  status text DEFAULT 'draft',
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  created_by uuid NOT NULL REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_batch_status CHECK (status IN ('draft', 'scheduled', 'sending', 'completed', 'failed', 'cancelled'))
);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_batches ENABLE ROW LEVEL SECURITY;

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

CREATE POLICY "System can create notifications"
  ON notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (true); -- Allow system to create notifications

-- RLS Policies for notification_preferences
CREATE POLICY "Users can manage own notification preferences"
  ON notification_preferences
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for email_templates
CREATE POLICY "Admins can manage email templates"
  ON email_templates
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

-- RLS Policies for notification_logs
CREATE POLICY "Users can read logs for their notifications"
  ON notification_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM notifications n 
      WHERE n.id = notification_id 
      AND n.user_id = auth.uid()
    )
  );

-- Updated at triggers
CREATE TRIGGER update_notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_email_templates_updated_at
  BEFORE UPDATE ON email_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lawyer_files_updated_at
  BEFORE UPDATE ON lawyer_files
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_message text,
  p_data jsonb DEFAULT '{}',
  p_action_url text DEFAULT NULL,
  p_priority text DEFAULT 'normal'
)
RETURNS uuid AS $$
DECLARE
  notification_id uuid;
  user_prefs notification_preferences%ROWTYPE;
BEGIN
  -- Get user preferences
  SELECT * INTO user_prefs 
  FROM notification_preferences 
  WHERE user_id = p_user_id;
  
  -- Create notification
  INSERT INTO notifications (
    user_id, type, title, message, data, action_url, priority
  ) VALUES (
    p_user_id, p_type, p_title, p_message, p_data, p_action_url, p_priority
  ) RETURNING id INTO notification_id;
  
  -- Schedule delivery based on preferences
  IF user_prefs.email_notifications AND p_type IN (
    'consultation_reminder', 'payment_confirmed', 'verification_approved'
  ) THEN
    -- Schedule email notification
    INSERT INTO notification_logs (notification_id, channel, recipient, status)
    VALUES (notification_id, 'email', (SELECT email FROM user_profiles WHERE id = p_user_id), 'sent');
  END IF;
  
  RETURN notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark notification as read
CREATE OR REPLACE FUNCTION mark_notification_read(p_notification_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE notifications 
  SET is_read = true, read_at = now()
  WHERE id = p_notification_id AND user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark all notifications as read
CREATE OR REPLACE FUNCTION mark_all_notifications_read()
RETURNS void AS $$
BEGIN
  UPDATE notifications 
  SET is_read = true, read_at = now()
  WHERE user_id = auth.uid() AND is_read = false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert default notification preferences for new users
CREATE OR REPLACE FUNCTION create_default_notification_preferences()
RETURNS trigger AS $$
BEGIN
  INSERT INTO notification_preferences (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for default notification preferences
CREATE TRIGGER create_notification_preferences_on_user_create
  AFTER INSERT ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION create_default_notification_preferences();

-- Insert default email templates
INSERT INTO email_templates (template_key, name, subject, html_content, text_content, variables) VALUES
  ('consultation_reminder', 'Consultation Reminder', 'Reminder: Your consultation is tomorrow', 
   '<h1>Consultation Reminder</h1><p>Your consultation with {{lawyer_name}} is scheduled for {{consultation_date}} at {{consultation_time}}.</p>',
   'Consultation Reminder\n\nYour consultation with {{lawyer_name}} is scheduled for {{consultation_date}} at {{consultation_time}}.',
   '{"lawyer_name": "string", "consultation_date": "string", "consultation_time": "string"}'),
  
  ('payment_confirmed', 'Payment Confirmed', 'Payment confirmed for your consultation',
   '<h1>Payment Confirmed</h1><p>Your payment of {{amount}} for the consultation with {{lawyer_name}} has been confirmed.</p>',
   'Payment Confirmed\n\nYour payment of {{amount}} for the consultation with {{lawyer_name}} has been confirmed.',
   '{"amount": "string", "lawyer_name": "string"}'),
   
  ('verification_approved', 'Verification Approved', 'Your lawyer profile has been approved',
   '<h1>Congratulations!</h1><p>Your lawyer profile has been approved. You can now start accepting consultations.</p>',
   'Congratulations!\n\nYour lawyer profile has been approved. You can now start accepting consultations.',
   '{}')
ON CONFLICT (template_key) DO NOTHING;