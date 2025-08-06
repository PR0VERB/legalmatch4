/*
  # User Management and Authentication Schema

  1. New Tables
    - `user_profiles` - Extended user profile information
    - `user_roles` - User role assignments with support for multiple roles
    - `user_sessions` - Track user sessions and activity

  2. Security
    - Enable RLS on all tables
    - Add policies for user data access
    - Secure role-based access control

  3. Functions
    - Role switching functionality
    - User profile management
*/

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User profiles table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text,
  profile_image text,
  display_name text GENERATED ALWAYS AS (first_name || ' ' || last_name) STORED,
  primary_role text NOT NULL DEFAULT 'CONSUMER',
  current_role text NOT NULL DEFAULT 'CONSUMER',
  is_active boolean DEFAULT true,
  email_verified boolean DEFAULT false,
  phone_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_primary_role CHECK (primary_role IN ('CONSUMER', 'LAWYER', 'ADMIN', 'MODERATOR')),
  CONSTRAINT valid_current_role CHECK (current_role IN ('CONSUMER', 'LAWYER', 'ADMIN', 'MODERATOR'))
);

-- User roles table for multiple role support
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  role text NOT NULL,
  granted_at timestamptz DEFAULT now(),
  granted_by uuid REFERENCES user_profiles(id),
  is_active boolean DEFAULT true,
  
  CONSTRAINT valid_role CHECK (role IN ('CONSUMER', 'LAWYER', 'ADMIN', 'MODERATOR')),
  UNIQUE(user_id, role)
);

-- User sessions table for tracking activity
CREATE TABLE IF NOT EXISTS user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  session_token text UNIQUE NOT NULL,
  ip_address inet,
  user_agent text,
  last_activity timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON user_profiles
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

-- RLS Policies for user_roles
CREATE POLICY "Users can read own roles"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can manage all roles"
  ON user_roles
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

-- RLS Policies for user_sessions
CREATE POLICY "Users can read own sessions"
  ON user_sessions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Function to handle user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO user_profiles (id, email, first_name, last_name, primary_role, current_role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'CONSUMER'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'CONSUMER')
  );
  
  -- Add primary role to user_roles table
  INSERT INTO user_roles (user_id, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'role', 'CONSUMER'));
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to switch user role
CREATE OR REPLACE FUNCTION switch_user_role(target_role text)
RETURNS json AS $$
DECLARE
  user_record user_profiles%ROWTYPE;
  role_exists boolean;
BEGIN
  -- Get current user
  SELECT * INTO user_record FROM user_profiles WHERE id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;
  
  -- Check if user has the target role
  SELECT EXISTS(
    SELECT 1 FROM user_roles 
    WHERE user_id = auth.uid() 
    AND role = target_role 
    AND is_active = true
  ) INTO role_exists;
  
  IF NOT role_exists THEN
    RAISE EXCEPTION 'User does not have access to role: %', target_role;
  END IF;
  
  -- Update current role
  UPDATE user_profiles 
  SET current_role = target_role, updated_at = now()
  WHERE id = auth.uid();
  
  -- Return updated user data
  SELECT row_to_json(up.*) FROM user_profiles up WHERE id = auth.uid() INTO user_record;
  
  RETURN row_to_json(user_record);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's available roles
CREATE OR REPLACE FUNCTION get_user_roles()
RETURNS json AS $$
DECLARE
  roles_array text[];
BEGIN
  SELECT array_agg(role) INTO roles_array
  FROM user_roles 
  WHERE user_id = auth.uid() AND is_active = true;
  
  RETURN to_json(roles_array);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Updated at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();