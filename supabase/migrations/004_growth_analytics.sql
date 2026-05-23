-- Migration 003: Growth Analytics Views
-- Creates views for tracking key business metrics

-- ============================================================
-- View: growth_metrics
-- Tracks DAU, Retention, and Paywall Conversion
-- ============================================================

CREATE OR REPLACE VIEW growth_metrics AS

WITH daily_active_users AS (
  -- DAU: Unique users who started a session each day
  SELECT
    created_at::date AS day,
    COUNT(DISTINCT user_id) AS dau
  FROM events
  WHERE event_type = 'session_start'
  GROUP BY created_at::date
),

cohort_sizes AS (
  -- First session date for each user (acquisition cohort)
  SELECT
    user_id,
    MIN(created_at::date) AS first_seen_date
  FROM events
  WHERE event_type = 'session_start'
  GROUP BY user_id
),

cohort_retention AS (
  -- Day-N retention: users who came back N days after first session
  SELECT
    c.first_seen_date AS cohort_date,
    COUNT(DISTINCT c.user_id) AS total_users,
    COUNT(DISTINCT CASE WHEN e.created_at::date = c.first_seen_date + 1 THEN e.user_id END) AS day_1_retained,
    COUNT(DISTINCT CASE WHEN e.created_at::date = c.first_seen_date + 6 THEN e.user_id END) AS day_7_retained
  FROM cohort_sizes c
  LEFT JOIN events e ON e.user_id = c.user_id
    AND e.event_type = 'session_start'
    AND e.created_at::date IN (c.first_seen_date + 1, c.first_seen_date + 6)
  GROUP BY c.first_seen_date
),

paywall_conversion AS (
  -- Paywall conversion rate by day
  SELECT
    DATE_TRUNC('day', e.created_at) AS day,
    COUNT(DISTINCT e.user_id) AS viewers,
    COUNT(DISTINCT p.user_id) AS converters,
    CASE
      WHEN COUNT(DISTINCT e.user_id) > 0
      THEN ROUND(
        (COUNT(DISTINCT p.user_id)::numeric / COUNT(DISTINCT e.user_id)::numeric) * 100,
        2
      )
      ELSE 0
    END AS conversion_percentage
  FROM events e
  LEFT JOIN events p
    ON p.user_id = e.user_id
    AND p.event_type = 'premium_conversion'
    AND DATE_TRUNC('day', p.created_at) = DATE_TRUNC('day', e.created_at)
  WHERE e.event_type = 'paywall_viewed'
  GROUP BY DATE_TRUNC('day', e.created_at)
),

premium_users AS (
  -- Current premium user count
  SELECT COUNT(*) AS total_premium_users
  FROM profiles
  WHERE is_premium = true
)

-- Final aggregated output
SELECT
  dau.day AS date,
  dau.dau,
  ROUND(
    CASE WHEN cs.total_users > 0
    THEN (cs.day_1_retained::numeric / cs.total_users::numeric) * 100
    ELSE 0 END,
    2
  ) AS day_1_retention_pct,
  ROUND(
    CASE WHEN cs.total_users > 0
    THEN (cs.day_7_retained::numeric / cs.total_users::numeric) * 100
    ELSE 0 END,
    2
  ) AS day_7_retention_pct,
  pc.viewers AS paywall_viewers,
  pc.converters AS paywall_converters,
  pc.conversion_percentage AS paywall_conversion_pct,
  pu.total_premium_users
FROM daily_active_users dau
LEFT JOIN cohort_retention cs ON cs.cohort_date = dau.day
LEFT JOIN paywall_conversion pc ON pc.day = dau.day::timestamp
CROSS JOIN premium_users pu
ORDER BY dau.day DESC;

-- ============================================================
-- View: user_engagement_summary
-- Per-user summary for personalized insights
-- ============================================================
CREATE OR REPLACE VIEW user_engagement_summary AS
SELECT
  p.id AS user_id,
  p.email,
  p.is_premium,
  p.subscription_status,
  COUNT(DISTINCT dp.id) AS total_resets,
  COUNT(DISTINCT r.id) AS total_reflections,
  COUNT(DISTINCT CASE WHEN e.event_type = 'fix_my_day_triggered' THEN e.id END) AS total_fix_my_day_uses,
  MAX(dp.created_at) AS last_reset_date,
  MAX(r.created_at) AS last_reflection_date,
  CASE
    WHEN MAX(dp.created_at) >= CURRENT_DATE THEN 'active_today'
    WHEN MAX(dp.created_at) >= CURRENT_DATE - INTERVAL '7 days' THEN 'active_this_week'
    WHEN MAX(dp.created_at) >= CURRENT_DATE - INTERVAL '30 days' THEN 'active_this_month'
    ELSE 'inactive'
  END AS engagement_status
FROM profiles p
LEFT JOIN events e ON e.user_id = p.id
LEFT JOIN daily_plans dp ON dp.user_id = p.id
LEFT JOIN reflections r ON r.user_id = p.id
GROUP BY p.id, p.email, p.is_premium, p.subscription_status;

-- ============================================================
-- Grant access to the views (authenticated users + service role)
-- ============================================================
ALTER VIEW growth_metrics OWNER TO authenticated;
ALTER VIEW user_engagement_summary OWNER TO authenticated;
GRANT SELECT ON growth_metrics TO authenticated;
GRANT SELECT ON user_engagement_summary TO authenticated;
