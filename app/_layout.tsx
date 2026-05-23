import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { Session } from '@supabase/supabase-js';
import { useRouter, useSegments } from 'expo-router';
import { useStore } from '../store/useStore';
import { dataService } from '../services/dataService';
import { analyticsService } from '../services/analyticsService';
import * as Linking from 'expo-linking';
import { View, Text, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [isLoadingUserData, setIsLoadingUserData] = useState(true);
  const segments = useSegments();
  const router = useRouter();
  const setUser = useStore((state) => state.setUser);
  const setDailyPlan = useStore((state) => state.setDailyPlan);
  const setPremium = useStore((state) => state.setPremium);
  const onboardingCompleted = useStore((state) => state.onboardingCompleted);
  const setOnboardingCompleted = useStore((state) => state.setOnboardingCompleted);
  const setResetCount = useStore((state) => state.setResetCount);
  const setFixMyDayCount = useStore((state) => state.setFixMyDayCount);
  const setReferralCode = useStore((state) => state.setReferralCode);
  const setIsReferred = useStore((state) => state.setIsReferred);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserData(session.user.id);
        analyticsService.logEvent('session_start', {}, session.user.id);
      } else {
        // No session means no user data to load
        setIsLoadingUserData(false);
      }
      setInitialized(true);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserData(session.user.id);
      }
    });

    // Handle deep links
    const handleDeepLink = (event: { url: string }) => {
      const { url } = event;
      if (url.includes('payment/success')) {
        supabase.auth.getUser().then(({ data: { user } }) => {
          if (user) {
            loadUserData(user.id);
            analyticsService.logEvent('premium_checkout_completed');
          }
        });
      }
      
      // Capture referral code from URL
      if (url.includes('ref=')) {
        const ref = url.split('ref=')[1].split('&')[0];
        if (ref) {
          AsyncStorage.setItem('pending_referral_code', ref);
          console.log('Captured referral code:', ref);
        }
      }
    };

    const subscription = Linking.addEventListener('url', handleDeepLink);

    return () => {
      subscription.remove();
    };
  }, []);

  const loadUserData = async (userId: string) => {
    setIsLoadingUserData(true);
    try {
      // Process any pending referrals first
      const pendingRef = await AsyncStorage.getItem('pending_referral_code');
      if (pendingRef) {
        try {
          await dataService.acceptReferral(pendingRef);
          await AsyncStorage.removeItem('pending_referral_code');
        } catch (e) {
          console.error('Failed to accept referral:', e);
        }
      }

      const [profile, plan] = await Promise.all([
        dataService.getProfile(userId).catch(() => null),
        dataService.getLatestDailyPlan(userId).catch(() => null),
      ]);

      if (profile) {
        setPremium(profile.is_premium || false);
        setOnboardingCompleted(profile.has_completed_onboarding || false);
        setResetCount(profile.reset_count || 0);
        setFixMyDayCount(profile.fix_my_day_count || 0);
        setReferralCode(profile.referral_code || null);
        setIsReferred(!!profile.referred_by);
      }
      if (plan && plan.plan_data) {
        setDailyPlan(plan.plan_data);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoadingUserData(false);
    }
  };

  useEffect(() => {
    if (!initialized || isLoadingUserData) return;

    const inAuthGroup = segments[0] === 'auth';
    const inOnboarding = segments[0] === 'onboarding';
    const isAtRoot = segments.length === 0 || segments[0] === 'index';
    const inTabs = segments[0] === '(tabs)';
    const isBrainDump = inTabs && segments[1] === 'brain-dump';
    const isDailyPlan = inTabs && (segments.length === 1 || segments[1] === 'index');

    if (!session && !inAuthGroup && !isBrainDump && !isDailyPlan && !inOnboarding && !isAtRoot) {
      router.replace('/auth');
    } else if (session) {
      if (!onboardingCompleted && !inOnboarding) {
        router.replace('/onboarding');
      } else if (onboardingCompleted) {
        if (inAuthGroup || inOnboarding || segments.length === 0 || segments[0] === 'index') {
           router.replace('/(tabs)');
        }
      }
    }
  }, [session, initialized, segments, onboardingCompleted, isLoadingUserData]);

  const inAuthGroup = segments[0] === 'auth';
  const inOnboarding = segments[0] === 'onboarding';
  const isAtRoot = segments.length === 0 || segments[0] === 'index';

  // Determine if we are in a state that requires a redirect
  const needsRedirect = initialized && !isLoadingUserData && (
    (!session && !inAuthGroup) ||
    (session && (
      (!onboardingCompleted && !inOnboarding) ||
      (onboardingCompleted && (inAuthGroup || inOnboarding || isAtRoot))
    ))
  );

  // Show loading splash while initializing or redirecting
  if (!initialized || isLoadingUserData || needsRedirect) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingLogo}>RESET</Text>
        <ActivityIndicator size="large" color="#A8C69F" style={styles.loadingSpinner} />
      </View>
    );
  }

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="mood-check" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="paywall" options={{ headerShown: false, presentation: 'modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F9F6',
  },
  loadingLogo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2D3436',
    letterSpacing: 8,
    marginBottom: 40,
  },
  loadingSpinner: {
    marginTop: 20,
  },
});
