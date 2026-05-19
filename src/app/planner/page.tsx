'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { PlannedMeal } from '@/types/planned-meal.types';
import { DayPicker } from 'react-day-picker';
import { Search, Plus, X } from 'lucide-react';
import { Recipe } from '@/types/recipe.types';

const normalizeDate = (d: string | Date) => {
  return new Date(d).toLocaleDateString('en-CA');
};

export default function PlannerPage() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [plannedMeals, setPlannedMeals] = useState<PlannedMeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyMeals, setMonthlyMeals] = useState<any[]>([]);
  const [selectedMealType, setSelectedMealType] = useState('breakfast');
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddMeal = async (recipeId: string) => {
    if (!selectedDate) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      alert('You must be logged in');
      return;
    }
    const { error } = await supabase.from('planned_meals').insert([
      {
        user_id: user.id,
        recipe_id: recipeId,
        planned_date: selectedDate,
        meal_type: selectedMealType,
      },
    ]);
    if (error) {
      console.error(error);
      return;
    }
    await fetchPlannedMeals(selectedDate);
    await fetchMonthlyMeals();
    setIsRecipeModalOpen(false);
    setSearchQuery('');
  };

  const fetchPlannedMeals = async (date: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from('planned_meals')
      .select('*, recipe:recipes (id, name, calories, protein, fat, carbs, is_default)')
      .eq('planned_date', date)
      .eq('user_id', user.id);
    if (error) {
      console.error(error);
    } else {
      setPlannedMeals(data);
    }
  };

  const fetchMonthlyMeals = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from('planned_meals')
      .select('planned_date, recipe:recipes (calories)')
      .eq('user_id', user.id);
    if (error) {
      console.error(error);
    } else {
      setMonthlyMeals(data);
    }
  };

  useEffect(() => {
    const fetchRecipes = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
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

  const filteredRecipes = useMemo(
    () => recipes.filter((recipe) => recipe.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [recipes, searchQuery]
  );

  const totalCalories = plannedMeals.reduce((sum, meal) => sum + meal.recipe.calories, 0);
  const totalProtein = plannedMeals.reduce((sum, meal) => sum + meal.recipe.protein, 0);
  const totalFat = plannedMeals.reduce((sum, meal) => sum + meal.recipe.fat, 0);
  const totalCarbs = plannedMeals.reduce((sum, meal) => sum + meal.recipe.carbs, 0);

  const getCaloriesForDay = (date: string) => {
    return monthlyMeals
      .filter((meal) => normalizeDate(meal.planned_date) === date)
      .reduce((sum, meal) => sum + meal.recipe.calories, 0);
  };

  const groupedMeals = {
    breakfast: plannedMeals.filter((meal) => meal.meal_type === 'breakfast'),
    lunch: plannedMeals.filter((meal) => meal.meal_type === 'lunch'),
    dinner: plannedMeals.filter((meal) => meal.meal_type === 'dinner'),
    snack: plannedMeals.filter((meal) => meal.meal_type === 'snack'),
  };

  const plannedDays = monthlyMeals.map((meal) => new Date(normalizeDate(meal.planned_date)));

  const handleDeleteMeal = async (mealId: string) => {
    const { error } = await supabase.from('planned_meals').delete().eq('id', mealId);
    if (error) {
      console.error(error);
      return;
    }
    if (selectedDate) {
      await fetchPlannedMeals(selectedDate);
    }
    await fetchMonthlyMeals();
  };

  const handleMealTypeChange = async (mealId: string, mealType: string) => {
    const { error } = await supabase
      .from('planned_meals')
      .update({ meal_type: mealType })
      .eq('id', mealId);
    if (error) {
      console.error(error);
      return;
    }
    if (selectedDate) {
      await fetchPlannedMeals(selectedDate);
    }
  };

  const mealTypeColors = {
    breakfast: 'bg-yellow-100 text-yellow-700',
    lunch: 'bg-blue-100 text-blue-700',
    dinner: 'bg-purple-100 text-purple-700',
    snack: 'bg-green-100 text-green-700',
  };

  if (loading) {
    return <div className="p-8">Loading planner...</div>;
  }
  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-sm text-gray-400">Meal scheduling</p>
          <h1 className="text-4xl font-bold mt-1">Planner</h1>
        </div>
        <div className="bg-white border border-gray-100 rounded-3xl px-6 py-4 shadow-sm">
          <p className="text-sm text-gray-400">Planned Meals</p>
          <h2 className="text-3xl font-bold mt-1">{monthlyMeals.length}</h2>
        </div>
      </div>
      <div className="bg-white border border-gray-100 rounded-[32px] p-6 lg:p-8 shadow-sm w-full">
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
          classNames={{
            months: 'w-full',
            month: 'w-full',
            month_grid: 'w-full border-separate border-spacing-3',
            weekdays: 'grid grid-cols-7 mb-4',
            weekday: 'text-center text-sm font-medium text-gray-400',
            week: 'grid grid-cols-7 gap-3 mb-3',
            day: 'w-full',
            day_button: `
              w-full
              h-[110px]
              rounded-[28px]
              border
              border-gray-100
              bg-white
              hover:border-gray-300
              hover:shadow-sm
              transition-all
              text-left
              p-3
              flex
              flex-col
              items-start
              justify-between
              font-semibold
            `,
            selected: `bg-black text-white border-black hover:bg-black`,
            today: 'bg-green-100',
            month_caption: 'flex justify-between items-center mb-8 relative',
            caption_label: 'text-2xl font-bold',
            nav: 'absolute right-0 flex items-center gap-2',
            button_previous:
              'h-10 w-10 rounded-2xl border border-gray-200 hover:bg-gray-100 transition',
            button_next:
              'h-10 w-10 rounded-2xl border border-gray-200 hover:bg-gray-100 transition',
          }}
          formatters={{
            formatDay: (date) => {
              const formattedDate = normalizeDate(date);
              const calories = getCaloriesForDay(formattedDate);
              return calories > 0 ? `${date.getDate()}\n${calories} kcal` : `${date.getDate()}`;
            },
          }}
          styles={{ day_button: { whiteSpace: 'pre-line' } }}
        />

        {selectedDate && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-[32px] w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="p-8 border-b border-gray-100">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-400">Meal planner</p>
                    <h2 className="text-4xl font-bold mt-1">{selectedDate}</h2>
                  </div>
                  <button
                    onClick={() => setSelectedDate(null)}
                    className="h-11 w-11 rounded-2xl border border-gray-200 hover:bg-gray-100 transition flex items-center justify-center"
                  >
                    <X size={22} />
                  </button>
                </div>
              </div>
              <div className="p-8">
                <div className="flex gap-2 flex-wrap mb-8">
                  {['breakfast', 'lunch', 'dinner', 'snack'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedMealType(type)}
                      className={`px-5 py-3 rounded-2xl border transition-all font-medium capitalize
                       ${
                         selectedMealType === type
                           ? 'bg-black text-white border-black'
                           : 'bg-white border-gray-200 hover:bg-gray-50'
                       }
                        `}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <div className="space-y-6">
                  {Object.entries(groupedMeals).map(([type, meals]) => (
                    <div key={type} className="bg-gray-50 rounded-[28px] p-6">
                      <div className="flex items-center justify-between mb-5">
                        <h3
                          className={`inline-flex px-4 py-2 rounded-2xl text-sm font-semibold capitalize
                              ${mealTypeColors[type as keyof typeof mealTypeColors]}
                            `}
                        >
                          {type}
                        </h3>
                        <span className="text-sm text-gray-400">{meals.length} meals</span>
                      </div>
                      <div className="space-y-3">
                        {meals.length === 0 && (
                          <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-6 text-center">
                            <p className="text-gray-400 text-sm">No meals planned</p>
                          </div>
                        )}
                        {meals.map((meal) => (
                          <div
                            key={meal.id}
                            className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"
                          >
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                              <div>
                                <h4 className="font-semibold text-lg">{meal.recipe.name}</h4>
                                <div className="flex gap-4 text-sm mt-2">
                                  <span className="text-blue-500 font-medium">
                                    P: {meal.recipe.protein}g
                                  </span>
                                  <span className="text-orange-500 font-medium">
                                    F: {meal.recipe.fat}g
                                  </span>
                                  <span className="text-purple-500 font-medium">
                                    C: {meal.recipe.carbs}g
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="bg-green-100 text-green-700 px-4 py-2 rounded-2xl font-semibold">
                                  {meal.recipe.calories} kcal
                                </div>
                                <select
                                  value={meal.meal_type}
                                  onChange={(e) => handleMealTypeChange(meal.id, e.target.value)}
                                  className="border border-gray-200 rounded-2xl px-4 py-3 text-sm bg-gray-50"
                                >
                                  <option value="breakfast">Breakfast</option>
                                  <option value="lunch">Lunch</option>
                                  <option value="dinner">Dinner</option>
                                  <option value="snack">Snack</option>
                                </select>
                                <button
                                  onClick={() => handleDeleteMeal(meal.id)}
                                  className="bg-red-50 text-red-500 px-4 py-3 rounded-2xl text-sm hover:bg-red-100 transition"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border border-gray-100 rounded-[28px] p-6 mt-8 bg-gray-50">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-semibold text-xl">Daily Summary</h3>
                    <div className="bg-black text-white px-4 py-2 rounded-2xl text-sm font-medium">
                      Meals {plannedMeals.length}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Kcal</p>
                      <p className="text-2xl font-bold text-green-700 mt-1">{totalCalories} kcal</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Protein</p>
                      <p className="text-2xl font-bold text-blue-500 mt-1">{totalProtein}g</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Fat</p>
                      <p className="text-2xl font-bold text-orange-500 mt-1">{totalFat}g</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-gray-100">
                      <p className="text-xs text-gray-400 uppercase tracking-wide">Carbs</p>
                      <p className="text-2xl font-bold text-purple-500 mt-1">{totalCarbs}g</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsRecipeModalOpen(true)}
                  className="mt-8 w-full bg-black text-white rounded-[28px] p-5 hover:opacity-90 transition flex items-center justify-center gap-3 font-semibold text-lg"
                >
                  <Plus size={22} />
                  Add Recipe to This Day
                </button>
              </div>
            </div>

            {isRecipeModalOpen && (
              <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                <div className="bg-white rounded-[32px] w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl">
                  <div className="p-8 border-b border-gray-100">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-4xl font-bold">Add Recipe</h2>
                        <p className="text-gray-400 mt-2 text-lg">
                          Select a recipe to add to {selectedDate}
                        </p>
                      </div>
                      <button
                        onClick={() => setIsRecipeModalOpen(false)}
                        className="h-11 w-11 rounded-2xl border border-gray-200 hover:bg-gray-100 transition flex items-center justify-center"
                      >
                        <X size={22} />
                      </button>
                    </div>
                  </div>

                  <div className="p-8">
                    <div className="relative mb-8">
                      <Search
                        size={22}
                        className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search recipes..."
                        className="w-full h-16 rounded-[24px] border border-gray-200 bg-gray-50 pl-14 pr-5 text-lg outline-none focus:border-black transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-h-[60vh] overflow-y-auto pr-2">
                      {filteredRecipes.map((recipe) => (
                        <button
                          key={recipe.id}
                          onClick={() => handleAddMeal(recipe.id)}
                          className="bg-gray-50 border border-gray-100 rounded-[28px] p-8 text-left hover:shadow-lg hover:-translate-y-1 transition-all"
                        >
                          <div className="flex items-start justify-between mb-8">
                            <h3 className="text-2xl font-bold leading-tight pr-4">{recipe.name}</h3>
                            <div className="bg-green-100 text-green-700 px-5 py-3 rounded-2xl font-bold text-xl whitespace-nowrap">
                              {recipe.calories} kcal
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="bg-white rounded-2xl p-5 text-center">
                              <p className="text-4xl font-bold text-blue-500">{recipe.protein}g</p>
                              <p className="text-blue-400 mt-2">Protein</p>
                            </div>
                            <div className="bg-white rounded-2xl p-5 text-center">
                              <p className="text-4xl font-bold text-orange-500">{recipe.fat}g</p>
                              <p className="text-orange-400 mt-2">Fat</p>
                            </div>
                            <div className="bg-white rounded-2xl p-5 text-center">
                              <p className="text-4xl font-bold text-purple-500">{recipe.carbs}g</p>
                              <p className="text-purple-400 mt-2">Carbs</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
