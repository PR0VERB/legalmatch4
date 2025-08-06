/*
  # Messaging and Chat System

  1. New Tables
    - `chat_sessions` - Chat sessions between clients and lawyers
    - `messages` - Individual messages within chat sessions
    - `message_attachments` - File attachments for messages
    - `typing_indicators` - Real-time typing status

  2. Security
    - Enable RLS with participant-based access
    - Encrypted message content
    - Secure file sharing

  3. Features
    - Real-time messaging
    - File attachments
    - Message encryption
    - Typing indicators
*/

-- Chat sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id uuid UNIQUE NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  last_message_id uuid,
  last_message_at timestamptz,
  user_unread_count integer DEFAULT 0,
  lawyer_unread_count integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_session_id uuid NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES user_profiles(id),
  sender_type text NOT NULL,
  content text NOT NULL,
  message_type text DEFAULT 'text',
  is_encrypted boolean DEFAULT false,
  encryption_key_id text,
  read_at timestamptz,
  read_by uuid REFERENCES user_profiles(id),
  edited_at timestamptz,
  is_deleted boolean DEFAULT false,
  reply_to_id uuid REFERENCES messages(id),
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_sender_type CHECK (sender_type IN ('user', 'lawyer', 'system')),
  CONSTRAINT valid_message_type CHECK (message_type IN ('text', 'file', 'system', 'image', 'document'))
);

-- Message attachments table
CREATE TABLE IF NOT EXISTS message_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  original_name text NOT NULL,
  file_size integer NOT NULL,
  mime_type text NOT NULL,
  file_url text NOT NULL,
  thumbnail_url text,
  is_encrypted boolean DEFAULT true,
  encryption_key_id text,
  upload_status text DEFAULT 'completed',
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_upload_status CHECK (upload_status IN ('uploading', 'completed', 'failed')),
  CONSTRAINT valid_file_size CHECK (file_size > 0 AND file_size <= 50 * 1024 * 1024) -- 50MB max
);

-- Typing indicators for real-time chat
CREATE TABLE IF NOT EXISTS typing_indicators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_session_id uuid NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  is_typing boolean DEFAULT false,
  last_typed_at timestamptz DEFAULT now(),
  
  UNIQUE(chat_session_id, user_id)
);

-- Message reactions (for future enhancement)
CREATE TABLE IF NOT EXISTS message_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  reaction_type text NOT NULL,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_reaction_type CHECK (reaction_type IN ('like', 'helpful', 'unclear', 'resolved')),
  UNIQUE(message_id, user_id, reaction_type)
);

-- Enable RLS
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE typing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for chat_sessions
CREATE POLICY "Chat participants can access sessions"
  ON chat_sessions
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

CREATE POLICY "Chat participants can update sessions"
  ON chat_sessions
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for messages
CREATE POLICY "Chat participants can read messages"
  ON messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM chat_sessions cs
      WHERE cs.id = chat_session_id
      AND (
        cs.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM lawyer_profiles lp 
          WHERE lp.id = cs.lawyer_id 
          AND lp.user_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Chat participants can send messages"
  ON messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM chat_sessions cs
      WHERE cs.id = chat_session_id
      AND (
        cs.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM lawyer_profiles lp 
          WHERE lp.id = cs.lawyer_id 
          AND lp.user_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Message authors can update their messages"
  ON messages
  FOR UPDATE
  TO authenticated
  USING (sender_id = auth.uid());

-- RLS Policies for message_attachments
CREATE POLICY "Chat participants can access attachments"
  ON message_attachments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM messages m
      JOIN chat_sessions cs ON cs.id = m.chat_session_id
      WHERE m.id = message_id
      AND (
        cs.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM lawyer_profiles lp 
          WHERE lp.id = cs.lawyer_id 
          AND lp.user_id = auth.uid()
        )
      )
    )
  );

-- RLS Policies for typing_indicators
CREATE POLICY "Chat participants can manage typing indicators"
  ON typing_indicators
  FOR ALL
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM chat_sessions cs
      WHERE cs.id = chat_session_id
      AND (
        cs.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM lawyer_profiles lp 
          WHERE lp.id = cs.lawyer_id 
          AND lp.user_id = auth.uid()
        )
      )
    )
  );

-- Updated at triggers
CREATE TRIGGER update_chat_sessions_updated_at
  BEFORE UPDATE ON chat_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_consultation_notes_updated_at
  BEFORE UPDATE ON consultation_notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create chat session when consultation is created
CREATE OR REPLACE FUNCTION create_chat_session_for_consultation()
RETURNS trigger AS $$
BEGIN
  INSERT INTO chat_sessions (consultation_id, user_id, lawyer_id)
  VALUES (NEW.id, NEW.user_id, NEW.lawyer_id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create chat session
CREATE TRIGGER create_chat_session_on_consultation
  AFTER INSERT ON consultations
  FOR EACH ROW EXECUTE FUNCTION create_chat_session_for_consultation();

-- Function to update unread counts
CREATE OR REPLACE FUNCTION update_unread_counts()
RETURNS trigger AS $$
BEGIN
  -- Update unread counts based on sender type
  IF NEW.sender_type = 'user' THEN
    UPDATE chat_sessions 
    SET lawyer_unread_count = lawyer_unread_count + 1,
        last_message_id = NEW.id,
        last_message_at = NEW.created_at
    WHERE id = NEW.chat_session_id;
  ELSIF NEW.sender_type = 'lawyer' THEN
    UPDATE chat_sessions 
    SET user_unread_count = user_unread_count + 1,
        last_message_id = NEW.id,
        last_message_at = NEW.created_at
    WHERE id = NEW.chat_session_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update unread counts
CREATE TRIGGER update_unread_counts_on_message
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_unread_counts();

-- Function to mark messages as read
CREATE OR REPLACE FUNCTION mark_messages_as_read(p_chat_session_id uuid)
RETURNS void AS $$
DECLARE
  current_user_id uuid := auth.uid();
  is_lawyer boolean;
BEGIN
  -- Check if current user is the lawyer for this session
  SELECT EXISTS (
    SELECT 1 FROM chat_sessions cs
    JOIN lawyer_profiles lp ON lp.id = cs.lawyer_id
    WHERE cs.id = p_chat_session_id AND lp.user_id = current_user_id
  ) INTO is_lawyer;
  
  -- Update messages as read
  UPDATE messages 
  SET read_at = now(), read_by = current_user_id
  WHERE chat_session_id = p_chat_session_id 
  AND read_at IS NULL
  AND sender_id != current_user_id;
  
  -- Reset unread count
  IF is_lawyer THEN
    UPDATE chat_sessions 
    SET lawyer_unread_count = 0
    WHERE id = p_chat_session_id;
  ELSE
    UPDATE chat_sessions 
    SET user_unread_count = 0
    WHERE id = p_chat_session_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;