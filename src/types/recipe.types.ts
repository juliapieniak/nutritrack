export interface Recipe {
  id: string;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  is_default: boolean;
};

export interface RecipeStep {
  id: string;
  step_number: number;
  description: string;
};