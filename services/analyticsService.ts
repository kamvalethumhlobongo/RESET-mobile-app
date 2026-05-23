import { supabase } from './supabase';

export type EventType = 
  | 'session_start'
  | 'onboarding_step_completed'
  | 'onboarding_finished'
  | 'brain_dump_started'
  | 'brain_dump_completed'
  | 'daily_plan_generated'
  | 'fix_my_day_triggered'
  | 'paywall_viewed'
  | 'premium_checkout_started'
  | 'premium_checkout_opened'
  | 'premium_checkout_completed'
  | 'premium_checkout_error'
  | 'limit_reached'
  | 'premium_conversion';

export const analyticsService = {
  /**
   * Log an event to the database.
   * Only logs for authenticated users per 'Real User Data Only' policy.
   * @param eventType The type of event to log.
   * @param eventData Optional additional metadata for the event.
   * @param userIdOverride Optional userId to use if session is not yet updated.
   */
  async logEvent(eventType: EventType, eventData: Record<string, any> = {}, userIdOverride?: string) {
    try {
      let userId = userIdOverride;
      
      if (!userId) {
        const { data: { session } } = await supabase.auth.getSession();
        userId = session?.user?.id;
      }

      // 'Real User Data Only' policy: skip logging if no authenticated user
      if (!userId) {
        console.log('Analytics: Skipping event "' + eventType + '" - no authenticated user');
        return;
      }

      const { error } = await supabase
        .from('events')
        .insert([
          {
            user_id: userId,
            event_type: eventType,
            event_data: eventData,
          }
        ]);

      if (error) {
        console.error('Error logging event ' + eventType + ':', error.message);
      }
    } catch (err) {
      console.error('Unexpected error logging event ' + eventType + ':', err);
    }
  }
};