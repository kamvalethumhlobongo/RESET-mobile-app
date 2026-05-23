import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../store/useStore';
import { supabase } from '../services/supabase';
import { dataService } from '../services/dataService';
import { analyticsService } from '../services/analyticsService';
import { Brain, Sparkles, Zap } from 'lucide-react-native';

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const setOnboardingCompleted = useStore((state) => state.setOnboardingCompleted);

  const handleGetStarted = async () => {
    try {
      analyticsService.logEvent('onboarding_finished');
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await dataService.upsertProfile({
          id: user.id,
          has_completed_onboarding: true,
          email: user.email,
        });
      }
      setOnboardingCompleted(true);
      // Redirect directly to brain dump as per optimization goals
      router.replace('/(tabs)/brain-dump');
    } catch (error) {
      console.error('Error completing onboarding:', error);
      setOnboardingCompleted(true); 
      router.replace('/(tabs)/brain-dump');
    }
  };

  const titleFontSize = width < 380 ? 36 : 48;
  const iconSize = width < 380 ? 60 : 80;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>RESET</Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, { fontSize: titleFontSize }]}>From Overwhelm{"\n"}to Clarity</Text>

        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <View style={[styles.iconCircle, { width: iconSize, height: iconSize, borderRadius: iconSize / 2 }]}>
              <Brain size={iconSize / 2} color="#2D3436" strokeWidth={1.5} />
            </View>
            <Text style={styles.featureLabel}>Brain Dump</Text>
            <Text style={styles.featureDesc}>Empty your mind of all the noise.</Text>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.iconCircle, { width: iconSize, height: iconSize, borderRadius: iconSize / 2 }]}>
              <Sparkles size={iconSize / 2} color="#2D3436" strokeWidth={1.5} />
            </View>
            <Text style={styles.featureLabel}>AI Plan</Text>
            <Text style={styles.featureDesc}>Get a simple, structured schedule.</Text>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.iconCircle, { width: iconSize, height: iconSize, borderRadius: iconSize / 2 }]}>
              <Zap size={iconSize / 2} color="#2D3436" strokeWidth={1.5} />
            </View>
            <Text style={styles.featureLabel}>Relief</Text>
            <Text style={styles.featureDesc}>Feel clarity and regain control.</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleGetStarted}>
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#C5D7C0', // Optimized Sage Green from mockup
  },
  header: {
    paddingTop: 40,
    alignItems: 'center',
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    letterSpacing: 4,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  title: {
    fontSize: 48,
    fontWeight: '800',
    color: '#2D3436',
    textAlign: 'center',
    marginBottom: 60,
    lineHeight: 56,
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 80,
  },
  featureItem: {
    alignItems: 'center',
    flex: 1,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  featureLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 11,
    color: '#2D3436',
    textAlign: 'center',
    opacity: 0.6,
    lineHeight: 14,
  },
  button: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 60,
    paddingVertical: 20,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(45, 52, 70, 0.1)',
  },
  buttonText: {
    color: '#2D3436',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
