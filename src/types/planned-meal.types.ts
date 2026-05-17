export interface PlannedMeal {
  id: string;
  planned_date: string;
  recipe_id: string;

  recipe: {
    id: string;
    name: string;
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
  };
}
