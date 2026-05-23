import { create } from 'zustand';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export interface DailyPlan {
  topPriorities: string[];
  schedule: { time: string; task: string }[];
  summary: string;
}

interface AppState {
  tasks: Task[];
  addTask: (task: Task) => void;
  toggleTask: (id: string) => void;
  clearTasks: () => void;
  userEnergy: number;
  setUserEnergy: (energy: number) => void;
  dailyPlan: DailyPlan | null;
  setDailyPlan: (plan: DailyPlan) => void;
  mood: string;
  setMood: (mood: string) => void;
  recoverySteps: string[];
  setRecoverySteps: (steps: string[]) => void;
  isPremium: boolean;
  setPremium: (premium: boolean) => void;
  resetCount: number;
  incrementResetCount: () => void;
  setResetCount: (count: number) => void;
  fixMyDayCount: number;
  incrementFixMyDayCount: () => void;
  setFixMyDayCount: (count: number) => void;
  user: any | null;
  setUser: (user: any | null) => void;
  onboardingCompleted: boolean;
  setOnboardingCompleted: (completed: boolean) => void;
  referralCode: string | null;
  setReferralCode: (code: string | null) => void;
  isReferred: boolean;
  setIsReferred: (isReferred: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  tasks: [],
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  toggleTask: (id) => set((state) => ({
    tasks: state.tasks.map((t) => t.id === id ? { ...t, completed: !t.completed } : t)
  })),
  clearTasks: () => set({ tasks: [] }),
  userEnergy: 5,
  setUserEnergy: (energy) => set({ userEnergy: energy }),
  dailyPlan: null,
  setDailyPlan: (plan) => set({ dailyPlan: plan }),
  mood: 'neutral',
  setMood: (mood) => set({ mood }),
  recoverySteps: [],
  setRecoverySteps: (steps) => set({ recoverySteps: steps }),
  isPremium: false,
  setPremium: (premium) => set({ isPremium: premium }),
  resetCount: 0,
  incrementResetCount: () => set((state) => ({ resetCount: state.resetCount + 1 })),
  setResetCount: (resetCount) => set({ resetCount }),
  fixMyDayCount: 0,
  incrementFixMyDayCount: () => set((state) => ({ fixMyDayCount: state.fixMyDayCount + 1 })),
  setFixMyDayCount: (fixMyDayCount) => set({ fixMyDayCount }),
  user: null,
  setUser: (user) => set({ user }),
  onboardingCompleted: false,
  setOnboardingCompleted: (completed) => set({ onboardingCompleted: completed }),
  referralCode: null,
  setReferralCode: (referralCode) => set({ referralCode }),
  isReferred: false,
  setIsReferred: (isReferred) => set({ isReferred }),
}));
