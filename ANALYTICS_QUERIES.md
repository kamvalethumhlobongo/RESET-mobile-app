# RESET Behavioral Analytics Queries

These queries can be run in the Supabase SQL Editor to track real user engagement and product performance.

## 1. Daily Active Users (DAU)
Tracks how many unique users started a session each day.
```sql
SELECT 
  count(DISTINCT user_id) as dau, 
  created_at::date as day
FROM events
WHERE event_type = 'session_start'
GROUP BY day
ORDER BY day DESC;
```

## 2. Onboarding Funnel
Measures drop-off at each step of the onboarding flow.
```sql
SELECT 
  event_data->>'step' as step,
  count(DISTINCT user_id) as unique_users
FROM events
WHERE event_type = 'onboarding_step_completed'
GROUP BY step
ORDER BY step;
```

## 3. Onboarding Completion Rate
Percentage of users who finished onboarding after starting it.
```sql
SELECT 
  (count(DISTINCT CASE WHEN event_type = 'onboarding_finished' THEN user_id END)::float / 
   NULLIF(count(DISTINCT CASE WHEN event_type = 'onboarding_step_completed' AND event_data->>'step' = '1' THEN user_id END), 0)) * 100 as completion_percentage
FROM events;
```

## 4. Feature Engagement: Brain Dump to Plan
Tracks how many users who started a brain dump successfully generated a daily plan.
```sql
SELECT 
  count(DISTINCT CASE WHEN event_type = 'brain_dump_started' THEN user_id END) as started,
  count(DISTINCT CASE WHEN event_type = 'daily_plan_generated' THEN user_id END) as completed,
  (count(DISTINCT CASE WHEN event_type = 'daily_plan_generated' THEN user_id END)::float / 
   NULLIF(count(DISTINCT CASE WHEN event_type = 'brain_dump_started' THEN user_id END), 0)) * 100 as conversion_rate
FROM events;
```

## 5. Paywall Conversion Rate
Percentage of users who upgraded to Premium after viewing the paywall.
```sql
SELECT 
  (count(DISTINCT CASE WHEN event_type = 'premium_conversion' THEN user_id END)::float / 
   NULLIF(count(DISTINCT CASE WHEN event_type = 'paywall_viewed' THEN user_id END), 0)) * 100 as paywall_conversion_rate
FROM events;
```

## 6. "Fix My Day" Popularity
Total number of times the emergency recovery system was triggered.
```sql
SELECT count(*) as total_triggers
FROM events
WHERE event_type = 'fix_my_day_triggered';
```
