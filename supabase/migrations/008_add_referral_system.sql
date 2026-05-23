-- Migration 008: Add Referral System Columns to profiles
-- Enables the viral growth loop through referral tracking

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES profiles(id);

-- Index for fast referral code lookups
CREATE INDEX IF NOT EXISTS idx_profiles_referral_code ON profiles(referral_code);

-- Index for finding users referred by a specific person
CREATE INDEX IF NOT EXISTS idx_profiles_referred_by ON profiles(referred_by);

-- Generate unique referral codes for existing users who don't have one
-- Uses first 8 characters of a UUID, prefixed with "RESET"
UPDATE profiles
SET referral_code = 'RESET' || UPPER(LEFT(REPLACE(gen_random_uuid()::text, '-', ''), 8))
WHERE referral_code IS NULL;

-- Add a NOT NULL constraint after populating existing rows
-- (Skip if you want to allow nulls for users who haven't been assigned a code yet)
-- ALTER TABLE profiles ALTER COLUMN referral_code SET NOT NULL;

-- RLS policy: users can read their own referral_code
DROP POLICY IF EXISTS "Users can read own referral fields" ON profiles;
CREATE POLICY "Users can read own referral fields"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- RLS policy: service role can update referral fields
DROP POLICY IF EXISTS "Service role can manage referrals" ON profiles;
CREATE POLICY "Service role can manage referrals"
  ON profiles FOR ALL
  USING (auth.role() = 'service_role');
