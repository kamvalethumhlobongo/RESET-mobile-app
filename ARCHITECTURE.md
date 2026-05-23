# RESET App Architecture

## Overview
RESET is a mobile-first AI-powered life operating system built with Expo and React Native. It uses Supabase for its backend and OpenAI for AI processing.

## Tech Stack
- **Frontend:** React Native with Expo
- **Navigation:** Expo Router (File-based navigation)
- **State Management:** Zustand
- **Database & Auth:** Supabase
- **AI Integration:** OpenAI API (GPT-4o)
- **Icons:** Lucide React Native
- **Styling:** React Native Stylesheet (standard)

## Directory Structure
- `app/`: Expo Router screens and layouts.
- `components/`: Reusable UI components.
- `hooks/`: Custom React hooks for logic reuse.
- `services/`: API clients and service logic (Supabase, OpenAI).
- `store/`: Zustand state definitions.
- `utils/`: Helper functions and constants.
- `types/`: TypeScript interfaces and types.
- `assets/`: Images, fonts, and other static files.

## Core Features Implementation
### 1. Brain Dump
- **UI:** A multi-line text input for user thoughts.
- **Process:** Send text to OpenAI via a Supabase Edge Function (or direct client call for MVP).
- **Output:** Extracted tasks, emotional summary, and priority items.

### 2. AI Daily Reset Plan
- **Logic:** Combine extracted tasks with user energy/mood.
- **Output:** A structured daily plan with Top 3 priorities and time blocks.

### 3. Mood & Energy Check
- **UI:** Simple selection components for mood and energy levels.
- **Logic:** Influences the AI's planning recommendations.

### 4. Fix My Day
- **Logic:** A specific AI prompt designed to simplify the current schedule when the user feels overwhelmed.

## Data Model (Supabase)
### `profiles`
- `id`: uuid (PK)
- `email`: text
- `full_name`: text
- `created_at`: timestamp

### `tasks`
- `id`: uuid (PK)
- `user_id`: uuid (FK)
- `title`: text
- `description`: text
- `status`: text (pending, completed)
- `priority`: int
- `energy_required`: int
- `created_at`: timestamp

### `reflections`
- `id`: uuid (PK)
- `user_id`: uuid (FK)
- `content`: text
- `mood`: text
- `energy`: int
- `created_at`: timestamp

### `daily_plans`
- `id`: uuid (PK)
- `user_id`: uuid (FK)
- `date`: date
- `plan_data`: jsonb (stores the AI generated plan)
- `created_at`: timestamp


## Paystack Integration (Monetization)

### Architecture
Payment processing is handled server-side via Supabase Edge Functions to keep Paystack secret keys secure.

### Edge Functions
1. **`initialize-paystack`** - Initializes a Paystack transaction for Premium subscription
   - Returns an authorization URL the app opens via `Linking.openURL()`
   - Metadata includes `supabase_user_id` for tracking

2. **`paystack-webhook`** - Handles Paystack subscription lifecycle events
   - Events handled: `charge.success`, `subscription.create`, `subscription.disable`
   - Updates `profiles.is_premium`, `profiles.subscription_status`

### Data Flow
```
App (Paywall) -> initialize-paystack (Edge Function) -> Paystack Checkout
  -> User completes payment in Paystack hosted page
  -> Paystack sends webhook -> paystack-webhook (Edge Function) -> Supabase profiles
  -> Deep link back to app -> app/_layout.tsx reloads premium status
```

### Required Environment Variables (Supabase Edge Function secrets)
- `PAYSTACK_SECRET_KEY` - Paystack secret key
- `PUBLIC_APP_URL` - Deep link URL (resetapp://)

### Client-Side
- `services/paystackService.ts` wraps calls to the Edge Functions
- `app/paywall.tsx` uses Paystack Checkout (hosted page via Linking.openURL)
- `app/(tabs)/settings.tsx` provides information on managing subscriptions
- `app/_layout.tsx` handles deep link callbacks on payment success

### Profiles Table (Additional Columns)
- `paystack_customer_code` TEXT UNIQUE - Paystack Customer Code
- `is_premium` BOOLEAN DEFAULT false - Premium subscription status
- `subscription_code` TEXT UNIQUE - Paystack Subscription Code
- `subscription_status` TEXT DEFAULT 'inactive' - Current status
