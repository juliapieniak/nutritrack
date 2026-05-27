import { supabase } from '@/lib/supabase';
import type { PlannedMeal } from '@/types/planned-meal.types';

const MEAL_SELECT = '*, recipe:recipes(id, name, calories, protein, fat, carbs, is_default)';

export interface MonthlyMeal {
  planned_date: string;
  recipe: { calories: number };
}

export async function fetchTodayMeals(userId: string): Promise<PlannedMeal[]> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('planned_meals')
    .select(MEAL_SELECT)
    .eq('user_id', userId)
    .eq('planned_date', today);
  if (error) throw error;
  return data ?? [];
}

export async function fetchPlannedMeals(userId: string, date: string): Promise<PlannedMeal[]> {
  const { data, error } = await supabase
    .from('planned_meals')
    .select(MEAL_SELECT)
    .eq('planned_date', date)
    .eq('user_id', userId);
  if (error) throw error;
  return data ?? [];
}

export async function fetchMonthlyMeals(userId: string): Promise<MonthlyMeal[]> {
  const { data, error } = await supabase
    .from('planned_meals')
    .select('planned_date, recipe:recipes(calories)')
    .eq('user_id', userId);
  if (error) throw error;
  return (data as unknown as MonthlyMeal[]) ?? [];
}

export async function fetchPlannedDates(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('planned_meals')
    .select('planned_date')
    .eq('user_id', userId);
  if (error) throw error;
  return data?.map((row) => row.planned_date) ?? [];
}

export interface InsertMealPayload {
  userId: string;
  recipeId: string;
  plannedDate: string;
  mealType: string;
}

export async function insertMeal(payload: InsertMealPayload): Promise<void> {
  const { error } = await supabase.from('planned_meals').insert([{
    user_id: payload.userId,
    recipe_id: payload.recipeId,
    planned_date: payload.plannedDate,
    meal_type: payload.mealType,
  }]);
  if (error) throw error;
}

export async function deleteMeal(id: string): Promise<void> {
  const { error } = await supabase.from('planned_meals').delete().eq('id', id);
  if (error) throw error;
}

export async function updateMealType(id: string, mealType: string): Promise<void> {
  const { error } = await supabase
    .from('planned_meals')
    .update({ meal_type: mealType })
    .eq('id', id);
  if (error) throw error;
}
