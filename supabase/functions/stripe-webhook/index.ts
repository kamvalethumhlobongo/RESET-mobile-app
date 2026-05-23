// Supabase Edge Function: Stripe Webhook Handler
// Handles subscription lifecycle events and updates user profiles

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { Stripe } from 'https://esm.sh/stripe@14.21.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0?target=deno';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!stripeSecretKey || !webhookSecret || !supabaseUrl || !supabaseServiceKey) {
      console.error('Missing required environment variables');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const signature = req.headers.get('stripe-signature');
    if (!signature) {
      return new Response(
        JSON.stringify({ error: 'Missing stripe-signature header' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.text();

    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return new Response(
        JSON.stringify({ error: 'Invalid signature' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Processing webhook event:', event.type);

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        const customer = await stripe.customers.retrieve(customerId);
        if (customer.deleted) break;

        const userId = customer.metadata?.supabase_user_id;
        if (!userId) {
          console.error('No supabase_user_id found in customer metadata');
          break;
        }

        const isActive = subscription.status === 'active' || subscription.status === 'trialing';

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            is_premium: isActive,
            subscription_id: subscription.id,
            subscription_status: subscription.status,
            stripe_customer_id: customerId,
          })
          .eq('id', userId);

        if (updateError) {
          console.error('Error updating profile:', updateError);
        } else {
          console.log(`Subscription ${subscription.status} for user ${userId}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        const customer = await stripe.customers.retrieve(customerId);
        if (customer.deleted) break;

        const userId = customer.metadata?.supabase_user_id;
        if (!userId) break;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            is_premium: false,
            subscription_status: 'canceled',
            subscription_id: null,
          })
          .eq('id', userId);

        if (updateError) {
          console.error('Error updating profile after deletion:', updateError);
        }
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object;
        const subscriptionId = invoice.subscription;
        if (!subscriptionId) break;

        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const customerId = subscription.customer;

        const customer = await stripe.customers.retrieve(customerId);
        if (customer.deleted) break;

        const userId = customer.metadata?.supabase_user_id;
        if (!userId) break;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            is_premium: true,
            subscription_status: subscription.status,
          })
          .eq('id', userId);

        if (updateError) {
          console.error('Error updating profile after invoice paid:', updateError);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const failedInvoice = event.data.object;
        const failedSubscriptionId = failedInvoice.subscription;
        if (!failedSubscriptionId) break;

        const failedSubscription = await stripe.subscriptions.retrieve(failedSubscriptionId);
        const failedCustomerId = failedSubscription.customer;

        const failedCustomer = await stripe.customers.retrieve(failedCustomerId);
        if (failedCustomer.deleted) break;

        const failedUserId = failedCustomer.metadata?.supabase_user_id;
        if (!failedUserId) break;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            subscription_status: 'past_due',
          })
          .eq('id', failedUserId);

        if (updateError) {
          console.error('Error updating profile after payment failure:', updateError);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Webhook handler error:', error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
