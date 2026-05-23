-- Migration 006: Add Paystack columns to profiles table
-- This is additive - Stripe columns remain for backward compatibility

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS paystack_customer_code TEXT,
ADD COLUMN IF NOT EXISTS paystack_authorization JSONB;

-- Index for Paystack customer lookups
CREATE INDEX IF NOT EXISTS idx_profiles_paystack_customer_code ON profiles(paystack_customer_code);
