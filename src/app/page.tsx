'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { PlannedMeal } from "@/types/planned-meal.types";
import {Recipe, RecipeStep} from '@/types/recipe.types';

export default function DashboardPage() {
  const today = new Date().toISOString().split('T')[0];
  const [meals, setMeals] = useState<PlannedMeal[]>([]);
  const [goals, setGoals] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(0);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [recipeSteps, setRecipeSteps] = useState<RecipeStep[]>([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      const { data: { user }, } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }
      const { data: mealsData, error: mealsError } = await supabase
        .from('planned_meals')
        .select( ` *, recipe:recipes ( id, name, calories, protein, fat, carbs, is_default ) `)
        .eq('planned_date', today)
        .eq('user_id', user.id);

      if (mealsError) {
        console.error(mealsError);
      } else {
        setMeals(mealsData || []);
      }

      const { data: goalsData,  error: goalsError } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (goalsError) {
        console.error(goalsError);
      } else {
        setGoals(goalsData);
      }
      setLoading(false);

      const { data: streakData } = await supabase
        .from('planned_meals')
        .select('planned_date')
        .eq('user_id', user.id);

      if (streakData) {const uniqueDates = [
        ...new Set(
          streakData.map(
            (meal) => meal.planned_date
          )
        ),
      ].sort((a, b) =>
        b.localeCompare(a)
      );

        let currentStreak = 0;

        const currentDate = new Date();

        for (let i = 0; i < uniqueDates.length; i++) {
          const checkDate = new Date();
          checkDate.setDate(
            currentDate.getDate() - i
          );

          const formattedDate =
            checkDate
              .toISOString()
              .split('T')[0];

          if (
            uniqueDates.includes(formattedDate)
          ) {
            currentStreak++;
          } else {
            break;
          }
        }

        setStreak(currentStreak);
    }}

    fetchDashboard();
  }, [today]);

  const totalCalories = meals.reduce((sum, meal) => sum + meal.recipe.calories, 0);
  const totalProtein = meals.reduce((sum, meal) => sum + meal.recipe.protein, 0);
  const totalFat = meals.reduce((sum, meal) => sum + meal.recipe.fat, 0);
  const totalCarbs = meals.reduce((sum, meal) => sum + meal.recipe.carbs, 0);
  const remainingCalories = goals ? goals.calories_target - totalCalories : 0;
  const caloriesProgress = goals ? (totalCalories / goals.calories_target) * 100 : 0;
  const proteinProgress = goals ? (totalProtein / goals.protein_target) * 100 : 0;
  const fatProgress = goals ? (totalFat / goals.fat_target) * 100 : 0;
  const carbsProgress = goals ? (totalCarbs / goals.carbs_target) * 100 : 0;

  if (loading) {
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
                    style={{ width: `${Math.min(caloriesProgress, 100)}%` }}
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
              <h2 className="text-2xl font-bold">Today's Meals</h2>
              <span className="text-sm text-gray-400">{meals.length} meals</span>
            </div>
            <div className="space-y-4">
              {meals.length === 0 && (
                <p className="text-sm text-gray-500">No meals planned today.</p>
              )}
              {meals.map((meal) => (
                <div
                  key={meal.id}
                  onClick={async () => {
                    setSelectedRecipe(meal.recipe);
                    const { data, error } = await supabase
                      .from('recipe_steps')
                      .select('*')
                      .eq('recipe_id', meal.recipe.id)
                      .order('step_number');
                    if (error) {
                      console.error(error);
                    } else {
                      setRecipeSteps(data || []);
                    }
                  }}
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
              {/* PROTEIN */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold">Protein</p>
                    <p className="text-xs text-gray-400">Goal: {goals?.protein_target || 0}g</p>
                  </div>
                  <span className="text-sm font-medium">{totalProtein}g</span>
                </div>
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-500 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(proteinProgress, 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* FAT */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold">Fat</p>
                    <p className="text-xs text-gray-400">Goal: {goals?.fat_target || 0}g</p>
                  </div>
                  <span className="text-sm font-medium">{totalFat}g</span>
                </div>
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div
                    className="bg-yellow-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(fatProgress, 100)}%` }}
                  />
                </div>
              </div>

              {/* CARBS */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold">Carbs</p>
                    <p className="text-xs text-gray-400">Goal: {goals?.carbs_target || 0}g</p>
                  </div>
                  <span className="text-sm font-medium">{totalCarbs}g</span>
                </div>
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div
                    className="bg-green-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(carbsProgress, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {selectedRecipe && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-[32px] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-400">Recipe details</p>
                <h2 className="text-3xl font-bold mt-1">{selectedRecipe.name}</h2>
              </div>
              <button
                onClick={() => {
                  setSelectedRecipe(null);
                  setRecipeSteps([]);
                }}
                className="text-xl"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-6">
              <div>
                <p className="text-sm text-gray-400">Calories</p>
                <p className="text-xl font-bold">{selectedRecipe.calories}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Protein</p>
                <p className="text-xl font-bold">{selectedRecipe.protein}g</p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Fat</p>
                <p className="text-xl font-bold">{selectedRecipe.fat}g</p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Carbs</p>
                <p className="text-xl font-bold">{selectedRecipe.carbs}g</p>
              </div>
            </div>
            <div className="mt-8">
              <h3 className="text-2xl font-bold mb-4">Preparation Steps</h3>
              {recipeSteps.length === 0 ? (
                <p className="text-gray-500">No steps added for this recipe.</p>
              ) : (
                <div className="space-y-4">
                  {recipeSteps.map((step) => (
                    <div
                      key={step.id}
                      className="bg-gray-50 rounded-2xl p-4 border border-gray-100"
                    >
                      <p className="text-sm text-gray-400 mb-1">Step {step.step_number}</p>
                      <p>{step.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
