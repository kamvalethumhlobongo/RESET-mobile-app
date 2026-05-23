// Supabase Edge Function: Paystack Webhook Handler
// Handles Paystack payment events and updates user premium status
//
// Events handled:
//   - charge.success: Activate premium for the user
//   - subscription.create: Subscription was created (when using plans)
//   - subscription.not_renew: Subscription not renewed
//   - subscription.disable: Subscription disabled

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
    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY');

    if (!supabaseUrl || !supabaseServiceKey || !paystackSecretKey) {
      return new Response(JSON.stringify({ error: 'Server configuration error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify Paystack webhook signature
    const signature = req.headers.get('x-paystack-signature');
    if (!signature) {
      return new Response(JSON.stringify({ error: 'Missing signature' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const bodyText = await req.text();

    // Compute HMAC-SHA512 signature and compare
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(paystackSecretKey),
      { name: 'HMAC', hash: 'SHA-512' },
      false,
      ['sign']
    );
    const expectedSignatureBytes = await crypto.subtle.sign('HMAC', key, encoder.encode(bodyText));
    const expectedSignature = Array.from(new Uint8Array(expectedSignatureBytes))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (signature !== expectedSignature) {
      console.error('Invalid Paystack webhook signature');
      return new Response(JSON.stringify({ error: 'Invalid signature' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const event = JSON.parse(bodyText);
    console.log('Processing Paystack event:', event.event);

    switch (event.event) {
      case 'charge.success': {
        const chargeData = event.data;
        const metadata = chargeData.metadata || {};
        const customerEmail = chargeData.customer?.email;
        const reference = chargeData.reference;

        // Try to find user from metadata first, then fall back to email
        let userId = metadata.user_id;

        if (!userId) {
          // Look up user by email
          const { data: profile } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', customerEmail)
            .single();

          if (!profile) {
            console.error('No user found for email:', customerEmail);
            break;
          }
          userId = profile.id;
        }

        // Determine subscription ID (from plan subscription or reference)
        const subscriptionId = chargeData.subscription?.subscription_code || reference;

        // Activate premium
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            is_premium: true,
            subscription_status: 'active',
            subscription_id: subscriptionId,
          })
          .eq('id', userId);

        if (updateError) {
          console.error('Error activating premium:', updateError);
        } else {
          console.log(`Premium activated for user ${userId} via reference ${reference}`);
        }
        break;
      }

      case 'subscription.create': {
        const subData = event.data;
        const subCustomerEmail = subData.customer?.email;
        const subCode = subData.subscription_code;

        const { data: subProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('email', subCustomerEmail)
          .single();

        if (subProfile) {
          await supabase
            .from('profiles')
            .update({
              subscription_id: subCode,
              subscription_status: 'active',
              is_premium: true,
            })
            .eq('id', subProfile.id);

          console.log(`Subscription ${subCode} created for ${subCustomerEmail}`);
        }
        break;
      }

      case 'subscription.not_renew': {
        const notRenewData = event.data;
        const notRenewCode = notRenewData.subscription_code;

        const { data: notRenewProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('subscription_id', notRenewCode)
          .single();

        if (notRenewProfile) {
          await supabase
            .from('profiles')
            .update({ subscription_status: 'cancelled' })
            .eq('id', notRenewProfile.id);

          console.log(`Subscription ${notRenewCode} marked as not renewing`);
        }
        break;
      }

      case 'subscription.disable': {
        const disableData = event.data;
        const disableCode = disableData.subscription_code;

        const { data: disableProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('subscription_id', disableCode)
          .single();

        if (disableProfile) {
          await supabase
            .from('profiles')
            .update({
              is_premium: false,
              subscription_status: 'disabled',
            })
            .eq('id', disableProfile.id);

          console.log(`Premium deactivated for subscription ${disableCode}`);
        }
        break;
      }

      default:
        console.log('Unhandled Paystack event:', event.event);
    }

    return new Response(JSON.stringify({ status: 'ok' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Paystack webhook error:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
