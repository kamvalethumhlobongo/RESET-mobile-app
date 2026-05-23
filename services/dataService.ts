import { supabase } from './supabase';
import { Task, Reflection, DailyPlan } from '../types';

export const dataService = {
  // Profiles
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  },

  async upsertProfile(profile: any) {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(profile)
      .select();
    if (error) throw error;
    return data[0];
  },

  // Tasks
  async getTasks(userId: string) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async createTask(task: Partial<Task>) {
    const { data, error } = await supabase
      .from('tasks')
      .insert([task])
      .select();
    if (error) throw error;
    return data[0];
  },

  async updateTask(taskId: string, updates: Partial<Task>) {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select();
    if (error) throw error;
    return data[0];
  },

  // Reflections
  async saveReflection(reflection: Partial<Reflection>) {
    const { data, error } = await supabase
      .from('reflections')
      .insert([reflection])
      .select();
    if (error) throw error;
    return data[0];
  },

  // Daily Plans
  async saveDailyPlan(plan: Partial<DailyPlan>) {
    const { data, error } = await supabase
      .from('daily_plans')
      .insert([plan])
      .select();
    if (error) throw error;
    return data[0];
  },

  async getLatestDailyPlan(userId: string) {
    const { data, error } = await supabase
      .from('daily_plans')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(1);
    if (error) throw error;
    return data[0];
  },

  // Insights
  async getHistoricalReflections(userId: string, days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const { data, error } = await supabase
      .from('reflections')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },

  async getHistoricalTasks(userId: string, days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },

  async acceptReferral(referralCode: string) {
    const { error } = await supabase.rpc('accept_referral', { target_referral_code: referralCode });
    if (error) throw error;
  }
};
