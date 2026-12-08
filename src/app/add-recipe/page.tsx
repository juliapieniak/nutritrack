'use client';

import { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { insertRecipe, insertRecipeSteps } from '@/services/recipeService';
import { estimateRecipe } from '@/services/aiService';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';

export default function AddRecipePage() {
  const { user } = useUser();
  const router = useRouter();

  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [carbs, setCarbs] = useState('');
  const [steps, setSteps] = useState<string[]>(['']);

  const [description, setDescription] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState<string | null>(null);
  const [assumptions, setAssumptions] = useState<string | null>(null);

  const handleEstimate = async () => {
    setIsEstimating(true);
    setEstimateError(null);
    try {
      const estimate = await estimateRecipe(description);
      setName(estimate.name);
      setCalories(String(estimate.calories));
      setProtein(String(estimate.protein));
      setFat(String(estimate.fat));
      setCarbs(String(estimate.carbs));
      setSteps(estimate.steps);
      setAssumptions(estimate.assumptions);
    } catch (err) {
      setEstimateError(err instanceof Error ? err.message : 'The AI estimate failed.');
    } finally {
      setIsEstimating(false);
    }
  };

  const addStep = () => {
    setSteps([...steps, '']);
  };

  const updateStep = (index: number, value: string) => {
    const updated = [...steps];
    updated[index] = value;
    setSteps(updated);
  };

  const handleAddRecipe = async () => {
    if (!user) return;
    try {
      const recipe = await insertRecipe(user.id, {
        name,
        calories: Number(calories),
        protein: Number(protein),
        fat: Number(fat),
        carbs: Number(carbs),
      });
      const formattedSteps = steps.map((step, index) => ({
        recipe_id: recipe.id,
        step_number: index + 1,
        description: step,
      }));
      await insertRecipeSteps(formattedSteps);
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

      {/* AI estimate */}
      <div className="bg-white border border-gray-100 rounded-[28px] p-6 lg:p-8 shadow-sm">
        <div className="flex items-start gap-4 mb-6">
          <div className="h-16 w-16 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
            <Sparkles className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Fill with AI</h2>
            <p className="text-gray-400 mt-1">
              Describe your meal and get an estimate you can review before saving
            </p>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ai-description" className="text-lg font-semibold">
            Describe your meal
          </Label>
          <Textarea
            id="ai-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            placeholder="e.g., oatmeal with a banana and a spoon of peanut butter"
            className="min-h-[100px] rounded-2xl border-gray-200 text-base p-5 resize-none"
          />
        </div>
        <Button
          onClick={handleEstimate}
          disabled={isEstimating || description.trim().length < 3}
          className="mt-4 h-12 rounded-2xl px-6 text-base font-semibold bg-purple-600 hover:bg-purple-700"
        >
          <Sparkles className="h-4 w-4" />
          {isEstimating ? 'Estimating…' : 'Estimate with AI'}
        </Button>
        {estimateError && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {estimateError}
          </p>
        )}
        {assumptions && !estimateError && (
          <div className="mt-4 rounded-2xl border border-purple-100 bg-purple-50/50 p-4 text-sm">
            <p className="font-semibold text-purple-900">AI estimate, please review</p>
            <p className="text-purple-700 mt-1">Assumptions: {assumptions}</p>
          </div>
        )}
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
