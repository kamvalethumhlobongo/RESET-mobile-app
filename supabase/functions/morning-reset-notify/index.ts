// Supabase Edge Function: Morning Reset Notification
// Identifies users who haven't completed a brain dump today
// and returns a payload for push/email notification
//
// This function is designed to be triggered by:
// 1. A scheduled cron job (e.g., every morning at 8 AM local time)
// 2. Or called manually for testing
//
// Returns a list of users who need a "Morning Reset" nudge

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0?target=deno';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseServiceKey) {
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get today's date in ISO format (YYYY-MM-DD)
    const today = new Date().toISOString().split('T')[0];

    // Find users who have NOT completed a brain dump today
    // 1. Get all users who signed up (have profiles)
    // 2. Exclude those who have a daily_plan from today (brain dump -> plan flow)
    const { data: activeUsers, error: usersError } = await supabase
      .from('profiles')
      .select('id, email');

    if (usersError) {
      console.error('Error fetching users:', usersError);
      return new Response(
        JSON.stringify({ error: usersError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!activeUsers || activeUsers.length === 0) {
      return new Response(
        JSON.stringify({ users: [], total: 0, message: 'No users found' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check for today's daily_plans
    const { data: todayPlans, error: plansError } = await supabase
      .from('daily_plans')
      .select('user_id')
      .eq('date', today);

    if (plansError) {
      console.error('Error fetching daily plans:', plansError);
      return new Response(
        JSON.stringify({ error: plansError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Users who already did their reset today
    const completedUserIds = new Set(todayPlans?.map(p => p.user_id) || []);

    // Users who haven't done their reset
    const pendingUsers = activeUsers.filter(u => !completedUserIds.has(u.id));

    return new Response(
      JSON.stringify({
        users: pendingUsers.map(u => ({
          id: u.id,
          email: u.email,
        })),
        total: pendingUsers.length,
        date: today,
        message: `Found ${pendingUsers.length} users pending morning reset`,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Morning reset notify error:', error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
