// Supabase Edge Function: Process AI Requests
// Handles brain dump processing and recovery step generation
// OpenAI key stays server-side - never exposed to clients

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import OpenAI from 'https://esm.sh/openai@4.67.0?target=deno';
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
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      return new Response(JSON.stringify({ error: 'AI service not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const openai = new OpenAI({ apiKey: openaiApiKey });

    const { action, text, mood, energy, tasks } = await req.json();

    if (!action) {
      return new Response(JSON.stringify({ error: 'Missing action parameter' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let result;

    if (action === 'process_brain_dump') {
      if (!text) {
        return new Response(JSON.stringify({ error: 'Missing text' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a helpful assistant for the RESET app. Your goal is to process a "brain dump" from a user and generate a "Daily Reset Plan".

Take into account the user's current mood: ${mood || 'neutral'} and energy level: ${energy || 2} (out of 3).
If energy is low, keep the plan very light. If mood is stressed, focus on calming tasks.

The plan should include:
1. A summary of their mental load (empathetic and calming).
2. Top 3 priorities for the day.
3. A simplified schedule with 3-5 time blocks.

Format the output as a JSON object with the following structure:
{
  "summary": "...",
  "topPriorities": ["...", "...", "..."],
  "schedule": [
    {"time": "Morning", "task": "..."},
    {"time": "Afternoon", "task": "..."},
    {"time": "Evening", "task": "..."}
  ]
}`,
          },
          { role: 'user', content: text },
        ],
        response_format: { type: 'json_object' },
      });

      result = JSON.parse(response.choices[0].message.content || '{}');
    } else if (action === 'generate_recovery_steps') {
      const taskList = tasks || [];
      const currentMood = mood || 'overwhelmed';

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a helpful assistant for the RESET app. The user is feeling overwhelmed.
Given their current tasks and mood: ${currentMood}, suggest 3 extremely simple, low-energy recovery steps to help them regain control.
Focus on immediate, physical, or very small mental wins.

Format the output as a JSON object:
{
  "recoverySteps": ["...", "...", "..."]
}`,
          },
          {
            role: 'user',
            content: `My current tasks are: ${taskList.join(', ')}`,
          },
        ],
        response_format: { type: 'json_object' },
      });

      result = JSON.parse(response.choices[0].message.content || '{"recoverySteps": []}');
    } else {
      return new Response(JSON.stringify({ error: 'Unknown action' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('AI processing error:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
