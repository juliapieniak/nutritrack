'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  // przykładowe obecne ustawienia
  const [calories, setCalories] = useState(2000);
  const [protein, setProtein] = useState(120);
  const [fat, setFat] = useState(70);
  const [carbs, setCarbs] = useState(250);
  const [weight, setWeight] = useState(65);
  const [goal, setGoal] = useState('Maintain');

  const handleSave = () => {
    // na razie tylko log do konsoli
    console.log({ calories, protein, fat, carbs, weight, goal });
    alert('Settings saved!');
  };

  return (
    <div className="p-8 max-w-lg mx-auto space-y-6">
      <h1 className="text-3xl font-bold">User Goals / Settings</h1>

      <div className="space-y-4">
        <div>
          <Label>Daily Calories</Label>
          <Input
            type="number"
            value={calories}
            onChange={(e) => setCalories(Number(e.target.value))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Protein (g)</Label>
            <Input
              type="number"
              value={protein}
              onChange={(e) => setProtein(Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Fat (g)</Label>
            <Input type="number" value={fat} onChange={(e) => setFat(Number(e.target.value))} />
          </div>
        </div>

        <div>
          <Label>Carbs (g)</Label>
          <Input type="number" value={carbs} onChange={(e) => setCarbs(Number(e.target.value))} />
        </div>

        <div>
          <Label>Weight (optional)</Label>
          <Input type="number" value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
        </div>

        <div>
          <Label>Goal</Label>
          <Input value={goal} onChange={(e) => setGoal(e.target.value)} />
        </div>

        <Button className="w-full mt-4" onClick={handleSave}>
          Save Settings
        </Button>
      </div>
    </div>
  );
}
