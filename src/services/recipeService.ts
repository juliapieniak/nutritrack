import { supabase } from '@/lib/supabase';
import type { Recipe, RecipeStep } from '@/types/recipe.types';

export async function fetchRecipes(userId: string): Promise<Recipe[]> {
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .or(`is_default.eq.true,user_id.eq.${userId}`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchRecipeSteps(recipeId: string): Promise<RecipeStep[]> {
  const { data, error } = await supabase
    .from('recipe_steps')
    .select('*')
    .eq('recipe_id', recipeId)
    .order('step_number');
  if (error) throw error;
  return data ?? [];
}

export interface RecipePayload {
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export async function insertRecipe(userId: string, payload: RecipePayload): Promise<Recipe> {
  const { data, error } = await supabase
    .from('recipes')
    .insert([{ user_id: userId, ...payload }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export interface RecipeStepPayload {
  recipe_id: string;
  step_number: number;
  description: string;
}

export async function insertRecipeSteps(steps: RecipeStepPayload[]): Promise<void> {
  const { error } = await supabase.from('recipe_steps').insert(steps);
  if (error) throw error;
}

export async function updateRecipe(id: string, payload: Partial<RecipePayload>): Promise<void> {
  const { error } = await supabase.from('recipes').update(payload).eq('id', id);
  if (error) throw error;
}

export async function deleteRecipe(id: string): Promise<void> {
  const { error } = await supabase.from('recipes').delete().eq('id', id);
  if (error) throw error;
}
