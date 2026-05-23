// Paystack Service
// Client-side service that communicates with Supabase Edge Functions
// for Paystack payment processing

import { supabase } from './supabase';

export const paystackService = {
  /**
   * Initialize a Paystack transaction for Premium subscription
   * Returns an authorization URL the user can visit to complete payment
   */
  async initializeTransaction(userId: string, email: string): Promise<{ authorization_url: string; reference: string }> {
    try {
      const { data, error } = await supabase.functions.invoke('initialize-paystack', {
        body: { user_id: userId, email },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      return { authorization_url: data.authorization_url, reference: data.reference };
    } catch (error) {
      console.error('Error initializing Paystack transaction:', error);
      throw error;
    }
  },

  /**
   * Check if the current user has an active premium subscription
   */
  async checkPremiumStatus(userId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('is_premium, subscription_status')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data?.is_premium === true;
    } catch (error) {
      console.error('Error checking premium status:', error);
      return false;
    }
  },
};
