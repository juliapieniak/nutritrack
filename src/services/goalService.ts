import { supabase } from '@/lib/supabase';
import type { Goals } from '@/types/goals.types';

export async function fetchGoals(userId: string): Promise<Goals | null> {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export interface GoalPayload {
  calories_target: number;
  protein_target: number;
  fat_target: number;
  carbs_target: number;
  weight: number;
  goal_type: string;
}

export async function upsertGoals(userId: string, payload: GoalPayload): Promise<void> {
  const { error } = await supabase
    .from('goals')
    .upsert({ user_id: userId, ...payload }, { onConflict: 'user_id' });
  if (error) throw error;
}
