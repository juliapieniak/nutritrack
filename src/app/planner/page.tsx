'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { PlannedMeal } from '@/types/planned-meal.types';
import { DayPicker } from 'react-day-picker';

const normalizeDate = (d: string | Date) => {
  return new Date(d).toLocaleDateString('en-CA');
};

export default function PlannerPage() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [plannedMeals, setPlannedMeals] = useState<PlannedMeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyMeals, setMonthlyMeals] = useState<any[]>([]);

  const handleAddMeal = async (recipeId: string) => {
    if (!selectedDate) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert('You must be logged in');
      return;
    }
    const { error } = await supabase.from('planned_meals').insert([
      {
        user_id: user.id,
        recipe_id: recipeId,
        planned_date: selectedDate,
      },
    ]);
    if (error) {
      console.error(error);
      return;
    }

    await fetchPlannedMeals(selectedDate);
    await fetchMonthlyMeals();
  };

  const fetchPlannedMeals = async (date: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;
    const { data, error } = await supabase
      .from('planned_meals')
      .select(
        `
      *,
      recipe:recipes (
        id,
        name,
        calories,
        protein,
        fat,
        carbs
      )
    `,
      )
      .eq('planned_date', date)
      .eq('user_id', user.id);

    if (error) {
      console.error(error);
    } else {
      setPlannedMeals(data);
    }
  };

  const fetchMonthlyMeals = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from('planned_meals')
      .select(
        `
      planned_date,
      recipe:recipes (
        calories
      )`,
      )
      .eq('user_id', user.id);

    if (error) {
      console.error(error);
    } else {
      setMonthlyMeals(data);
    }
  };

  useEffect(() => {
    const fetchRecipes = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .or(`is_default.eq.true,user_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error(error);
      } else {
        setRecipes(data);
      }
      setLoading(false);
    };
    fetchRecipes();
  }, []);

  useEffect(() => {
    if (!selectedDate) return;
    fetchPlannedMeals(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    fetchMonthlyMeals();
  }, []);

  if (loading) {
    return <div className="p-8">Loading planner...</div>;
  }

  const totalCalories = plannedMeals.reduce((sum, meal) => sum + meal.recipe.calories, 0);
  const totalProtein = plannedMeals.reduce((sum, meal) => sum + meal.recipe.protein, 0);
  const totalFat = plannedMeals.reduce((sum, meal) => sum + meal.recipe.fat, 0);
  const totalCarbs = plannedMeals.reduce((sum, meal) => sum + meal.recipe.carbs, 0);

  const getCaloriesForDay = (date: string) => {
    return monthlyMeals
      .filter((meal) => normalizeDate(meal.planned_date) === date)
      .reduce((sum, meal) => sum + meal.recipe.calories, 0);
  };

  const plannedDays = monthlyMeals.map((meal) => new Date(normalizeDate(meal.planned_date)));

  const renderDay = (date: Date) => {
    const formattedDate = date.toISOString().split('T')[0];
    const calories = getCaloriesForDay(formattedDate);
    return (
      <div className="flex flex-col items-center">
        <span>{date.getDate()}</span>
        {calories > 0 && <span className="text-[10px] text-green-600">{calories}</span>}
      </div>
    );
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Planner</h1>
      <DayPicker
        mode="single"
        weekStartsOn={1}
        selected={selectedDate ? new Date(selectedDate) : undefined}
        onSelect={(date) => {
          if (!date) return;
          const formattedDate = date.toLocaleDateString('en-CA');
          setSelectedDate(formattedDate);
        }}
        modifiers={{ planned: plannedDays }}
        modifiersClassNames={{ planned: 'bg-green-100 rounded-full' }}
        formatters={{
          formatDay: (date) => {
            const formattedDate = normalizeDate(date);
            const calories = getCaloriesForDay(formattedDate);
            return calories > 0 ? `${date.getDate()} (${calories})` : `${date.getDate()}`;
          },
        }}
      />

      {selectedDate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-full max-w-xl">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">{selectedDate}</h2>
              <button onClick={() => setSelectedDate(null)} className="text-xl">X</button>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold text-lg mb-3">Planned Meals</h3>
              <div className="space-y-2">
                {plannedMeals.length === 0 && (
                  <p className="text-sm text-gray-500">No meals planned yet.</p>
                )}
                {plannedMeals.map((meal) => (
                  <div key={meal.id} className="border rounded-xl p-3">
                    <div className="flex justify-between">
                      <span>{meal.recipe.name}</span>
                      <span>{meal.recipe.calories} kcal</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="border rounded-2xl p-4 mb-6 bg-gray-50">
              <h3 className="font-semibold text-lg mb-3">Daily Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Calories</span>
                  <span>{totalCalories} kcal</span>
                </div>
                <div className="flex justify-between">
                  <span>Protein</span>
                  <span>{totalProtein} g</span>
                </div>
                <div className="flex justify-between">
                  <span>Fat</span>
                  <span>{totalFat} g</span>
                </div>
                <div className="flex justify-between">
                  <span>Carbs</span>
                  <span>{totalCarbs} g</span>
                </div>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {recipes.map((recipe) => (
                <button
                  key={recipe.id}
                  onClick={() => handleAddMeal(recipe.id)}
                  className="w-full border rounded-xl p-3 text-left hover:bg-gray-100 transition"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{recipe.name}</p>
                      <div className="flex gap-3 text-sm text-gray-500 mt-1">
                        <span>P: {recipe.protein}g</span>
                        <span>F: {recipe.fat}g</span>
                        <span>C: {recipe.carbs}g</span>
                      </div>
                    </div>
                    <span className="font-semibold">{recipe.calories} kcal</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
