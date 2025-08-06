/*
  # Sample Data for Development and Testing

  1. Sample Data
    - Test users with different roles
    - Sample lawyers with complete profiles
    - Practice area assignments
    - Sample consultations and messages

  2. Development Support
    - Realistic test data for frontend development
    - Various user scenarios and edge cases
    - Complete data relationships

  Note: This should only be run in development environments
*/

-- Insert sample users (only if no users exist)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM user_profiles LIMIT 1) THEN
    
    -- Sample consumer users
    INSERT INTO user_profiles (id, email, first_name, last_name, phone, primary_role, current_role) VALUES
      ('550e8400-e29b-41d4-a716-446655440001', 'john.doe@email.com', 'John', 'Doe', '+27 82 123 4567', 'CONSUMER', 'CONSUMER'),
      ('550e8400-e29b-41d4-a716-446655440002', 'sarah.johnson@email.com', 'Sarah', 'Johnson', '+27 83 234 5678', 'CONSUMER', 'CONSUMER'),
      ('550e8400-e29b-41d4-a716-446655440003', 'michael.brown@email.com', 'Michael', 'Brown', '+27 84 345 6789', 'CONSUMER', 'CONSUMER');
    
    -- Sample lawyer users
    INSERT INTO user_profiles (id, email, first_name, last_name, phone, primary_role, current_role) VALUES
      ('550e8400-e29b-41d4-a716-446655440011', 'alexandra.smith@lawfirm.co.za', 'Alexandra', 'Smith', '+27 11 123 4567', 'LAWYER', 'LAWYER'),
      ('550e8400-e29b-41d4-a716-446655440012', 'thabo.mthembu@legal.co.za', 'Thabo', 'Mthembu', '+27 21 234 5678', 'LAWYER', 'LAWYER'),
      ('550e8400-e29b-41d4-a716-446655440013', 'priya.patel@attorneys.co.za', 'Priya', 'Patel', '+27 31 345 6789', 'LAWYER', 'LAWYER');
    
    -- Admin user
    INSERT INTO user_profiles (id, email, first_name, last_name, phone, primary_role, current_role) VALUES
      ('550e8400-e29b-41d4-a716-446655440021', 'admin@legalmatch.co.za', 'Admin', 'User', '+27 11 000 0000', 'ADMIN', 'ADMIN');
    
    -- Multi-role user
    INSERT INTO user_profiles (id, email, first_name, last_name, phone, primary_role, current_role) VALUES
      ('550e8400-e29b-41d4-a716-446655440031', 'multi.role@legalmatch.co.za', 'Multi', 'Role', '+27 11 111 1111', 'CONSUMER', 'CONSUMER');
    
    -- Insert user roles
    INSERT INTO user_roles (user_id, role) VALUES
      ('550e8400-e29b-41d4-a716-446655440001', 'CONSUMER'),
      ('550e8400-e29b-41d4-a716-446655440002', 'CONSUMER'),
      ('550e8400-e29b-41d4-a716-446655440003', 'CONSUMER'),
      ('550e8400-e29b-41d4-a716-446655440011', 'LAWYER'),
      ('550e8400-e29b-41d4-a716-446655440012', 'LAWYER'),
      ('550e8400-e29b-41d4-a716-446655440013', 'LAWYER'),
      ('550e8400-e29b-41d4-a716-446655440021', 'ADMIN'),
      ('550e8400-e29b-41d4-a716-446655440031', 'CONSUMER'),
      ('550e8400-e29b-41d4-a716-446655440031', 'LAWYER'); -- Multi-role user
    
    -- Sample lawyer profiles
    INSERT INTO lawyer_profiles (id, user_id, lpc_number, years_experience, bio, hourly_rate, consultation_fee, rating, review_count, is_verified, is_available, location, languages, specializations, sla_compliance, response_time) VALUES
      ('660e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440011', 'LPC123456789', 15, 
       'Experienced corporate lawyer with over 15 years specializing in mergers & acquisitions and intellectual property law.', 
       2500, 750, 4.8, 127, true, true, 'Johannesburg, Gauteng', 
       ARRAY['English', 'Afrikaans'], ARRAY['Mergers & Acquisitions', 'Intellectual Property'], 98, 45),
      
      ('660e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440012', 'LPC987654321', 12,
       'Dedicated criminal defense attorney with a passion for justice. Fluent in multiple South African languages.',
       2200, 650, 4.9, 89, true, true, 'Cape Town, Western Cape',
       ARRAY['English', 'Zulu', 'Xhosa', 'Afrikaans'], ARRAY['Criminal Defense', 'White Collar Crime'], 95, 30),
      
      ('660e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440013', 'LPC456789123', 10,
       'Compassionate family law attorney who provides personalized attention and culturally sensitive legal services.',
       1800, 500, 4.7, 156, true, true, 'Durban, KwaZulu-Natal',
       ARRAY['English', 'Hindi', 'Gujarati', 'Tamil'], ARRAY['Family Law', 'Immigration Law'], 92, 60);
    
    -- Sample lawyer practice areas
    INSERT INTO lawyer_practice_areas (lawyer_id, practice_area_id, expertise_level, years_experience, is_primary) VALUES
      ('660e8400-e29b-41d4-a716-446655440011', (SELECT id FROM practice_areas WHERE slug = 'corporate-law'), 'expert', 15, true),
      ('660e8400-e29b-41d4-a716-446655440011', (SELECT id FROM practice_areas WHERE slug = 'intellectual-property'), 'expert', 12, false),
      ('660e8400-e29b-41d4-a716-446655440012', (SELECT id FROM practice_areas WHERE slug = 'criminal-law'), 'expert', 12, true),
      ('660e8400-e29b-41d4-a716-446655440012', (SELECT id FROM practice_areas WHERE slug = 'employment-law'), 'intermediate', 8, false),
      ('660e8400-e29b-41d4-a716-446655440013', (SELECT id FROM practice_areas WHERE slug = 'family-law'), 'expert', 10, true),
      ('660e8400-e29b-41d4-a716-446655440013', (SELECT id FROM practice_areas WHERE slug = 'immigration-law'), 'intermediate', 6, false);
    
    -- Sample lawyer education
    INSERT INTO lawyer_education (lawyer_id, institution, degree, graduation_year, is_law_degree) VALUES
      ('660e8400-e29b-41d4-a716-446655440011', 'University of the Witwatersrand', 'LLB', 2008, true),
      ('660e8400-e29b-41d4-a716-446655440011', 'Harvard Law School', 'LLM Corporate Law', 2010, true),
      ('660e8400-e29b-41d4-a716-446655440012', 'University of Cape Town', 'LLB', 2011, true),
      ('660e8400-e29b-41d4-a716-446655440012', 'University of Cape Town', 'LLM Criminal Law', 2013, true),
      ('660e8400-e29b-41d4-a716-446655440013', 'University of KwaZulu-Natal', 'LLB', 2013, true),
      ('660e8400-e29b-41d4-a716-446655440013', 'University of London', 'LLM Family Law', 2015, true);
    
    -- Sample lawyer certifications
    INSERT INTO lawyer_certifications (lawyer_id, certification_name, issuing_organization, issue_date) VALUES
      ('660e8400-e29b-41d4-a716-446655440011', 'Admitted Attorney of the High Court', 'Law Society of South Africa', '2008-12-01'),
      ('660e8400-e29b-41d4-a716-446655440011', 'Notary Public', 'Law Society of South Africa', '2010-06-15'),
      ('660e8400-e29b-41d4-a716-446655440012', 'Admitted Attorney of the High Court', 'Law Society of South Africa', '2011-11-30'),
      ('660e8400-e29b-41d4-a716-446655440012', 'Criminal Law Specialist', 'Law Society of South Africa', '2014-03-20'),
      ('660e8400-e29b-41d4-a716-446655440013', 'Admitted Attorney of the High Court', 'Law Society of South Africa', '2013-12-10'),
      ('660e8400-e29b-41d4-a716-446655440013', 'Family Mediator', 'Family Mediation South Africa', '2016-08-15');
    
    -- Sample lawyer availability
    INSERT INTO lawyer_availability (lawyer_id, day_of_week, start_time, end_time, is_recurring) VALUES
      ('660e8400-e29b-41d4-a716-446655440011', 1, '09:00', '17:00', true), -- Monday
      ('660e8400-e29b-41d4-a716-446655440011', 2, '09:00', '17:00', true), -- Tuesday
      ('660e8400-e29b-41d4-a716-446655440011', 3, '09:00', '17:00', true), -- Wednesday
      ('660e8400-e29b-41d4-a716-446655440011', 4, '09:00', '17:00', true), -- Thursday
      ('660e8400-e29b-41d4-a716-446655440011', 5, '09:00', '15:00', true), -- Friday
      
      ('660e8400-e29b-41d4-a716-446655440012', 1, '08:30', '16:30', true),
      ('660e8400-e29b-41d4-a716-446655440012', 2, '08:30', '16:30', true),
      ('660e8400-e29b-41d4-a716-446655440012', 3, '08:30', '16:30', true),
      ('660e8400-e29b-41d4-a716-446655440012', 4, '08:30', '16:30', true),
      ('660e8400-e29b-41d4-a716-446655440012', 5, '08:30', '14:00', true),
      
      ('660e8400-e29b-41d4-a716-446655440013', 1, '09:00', '16:00', true),
      ('660e8400-e29b-41d4-a716-446655440013', 2, '09:00', '16:00', true),
      ('660e8400-e29b-41d4-a716-446655440013', 3, '09:00', '16:00', true),
      ('660e8400-e29b-41d4-a716-446655440013', 4, '09:00', '16:00', true),
      ('660e8400-e29b-41d4-a716-446655440013', 5, '09:00', '13:00', true);
    
    -- Sample financial accounts
    INSERT INTO financial_accounts (lawyer_id, total_earnings, available_balance, pending_balance) VALUES
      ('660e8400-e29b-41d4-a716-446655440011', 15750.00, 2340.50, 890.25),
      ('660e8400-e29b-41d4-a716-446655440012', 12400.00, 1850.75, 650.00),
      ('660e8400-e29b-41d4-a716-446655440013', 8900.00, 1200.30, 425.00);
    
    -- Sample bank details
    INSERT INTO lawyer_bank_details (lawyer_id, account_holder, bank_name, account_number, branch_code) VALUES
      ('660e8400-e29b-41d4-a716-446655440011', 'Alexandra Smith', 'Standard Bank', '12345678901', '051001'),
      ('660e8400-e29b-41d4-a716-446655440012', 'Thabo Mthembu', 'FNB', '98765432109', '250655'),
      ('660e8400-e29b-41d4-a716-446655440013', 'Priya Patel', 'ABSA', '55667788990', '632005');
    
    -- Sample legal queries
    INSERT INTO legal_queries (id, user_id, description, practice_area_id, urgency, budget_min, budget_max, ai_confidence, status) VALUES
      ('770e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 
       'I need assistance with a corporate merger between two technology companies.', 
       (SELECT id FROM practice_areas WHERE slug = 'corporate-law'), 'medium', 15000, 30000, 0.95, 'matched'),
      
      ('770e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002',
       'I have been charged with fraud and need criminal defense representation.',
       (SELECT id FROM practice_areas WHERE slug = 'criminal-law'), 'high', 10000, 20000, 0.92, 'matched'),
      
      ('770e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003',
       'Going through a divorce and need help with custody arrangements.',
       (SELECT id FROM practice_areas WHERE slug = 'family-law'), 'medium', 8000, 15000, 0.88, 'matched');
    
    -- Sample consultations
    INSERT INTO consultations (id, user_id, lawyer_id, query_id, scheduled_at, duration, status, meeting_type, fee, payment_status) VALUES
      ('880e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440011', 
       '770e8400-e29b-41d4-a716-446655440001', '2024-12-20 10:00:00+00', 60, 'scheduled', 'virtual', 750.00, 'paid'),
      
      ('880e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440012',
       '770e8400-e29b-41d4-a716-446655440002', '2024-12-21 14:30:00+00', 45, 'scheduled', 'in_person', 650.00, 'paid'),
      
      ('880e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440013',
       '770e8400-e29b-41d4-a716-446655440003', '2024-12-22 11:00:00+00', 60, 'scheduled', 'virtual', 500.00, 'paid');
    
    -- Sample payments
    INSERT INTO payments (id, user_id, consultation_id, amount, currency, status, payment_method, transaction_id) VALUES
      ('990e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', '880e8400-e29b-41d4-a716-446655440001', 
       750.00, 'ZAR', 'completed', 'stripe', 'txn_1234567890abcdef'),
      
      ('990e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', '880e8400-e29b-41d4-a716-446655440002',
       650.00, 'ZAR', 'completed', 'ozow', 'ozow_tx_987654321'),
      
      ('990e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', '880e8400-e29b-41d4-a716-446655440003',
       500.00, 'ZAR', 'completed', 'stripe', 'txn_abcdef1234567890');
    
    -- Sample reviews
    INSERT INTO reviews (id, user_id, lawyer_id, consultation_id, rating, title, comment, is_anonymous) VALUES
      ('aa0e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440011', 
       '880e8400-e29b-41d4-a716-446655440001', 5, 'Exceptional Legal Expertise',
       'Alexandra guided us through a complex merger with professionalism and attention to detail. Highly recommend!', false),
      
      ('aa0e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440012',
       '880e8400-e29b-41d4-a716-446655440002', 5, 'Outstanding Criminal Defense',
       'Thabo fought tirelessly for my case and achieved an excellent outcome. Very knowledgeable and dedicated.', false),
      
      ('aa0e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440013',
       '880e8400-e29b-41d4-a716-446655440003', 5, 'Compassionate Family Lawyer',
       'Priya was incredibly understanding during my difficult divorce. Her cultural sensitivity made all the difference.', false);
    
    -- Refresh the materialized view
    REFRESH MATERIALIZED VIEW lawyer_search_view;
    
  END IF;
END $$;