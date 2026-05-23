import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { processBrainDump } from '../../services/openai';
import { useStore } from '../../store/useStore';
import { dataService } from '../../services/dataService';
import { supabase } from '../../services/supabase';
import { analyticsService } from '../../services/analyticsService';
import { Smile, Meh, Frown, SmilePlus, FrownPlus } from 'lucide-react-native';

const MOODS = [
  { value: 'great', icon: SmilePlus, color: '#A8C69F' },
  { value: 'good', icon: Smile, color: '#A8C69F' },
  { value: 'okay', icon: Meh, color: '#A8C69F' },
  { value: 'stressed', icon: Frown, color: '#A8C69F' },
  { value: 'down', icon: FrownPlus, color: '#A8C69F' },
];

const SPARKS = [
  { label: 'Work', prefix: 'Work: ' },
  { label: 'Home', prefix: 'Home: ' },
  { label: 'Social', prefix: 'Social: ' },
  { label: 'Personal', prefix: 'Personal: ' },
];

export default function BrainDumpScreen() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Processing...');
  const setDailyPlan = useStore((state) => state.setDailyPlan);
  const mood = useStore((state) => state.mood);
  const setMood = useStore((state) => state.setMood);
  const energy = useStore((state) => state.userEnergy);
  const isPremium = useStore((state) => state.isPremium);
  const resetCount = useStore((state) => state.resetCount);
  const incrementResetCount = useStore((state) => state.incrementResetCount);
  const setResetCount = useStore((state) => state.setResetCount);
  const isReferred = useStore((state) => state.isReferred);
  const router = useRouter();
  const loadingInterval = useRef<any>(null);

  const LOADING_MESSAGES = [
    'Synthesizing your thoughts...',
    'Prioritizing mental load...',
    'Creating space for clarity...',
    'Optimizing your schedule...',
    'Almost there...',
  ];

  useEffect(() => {
    analyticsService.logEvent('brain_dump_started');
    return () => {
      if (loadingInterval.current) clearInterval(loadingInterval.current);
    };
  }, []);

  const handleSparkPress = (prefix: string) => {
    analyticsService.logEvent('spark_prompt_clicked', { spark: prefix });
    if (!text.includes(prefix)) {
      setText(prev => prefix + prev);
    }
  };

  const handleExample = () => {
    setText("I'm feeling overwhelmed with work projects. I have a big presentation on Friday and my inbox is overflowing. I also need to pick up a gift for Sarah's birthday and find time to go to the gym.");
    setMood('stressed');
    analyticsService.logEvent('example_brain_dump_used');
  };

  const handleSubmit = async () => {
    if (!text.trim() || text.length < 10) return;

    const limit = isReferred ? 5 : 3;
    if (!isPremium && resetCount >= limit) {
      analyticsService.logEvent('limit_reached', { feature: 'daily_reset' });
      router.push('/paywall');
      return;
    }

    setLoading(true);
    let messageIndex = 0;
    setLoadingMessage(LOADING_MESSAGES[0]);
    loadingInterval.current = setInterval(() => {
      messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
      setLoadingMessage(LOADING_MESSAGES[messageIndex]);
    }, 3000);

    analyticsService.logEvent('brain_dump_completed', { mood });
    try {
      const plan = await processBrainDump(text, mood, energy);
      analyticsService.logEvent('daily_plan_generated');
      setDailyPlan(plan);
      incrementResetCount();
      
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id;

      if (userId) {
        await Promise.all([
          dataService.createTask({
            user_id: userId,
            title: 'Brain Dump Entry',
            description: text,
            status: 'completed',
          }),
          dataService.saveDailyPlan({
            user_id: userId,
            date: new Date().toISOString().split('T')[0],
            plan_data: plan,
          }),
          dataService.upsertProfile({
            id: userId,
            reset_count: resetCount + 1,
          })
        ]).catch(err => console.log('Persistence failed', err));
      }

      setText('');
      router.push('/(tabs)');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to process your brain dump. Please try again.');
    } finally {
      if (loadingInterval.current) clearInterval(loadingInterval.current);
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.logo}>RESET</Text>
            <Text style={styles.title}>What's on your{"\n"}mind right now?</Text>
            
            <View style={styles.moodRow}>
              {MOODS.map((m) => {
                const Icon = m.icon;
                const isSelected = mood === m.value;
                return (
                  <TouchableOpacity 
                    key={m.value}
                    onPress={() => {
                      setMood(m.value);
                      analyticsService.logEvent('mood_selected', { mood: m.value });
                    }}
                    style={[styles.moodButton, isSelected && styles.moodButtonSelected]}
                  >
                    <Icon size={32} color={isSelected ? '#fff' : '#A0AEC0'} strokeWidth={isSelected ? 2 : 1.5} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                multiline
                placeholder="Let it all out..."
                placeholderTextColor="#A0AEC0"
                value={text}
                onChangeText={setText}
                textAlignVertical="top"
              />
              <View style={styles.inputFooter}>
                <TouchableOpacity onPress={handleExample}>
                  <Text style={styles.exampleLink}>Need an example?</Text>
                </TouchableOpacity>
                <Text style={styles.charCount}>
                  {text.length} chars
                </Text>
              </View>
            </View>
            
            <View style={styles.sparksRow}>
              {SPARKS.map((spark) => (
                <TouchableOpacity 
                  key={spark.label} 
                  style={styles.sparkChip}
                  onPress={() => handleSparkPress(spark.prefix)}
                >
                  <Text style={styles.sparkText}>{spark.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity 
              style={[styles.button, (text.length < 10 || loading) && styles.buttonDisabled]} 
              onPress={handleSubmit}
              disabled={loading || text.length < 10}
            >
              {loading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ActivityIndicator color="#fff" style={{ marginRight: 12 }} />
                  <Text style={styles.buttonText}>{loadingMessage}</Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>Generate Reset Plan</Text>
              )}
            </TouchableOpacity>
            {!loading && (
              <Text style={styles.limitText}>
                {isPremium ? 'Unlimited resets enabled' : `${3 - resetCount} free resets remaining today`}
              </Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F9F6', 
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    paddingTop: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  logo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#A8C69F',
    letterSpacing: 4,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2D3436',
    marginBottom: 24,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 32,
  },
  moodButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  moodButtonSelected: {
    backgroundColor: '#2D3436',
  },
  inputContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  inputWrapper: {
    backgroundColor: '#fff',
    borderRadius: 30,
    minHeight: 280,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 5,
  },
  input: {
    flex: 1,
    fontSize: 18,
    color: '#2D3436',
    lineHeight: 26,
    fontWeight: '500',
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F4F0',
    paddingTop: 12,
  },
  charCount: {
    fontSize: 12,
    color: '#A0AEC0',
    fontWeight: '600',
  },
  exampleLink: {
    fontSize: 14,
    color: '#A8C69F',
    fontWeight: '700',
  },
  sparksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 20,
    justifyContent: 'center',
  },
  sparkChip: {
    backgroundColor: 'rgba(168, 198, 159, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    margin: 4,
  },
  sparkText: {
    color: '#4A5D45',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#2D3436', 
    width: '100%',
    paddingVertical: 20,
    borderRadius: 40,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#A0AEC0',
    shadowOpacity: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
  limitText: {
    fontSize: 12,
    color: '#b2bec3',
    fontWeight: '600',
  },
});
