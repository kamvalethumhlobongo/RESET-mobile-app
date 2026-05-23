import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useStore } from '../../store/useStore';
import { useRouter } from 'expo-router';
import { Brain, Clock, Star, Zap, AlertTriangle } from 'lucide-react-native';
import { generateRecoverySteps } from '../../services/openai';
import { useState } from 'react';
import AdPlaceholder from '../../components/AdPlaceholder';
import ReferralCard from '../../components/ReferralCard';
import { analyticsService } from '../../services/analyticsService';
import { supabase } from '../../services/supabase';
import { dataService } from '../../services/dataService';

export default function DailyPlanScreen() {
  const dailyPlan = useStore((state) => state.dailyPlan);
  const mood = useStore((state) => state.mood);
  const setRecoverySteps = useStore((state) => state.setRecoverySteps);
  const isPremium = useStore((state) => state.isPremium);
  const fixMyDayCount = useStore((state) => state.fixMyDayCount);
  const incrementFixMyDayCount = useStore((state) => state.incrementFixMyDayCount);
  const user = useStore((state) => state.user);
  const router = useRouter();
  const [loadingRecovery, setLoadingRecovery] = useState(false);
  const [recoveryMessage, setLoadingMessage] = useState('Simplifying...');

  const isStressed = mood === 'stressed' || mood === 'down';
  const hasManyTasks = (dailyPlan?.schedule?.length || 0) > 5;
  const isGuest = !user;

  const handleFixMyDay = async () => {
    if (!dailyPlan) return;

    analyticsService.logEvent('fix_my_day_triggered');
    if (!isPremium && fixMyDayCount >= 1) { 
      analyticsService.logEvent('limit_reached', { feature: 'fix_my_day' });
      router.push('/paywall');
      return;
    }

    setLoadingRecovery(true);
    setLoadingMessage('Removing overload...');
    setTimeout(() => setLoadingMessage('Re-prioritizing...'), 2000);
    
    try {
      const result = await generateRecoverySteps(dailyPlan.topPriorities, mood);
      setRecoverySteps(result.recoverySteps);
      incrementFixMyDayCount();
      
      if (user) {
        dataService.upsertProfile({
          id: user.id,
          fix_my_day_count: fixMyDayCount + 1,
        }).catch(err => console.log('Persistence failed', err));
      }

      router.push('/(tabs)/fix-my-day');
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingRecovery(false);
    }
  };

  if (!dailyPlan) {
    return (
      <View style={styles.emptyContainer}>
        <Brain size={64} color="#A8C69F" />
        <Text style={styles.emptyTitle}>Ready to reset?</Text>
        <Text style={styles.emptySubtitle}>Start with a brain dump to get your custom daily plan.</Text>
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => router.push('/(tabs)/brain-dump')}
        >
          <Text style={styles.buttonText}>Start Brain Dump</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={styles.title}>Your Daily Reset</Text>
            <Text style={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
          </View>
          <TouchableOpacity 
            style={styles.fixButton} 
            onPress={handleFixMyDay}
            disabled={loadingRecovery}
          >
            {loadingRecovery ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.loadingText}>{recoveryMessage}</Text>
              </View>
            ) : (
              <Zap size={20} color="#fff" fill="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {(isStressed || (hasManyTasks && !isPremium)) && (
        <TouchableOpacity style={styles.nudgeCard} onPress={handleFixMyDay}>
          <View style={styles.nudgeIcon}>
            <AlertTriangle size={24} color="#FF7675" />
          </View>
          <View style={styles.nudgeContent}>
            <Text style={styles.nudgeTitle}>
              {isStressed ? "Feeling a bit heavy?" : "A lot on your plate today?"}
            </Text>
            <Text style={styles.nudgeSubtitle}>
              Try 'Fix My Day' for a simplified recovery plan.
            </Text>
          </View>
          <Zap size={20} color="#FF7675" />
        </TouchableOpacity>
      )}

      <View style={styles.summaryCard}>
        <Text style={styles.summaryText}>{dailyPlan.summary}</Text>
      </View>

      {isGuest && (
        <TouchableOpacity style={styles.authNudge} onPress={() => router.push('/auth')}>
          <Text style={styles.authNudgeTitle}>Save your progress</Text>
          <Text style={styles.authNudgeText}>Sign in to save this plan and see patterns over time.</Text>
        </TouchableOpacity>
      )}
      
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Star size={20} color="#A8C69F" />
          <Text style={styles.sectionTitle}>Top 3 Priorities</Text>
        </View>
        {(dailyPlan.topPriorities || []).map((priority, index) => (
          <View key={index} style={styles.priorityCard}>
            <View style={styles.priorityNumber}>
              <Text style={styles.priorityNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.priorityText}>{priority}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Clock size={20} color="#B0C4DE" />
          <Text style={styles.sectionTitle}>Simplified Schedule</Text>
        </View>
        {(dailyPlan.schedule || []).map((item, index) => (
          <View key={index} style={styles.scheduleItem}>
            <Text style={styles.scheduleTime}>{item.time}</Text>
            <View style={styles.scheduleCard}>
              <Text style={styles.scheduleText}>{item.task}</Text>
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity 
        style={styles.secondaryButton}
        onPress={() => router.push('/(tabs)/brain-dump')}
      >
        <Text style={styles.secondaryButtonText}>Update Brain Dump</Text>
      </TouchableOpacity>

      <ReferralCard />

      <AdPlaceholder context={[
        mood, 
        useStore.getState().userEnergy === 3 ? 'high-energy' : 
        useStore.getState().userEnergy === 1 ? 'low-energy' : 'okay',
        dailyPlan.schedule.length > 4 ? 'tasks-heavy' : 'okay'
      ]} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#F8F9FA',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    marginTop: 24,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#636e72',
    textAlign: 'center',
    marginBottom: 32,
  },
  header: {
    marginTop: 20,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  date: {
    fontSize: 16,
    color: '#636e72',
    marginTop: 4,
  },
  fixButton: {
    backgroundColor: '#ff7675',
    minWidth: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
  nudgeCard: {
    backgroundColor: '#FFF5F5',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FFE3E3',
  },
  nudgeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  nudgeContent: {
    flex: 1,
  },
  nudgeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  nudgeSubtitle: {
    fontSize: 12,
    color: '#636e72',
    marginTop: 2,
  },
  summaryCard: {
    backgroundColor: '#E6E6FA',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  summaryText: {
    fontSize: 16,
    color: '#2D3436',
    lineHeight: 22,
    fontStyle: 'italic',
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    marginLeft: 8,
  },
  priorityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  priorityNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#A8C69F',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  priorityNumberText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  priorityText: {
    fontSize: 16,
    color: '#2D3436',
    flex: 1,
  },
  scheduleItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  scheduleTime: {
    width: 80,
    fontSize: 14,
    color: '#636e72',
    fontWeight: 'bold',
    paddingTop: 12,
  },
  scheduleCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  scheduleText: {
    fontSize: 16,
    color: '#2D3436',
  },
  primaryButton: {
    backgroundColor: '#A8C69F',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#A8C69F',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#A8C69F',
    fontSize: 16,
    fontWeight: '600',
  },
  authNudge: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E2EBE5',
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  authNudgeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6A8E7F',
    marginBottom: 4,
  },
  authNudgeText: {
    fontSize: 14,
    color: '#636e72',
    textAlign: 'center',
  },
});
