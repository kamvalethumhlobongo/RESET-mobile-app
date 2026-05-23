import { Tabs } from 'expo-router';
import { Brain, LayoutDashboard, Settings, Zap, Moon, TrendingUp } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#A8C69F' }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Daily Plan',
          tabBarIcon: ({ color }) => <LayoutDashboard size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="brain-dump"
        options={{
          title: 'Brain Dump',
          tabBarIcon: ({ color }) => <Brain size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="reflection"
        options={{
          title: 'Reflection',
          tabBarIcon: ({ color }) => <Moon size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="fix-my-day"
        options={{
          title: 'Fix My Day',
          tabBarIcon: ({ color }) => <Zap size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          tabBarIcon: ({ color }) => <TrendingUp size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <Settings size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
