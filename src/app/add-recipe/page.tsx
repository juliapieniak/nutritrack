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
    const { data: { user } } = await supabase.auth.getUser();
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
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Add Recipe</h1>

      {/* Basic Info */}
      <div className="space-y-4">
        <div>
          <Label>Recipe Name</Label>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Chicken Salad"
          />
        </div>

        <div>
          <Label>Calories</Label>
          <Input
            type="number"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="400"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Protein (g)</Label>
            <Input
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              placeholder="30"
            />
          </div>

          <div>
            <Label>Fat (g)</Label>
            <Input
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              placeholder="15"
            />
          </div>

          <div>
            <Label>Carbs (g)</Label>
            <Input
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              placeholder="50"
            />
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Preparation Steps</h2>

        {steps.map((step, index) => (
          <div key={index}>
            <Label>Step {index + 1}</Label>
            <Textarea
              value={step}
              onChange={(e) => updateStep(index, e.target.value)}
              placeholder="Describe this step..."
            />
          </div>
        ))}

        <Button variant="outline" onClick={addStep}>
          + Add Step
        </Button>
      </div>

      {/* Submit */}
      <Button onClick={handleAddRecipe} className="w-full">
        Save Recipe
      </Button>
    </div>
  );
}
