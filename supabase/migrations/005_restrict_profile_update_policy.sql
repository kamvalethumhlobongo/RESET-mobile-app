-- Migration 004: Restrict profiles UPDATE policy to non-payment fields
-- Users should NOT be able to set is_premium, stripe_customer_id, 
-- subscription_id, or subscription_status via the client.
-- Only the service_role (via Stripe webhooks) should modify these fields.

-- Drop the existing permissive UPDATE policy
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own non-payment fields" ON profiles;
DROP POLICY IF EXISTS "Users can update own non-payment profile fields" ON profiles;

-- Recreate with column-level restriction
CREATE POLICY "Users can update own non-payment profile fields"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id 
    AND (
      is_premium IS NOT DISTINCT FROM (SELECT is_premium FROM profiles WHERE id = auth.uid())
      AND stripe_customer_id IS NOT DISTINCT FROM (SELECT stripe_customer_id FROM profiles WHERE id = auth.uid())
      AND subscription_id IS NOT DISTINCT FROM (SELECT subscription_id FROM profiles WHERE id = auth.uid())
      AND subscription_status IS NOT DISTINCT FROM (SELECT subscription_status FROM profiles WHERE id = auth.uid())
    )
  );

-- Service role can still manage all subscription fields
DROP POLICY IF EXISTS "Service role can manage subscriptions" ON profiles;
CREATE POLICY "Service role can manage subscriptions"
  ON profiles FOR ALL
  USING (auth.role() = 'service_role');
