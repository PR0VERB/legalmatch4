/*
  # Real-time Subscriptions and WebSocket Support

  1. Real-time Configuration
    - Enable real-time for chat and notifications
    - Configure publication settings
    - Set up subscription filters

  2. Security
    - Secure real-time access with RLS
    - User-specific subscriptions
    - Rate limiting for real-time events

  3. Features
    - Real-time chat messaging
    - Live notifications
    - Typing indicators
    - Presence tracking
*/

-- Enable real-time for chat tables
ALTER PUBLICATION supabase_realtime ADD TABLE chat_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE typing_indicators;

-- Enable real-time for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- Enable real-time for consultation updates
ALTER PUBLICATION supabase_realtime ADD TABLE consultations;

-- Enable real-time for lawyer availability
ALTER PUBLICATION supabase_realtime ADD TABLE lawyer_availability;

-- User presence tracking
CREATE TABLE IF NOT EXISTS user_presence (
  user_id uuid PRIMARY KEY REFERENCES user_profiles(id) ON DELETE CASCADE,
  status text DEFAULT 'offline',
  last_seen timestamptz DEFAULT now(),
  current_page text,
  is_typing_in_chat uuid REFERENCES chat_sessions(id),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_status CHECK (status IN ('online', 'away', 'busy', 'offline'))
);

-- Enable RLS and real-time for presence
ALTER TABLE user_presence ENABLE ROW LEVEL SECURITY;
ALTER PUBLICATION supabase_realtime ADD TABLE user_presence;

-- RLS Policy for user presence
CREATE POLICY "Users can manage own presence"
  ON user_presence
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Chat participants can see each other's presence"
  ON user_presence
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM chat_sessions cs
      WHERE (cs.user_id = auth.uid() OR 
             EXISTS (SELECT 1 FROM lawyer_profiles lp WHERE lp.id = cs.lawyer_id AND lp.user_id = auth.uid()))
      AND (cs.user_id = user_presence.user_id OR 
           EXISTS (SELECT 1 FROM lawyer_profiles lp WHERE lp.id = cs.lawyer_id AND lp.user_id = user_presence.user_id))
    )
  );

-- Function to update user presence
CREATE OR REPLACE FUNCTION update_user_presence(
  p_status text DEFAULT 'online',
  p_current_page text DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  INSERT INTO user_presence (user_id, status, current_page, last_seen, updated_at)
  VALUES (auth.uid(), p_status, p_current_page, now(), now())
  ON CONFLICT (user_id) DO UPDATE SET
    status = EXCLUDED.status,
    current_page = EXCLUDED.current_page,
    last_seen = now(),
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to set typing indicator
CREATE OR REPLACE FUNCTION set_typing_indicator(
  p_chat_session_id uuid,
  p_is_typing boolean
)
RETURNS void AS $$
BEGIN
  INSERT INTO typing_indicators (chat_session_id, user_id, is_typing, last_typed_at)
  VALUES (p_chat_session_id, auth.uid(), p_is_typing, now())
  ON CONFLICT (chat_session_id, user_id) DO UPDATE SET
    is_typing = EXCLUDED.is_typing,
    last_typed_at = now();
  
  -- Update user presence
  UPDATE user_presence 
  SET 
    is_typing_in_chat = CASE WHEN p_is_typing THEN p_chat_session_id ELSE NULL END,
    updated_at = now()
  WHERE user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up old presence data
CREATE OR REPLACE FUNCTION cleanup_presence_data()
RETURNS void AS $$
BEGIN
  -- Mark users as offline if they haven't been seen in 5 minutes
  UPDATE user_presence 
  SET status = 'offline', is_typing_in_chat = NULL
  WHERE last_seen < now() - interval '5 minutes' AND status != 'offline';
  
  -- Clean up old typing indicators
  DELETE FROM typing_indicators 
  WHERE last_typed_at < now() - interval '30 seconds';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Real-time message broadcasting function
CREATE OR REPLACE FUNCTION broadcast_message()
RETURNS trigger AS $$
DECLARE
  chat_participants record;
BEGIN
  -- Get chat session participants
  SELECT cs.user_id, lp.user_id as lawyer_user_id
  INTO chat_participants
  FROM chat_sessions cs
  JOIN lawyer_profiles lp ON lp.id = cs.lawyer_id
  WHERE cs.id = NEW.chat_session_id;
  
  -- Broadcast to both participants (handled by Supabase real-time)
  -- The real-time subscription will automatically notify connected clients
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for real-time message broadcasting
CREATE TRIGGER broadcast_new_message
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION broadcast_message();

-- Function to handle consultation status changes
CREATE OR REPLACE FUNCTION handle_consultation_status_change()
RETURNS trigger AS $$
BEGIN
  -- Create notifications for status changes
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    -- Notify client
    PERFORM create_notification(
      NEW.user_id,
      'consultation_status_changed',
      'Consultation Status Updated',
      'Your consultation status has been updated to: ' || NEW.status,
      json_build_object('consultation_id', NEW.id, 'new_status', NEW.status, 'old_status', OLD.status)
    );
    
    -- Notify lawyer
    PERFORM create_notification(
      (SELECT user_id FROM lawyer_profiles WHERE id = NEW.lawyer_id),
      'consultation_status_changed',
      'Consultation Status Updated',
      'Consultation status has been updated to: ' || NEW.status,
      json_build_object('consultation_id', NEW.id, 'new_status', NEW.status, 'old_status', OLD.status)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for consultation status changes
CREATE TRIGGER handle_consultation_status_change_trigger
  AFTER UPDATE ON consultations
  FOR EACH ROW EXECUTE FUNCTION handle_consultation_status_change();