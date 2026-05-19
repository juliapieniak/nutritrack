'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function AddRecipePage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [carbs, setCarbs] = useState('');
  const [steps, setSteps] = useState<string[]>(['']);

  const addStep = () => {
    setSteps([...steps, '']);
  };

  const updateStep = (index: number, value: string) => {
    const updated = [...steps];
    updated[index] = value;
    setSteps(updated);
  };

  const handleAddRecipe = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      alert('You must be logged in');
      return;
    }
    try {
      const { data: recipeData, error: recipeError } = await supabase
        .from('recipes')
        .insert([
          {
            user_id: user.id,
            name,
            calories: Number(calories),
            protein: Number(protein),
            fat: Number(fat),
            carbs: Number(carbs),
          },
        ])
        .select()
        .single();
      if (recipeError) {
        console.error(recipeError);
        return;
      }

      const formattedSteps = steps.map((step, index) => ({
        recipe_id: recipeData.id,
        step_number: index,
        description: step,
      }));

      const { error: stepsError } = await supabase.from('recipe_steps').insert(formattedSteps);
      if (stepsError) {
        console.error(stepsError);
        return;
      }

      await router.push('/recipes');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <p className="text-sm text-gray-400">Create your own meal</p>
        <h1 className="text-4xl font-bold mt-1">Add Recipe</h1>
      </div>
      <div className="bg-white border border-gray-100 rounded-[28px] p-6 lg:p-8 shadow-sm">
        {/* Header */}
        <div className="flex items-start gap-4 mb-8">
          <div className="h-16 w-16 rounded-2xl bg-green-50 flex items-center justify-center text-3xl">
            👨‍🍳
          </div>
          <div>
            <h2 className="text-2xl font-bold">Recipe Details</h2>
            <p className="text-gray-400 mt-1">Fill in the nutritional information</p>
          </div>
        </div>

        {/* Recipe Name */}
        <div className="space-y-2 mb-5">
          <Label className="text-lg font-semibold">Recipe Name</Label>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Grilled Chicken Salad"
            className="h-14 rounded-2xl border-gray-200 text-base px-5"
          />
        </div>
        {/* Calories */}
        <div className="space-y-2 mb-6">
          <Label className="text-lg font-semibold">Calories (kcal)</Label>
          <Input
            type="number"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="e.g., 350"
            className="h-14 rounded-2xl border-gray-200 text-base px-5"
          />
        </div>

        {/* Macros */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="space-y-2">
            <Label className="text-lg font-semibold">Protein (g)</Label>
            <Input
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              placeholder="30"
              className="h-14 rounded-2xl border-blue-200 bg-blue-50/40 text-base px-5"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-lg font-semibold">Fat (g)</Label>
            <Input
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              placeholder="12"
              className="h-14 rounded-2xl border-yellow-200 bg-yellow-50/40 text-base px-5"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-lg font-semibold">Carbs (g)</Label>
            <Input
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              placeholder="25"
              className="h-14 rounded-2xl border-purple-200 bg-purple-50/40 text-base px-5"
            />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 pt-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-bold">Preparation Steps</h2>
            <Button
              variant="ghost"
              onClick={addStep}
              className="rounded-2xl bg-green-50 hover:bg-green-100 text-green-700 px-5 h-12 text-base"
            >
              + Add Step
            </Button>
          </div>
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={index} className="flex gap-4 items-start">
                <div className="min-w-[52px] h-[52px] rounded-2xl bg-gray-100 flex items-center justify-center font-semibold text-gray-700 text-base">
                  {index + 1}
                </div>
                <Textarea
                  value={step}
                  onChange={(e) => updateStep(index, e.target.value)}
                  placeholder={`Step ${index + 1}: Describe this preparation step...`}
                  className="min-h-[100px] rounded-2xl border-gray-200 text-base p-5 resize-none"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Button
            onClick={handleAddRecipe}
            className="flex-1 h-14 rounded-2xl text-base font-semibold bg-black hover:bg-gray-900"
          >
            Save Recipe
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push('/recipes')}
            className="h-14 px-8 rounded-2xl text-base font-semibold border-gray-200"
          >
            Cancel
          </Button>
        </div>
      </div>

      {/* Tip Card */}
      <div className="rounded-[28px] border border-blue-100 bg-blue-50/50 p-5">
        <div className="flex items-start gap-3">
          <div className="text-xl">💡</div>
          <div>
            <h3 className="font-semibold text-lg text-blue-900">Tip</h3>
            <p className="text-blue-700 mt-1 text-sm">
              Make sure to include accurate nutritional information for better meal planning and
              tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
