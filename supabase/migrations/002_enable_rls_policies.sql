-- Enable RLS on all tables and create user-scoped policies
-- Migration 002: Row Level Security for all data tables

-- ============================================================
-- Table: profiles
-- Already has RLS policies from migration 001, ensure completeness
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Service role can manage subscriptions" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- SELECT: users can only view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- INSERT: users can only create their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- UPDATE: users can update own profile (non-payment fields)
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Service role bypass (for Stripe webhooks and Edge Functions)
CREATE POLICY "Service role can manage subscriptions"
  ON profiles FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================================
-- Table: tasks
-- ============================================================
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can create own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can delete own tasks" ON tasks;

CREATE POLICY "Users can view own tasks"
  ON tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own tasks"
  ON tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks"
  ON tasks FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks"
  ON tasks FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- Table: reflections
-- ============================================================
ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own reflections" ON reflections;
DROP POLICY IF EXISTS "Users can create own reflections" ON reflections;
DROP POLICY IF EXISTS "Users can update own reflections" ON reflections;
DROP POLICY IF EXISTS "Users can delete own reflections" ON reflections;

CREATE POLICY "Users can view own reflections"
  ON reflections FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own reflections"
  ON reflections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reflections"
  ON reflections FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reflections"
  ON reflections FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- Table: daily_plans
-- ============================================================
ALTER TABLE daily_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own daily_plans" ON daily_plans;
DROP POLICY IF EXISTS "Users can create own daily_plans" ON daily_plans;
DROP POLICY IF EXISTS "Users can update own daily_plans" ON daily_plans;
DROP POLICY IF EXISTS "Users can delete own daily_plans" ON daily_plans;

CREATE POLICY "Users can view own daily_plans"
  ON daily_plans FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own daily_plans"
  ON daily_plans FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own daily_plans"
  ON daily_plans FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own daily_plans"
  ON daily_plans FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- Table: events (analytics)
-- ============================================================
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own events" ON events;
DROP POLICY IF EXISTS "Users can create own events" ON events;
DROP POLICY IF EXISTS "Service role can manage events" ON events;

-- Users can view their own analytics events
CREATE POLICY "Users can view own events"
  ON events FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create analytics events for themselves
CREATE POLICY "Users can create own events"
  ON events FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Service role can manage all events (for admin analytics)
CREATE POLICY "Service role can manage events"
  ON events FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================================
-- Verify all tables have RLS enabled
-- ============================================================
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('profiles', 'tasks', 'reflections', 'daily_plans', 'events')
ORDER BY tablename;
