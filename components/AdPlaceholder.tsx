import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useStore } from '../store/useStore';
import { adService, SponsoredContent } from '../services/adService';

interface AdPlaceholderProps {
  context?: string[];
}

export default function AdPlaceholder({ context = [] }: AdPlaceholderProps) {
  const isPremium = useStore((state) => state.isPremium);

  const content = useMemo(() => adService.getFilteredContent(context), [context]);

  if (isPremium || !content) return null;

  const handlePress = () => {
    Linking.openURL(content.link).catch(err => console.error("Couldn't load page", err));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.adLabel}>Partner Reset</Text>
      <TouchableOpacity style={styles.adCard} onPress={handlePress}>
        <View style={styles.contentContainer}>
          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.description}>{content.description}</Text>
        </View>
        <View style={styles.cta}>
          <Text style={styles.ctaText}>Learn More</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 24,
    width: '100%',
    paddingHorizontal: 4,
  },
  adLabel: {
    fontSize: 10,
    color: '#636e72',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: 'bold',
  },
  adCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  contentContainer: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#636e72',
  },
  cta: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#eee',
  },
  ctaText: {
    fontSize: 12,
    color: '#A8C69F',
    fontWeight: '600',
  },
});
