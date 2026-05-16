'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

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
    if (!selectedRecipe) return;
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
    if (!selectedRecipe) return;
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
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Recipes</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {recipes.map((recipe) => (
          <div
            key={recipe.id}
            onClick={() => setSelectedRecipe(recipe)}
            className="cursor-pointer border rounded-xl p-4 hover:shadow-md transition"
          >
            <h2 className="text-xl font-semibold">{recipe.name}</h2>
            <p className="mt-2">{recipe.calories} kcal</p>
            <div className="flex gap-4 mt-2 text-sm">
              <span>P: {recipe.protein}g</span>
              <span>F: {recipe.fat}g</span>
              <span>C: {recipe.carbs}g</span>
            </div>
          </div>
        ))}
      </div>

      {selectedRecipe && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">{selectedRecipe.name}</h2>
              <button onClick={() => setSelectedRecipe(null)}>X</button>
            </div>

            <div className="mt-4">
              <div className="space-y-4 mt-4">
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full border rounded-lg p-2"
                />

                <input
                  type="number"
                  value={editCalories}
                  onChange={(e) => setEditCalories(e.target.value)}
                  className="w-full border rounded-lg p-2"
                  placeholder="Calories"
                />

                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    value={editProtein}
                    onChange={(e) => setEditProtein(e.target.value)}
                    className="border rounded-lg p-2"
                    placeholder="Protein"
                  />
                  <input
                    type="number"
                    value={editFat}
                    onChange={(e) => setEditFat(e.target.value)}
                    className="border rounded-lg p-2"
                    placeholder="Fat"
                  />
                  <input
                    type="number"
                    value={editCarbs}
                    onChange={(e) => setEditCarbs(e.target.value)}
                    className="border rounded-lg p-2"
                    placeholder="Carbs"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-2">
                <span>P: {selectedRecipe.protein}g</span>
                <span>F: {selectedRecipe.fat}g</span>
                <span>C: {selectedRecipe.carbs}g</span>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-lg mb-3">Preparation Steps</h3>
              <div className="space-y-3">
                {recipeSteps.map((step) => (
                  <div key={step.id} className="border rounded-xl p-3">
                    <p className="font-medium">Step {step.step_number}</p>

                    <p className="text-sm mt-1">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between mt-6">
              <button
                onClick={handleDeleteRecipe}
                className="bg-red-500 text-white px-4 py-2 rounded-lg"
              >
                Delete
              </button>
              <button
                onClick={handleUpdateRecipe}
                className="bg-black text-white px-4 py-2 rounded-lg"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}