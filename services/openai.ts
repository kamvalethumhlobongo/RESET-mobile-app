// OpenAI Service
// Client-side service that calls the Supabase Edge Function for AI processing.
// OpenAI API key stays server-side - never exposed in client bundle.

import { supabase } from './supabase';

interface DailyPlan {
  summary: string;
  topPriorities: string[];
  schedule: { time: string; task: string }[];
}

interface RecoveryResult {
  recoverySteps: string[];
}

/**
 * Process a brain dump text through the AI Edge Function.
 * Returns a structured Daily Reset Plan.
 */
export const processBrainDump = async (
  text: string,
  mood?: string,
  energy?: number
): Promise<DailyPlan> => {
  // Create an AbortController with 30-second timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const { data, error } = await supabase.functions.invoke('process-ai', {
      body: {
        action: 'process_brain_dump',
        text,
        mood: mood || 'neutral',
        energy: energy || 2,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (error) {
      throw new Error(error.message || 'AI processing failed');
    }

    if (data?.error) {
      throw new Error(data.error);
    }

    return data as DailyPlan;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('Error processing brain dump:', error);
    throw error;
  }
};

/**
 * Generate recovery steps when the user is feeling overwhelmed.
 */
export const generateRecoverySteps = async (
  tasks: string[],
  mood: string
): Promise<RecoveryResult> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const { data, error } = await supabase.functions.invoke('process-ai', {
      body: {
        action: 'generate_recovery_steps',
        tasks,
        mood: mood || 'overwhelmed',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (error) {
      throw new Error(error.message || 'AI processing failed');
    }

    if (data?.error) {
      throw new Error(data.error);
    }

    return data as RecoveryResult;
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('Error generating recovery steps:', error);
    // Return fallback recovery steps on failure
    return {
      recoverySteps: [
        'Take a deep breath',
        'Drink some water',
        'Clear your immediate area',
      ],
    };
  }
};
