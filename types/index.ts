export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  isPremium: boolean;
  stripeCustomerId?: string;
  subscriptionId?: string;
  subscriptionStatus?: string;
  hasCompletedOnboarding: boolean;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  status: 'pending' | 'completed';
  priority: number;
  energyRequired: number;
  createdAt: string;
}

export interface Reflection {
  id: string;
  userId: string;
  content: string;
  mood: string;
  energy: number;
  createdAt: string;
}

export interface AIPlanData {
  summary: string;
  topPriorities: string[];
  schedule: { time: string; task: string }[];
}

export interface DailyPlanEntity {
  id: string;
  userId: string;
  date: string;
  planData: AIPlanData;
  createdAt: string;
}

export interface SubscriptionInfo {
  isPremium: boolean;
  stripeCustomerId?: string;
  subscriptionId?: string;
  subscriptionStatus: string;
}
