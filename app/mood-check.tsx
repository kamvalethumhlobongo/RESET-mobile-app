import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../store/useStore';
import { Smile, Frown, Meh, Sun, Moon, Battery, Zap } from 'lucide-react-native';
import { dataService } from '../services/dataService';
import { supabase } from '../services/supabase';

const moods = [
  { label: 'Great', icon: Smile, color: '#A8C69F', value: 'great' },
  { label: 'Good', icon: Sun, color: '#B0C4DE', value: 'good' },
  { label: 'Okay', icon: Meh, color: '#E6E6FA', value: 'okay' },
  { label: 'Stressed', icon: Zap, color: '#FFD700', value: 'stressed' },
  { label: 'Down', icon: Frown, color: '#D1D8E0', value: 'down' },
];

const energyLevels = [
  { label: 'High', icon: Zap, value: 3 },
  { label: 'Medium', icon: Battery, value: 2 },
  { label: 'Low', icon: Moon, value: 1 },
];

export default function MoodCheckScreen() {
  const [selectedMood, setSelectedMood] = useState('okay');
  const [selectedEnergy, setSelectedEnergy] = useState(2);
  const [loading, setLoading] = useState(false);
  const setMood = useStore((state) => state.setMood);
  const setUserEnergy = useStore((state) => state.setUserEnergy);
  const router = useRouter();

  const handleComplete = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id;

      if (!userId) {
        Alert.alert('Error', 'User not authenticated.');
        router.replace('/auth');
        return;
      }
      
      setMood(selectedMood);
      setUserEnergy(selectedEnergy);

      // Attempt to save to Supabase
      await dataService.saveReflection({
        user_id: userId,
        mood: selectedMood,
        energy: selectedEnergy,
        content: 'Check-in',
      }).catch(err => console.log('Supabase save failed', err));

      router.replace('/(tabs)/brain-dump');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.logo}>RESET</Text>
          <Text style={styles.title}>How is your{"\n"}energy today?</Text>
          <Text style={styles.subtitle}>Your AI guide adapts to your current state.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mental State</Text>
          <View style={styles.moodGrid}>
            {moods.map((mood) => {
              const Icon = mood.icon;
              const isSelected = selectedMood === mood.value;
              return (
                <TouchableOpacity
                  key={mood.value}
                  style={[
                    styles.moodCard,
                    isSelected && { backgroundColor: '#fff', borderColor: '#A8C69F', borderWidth: 3 }
                  ]}
                  onPress={() => setSelectedMood(mood.value)}
                >
                  <View style={[styles.moodIconBg, { backgroundColor: isSelected ? '#A8C69F' : '#F0F4F0' }]}>
                    <Icon size={32} color={isSelected ? '#fff' : '#2D3436'} strokeWidth={1.5} />
                  </View>
                  <Text style={[styles.moodLabel, isSelected && { color: '#2D3436', fontWeight: '800' }]}>
                    {mood.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Physical Energy</Text>
          <View style={styles.energyRow}>
            {energyLevels.map((level) => {
              const Icon = level.icon;
              const isSelected = selectedEnergy === level.value;
              return (
                <TouchableOpacity
                  key={level.value}
                  style={[
                    styles.energyCard,
                    isSelected && styles.selectedEnergyCard
                  ]}
                  onPress={() => setSelectedEnergy(level.value)}
                >
                  <Icon size={24} color={isSelected ? '#fff' : '#2D3436'} />
                  <Text style={[styles.energyLabel, isSelected && styles.selectedEnergyLabel]}>
                    {level.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.button} onPress={handleComplete} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Continue to Brain Dump</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  logo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#A8C69F',
    letterSpacing: 4,
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#2D3436',
    textAlign: 'center',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: '#636e72',
    textAlign: 'center',
    marginTop: 12,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#b2bec3',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
    textAlign: 'center',
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  moodCard: {
    width: '30%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    margin: 5,
    borderWidth: 3,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  moodIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#636e72',
  },
  energyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  energyCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 20,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  selectedEnergyCard: {
    backgroundColor: '#2D3436',
    borderColor: '#2D3436',
  },
  energyLabel: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3436',
  },
  selectedEnergyLabel: {
    color: '#fff',
  },
  footer: {
    marginTop: 20,
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#A8C69F',
    paddingVertical: 20,
    borderRadius: 40,
    alignItems: 'center',
    shadowColor: '#A8C69F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
});
