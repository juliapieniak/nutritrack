'use client';

import { useEffect, useState } from 'react';
import { fetchPlannedDates } from '@/services/mealService';
import { fetchRecipeSteps } from '@/services/recipeService';
import { calculateStreak } from '@/utils/streak';
import { calculateProgress, calculateRemaining } from '@/utils/nutrition';
import { MacroProgressBar } from '@/components/dashboard/MacroProgressBar';
import { MealCard } from '@/components/dashboard/MealCard';
import { RecipeModal } from '@/components/dashboard/RecipeModal';
import type { Recipe, RecipeStep } from '@/types/recipe.types';
import { useUser } from '@/context/UserContext';
import { useGoals } from '@/context/GoalsContext';
import { useTodayMeals } from '@/context/TodayMealsContext';

export default function DashboardPage() {
  const { user } = useUser();
  const { goals, loading: goalsLoading } = useGoals();
  const { meals, loading: mealsLoading } = useTodayMeals();
  const [streak, setStreak] = useState(0);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [recipeSteps, setRecipeSteps] = useState<RecipeStep[]>([]);

  useEffect(() => {
    if (!user) return;
    const loadStreak = async () => {
      try {
        const dates = await fetchPlannedDates(user.id);
        setStreak(calculateStreak(dates));
      } catch (err) {
        console.error(err);
      }
    };
    loadStreak();
  }, [user]);

  const totalCalories = meals.reduce((sum, meal) => sum + meal.recipe.calories, 0);
  const totalProtein = meals.reduce((sum, meal) => sum + meal.recipe.protein, 0);
  const totalFat = meals.reduce((sum, meal) => sum + meal.recipe.fat, 0);
  const totalCarbs = meals.reduce((sum, meal) => sum + meal.recipe.carbs, 0);
  const remainingCalories = goals ? calculateRemaining(totalCalories, goals.calories_target) : 0;
  const caloriesProgress = goals ? calculateProgress(totalCalories, goals.calories_target) : 0;
  const proteinProgress = goals ? calculateProgress(totalProtein, goals.protein_target) : 0;
  const fatProgress = goals ? calculateProgress(totalFat, goals.fat_target) : 0;
  const carbsProgress = goals ? calculateProgress(totalCarbs, goals.carbs_target) : 0;

  if (mealsLoading || goalsLoading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT SIDE */}
        <div className="xl:col-span-2 space-y-6">
          {/* HEADER */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-sm text-gray-400">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <h1 className="text-4xl font-bold mt-1">Daily Overview</h1>
            </div>
            <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-3xl px-6 py-5 text-white shadow-lg min-w-[240px]">
              <p className="text-sm opacity-80">Current Streak</p>
              <h2 className="text-4xl font-bold mt-2">🔥 {streak}</h2>
            </div>
          </div>

          {/* TOP STATS */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm">
              <p className="text-sm text-gray-400">Calories</p>
              <h2 className="text-3xl font-bold mt-2">{totalCalories}</h2>
            </div>
            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm">
              <p className="text-sm text-gray-400">Protein</p>
              <h2 className="text-3xl font-bold mt-2">{totalProtein}g</h2>
            </div>
            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm">
              <p className="text-sm text-gray-400">Fat</p>
              <h2 className="text-3xl font-bold mt-2">{totalFat}g</h2>
            </div>
            <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm">
              <p className="text-sm text-gray-400">Carbs</p>
              <h2 className="text-3xl font-bold mt-2">{totalCarbs}g</h2>
            </div>
          </div>

          {/* DAILY GOAL */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-sm text-gray-400">Daily Goal</p>
                <h2 className="text-4xl font-bold mt-2">
                  {totalCalories} / {goals?.calories_target || 0}
                </h2>
                <p className="text-gray-500 mt-2">{remainingCalories} kcal remaining</p>
              </div>
              <div className="w-full md:w-72">
                <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-black h-full rounded-full transition-all"
                    style={{ width: `${caloriesProgress}%` }}
                  />
                </div>
                <p className="text-sm text-gray-400 mt-3 text-right">
                  {Math.round(caloriesProgress)}% completed
                </p>
              </div>
            </div>
          </div>

          {/* TODAY MEALS */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Today&apos;s Meals</h2>
              <span className="text-sm text-gray-400">{meals.length} meals</span>
            </div>
            <div className="space-y-4">
              {meals.length === 0 && (
                <p className="text-sm text-gray-500">No meals planned today.</p>
              )}
              {meals.map((meal) => (
                <MealCard
                  key={meal.id}
                  meal={meal}
                  onClick={async () => {
                    setSelectedRecipe(meal.recipe);
                    try {
                      const steps = await fetchRecipeSteps(meal.recipe.id);
                      setRecipeSteps(steps);
                    } catch (err) {
                      console.error(err);
                    }
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="space-y-6">
          {/* MACRO PROGRESS */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Macro Progress</h2>
              <span className="text-sm text-gray-400">Today</span>
            </div>
            <div className="space-y-6">
              <MacroProgressBar label="Protein" goal={goals?.protein_target || 0} current={totalProtein} progress={proteinProgress} barColor="bg-blue-500" />
              <MacroProgressBar label="Fat" goal={goals?.fat_target || 0} current={totalFat} progress={fatProgress} barColor="bg-yellow-500" />
              <MacroProgressBar label="Carbs" goal={goals?.carbs_target || 0} current={totalCarbs} progress={carbsProgress} barColor="bg-green-500" />
            </div>
          </div>
        </div>
      </div>
      {selectedRecipe && (
        <RecipeModal
          recipe={selectedRecipe}
          steps={recipeSteps}
          onClose={() => {
            setSelectedRecipe(null);
            setRecipeSteps([]);
          }}
        />
      )}
    </div>
  );
}
