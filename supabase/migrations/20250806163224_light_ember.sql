/*
  # Payment and Financial Management

  1. New Tables
    - `payments` - Payment transactions for consultations
    - `payment_intents` - Stripe/payment provider intents
    - `earning_transactions` - Lawyer earnings from consultations
    - `payout_requests` - Lawyer payout requests
    - `financial_accounts` - Lawyer financial account details

  2. Security
    - Enable RLS with strict access controls
    - Secure financial data
    - Audit trail for all transactions

  3. Features
    - Multi-provider payment support (Stripe, Ozow)
    - Automatic earnings calculation
    - Payout management
    - Financial reporting
*/

-- Payment transactions table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  consultation_id uuid NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL,
  currency text DEFAULT 'ZAR',
  status text DEFAULT 'pending',
  payment_method text NOT NULL,
  payment_intent_id text,
  transaction_id text,
  provider_fee numeric(10,2) DEFAULT 0,
  platform_fee numeric(10,2) DEFAULT 0,
  net_amount numeric(10,2),
  failure_reason text,
  refund_amount numeric(10,2) DEFAULT 0,
  refund_reason text,
  refunded_at timestamptz,
  processed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_status CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled')),
  CONSTRAINT valid_payment_method CHECK (payment_method IN ('stripe', 'ozow', 'bank_transfer', 'cash')),
  CONSTRAINT valid_currency CHECK (currency IN ('ZAR', 'USD', 'EUR', 'GBP')),
  CONSTRAINT valid_amount CHECK (amount > 0),
  CONSTRAINT valid_refund CHECK (refund_amount >= 0 AND refund_amount <= amount)
);

-- Payment intents for Stripe integration
CREATE TABLE IF NOT EXISTS payment_intents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id uuid NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  stripe_payment_intent_id text UNIQUE,
  client_secret text NOT NULL,
  amount numeric(10,2) NOT NULL,
  currency text DEFAULT 'ZAR',
  status text DEFAULT 'requires_payment_method',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_intent_status CHECK (status IN (
    'requires_payment_method', 'requires_confirmation', 'requires_action',
    'processing', 'requires_capture', 'cancelled', 'succeeded'
  ))
);

-- Earning transactions for lawyers
CREATE TABLE IF NOT EXISTS earning_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  consultation_id uuid NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  payment_id uuid NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  gross_amount numeric(10,2) NOT NULL,
  platform_fee_rate numeric(5,4) DEFAULT 0.15, -- 15% default
  platform_fee numeric(10,2) NOT NULL,
  net_amount numeric(10,2) NOT NULL,
  status text DEFAULT 'pending',
  payout_date timestamptz,
  payout_id uuid,
  tax_withheld numeric(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_earning_status CHECK (status IN ('pending', 'available', 'paid_out', 'on_hold', 'disputed')),
  CONSTRAINT valid_amounts CHECK (
    gross_amount > 0 AND 
    platform_fee >= 0 AND 
    net_amount >= 0 AND
    gross_amount = platform_fee + net_amount + tax_withheld
  )
);

-- Payout requests table
CREATE TABLE IF NOT EXISTS payout_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL,
  currency text DEFAULT 'ZAR',
  bank_account_id uuid NOT NULL REFERENCES lawyer_bank_details(id),
  status text DEFAULT 'pending',
  processing_fee numeric(10,2) DEFAULT 0,
  net_payout_amount numeric(10,2),
  requested_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  completed_at timestamptz,
  failure_reason text,
  external_transaction_id text,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_payout_status CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  CONSTRAINT valid_payout_amount CHECK (amount > 0),
  CONSTRAINT valid_net_amount CHECK (net_payout_amount >= 0)
);

-- Financial accounts for detailed tracking
CREATE TABLE IF NOT EXISTS financial_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid UNIQUE NOT NULL REFERENCES lawyer_profiles(id) ON DELETE CASCADE,
  total_earnings numeric(12,2) DEFAULT 0,
  available_balance numeric(12,2) DEFAULT 0,
  pending_balance numeric(12,2) DEFAULT 0,
  total_payouts numeric(12,2) DEFAULT 0,
  total_fees_paid numeric(12,2) DEFAULT 0,
  last_payout_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_balances CHECK (
    total_earnings >= 0 AND 
    available_balance >= 0 AND 
    pending_balance >= 0 AND
    total_payouts >= 0
  )
);

-- Enable RLS
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_intents ENABLE ROW LEVEL SECURITY;
ALTER TABLE earning_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payout_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE typing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payments
CREATE POLICY "Users can read own payments"
  ON payments
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Lawyers can read consultation payments"
  ON payments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM consultations c
      JOIN lawyer_profiles lp ON lp.id = c.lawyer_id
      WHERE c.id = consultation_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for earning_transactions
CREATE POLICY "Lawyers can read own earnings"
  ON earning_transactions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for payout_requests
CREATE POLICY "Lawyers can manage own payout requests"
  ON payout_requests
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- RLS Policies for financial_accounts
CREATE POLICY "Lawyers can read own financial account"
  ON financial_accounts
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lawyer_profiles lp 
      WHERE lp.id = lawyer_id 
      AND lp.user_id = auth.uid()
    )
  );

-- Updated at triggers
CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_intents_updated_at
  BEFORE UPDATE ON payment_intents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_financial_accounts_updated_at
  BEFORE UPDATE ON financial_accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_sessions_updated_at
  BEFORE UPDATE ON chat_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create earning transaction when payment completes
CREATE OR REPLACE FUNCTION create_earning_transaction()
RETURNS trigger AS $$
DECLARE
  lawyer_record lawyer_profiles%ROWTYPE;
  platform_fee_amount numeric(10,2);
  net_earning numeric(10,2);
BEGIN
  -- Only process when payment status changes to completed
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    -- Get lawyer information
    SELECT lp.* INTO lawyer_record
    FROM lawyer_profiles lp
    JOIN consultations c ON c.lawyer_id = lp.id
    WHERE c.id = NEW.consultation_id;
    
    -- Calculate fees (15% platform fee)
    platform_fee_amount := NEW.amount * 0.15;
    net_earning := NEW.amount - platform_fee_amount;
    
    -- Create earning transaction
    INSERT INTO earning_transactions (
      lawyer_id, consultation_id, payment_id, gross_amount, 
      platform_fee, net_amount, status
    ) VALUES (
      lawyer_record.id, NEW.consultation_id, NEW.id, NEW.amount,
      platform_fee_amount, net_earning, 'available'
    );
    
    -- Update financial account
    INSERT INTO financial_accounts (lawyer_id, total_earnings, available_balance)
    VALUES (lawyer_record.id, net_earning, net_earning)
    ON CONFLICT (lawyer_id) DO UPDATE SET
      total_earnings = financial_accounts.total_earnings + net_earning,
      available_balance = financial_accounts.available_balance + net_earning,
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for earning transaction creation
CREATE TRIGGER create_earning_on_payment_complete
  AFTER UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION create_earning_transaction();

-- Function to process payout request
CREATE OR REPLACE FUNCTION process_payout_request(
  p_payout_id uuid,
  p_external_transaction_id text DEFAULT NULL,
  p_processing_fee numeric(10,2) DEFAULT 0
)
RETURNS void AS $$
DECLARE
  payout_record payout_requests%ROWTYPE;
  net_amount numeric(10,2);
BEGIN
  -- Get payout request
  SELECT * INTO payout_record FROM payout_requests WHERE id = p_payout_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payout request not found';
  END IF;
  
  -- Calculate net amount
  net_amount := payout_record.amount - p_processing_fee;
  
  -- Update payout request
  UPDATE payout_requests 
  SET 
    status = 'completed',
    processing_fee = p_processing_fee,
    net_payout_amount = net_amount,
    external_transaction_id = p_external_transaction_id,
    processed_at = now(),
    completed_at = now()
  WHERE id = p_payout_id;
  
  -- Update earning transactions
  UPDATE earning_transactions 
  SET status = 'paid_out', payout_date = now(), payout_id = p_payout_id
  WHERE lawyer_id = payout_record.lawyer_id 
  AND status = 'available'
  AND created_at <= payout_record.requested_at;
  
  -- Update financial account
  UPDATE financial_accounts 
  SET 
    available_balance = available_balance - payout_record.amount,
    total_payouts = total_payouts + net_amount,
    last_payout_at = now(),
    updated_at = now()
  WHERE lawyer_id = payout_record.lawyer_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;