# RESET - AI Daily Clarity System

RESET is a mobile app designed to help users turn mental overwhelm into structured daily clarity.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   Create a `.env` file with the following:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   EXPO_PUBLIC_OPENAI_API_KEY=your_openai_api_key
   ```

3. Start the app:
   ```bash
   npx expo start
   ```

## Key Features
- **Brain Dump:** AI-powered extraction of tasks and emotional summary.
- **AI Daily Reset Plan:** Structured daily schedule based on energy and priorities.
- **Fix My Day:** Immediate recovery system for overwhelming days.
- **Mood & Energy Check:** Dynamic adaptation of recommendations.

## Tech Stack
- Expo / React Native
- Expo Router
- Supabase (Database & Auth)
- OpenAI API
- Zustand (State Management)
