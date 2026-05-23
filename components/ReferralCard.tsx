import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share } from 'react-native';
import { useStore } from '../store/useStore';

export default function ReferralCard() {
  const referralCode = useStore((state) => state.referralCode);

  const handleInvite = async () => {
    if (!referralCode) return;
    try {
      await Share.share({
        message: `I've been using RESET to clear my head and stay focused. Use my code ${referralCode} to get a free reset and 1 month of Premium! Download here: https://resetapp.ai`,
      });
    } catch (error: any) {
      console.error(error.message);
    }
  };

  if (!referralCode) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Give Clarity,{"\n"}Get Clarity.</Text>
      <Text style={styles.subtitle}>
        Gift a friend a free reset and get 1 month of Premium when they join.
      </Text>
      <TouchableOpacity style={styles.button} onPress={handleInvite}>
        <Text style={styles.buttonText}>Invite Friend</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#EBF2ED',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginVertical: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2D3436',
    textAlign: 'center',
    lineHeight: 38,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#2D3436',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  button: {
    backgroundColor: '#F8F9F8',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3436',
  },
});
