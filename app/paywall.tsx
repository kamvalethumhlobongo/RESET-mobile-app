import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, Alert, Linking, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../store/useStore';
import { Check, X, Star, ShieldCheck, Zap, BarChart3, MessageCircle, Heart } from 'lucide-react-native';
import { supabase } from '../services/supabase';
import { paystackService } from '../services/paystackService';
import { analyticsService } from '../services/analyticsService';

export default function PaywallScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    analyticsService.logEvent('paywall_viewed');
  }, []);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !user.email) {
        Alert.alert('Error', 'Please sign in to upgrade.');
        router.replace('/auth');
        return;
      }

      analyticsService.logEvent('premium_checkout_started');

      // Initialize Paystack transaction
      const { authorization_url } = await paystackService.initializeTransaction(user.id, user.email);

      // Open Paystack payment page
      const supported = await Linking.canOpenURL(authorization_url);
      if (supported) {
        await Linking.openURL(authorization_url);
        analyticsService.logEvent('premium_checkout_opened');
      } else {
        Alert.alert('Error', 'Unable to open payment page. Please try again.');
      }
    } catch (error) {
      console.error('Error starting upgrade:', error);
      analyticsService.logEvent('premium_checkout_error', { error: error.message });
      Alert.alert(
        'Check-out Error',
        'We couldn’t start the payment process. Please check your internet connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const benefits = [
    {
      title: "Unlimited AI Resets",
      desc: "Brain dump as often as you need.",
      icon: <Zap size={24} color="#A8C69F" />
    },
    {
      title: "Advanced Insights",
      desc: "Deep-dive into your mood & focus patterns.",
      icon: <BarChart3 size={24} color="#A8C69F" />
    },
    {
      title: "Fix My Day+",
      desc: "Unlimited recovery plans for tough days.",
      icon: <Heart size={24} color="#A8C69F" />
    },
    {
      title: "AI Voice & Memory",
      desc: "Long-term tracking and voice interaction.",
      icon: <MessageCircle size={24} color="#A8C69F" />
    },
    {
      title: "Ad-Free & Private",
      desc: "Zero distractions, total focus.",
      icon: <ShieldCheck size={24} color="#A8C69F" />
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
        <X size={24} color="#2D3436" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.iconBadge}>
            <Star size={32} color="#fff" fill="#fff" />
          </View>
          <Text style={styles.title}>RESET Premium</Text>
          <Text style={styles.subtitle}>Investment in your peace of mind.</Text>
        </View>

        <View style={styles.socialProof}>
          <Text style={styles.socialProofText}>Join 10,000+ others finding daily clarity.</Text>
        </View>

        <View style={styles.benefitsGrid}>
          {benefits.map((b, i) => (
            <View key={i} style={styles.benefitCard}>
              <View style={styles.benefitIcon}>{b.icon}</View>
              <View style={styles.benefitTextContent}>
                <Text style={styles.benefitTitle}>{b.title}</Text>
                <Text style={styles.benefitDesc}>{b.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.testimonial}>
          <Text style={styles.testimonialText}>"RESET has completely changed how I handle my morning overwhelm. It feels like a weight off my shoulders."</Text>
          <Text style={styles.testimonialAuthor}>— Sarah J., Premium Member</Text>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.upgradeButton, loading && styles.upgradeButtonDisabled]} 
            onPress={handleUpgrade}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <View style={styles.buttonContent}>
                <Text style={styles.upgradeButtonText}>Upgrade to Premium</Text>
                <Text style={styles.priceText}>$9.99 / month</Text>
              </View>
            )}
          </TouchableOpacity>
          <Text style={styles.cancelText}>Secure checkout via Paystack. Cancel anytime.</Text>
          <TouchableOpacity style={styles.restoreButton}>
            <Text style={styles.restoreText}>Restore Purchase</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F5',
  },
  closeButton: {
    padding: 20,
    zIndex: 10,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#A8C69F',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#A8C69F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2D3436',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#636e72',
    marginTop: 4,
  },
  socialProof: {
    backgroundColor: 'rgba(168, 198, 159, 0.15)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
    marginBottom: 32,
  },
  socialProofText: {
    color: '#4A5D45',
    fontSize: 13,
    fontWeight: '600',
  },
  benefitsGrid: {
    marginBottom: 32,
  },
  benefitCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  benefitIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F0F4F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  benefitTextContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3436',
  },
  benefitDesc: {
    fontSize: 13,
    color: '#636e72',
    marginTop: 2,
  },
  testimonial: {
    padding: 20,
    backgroundColor: '#E2EBE5',
    borderRadius: 24,
    marginBottom: 40,
    borderLeftWidth: 4,
    borderLeftColor: '#A8C69F',
  },
  testimonialText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#2D3436',
    lineHeight: 20,
  },
  testimonialAuthor: {
    fontSize: 12,
    fontWeight: '700',
    color: '#636e72',
    marginTop: 8,
  },
  footer: {
    width: '100%',
    alignItems: 'center',
  },
  upgradeButton: {
    backgroundColor: '#2D3436',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonContent: {
    alignItems: 'center',
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  priceText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 2,
  },
  upgradeButtonDisabled: {
    opacity: 0.7,
  },
  cancelText: {
    marginTop: 16,
    fontSize: 11,
    color: '#b2bec3',
  },
  restoreButton: {
    marginTop: 20,
  },
  restoreText: {
    fontSize: 13,
    color: '#636e72',
    textDecorationLine: 'underline',
  },
});
