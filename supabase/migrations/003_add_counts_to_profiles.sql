-- Add reset_count and fix_my_day_count to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS reset_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS fix_my_day_count INTEGER DEFAULT 0;

-- Ensure RLS allows users to update these fields
-- The existing policy "Users can update own profile" should cover this
-- but let's double check if we need to refine it.
-- Current policy:
-- CREATE POLICY "Users can update own profile"
--   ON profiles FOR UPDATE
--   USING (auth.uid() = id)
--   WITH CHECK (auth.uid() = id);
