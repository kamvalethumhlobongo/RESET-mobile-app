import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useStore } from '../../store/useStore';
import { Circle, CheckCircle2, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function FixMyDayScreen() {
  const recoverySteps = useStore((state) => state.recoverySteps);
  const router = useRouter();
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  // Use recovery steps from store, fallback to defaults if empty
  const tasks = recoverySteps.length > 0 ? recoverySteps : [
    "Take a deep breath",
    "Drink a glass of water",
    "Clear your immediate desk area"
  ];

  const toggleTask = (task: string) => {
    if (completedTasks.includes(task)) {
      setCompletedTasks(completedTasks.filter(t => t !== task));
    } else {
      setCompletedTasks([...completedTasks, task]);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#2D3436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>RESET</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Fix My Day</Text>
        <Text style={styles.subtitle}>Focus on this now</Text>

        <View style={styles.card}>
          {tasks.map((item, index) => {
            const isCompleted = completedTasks.includes(item);
            return (
              <TouchableOpacity 
                key={index} 
                style={[styles.taskItem, index === tasks.length - 1 && styles.lastItem]}
                onPress={() => toggleTask(item)}
              >
                {isCompleted ? (
                  <CheckCircle2 size={24} color="#A8C69F" />
                ) : (
                  <Circle size={24} color="#B0C4DE" />
                )}
                <Text style={[styles.taskText, isCompleted && styles.completedText]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity 
          style={styles.doneButton}
          onPress={() => router.replace('/(tabs)')}
        >
          <Text style={styles.doneButtonText}>I feel better</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#B0C4DE', // Secondary color from design
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    letterSpacing: 2,
  },
  content: {
    paddingHorizontal: 30,
    paddingTop: 40,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  subtitle: {
    fontSize: 24,
    color: '#2D3436',
    marginBottom: 40,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 24,
    padding: 24,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  taskText: {
    fontSize: 20,
    color: '#2D3436',
    marginLeft: 16,
    flex: 1,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#636e72',
  },
  doneButton: {
    backgroundColor: '#2D3436',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 40,
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
