/*
  # Database Indexes and Performance Optimization

  1. Indexes
    - Performance indexes for common queries
    - Composite indexes for complex filters
    - Full-text search indexes

  2. Views
    - Materialized views for complex aggregations
    - Simplified views for common queries

  3. Functions
    - Search and filtering functions
    - Performance optimization utilities
*/

-- Performance indexes for user_profiles
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(current_role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_active ON user_profiles(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_profiles_created_at ON user_profiles(created_at);

-- Performance indexes for lawyer_profiles
CREATE INDEX IF NOT EXISTS idx_lawyer_profiles_user_id ON lawyer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_lawyer_profiles_verified ON lawyer_profiles(is_verified) WHERE is_verified = true;
CREATE INDEX IF NOT EXISTS idx_lawyer_profiles_available ON lawyer_profiles(is_available) WHERE is_available = true;
CREATE INDEX IF NOT EXISTS idx_lawyer_profiles_rating ON lawyer_profiles(rating DESC);
CREATE INDEX IF NOT EXISTS idx_lawyer_profiles_location ON lawyer_profiles(location);
CREATE INDEX IF NOT EXISTS idx_lawyer_profiles_hourly_rate ON lawyer_profiles(hourly_rate);
CREATE INDEX IF NOT EXISTS idx_lawyer_profiles_verification_status ON lawyer_profiles(verification_status);

-- Composite index for lawyer search
CREATE INDEX IF NOT EXISTS idx_lawyer_search ON lawyer_profiles(is_verified, is_available, rating DESC, hourly_rate);

-- Performance indexes for consultations
CREATE INDEX IF NOT EXISTS idx_consultations_user_id ON consultations(user_id);
CREATE INDEX IF NOT EXISTS idx_consultations_lawyer_id ON consultations(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_consultations_scheduled_at ON consultations(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_consultations_status ON consultations(status);
CREATE INDEX IF NOT EXISTS idx_consultations_payment_status ON consultations(payment_status);
CREATE INDEX IF NOT EXISTS idx_consultations_created_at ON consultations(created_at);

-- Composite index for consultation queries
CREATE INDEX IF NOT EXISTS idx_consultations_lawyer_status ON consultations(lawyer_id, status, scheduled_at);

-- Performance indexes for messages
CREATE INDEX IF NOT EXISTS idx_messages_chat_session ON messages(chat_session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_read_status ON messages(read_at) WHERE read_at IS NULL;

-- Performance indexes for payments
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_consultation_id ON payments(consultation_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

-- Performance indexes for reviews
CREATE INDEX IF NOT EXISTS idx_reviews_lawyer_id ON reviews(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at);
CREATE INDEX IF NOT EXISTS idx_reviews_anonymous ON reviews(is_anonymous);

-- Performance indexes for notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read_status ON notifications(is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Performance indexes for file_uploads
CREATE INDEX IF NOT EXISTS idx_file_uploads_user_id ON file_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_file_uploads_consultation_id ON file_uploads(consultation_id);
CREATE INDEX IF NOT EXISTS idx_file_uploads_created_at ON file_uploads(created_at);

-- Full-text search indexes
CREATE INDEX IF NOT EXISTS idx_lawyer_profiles_search ON lawyer_profiles 
USING gin(to_tsvector('english', bio || ' ' || COALESCE(specializations::text, '')));

CREATE INDEX IF NOT EXISTS idx_practice_areas_search ON practice_areas 
USING gin(to_tsvector('english', name || ' ' || description));

-- Materialized view for lawyer search with aggregated data
CREATE MATERIALIZED VIEW IF NOT EXISTS lawyer_search_view AS
SELECT 
  lp.id,
  lp.user_id,
  up.first_name,
  up.last_name,
  up.email,
  lp.bio,
  lp.hourly_rate,
  lp.consultation_fee,
  lp.rating,
  lp.review_count,
  lp.is_verified,
  lp.is_available,
  lp.location,
  lp.languages,
  lp.specializations,
  lp.response_time,
  lp.years_experience,
  -- Aggregated practice areas
  COALESCE(
    json_agg(
      json_build_object(
        'id', pa.id,
        'name', pa.name,
        'expertise_level', lpa.expertise_level,
        'years_experience', lpa.years_experience,
        'is_primary', lpa.is_primary
      )
    ) FILTER (WHERE pa.id IS NOT NULL), 
    '[]'::json
  ) as practice_areas,
  -- Search vector for full-text search
  to_tsvector('english', 
    lp.bio || ' ' || 
    COALESCE(lp.specializations::text, '') || ' ' ||
    COALESCE(string_agg(pa.name, ' '), '')
  ) as search_vector,
  lp.created_at,
  lp.updated_at
FROM lawyer_profiles lp
JOIN user_profiles up ON up.id = lp.user_id
LEFT JOIN lawyer_practice_areas lpa ON lpa.lawyer_id = lp.id
LEFT JOIN practice_areas pa ON pa.id = lpa.practice_area_id
WHERE lp.is_verified = true
GROUP BY lp.id, up.id;

-- Index on materialized view
CREATE INDEX IF NOT EXISTS idx_lawyer_search_view_search ON lawyer_search_view USING gin(search_vector);
CREATE INDEX IF NOT EXISTS idx_lawyer_search_view_rating ON lawyer_search_view(rating DESC);
CREATE INDEX IF NOT EXISTS idx_lawyer_search_view_rate ON lawyer_search_view(hourly_rate);

-- Function to refresh lawyer search view
CREATE OR REPLACE FUNCTION refresh_lawyer_search_view()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY lawyer_search_view;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function for advanced lawyer search
CREATE OR REPLACE FUNCTION search_lawyers(
  p_search_query text DEFAULT NULL,
  p_practice_area_ids uuid[] DEFAULT NULL,
  p_min_rating numeric DEFAULT NULL,
  p_max_hourly_rate integer DEFAULT NULL,
  p_location text DEFAULT NULL,
  p_languages text[] DEFAULT NULL,
  p_sort_by text DEFAULT 'rating',
  p_sort_order text DEFAULT 'desc',
  p_limit integer DEFAULT 20,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  lawyer_data json,
  total_count bigint
) AS $$
DECLARE
  base_query text;
  where_conditions text[] := '{}';
  order_clause text;
BEGIN
  -- Build WHERE conditions
  IF p_search_query IS NOT NULL THEN
    where_conditions := array_append(where_conditions, 
      'search_vector @@ plainto_tsquery(''english'', ''' || p_search_query || ''')');
  END IF;
  
  IF p_practice_area_ids IS NOT NULL THEN
    where_conditions := array_append(where_conditions,
      'EXISTS (SELECT 1 FROM jsonb_array_elements(practice_areas) pa WHERE (pa->>''id'')::uuid = ANY(''' || p_practice_area_ids::text || '''))');
  END IF;
  
  IF p_min_rating IS NOT NULL THEN
    where_conditions := array_append(where_conditions, 'rating >= ' || p_min_rating);
  END IF;
  
  IF p_max_hourly_rate IS NOT NULL THEN
    where_conditions := array_append(where_conditions, 'hourly_rate <= ' || p_max_hourly_rate);
  END IF;
  
  IF p_location IS NOT NULL THEN
    where_conditions := array_append(where_conditions, 'location ILIKE ''%' || p_location || '%''');
  END IF;
  
  IF p_languages IS NOT NULL THEN
    where_conditions := array_append(where_conditions, 'languages && ''' || p_languages::text || '''');
  END IF;
  
  -- Build ORDER BY clause
  order_clause := CASE p_sort_by
    WHEN 'rating' THEN 'rating ' || p_sort_order
    WHEN 'price' THEN 'hourly_rate ' || p_sort_order
    WHEN 'experience' THEN 'years_experience ' || p_sort_order
    WHEN 'response_time' THEN 'response_time ' || CASE WHEN p_sort_order = 'desc' THEN 'desc' ELSE 'asc' END
    ELSE 'rating desc'
  END;
  
  -- Execute search query
  RETURN QUERY EXECUTE format('
    WITH search_results AS (
      SELECT 
        row_to_json(lsv.*) as lawyer_data,
        COUNT(*) OVER() as total_count
      FROM lawyer_search_view lsv
      WHERE %s
      ORDER BY %s
      LIMIT %s OFFSET %s
    )
    SELECT lawyer_data, total_count FROM search_results',
    CASE WHEN array_length(where_conditions, 1) > 0 
         THEN array_to_string(where_conditions, ' AND ') 
         ELSE 'true' END,
    order_clause,
    p_limit,
    p_offset
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get consultation dashboard data
CREATE OR REPLACE FUNCTION get_consultation_dashboard(p_user_id uuid)
RETURNS json AS $$
DECLARE
  dashboard_data json;
  user_role text;
BEGIN
  -- Get user's current role
  SELECT current_role INTO user_role FROM user_profiles WHERE id = p_user_id;
  
  IF user_role = 'LAWYER' THEN
    -- Lawyer dashboard
    SELECT json_build_object(
      'upcoming_consultations', upcoming.consultations,
      'recent_messages', recent.messages,
      'earnings_summary', earnings.summary,
      'performance_metrics', performance.metrics
    ) INTO dashboard_data
    FROM (
      SELECT COALESCE(json_agg(
        json_build_object(
          'id', c.id,
          'client_name', up.first_name || ' ' || up.last_name,
          'scheduled_at', c.scheduled_at,
          'duration', c.duration,
          'meeting_type', c.meeting_type,
          'status', c.status
        )
      ), '[]'::json) as consultations
      FROM consultations c
      JOIN user_profiles up ON up.id = c.user_id
      JOIN lawyer_profiles lp ON lp.id = c.lawyer_id
      WHERE lp.user_id = p_user_id
      AND c.scheduled_at > now()
      AND c.status = 'scheduled'
      ORDER BY c.scheduled_at
      LIMIT 5
    ) upcoming
    CROSS JOIN (
      SELECT COALESCE(json_agg(
        json_build_object(
          'id', m.id,
          'content', m.content,
          'sender_name', up.first_name || ' ' || up.last_name,
          'created_at', m.created_at
        )
      ), '[]'::json) as messages
      FROM messages m
      JOIN chat_sessions cs ON cs.id = m.chat_session_id
      JOIN user_profiles up ON up.id = m.sender_id
      JOIN lawyer_profiles lp ON lp.id = cs.lawyer_id
      WHERE lp.user_id = p_user_id
      AND m.sender_type = 'user'
      ORDER BY m.created_at DESC
      LIMIT 5
    ) recent
    CROSS JOIN (
      SELECT json_build_object(
        'total_earnings', COALESCE(fa.total_earnings, 0),
        'available_balance', COALESCE(fa.available_balance, 0),
        'pending_balance', COALESCE(fa.pending_balance, 0)
      ) as summary
      FROM financial_accounts fa
      JOIN lawyer_profiles lp ON lp.id = fa.lawyer_id
      WHERE lp.user_id = p_user_id
    ) earnings
    CROSS JOIN (
      SELECT json_build_object(
        'total_consultations', lp.review_count,
        'average_rating', lp.rating,
        'response_time', lp.response_time
      ) as metrics
      FROM lawyer_profiles lp
      WHERE lp.user_id = p_user_id
    ) performance;
  ELSE
    -- Client dashboard
    SELECT json_build_object(
      'recent_consultations', recent_consultations.consultations,
      'unread_messages', unread.count,
      'pending_reviews', pending_reviews.count
    ) INTO dashboard_data
    FROM (
      SELECT COALESCE(json_agg(
        json_build_object(
          'id', c.id,
          'lawyer_name', up.first_name || ' ' || up.last_name,
          'scheduled_at', c.scheduled_at,
          'status', c.status,
          'practice_area', pa.name
        )
      ), '[]'::json) as consultations
      FROM consultations c
      JOIN lawyer_profiles lp ON lp.id = c.lawyer_id
      JOIN user_profiles up ON up.id = lp.user_id
      LEFT JOIN legal_queries lq ON lq.id = c.query_id
      LEFT JOIN practice_areas pa ON pa.id = lq.practice_area_id
      WHERE c.user_id = p_user_id
      ORDER BY c.created_at DESC
      LIMIT 5
    ) recent_consultations
    CROSS JOIN (
      SELECT COUNT(*) as count
      FROM chat_sessions cs
      WHERE cs.user_id = p_user_id AND cs.user_unread_count > 0
    ) unread
    CROSS JOIN (
      SELECT COUNT(*) as count
      FROM consultations c
      WHERE c.user_id = p_user_id 
      AND c.status = 'completed'
      AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.consultation_id = c.id)
    ) pending_reviews;
  END IF;
  
  RETURN dashboard_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get lawyer availability for booking
CREATE OR REPLACE FUNCTION get_lawyer_availability_slots(
  p_lawyer_id uuid,
  p_start_date date,
  p_end_date date
)
RETURNS json AS $$
DECLARE
  availability_data json;
BEGIN
  SELECT json_agg(
    json_build_object(
      'date', generate_series::date,
      'slots', slots.available_slots
    )
  ) INTO availability_data
  FROM generate_series(p_start_date, p_end_date, '1 day'::interval) generate_series
  CROSS JOIN LATERAL (
    SELECT json_agg(
      json_build_object(
        'start_time', la.start_time,
        'end_time', la.end_time,
        'hourly_rate', COALESCE(la.hourly_rate, lp.hourly_rate),
        'is_available', NOT EXISTS (
          SELECT 1 FROM consultations c
          WHERE c.lawyer_id = p_lawyer_id
          AND c.scheduled_at::date = generate_series::date
          AND c.status IN ('scheduled', 'in_progress')
          AND (
            c.scheduled_at::time BETWEEN la.start_time AND la.end_time OR
            (c.scheduled_at + (c.duration || ' minutes')::interval)::time BETWEEN la.start_time AND la.end_time
          )
        )
      )
    ) as available_slots
    FROM lawyer_availability la
    JOIN lawyer_profiles lp ON lp.id = la.lawyer_id
    WHERE la.lawyer_id = p_lawyer_id
    AND la.is_active = true
    AND (
      (la.is_recurring = true AND EXTRACT(DOW FROM generate_series) = la.day_of_week) OR
      (la.is_recurring = false AND la.specific_date = generate_series::date)
    )
  ) slots;
  
  RETURN COALESCE(availability_data, '[]'::json);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get practice area statistics
CREATE OR REPLACE FUNCTION get_practice_area_stats()
RETURNS json AS $$
BEGIN
  RETURN (
    SELECT json_agg(
      json_build_object(
        'practice_area', pa.name,
        'lawyer_count', stats.lawyer_count,
        'consultation_count', stats.consultation_count,
        'average_rating', stats.average_rating,
        'average_fee', stats.average_fee
      )
    )
    FROM practice_areas pa
    LEFT JOIN (
      SELECT 
        lpa.practice_area_id,
        COUNT(DISTINCT lpa.lawyer_id) as lawyer_count,
        COUNT(DISTINCT c.id) as consultation_count,
        AVG(lp.rating) as average_rating,
        AVG(lp.consultation_fee) as average_fee
      FROM lawyer_practice_areas lpa
      JOIN lawyer_profiles lp ON lp.id = lpa.lawyer_id
      LEFT JOIN consultations c ON c.lawyer_id = lp.id
      WHERE lp.is_verified = true
      GROUP BY lpa.practice_area_id
    ) stats ON stats.practice_area_id = pa.id
    WHERE pa.is_active = true
    ORDER BY pa.sort_order, pa.name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to refresh materialized view when lawyer data changes
CREATE OR REPLACE FUNCTION refresh_lawyer_search_on_change()
RETURNS trigger AS $$
BEGIN
  -- Refresh the materialized view (in production, you might want to do this asynchronously)
  PERFORM refresh_lawyer_search_view();
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers to refresh search view
CREATE TRIGGER refresh_search_on_lawyer_profile_change
  AFTER INSERT OR UPDATE OR DELETE ON lawyer_profiles
  FOR EACH ROW EXECUTE FUNCTION refresh_lawyer_search_on_change();

CREATE TRIGGER refresh_search_on_practice_area_change
  AFTER INSERT OR UPDATE OR DELETE ON lawyer_practice_areas
  FOR EACH ROW EXECUTE FUNCTION refresh_lawyer_search_on_change();

-- Function to clean up old data (for maintenance)
CREATE OR REPLACE FUNCTION cleanup_old_data()
RETURNS void AS $$
BEGIN
  -- Clean up expired sessions
  DELETE FROM user_sessions WHERE expires_at < now();
  
  -- Clean up old activity logs (keep 1 year)
  DELETE FROM user_activity_logs WHERE created_at < now() - interval '1 year';
  
  -- Clean up old notification logs (keep 6 months)
  DELETE FROM notification_logs WHERE created_at < now() - interval '6 months';
  
  -- Clean up expired onboarding sessions
  UPDATE onboarding_sessions 
  SET status = 'expired'
  WHERE expires_at < now() AND status = 'in_progress';
  
  -- Clean up old typing indicators
  DELETE FROM typing_indicators WHERE last_typed_at < now() - interval '5 minutes';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;