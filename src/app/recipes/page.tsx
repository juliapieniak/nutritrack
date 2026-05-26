'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Recipe, RecipeStep } from '@/types/recipe.types';
import { X } from 'lucide-react';

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const [editName, setEditName] = useState('');
  const [editCalories, setEditCalories] = useState('');
  const [editProtein, setEditProtein] = useState('');
  const [editFat, setEditFat] = useState('');
  const [editCarbs, setEditCarbs] = useState('');
  const [recipeSteps, setRecipeSteps] = useState<RecipeStep[]>([]);
  const isSystemRecipe = selectedRecipe?.is_default;

  useEffect(() => {
    const fetchRecipes = async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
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
    if (!selectedRecipe) return;

    setEditName(selectedRecipe.name);
    setEditCalories(String(selectedRecipe.calories));
    setEditProtein(String(selectedRecipe.protein));
    setEditFat(String(selectedRecipe.fat));
    setEditCarbs(String(selectedRecipe.carbs));

    const fetchSteps = async () => {
      const { data, error } = await supabase
        .from('recipe_steps')
        .select('*')
        .eq('recipe_id', selectedRecipe.id)
        .order('step_number');

      if (error) {
        console.error(error);
      } else {
        setRecipeSteps(data);
      }
    };
    fetchSteps();
  }, [selectedRecipe]);

  const handleUpdateRecipe = async () => {
    if (!selectedRecipe || selectedRecipe.is_default) return;
    const { error } = await supabase
      .from('recipes')
      .update({
        name: editName,
        calories: Number(editCalories),
        protein: Number(editProtein),
        fat: Number(editFat),
        carbs: Number(editCarbs),
      })
      .eq('id', selectedRecipe.id);
    if (error) {
      console.error(error);
      return;
    }
    setRecipes((prev) =>
      prev.map((recipe) =>
        recipe.id === selectedRecipe.id
          ? {
            ...recipe,
            name: editName,
            calories: Number(editCalories),
            protein: Number(editProtein),
            fat: Number(editFat),
            carbs: Number(editCarbs),
          }
          : recipe,
      ),
    );
    setSelectedRecipe(null);
  };

  const handleDeleteRecipe = async () => {
    if (!selectedRecipe || selectedRecipe.is_default) return;
    const confirmed = confirm('Are you sure you want to delete this recipe?');
    if (!confirmed) return;
    const { error } = await supabase.from('recipes').delete().eq('id', selectedRecipe.id);
    if (error) {
      console.error(error);
      return;
    }
    setRecipes((prev) => prev.filter((recipe) => recipe.id !== selectedRecipe.id));
    setSelectedRecipe(null);
  };

  if (loading) {
    return <div>Loading recipes...</div>;
  }
  if (recipes.length === 0) {
    return <div>No recipes yet.</div>;
  }
  return (
    <div className="p-8 lg:p-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-sm text-gray-400">Recipe collection</p>
          <h1 className="text-4xl font-bold mt-1">Recipes</h1>
        </div>
        <div className="bg-white border border-gray-100 rounded-3xl px-6 py-4 shadow-sm">
          <p className="text-sm text-gray-400">Total Recipes</p>
          <h2 className="text-3xl font-bold mt-1">{recipes.length}</h2>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {recipes.map((recipe) => (
          <div
            key={recipe.id}
            onClick={() => setSelectedRecipe(recipe)}
            className="cursor-pointer bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex flex-col gap-2 flex-wrap">
                  <h2 className="text-2xl font-bold">{recipe.name}</h2>
                  {recipe.is_default && (
                    <span className="text-xs font-medium px-3 py-1 rounded-full bg-green-100 text-green-700">
                      System recipe
                    </span>
                  )}
                </div>
              </div>
              <div className="bg-black text-white px-4 py-2 rounded-2xl">
                <p className="text-sm opacity-70">Calories</p>
                <p className="font-bold text-lg">{recipe.calories}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-6">
              <div className="bg-blue-50 rounded-2xl p-3">
                <p className="text-xs text-blue-500 font-medium">Protein</p>
                <p className="text-xl font-bold mt-1">{recipe.protein}g</p>
              </div>
              <div className="bg-yellow-50 rounded-2xl p-3">
                <p className="text-xs text-yellow-600 font-medium">Fat</p>
                <p className="text-xl font-bold mt-1">{recipe.fat}g</p>
              </div>
              <div className="bg-green-50 rounded-2xl p-3">
                <p className="text-xs text-green-600 font-medium">Carbs</p>
                <p className="text-xl font-bold mt-1">{recipe.carbs}g</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedRecipe && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {' '}
            <div className="flex justify-between items-center gap-4">
              <div className="space-y-2">
                <p className="text-sm text-gray-400">Recipe details</p>
                <h2 className="text-4xl font-bold leading-tight">{selectedRecipe.name}</h2>
                {isSystemRecipe && (
                  <span
                    className="inline-flex text-xs font-medium px-3 py-1 rounded-full bg-green-100 text-green-700 w-fit">
                    System recipe
                  </span>
                )}
              </div>
              <button
                onClick={() => setSelectedRecipe(null)}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mt-4">
              <div className="space-y-4 mt-4">
                {!isSystemRecipe && (
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className=" w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-black"
                  />
                )}

                {isSystemRecipe ? (
                  <div className="bg-black text-white px-4 py-3 rounded-2xl w-fit">
                    <p className="text-xs opacity-70">Calories</p>
                    <p className="font-bold text-lg">{selectedRecipe.calories}</p>
                  </div>
                ) : (
                  <input
                    type="number"
                    value={editCalories}
                    onChange={(e) => setEditCalories(e.target.value)}
                    className=" w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-black"
                    placeholder="Calories"
                  />
                )}
                {isSystemRecipe ? (
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    <div className="p-3 bg-blue-50 rounded-2xl">
                      <p className="text-xs text-blue-500 font-medium">Protein</p>
                      <p className="text-lg font-bold">{selectedRecipe.protein}g</p>
                    </div>

                    <div className="p-3 bg-yellow-50 rounded-2xl">
                      <p className="text-xs text-yellow-600 font-medium">Fat</p>
                      <p className="text-lg font-bold">{selectedRecipe.fat}g</p>
                    </div>

                    <div className="p-3 bg-green-50 rounded-2xl">
                      <p className="text-xs text-green-600 font-medium">Carbs</p>
                      <p className="text-lg font-bold">{selectedRecipe.carbs}g</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col gap-2">
                      Protein:
                      <input
                        type="number"
                        value={editProtein}
                        onChange={(e) => setEditProtein(e.target.value)}
                        className="border rounded-lg p-2"
                        placeholder="Protein"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      Fat:
                      <input
                        type="number"
                        value={editFat}
                        onChange={(e) => setEditFat(e.target.value)}
                        className="border rounded-lg p-2"
                        placeholder="Fat"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      Carbs:
                      <input
                        type="number"
                        value={editCarbs}
                        onChange={(e) => setEditCarbs(e.target.value)}
                        className="border rounded-lg p-2"
                        placeholder="Carbs"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-6">
              <h3 className="font-semibold text-lg mb-3">Preparation Steps</h3>
              <div className="space-y-3">
                {recipeSteps.map((step) => (
                  <div key={step.id} className="border border-gray-100  rounded-2xl p-4 bg-gray-50">
                    <p className="font-medium">Step {step.step_number}</p>
                    <p className="text-sm mt-1">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between mt-6">
              {!selectedRecipe?.is_default && (
                <button
                  onClick={handleDeleteRecipe}
                  className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-2xl transition"
                >
                  Delete
                </button>
              )}
              {!selectedRecipe?.is_default && (
                <button
                  onClick={handleUpdateRecipe}
                  className="bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-2xl transition"
                >
                  Save Changes
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
