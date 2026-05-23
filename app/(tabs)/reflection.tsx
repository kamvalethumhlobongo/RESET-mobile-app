import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Star, Heart, CloudRain } from 'lucide-react-native';
import { dataService } from '../../services/dataService';
import { supabase } from '../../services/supabase';
import AdPlaceholder from '../../components/AdPlaceholder';

export default function ReflectionScreen() {
  const [reflection, setReflection] = useState('');
  const [wellItems, setWellItems] = useState(['', '']);
  const [selectedMood, setSelectedMood] = useState('grateful');
  const [loading, setLoading] = useState(false);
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
      
      const content = `What went well: ${wellItems.filter(i => i).join(', ')}. Draining: ${reflection}`;
      
      await dataService.saveReflection({
        user_id: userId,
        content,
        mood: selectedMood,
        energy: 0, // Not focused on energy for night reflection in this UI
      }).catch(err => console.log('Supabase not configured, skipping persistent save'));

      Alert.alert(
        "Day Completed",
        "Great job reflecting on your day. Rest well!",
        [{ text: "OK", onPress: () => router.replace('/(tabs)') }]
      );
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save reflection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Night Reflection</Text>
        <Text style={styles.subtitle}>Closure for today, clarity for tomorrow.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What went well today?</Text>
        {wellItems.map((item, index) => (
          <TextInput
            key={index}
            style={styles.smallInput}
            placeholder={`Achievement ${index + 1}...`}
            value={item}
            onChangeText={(text) => {
              const newItems = [...wellItems];
              newItems[index] = text;
              setWellItems(newItems);
            }}
          />
        ))}
        <TouchableOpacity 
          onPress={() => setWellItems([...wellItems, ''])}
          style={styles.addMore}
        >
          <Text style={styles.addMoreText}>+ Add another</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What was draining?</Text>
        <TextInput
          style={styles.largeInput}
          multiline
          placeholder="Reflect on any energy drains..."
          value={reflection}
          onChangeText={setReflection}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How's your heart?</Text>
        <View style={styles.moodRow}>
          <TouchableOpacity 
            style={[styles.moodChip, selectedMood === 'grateful' && styles.moodChipSelected]}
            onPress={() => setSelectedMood('grateful')}
          >
            <Heart size={20} color={selectedMood === 'grateful' ? '#fff' : "#ff7675"} />
            <Text style={[styles.moodChipText, selectedMood === 'grateful' && styles.textWhite]}>Grateful</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.moodChip, selectedMood === 'proud' && styles.moodChipSelected]}
            onPress={() => setSelectedMood('proud')}
          >
            <Star size={20} color={selectedMood === 'proud' ? '#fff' : "#fdcb6e"} />
            <Text style={[styles.moodChipText, selectedMood === 'proud' && styles.textWhite]}>Proud</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.moodChip, selectedMood === 'tired' && styles.moodChipSelected]}
            onPress={() => setSelectedMood('tired')}
          >
            <CloudRain size={20} color={selectedMood === 'tired' ? '#fff' : "#74b9ff"} />
            <Text style={[styles.moodChipText, selectedMood === 'tired' && styles.textWhite]}>Tired</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleComplete}>
        <Text style={styles.buttonText}>Complete My Day</Text>
      </TouchableOpacity>

      <AdPlaceholder context={['evening', selectedMood]} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1B', // Dark mode as requested for Night Reflection
  },
  content: {
    padding: 24,
    paddingTop: 40,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F8F9FA',
  },
  subtitle: {
    fontSize: 16,
    color: '#B0C4DE',
    marginTop: 4,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F8F9FA',
    marginBottom: 16,
  },
  smallInput: {
    backgroundColor: '#2D3436',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#F8F9FA',
    marginBottom: 12,
  },
  largeInput: {
    backgroundColor: '#2D3436',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: '#F8F9FA',
    height: 120,
  },
  addMore: {
    paddingVertical: 8,
  },
  addMoreText: {
    color: '#A8C69F',
    fontWeight: '600',
  },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2D3436',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
    marginBottom: 12,
  },
  moodChipText: {
    color: '#F8F9FA',
    marginLeft: 8,
    fontWeight: '600',
  },
  moodChipSelected: {
    backgroundColor: '#A8C69F',
  },
  textWhite: {
    color: '#fff',
  },
  button: {
    backgroundColor: '#A8C69F',
    padding: 18,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
