import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { MacroTotals } from '@/utils/dailyTotals';

/**
 * Read-only data access for the assistant's tools.
 *
 * Every function receives the request's Supabase client, which carries the
 * signed-in user's JWT, so Row Level Security applies to every query.
 * The explicit user_id filters are defence in depth, not the main protection.
 */

export interface PlannedMealRow {
  planned_date: string;
  meal_type: string;
  recipe: ({ name: string } & MacroTotals) | null;
}

export interface RecipeRow extends MacroTotals {
  id: string;
  name: string;
  is_default: boolean;
}

export async function fetchUserGoals(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from('goals')
    .select('calories_target, protein_target, fat_target, carbs_target, weight, goal_type')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchMealsInRange(
  supabase: SupabaseClient,
  userId: string,
  from: string,
  to: string
): Promise<PlannedMealRow[]> {
  const { data, error } = await supabase
    .from('planned_meals')
    .select('planned_date, meal_type, recipe:recipes(name, calories, protein, fat, carbs)')
    .eq('user_id', userId)
    .gte('planned_date', from)
    .lte('planned_date', to)
    .order('planned_date');
  if (error) throw error;
  return (data as unknown as PlannedMealRow[]) ?? [];
}

export interface RecipeSearch {
  query?: string;
  maxCalories?: number;
  minProtein?: number;
  limit: number;
}

/** Escapes LIKE wildcards so the model's query is matched literally. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export async function searchUserRecipes(
  supabase: SupabaseClient,
  userId: string,
  { query, maxCalories, minProtein, limit }: RecipeSearch
): Promise<RecipeRow[]> {
  let request = supabase
    .from('recipes')
    .select('id, name, calories, protein, fat, carbs, is_default')
    .or(`is_default.eq.true,user_id.eq.${userId}`);

  if (query) request = request.ilike('name', `%${escapeLike(query)}%`);
  if (maxCalories !== undefined) request = request.lte('calories', maxCalories);
  if (minProtein !== undefined) request = request.gte('protein', minProtein);

  const { data, error } = await request.order('name').limit(limit);
  if (error) throw error;
  return data ?? [];
}
