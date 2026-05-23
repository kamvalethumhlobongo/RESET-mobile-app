import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../../store/useStore';
import { dataService } from '../../services/dataService';
import { LineChart } from 'react-native-wagmi-charts';
import { TrendingUp, Battery, CheckCircle, Brain, AlertCircle } from 'lucide-react-native';

const MOOD_MAPPING: Record<string, number> = {
  'great': 5,
  'good': 4,
  'okay': 3,
  'stressed': 2,
  'down': 1,
  'neutral': 3,
};

export default function InsightsScreen() {
  const { width } = useWindowDimensions();
  const user = useStore((state) => state.user);
  const isPremium = useStore((state) => state.isPremium);
  const [loading, setLoading] = useState(true);
  const [moodData, setMoodData] = useState<{ timestamp: number; value: number }[]>([]);
  const [energyData, setEnergyData] = useState<{ label: string; value: number }[]>([]);
  const [clarityScore, setClarityScore] = useState(0);
  const [stressors, setStressors] = useState<string[]>([]);

  useEffect(() => {
    if (user && isPremium) {
      loadInsights();
    }
  }, [user, isPremium]);

  const loadInsights = async () => {
    try {
      setLoading(true);
      const [reflections, tasks] = await Promise.all([
        dataService.getHistoricalReflections(user.id, 7),
        dataService.getHistoricalTasks(user.id, 7),
      ]);

      // Process Mood Data
      const processedMoods = reflections.map((r: any) => ({
        timestamp: new Date(r.created_at).getTime(),
        value: MOOD_MAPPING[r.mood] || 3,
      }));
      setMoodData(processedMoods);

      // Process Energy Data
      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
      }).reverse();

      const energyByDay = last7Days.map(day => {
        const dayReflections = reflections.filter((r: any) => r.created_at.startsWith(day));
        const avgEnergy = dayReflections.length > 0 
          ? dayReflections.reduce((acc: number, r: any) => acc + (r.energy || 0), 0) / dayReflections.length
          : 0;
        return {
          label: day.split('-')[2], // Just the day number
          value: avgEnergy || 0,
        };
      });
      setEnergyData(energyByDay);

      // Process Clarity Score (Completion Rate)
      const completedTasks = tasks.filter((t: any) => t.status === 'completed').length;
      const totalTasks = tasks.length;
      const score = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      setClarityScore(score);

      // Process Stress Points (Simple Keyword Extraction)
      const dumpTasks = tasks.filter((t: any) => t.title === 'Brain Dump Entry' || t.description);
      const allText = dumpTasks.map((t: any) => t.description || '').join(' ');
      const stopWords = ['the', 'and', 'that', 'with', 'this', 'have', 'from', 'your', 'about', 'just'];
      const words = allText.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
      const freq: Record<string, number> = {};
      words.forEach(w => {
        if (w.length > 4 && !stopWords.includes(w)) {
          freq[w] = (freq[w] || 0) + 1;
        }
      });
      const topStressors = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 5);
      setStressors(topStressors);

    } catch (error) {
      console.error('Error loading insights:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isPremium) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <View style={styles.lockIconContainer}>
            <Brain size={64} color="#A8C69F" />
          </View>
          <Text style={styles.title}>Premium Insights</Text>
          <Text style={styles.subtitle}>Unlock your emotional patterns and AI-driven clarity metrics.</Text>
          <TouchableOpacity style={styles.upgradeButtonInline} onPress={() => {}}>
            <Text style={styles.upgradeButtonTextInline}>Upgrade to Premium</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#A8C69F" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Clarity</Text>
          <View style={styles.premiumBadgeContainer}>
            <Text style={styles.premiumBadge}>PREMIUM MEMBER</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TrendingUp size={18} color="#A8C69F" />
            <Text style={styles.sectionTitle}>Emotional Trends</Text>
          </View>
          <View style={styles.chartCard}>
            {moodData.length > 1 ? (
              <LineChart.Provider data={moodData}>
                <LineChart width={width - 80} height={150}>
                  <LineChart.Path color="#A8C69F" strokeWidth={3} />
                  <LineChart.CursorCrosshair color="#2D3436" />
                </LineChart>
              </LineChart.Provider>
            ) : (
              <Text style={styles.noDataText}>Not enough data for mood patterns yet.</Text>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Battery size={18} color="#A8C69F" />
            <Text style={styles.sectionTitle}>Energy Rhythm</Text>
          </View>
          <View style={styles.energyBarContainer}>
            {energyData.map((data, index) => (
              <View key={index} style={styles.energyBarGroup}>
                <View 
                  style={[
                    styles.energyBar, 
                    { height: Math.max(data.value * 30, 8), backgroundColor: index === 6 ? '#A8C69F' : '#E2EBE5' }
                  ]} 
                />
                <Text style={styles.energyBarLabel}>{data.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <CheckCircle size={18} color="#A8C69F" />
            <Text style={styles.sectionTitle}>Daily Clarity Score</Text>
          </View>
          <View style={styles.scoreCard}>
            <View style={styles.scoreCircle}>
              <Text style={styles.scoreValue}>{clarityScore}</Text>
              <Text style={styles.scoreTotal}>%</Text>
            </View>
            <View style={styles.scoreTextContainer}>
              <Text style={styles.scoreLevel}>
                {clarityScore > 80 ? 'High Clarity' : clarityScore > 50 ? 'Steady Focus' : 'Gentle Recovery'}
              </Text>
              <Text style={styles.scoreDescription}>
                Based on your task momentum over the last 7 days.
              </Text>
            </View>
          </View>
        </View>

        {stressors.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <AlertCircle size={18} color="#A8C69F" />
              <Text style={styles.sectionTitle}>Focus Areas</Text>
            </View>
            <View style={styles.stressorContainer}>
              {stressors.map((s, index) => (
                <View key={index} style={styles.stressorChip}>
                  <Text style={styles.stressorText}>{s}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  header: {
    marginBottom: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2D3436',
    letterSpacing: -1,
  },
  premiumBadgeContainer: {
    backgroundColor: 'rgba(168, 198, 159, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 4,
  },
  premiumBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4A5D45',
    letterSpacing: 1,
  },
  lockIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#636e72',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  upgradeButtonInline: {
    backgroundColor: '#2D3436',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 20,
  },
  upgradeButtonTextInline: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3436',
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    minHeight: 150,
    justifyContent: 'center',
  },
  energyBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    height: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  energyBarGroup: {
    alignItems: 'center',
    flex: 1,
  },
  energyBar: {
    width: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  energyBarLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#b2bec3',
  },
  scoreCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    borderColor: '#F0F4F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2D3436',
  },
  scoreTotal: {
    fontSize: 10,
    color: '#b2bec3',
    fontWeight: 'bold',
  },
  scoreTextContainer: {
    flex: 1,
  },
  scoreLevel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 4,
  },
  scoreDescription: {
    fontSize: 13,
    color: '#636e72',
    lineHeight: 18,
  },
  stressorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  stressorChip: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F0F4F0',
  },
  stressorText: {
    color: '#2D3436',
    fontSize: 13,
    fontWeight: '600',
  },
  noDataText: {
    color: '#b2bec3',
    fontSize: 14,
    fontStyle: 'italic',
  },
});
