// Supabase Edge Function: Initialize Paystack Transaction
// Creates a Paystack transaction and returns an authorization URL
// for the user to complete payment
//
// Expects: { "user_id": "uuid", "email": "user@example.com" }
// Returns: { "authorization_url": "https://paystack.com/...", "reference": "some-ref" }

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0?target=deno';

const PAYSTACK_API = 'https://api.paystack.co';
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
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY');
    const paystackPlanCode = Deno.env.get('PAYSTACK_PREMIUM_PLAN_CODE');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!paystackSecretKey || !supabaseUrl || !supabaseServiceKey) {
      return new Response(JSON.stringify({ error: 'Server configuration error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { user_id, email } = await req.json();

    if (!user_id || !email) {
      return new Response(JSON.stringify({ error: 'Missing user_id or email' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if user already has active premium
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_premium, subscription_status')
      .eq('id', user_id)
      .single();

    if (profile?.is_premium && profile?.subscription_status === 'active') {
      return new Response(JSON.stringify({ error: 'Already a premium subscriber' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Initialize transaction with Paystack
    const initBody: Record<string, unknown> = {
      email,
      amount: 99900, // $9.99 in kobo (or cents for USD)
      metadata: {
        user_id,
        product: 'RESET Premium Monthly',
      },
    };

    // If a plan code is configured, use it for recurring billing
    if (paystackPlanCode) {
      initBody.plan = paystackPlanCode;
    }

    const paystackResponse = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(initBody),
    });

    const paystackData = await paystackResponse.json();

    if (!paystackData.status) {
      console.error('Paystack initialization failed:', paystackData.message);
      return new Response(JSON.stringify({ error: paystackData.message }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Store the reference in profiles for webhook matching
    await supabase
      .from('profiles')
      .update({
        subscription_status: 'pending',
        subscription_id: paystackData.data.reference,
      })
      .eq('id', user_id);

    return new Response(
      JSON.stringify({
        authorization_url: paystackData.data.authorization_url,
        reference: paystackData.data.reference,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Initialize Paystack error:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
