import { Recipe } from '@/types/recipe.types';

export interface PlannedMeal {
  id: string;
  created_at: string;
  meal_type: string;
  planned_date: string;
  recipe: Recipe;
  recipe_id: string;
  user_id: string;
}