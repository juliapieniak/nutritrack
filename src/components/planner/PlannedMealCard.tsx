import type { PlannedMeal } from '@/types/planned-meal.types';

interface Props {
  meal: PlannedMeal;
  onDelete: (id: string) => void;
  onMealTypeChange: (id: string, type: string) => void;
}

export function PlannedMealCard({ meal, onDelete, onMealTypeChange }: Props) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h4 className="font-semibold text-lg">{meal.recipe.name}</h4>
          <div className="flex gap-4 text-sm mt-2">
            <span className="text-blue-500 font-medium">P: {meal.recipe.protein}g</span>
            <span className="text-orange-500 font-medium">F: {meal.recipe.fat}g</span>
            <span className="text-purple-500 font-medium">C: {meal.recipe.carbs}g</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-green-100 text-green-700 px-4 py-2 rounded-2xl font-semibold">
            {meal.recipe.calories} kcal
          </div>
          <select
            value={meal.meal_type}
            onChange={(e) => onMealTypeChange(meal.id, e.target.value)}
            className="border border-gray-200 rounded-2xl px-4 py-3 text-sm bg-gray-50"
          >
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
          <button
            onClick={() => onDelete(meal.id)}
            className="bg-red-50 text-red-500 px-4 py-3 rounded-2xl text-sm hover:bg-red-100 transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
