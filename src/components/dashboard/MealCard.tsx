import type { PlannedMeal } from '@/types/planned-meal.types';

interface Props {
  meal: PlannedMeal;
  onClick: () => void;
}

export function MealCard({ meal, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className="border border-gray-100 rounded-2xl p-4 hover:shadow-md transition cursor-pointer"
    >
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-lg">{meal.recipe.name}</h3>
          <div className="flex gap-3 text-sm text-gray-500 mt-2">
            <span>P: {meal.recipe.protein}g</span>
            <span>F: {meal.recipe.fat}g</span>
            <span>C: {meal.recipe.carbs}g</span>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-2xl">{meal.recipe.calories}</p>
          <p className="text-sm text-gray-400">kcal</p>
        </div>
      </div>
    </div>
  );
}
