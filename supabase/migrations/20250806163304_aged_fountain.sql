/*
  # Reviews, Ratings, and Dispute Management

  1. New Tables
    - `reviews` - Client reviews and ratings for lawyers
    - `disputes` - Dispute resolution system
    - `dispute_messages` - Communication during dispute resolution
    - `lawyer_ratings_summary` - Aggregated rating data

  2. Security
    - Enable RLS with appropriate access controls
    - Secure dispute handling
    - Anonymous review support

  3. Features
    - 5-star rating system
    - Anonymous reviews
    - Dispute resolution workflow
    - Rating aggregation and caching
*/

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  consultation_id uuid UNIQUE NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  rating integer NOT NULL,
  title text,
  comment text,
  is_anonymous boolean DEFAULT false,
  is_verified boolean DEFAULT false,
  is_featured boolean DEFAULT false,
  helpful_count integer DEFAULT 0,
  response_from_lawyer text,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_rating CHECK (rating >= 1 AND rating <= 5),
  CONSTRAINT valid_helpful_count CHECK (helpful_count >= 0)
);

-- Review helpfulness votes
CREATE TABLE IF NOT EXISTS review_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  is_helpful boolean NOT NULL,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(review_id, user_id)
);

-- Disputes table
CREATE TABLE IF NOT EXISTS disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  consultation_id uuid NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  dispute_type text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  status text DEFAULT 'open',
  priority text DEFAULT 'medium',
  assigned_to uuid REFERENCES user_profiles(id),
  resolution text,
  resolution_type text,
  resolved_at timestamptz,
  resolved_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_dispute_type CHECK (dispute_type IN (
    'service_quality', 'billing_dispute', 'communication_issue', 
    'cancellation_dispute', 'refund_request', 'professional_conduct'
  )),
  CONSTRAINT valid_status CHECK (status IN ('open', 'investigating', 'resolved', 'closed', 'escalated')),
  CONSTRAINT valid_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  CONSTRAINT valid_resolution_type CHECK (resolution_type IS NULL OR resolution_type IN (
    'refund_issued', 'service_credit', 'warning_issued', 'no_action', 'account_suspended'
  ))
);

-- Dispute messages for communication
CREATE TABLE IF NOT EXISTS dispute_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id uuid NOT NULL REFERENCES disputes(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES user_profiles(id),
  content text NOT NULL,
  is_internal boolean DEFAULT false, -- Internal admin/moderator notes
  attachments jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

-- Lawyer ratings summary (for performance)
CREATE TABLE IF NOT EXISTS lawyer_ratings_summary (
  lawyer_id uuid PRIMARY KEY REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  total_reviews integer DEFAULT 0,
  average_rating numeric(3,2) DEFAULT 0.0,
  rating_distribution jsonb DEFAULT '{"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}',
  last_review_at timestamptz,
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispute_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_ratings_summary ENABLE ROW LEVEL SECURITY;

-- RLS Policies for reviews
CREATE POLICY "Public can read non-anonymous reviews"
  ON reviews
  FOR SELECT
  TO authenticated, anon
  USING (is_anonymous = false OR user_id = auth.uid());

CREATE POLICY "Users can create reviews for their consultations"
  ON reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM consultations c 
      WHERE c.id = consultation_id 
      AND c.user_id = auth.uid() 
      AND c.status = 'completed'
    )
  );

CREATE POLICY "Users can update own reviews"
  ON reviews
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Lawyers can respond to reviews"
  ON reviews
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for review_votes
CREATE POLICY "Users can vote on reviews"
  ON review_votes
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for disputes
CREATE POLICY "Dispute participants can access disputes"
  ON disputes
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role IN ('ADMIN', 'MODERATOR') 
      AND ur.is_active = true
    )
  );

CREATE POLICY "Users can create disputes for their consultations"
  ON disputes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM consultations c 
      WHERE c.id = consultation_id 
      AND c.user_id = auth.uid()
    )
  );

-- RLS Policies for dispute_messages
CREATE POLICY "Dispute participants can read messages"
  ON dispute_messages
  FOR SELECT
  TO authenticated
  USING (
    (is_internal = false) OR
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role IN ('ADMIN', 'MODERATOR') 
      AND ur.is_active = true
    ) OR
    EXISTS (
      SELECT 1 FROM disputes d
      WHERE d.id = dispute_id 
      AND (
        d.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM lawyer_profiles lp 
          WHERE lp.id = d.lawyer_id 
          AND lp.user_id = auth.uid()
        )
      )
    )
  );

-- RLS Policies for lawyer_ratings_summary
CREATE POLICY "Ratings summary is publicly readable"
  ON lawyer_ratings_summary
  FOR SELECT
  TO authenticated, anon
  USING (true);

-- Updated at triggers
CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_disputes_updated_at
  BEFORE UPDATE ON disputes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lawyer_ratings_summary_updated_at
  BEFORE UPDATE ON lawyer_ratings_summary
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update lawyer rating summary
CREATE OR REPLACE FUNCTION update_lawyer_rating_summary()
RETURNS trigger AS $$
DECLARE
  lawyer_id_to_update uuid;
  rating_stats record;
BEGIN
  -- Determine which lawyer to update
  IF TG_OP = 'DELETE' THEN
    lawyer_id_to_update := OLD.lawyer_id;
  ELSE
    lawyer_id_to_update := NEW.lawyer_id;
  END IF;
  
  -- Calculate new rating statistics
  SELECT 
    COUNT(*) as total_reviews,
    AVG(rating) as average_rating,
    json_object_agg(rating::text, count) as rating_distribution,
    MAX(created_at) as last_review_at
  INTO rating_stats
  FROM (
    SELECT 
      rating,
      COUNT(*) as count,
      created_at
    FROM reviews 
    WHERE lawyer_id = lawyer_id_to_update
    GROUP BY rating, created_at
  ) rating_counts;
  
  -- Update or insert rating summary
  INSERT INTO lawyer_ratings_summary (
    lawyer_id, total_reviews, average_rating, rating_distribution, last_review_at
  ) VALUES (
    lawyer_id_to_update, 
    rating_stats.total_reviews, 
    rating_stats.average_rating,
    rating_stats.rating_distribution,
    rating_stats.last_review_at
  )
  ON CONFLICT (lawyer_id) DO UPDATE SET
    total_reviews = rating_stats.total_reviews,
    average_rating = rating_stats.average_rating,
    rating_distribution = rating_stats.rating_distribution,
    last_review_at = rating_stats.last_review_at,
    updated_at = now();
  
  -- Update lawyer profile rating
  UPDATE lawyer_profiles 
  SET 
    rating = rating_stats.average_rating,
    review_count = rating_stats.total_reviews,
    updated_at = now()
  WHERE id = lawyer_id_to_update;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update rating summary
CREATE TRIGGER update_rating_summary_on_review_change
  AFTER INSERT OR UPDATE OR DELETE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_lawyer_rating_summary();

-- Function to update review helpfulness count
CREATE OR REPLACE FUNCTION update_review_helpfulness()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.is_helpful THEN
      UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = NEW.review_id;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.is_helpful != NEW.is_helpful THEN
      IF NEW.is_helpful THEN
        UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = NEW.review_id;
      ELSE
        UPDATE reviews SET helpful_count = helpful_count - 1 WHERE id = NEW.review_id;
      END IF;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.is_helpful THEN
      UPDATE reviews SET helpful_count = helpful_count - 1 WHERE id = OLD.review_id;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for review helpfulness
CREATE TRIGGER update_review_helpfulness_on_vote
  AFTER INSERT OR UPDATE OR DELETE ON review_votes
  FOR EACH ROW EXECUTE FUNCTION update_review_helpfulness();