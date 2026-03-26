'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function AddRecipePage() {
  const [steps, setSteps] = useState<string[]>(['']);

  const addStep = () => {
    setSteps([...steps, '']);
  };

  const updateStep = (index: number, value: string) => {
    const updated = [...steps];
    updated[index] = value;
    setSteps(updated);
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Add Recipe</h1>

      {/* Basic Info */}
      <div className="space-y-4">
        <div>
          <Label>Recipe Name</Label>
          <Input placeholder="e.g. Chicken Salad" />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Calories</Label>
            <Input type="number" placeholder="400" />
          </div>

          <div>
            <Label>Protein (g)</Label>
            <Input type="number" placeholder="30" />
          </div>

          <div>
            <Label>Fat (g)</Label>
            <Input type="number" placeholder="15" />
          </div>
        </div>

        <div>
          <Label>Carbs (g)</Label>
          <Input type="number" placeholder="50" />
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
      <Button className="w-full">Save Recipe</Button>
    </div>
  );
}
