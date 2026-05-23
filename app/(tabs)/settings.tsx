import { View, Text, StyleSheet, Switch, TouchableOpacity, Alert, ActivityIndicator, Linking, ScrollView, Share } from 'react-native';
import { useStore } from '../../store/useStore';
import { useRouter } from 'expo-router';
import { supabase } from '../../services/supabase';
import { useState } from 'react';
import { Gift, ChevronRight, LogOut, Bell, Shield, User, HelpCircle } from 'lucide-react-native';

export default function SettingsScreen() {
  const isPremium = useStore((state) => state.isPremium);
  const resetCount = useStore((state) => state.resetCount);
  const fixMyDayCount = useStore((state) => state.fixMyDayCount);
  const router = useRouter();

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert('Error', error.message);
  };

  const handleManageSubscription = () => {
    Linking.openURL('mailto:support@resetapp.com?subject=Manage%20Subscription').catch(() => {
      Alert.alert('Contact Us', 'Email support@resetapp.com to manage your subscription.');
    });
  };

  const handleReferral = async () => {
    try {
      const result = await Share.share({
        message: 'I’ve been using RESET to clear my mental overwhelm. Check it out and we both get 1 month of Premium! https://resetapp.com/download?ref=user',
      });
    } catch (error: any) {
      Alert.alert(error.message);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account & Subscription</Text>

        <View style={styles.card}>
          <View style={styles.item}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#F0F4F0' }]}>
                <User size={20} color="#A8C69F" />
              </View>
              <Text style={styles.itemText}>Membership</Text>
            </View>
            <Text style={[styles.itemValue, isPremium && styles.premiumText]}>
              {isPremium ? 'Premium' : 'Free Tier'}
            </Text>
          </View>

          {!isPremium && (
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={() => router.push('/paywall')}
            >
              <Text style={styles.upgradeButtonText}>Unlock Unlimited Resets</Text>
              <ChevronRight size={18} color="#fff" />
            </TouchableOpacity>
          )}

          {isPremium && (
            <TouchableOpacity
              style={styles.manageButton}
              onPress={handleManageSubscription}
            >
              <Text style={styles.manageButtonText}>Manage Subscription</Text>
            </TouchableOpacity>
          )}

          <View style={styles.divider} />

          <View style={styles.item}>
            <Text style={styles.itemSubText}>Daily Resets Used</Text>
            <Text style={styles.itemValue}>{resetCount}/3 {isPremium ? '(Unlimited)' : ''}</Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.itemSubText}>Fix My Day Used</Text>
            <Text style={styles.itemValue}>{fixMyDayCount}/1 {isPremium ? '(Unlimited)' : ''}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Give Clarity, Get Clarity</Text>
        <TouchableOpacity style={styles.referralCard} onPress={handleReferral}>
          <View style={styles.referralContent}>
            <View style={styles.referralIconBg}>
              <Gift size={32} color="#fff" />
            </View>
            <View style={styles.referralTextContainer}>
              <Text style={styles.referralTitle}>Refer a Friend</Text>
              <Text style={styles.referralDesc}>Share RESET with a friend. You both get 1 month of Premium when they sign up.</Text>
            </View>
          </View>
          <View style={styles.referralFooter}>
            <Text style={styles.referralLink}>Share Invite Link</Text>
            <ChevronRight size={16} color="#A8C69F" />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.card}>
          <View style={styles.item}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#F0F4F0' }]}>
                <Bell size={20} color="#A8C69F" />
              </View>
              <Text style={styles.itemText}>AI Notifications</Text>
            </View>
            <Switch
              value={true}
              trackColor={{ false: '#dfe6e9', true: '#A8C69F' }}
              thumbColor={Platform.OS === 'ios' ? '#fff' : '#fff'}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.item}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#F0F4F0' }]}>
                <Shield size={20} color="#A8C69F" />
              </View>
              <Text style={styles.itemText}>Privacy & Data</Text>
            </View>
            <ChevronRight size={20} color="#b2bec3" />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.item}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconContainer, { backgroundColor: '#F0F4F0' }]}>
                <HelpCircle size={20} color="#A8C69F" />
              </View>
              <Text style={styles.itemText}>Help Center</Text>
            </View>
            <ChevronRight size={20} color="#b2bec3" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <LogOut size={18} color="#ff7675" style={{ marginRight: 8 }} />
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>RESET v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2D3436',
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 12,
    color: '#b2bec3',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
  },
  itemSubText: {
    fontSize: 14,
    color: '#636e72',
    fontWeight: '500',
  },
  itemValue: {
    fontSize: 14,
    color: '#b2bec3',
    fontWeight: '700',
  },
  premiumText: {
    color: '#A8C69F',
  },
  divider: {
    height: 1,
    backgroundColor: '#F8F9FA',
    marginVertical: 4,
  },
  upgradeButton: {
    backgroundColor: '#2D3436',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  manageButton: {
    padding: 12,
    backgroundColor: '#F0F9F0',
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#A8C69F',
  },
  manageButtonText: {
    color: '#A8C69F',
    fontWeight: '700',
    fontSize: 14,
  },
  referralCard: {
    backgroundColor: '#A8C69F',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#A8C69F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  referralContent: {
    flexDirection: 'row',
    padding: 24,
    alignItems: 'center',
  },
  referralIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  referralTextContainer: {
    flex: 1,
  },
  referralTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  referralDesc: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  referralFooter: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  referralLink: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    marginTop: 40,
    marginBottom: 60,
    alignItems: 'center',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  signOutButtonText: {
    color: '#ff7675',
    fontSize: 15,
    fontWeight: '700',
  },
  versionText: {
    marginTop: 12,
    fontSize: 12,
    color: '#b2bec3',
    fontWeight: '500',
  },
});
