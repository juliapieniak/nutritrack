'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';

export default function SettingsPage() {
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [carbs, setCarbs] = useState('');
  const [weight, setWeight] = useState(65);
  const [goal, setGoal] = useState('Maintain');
  const router = useRouter();

  const handleSaveGoals = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { data: existingGoal } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingGoal) {
      await supabase
        .from('goals')
        .update({
          calories_target: Number(calories),
          protein_target: Number(protein),
          fat_target: Number(fat),
          carbs_target: Number(carbs),
          weight,
          goal_type: goal,
        })
        .eq('user_id', user.id);
    } else {
      await supabase.from('goals').insert([
        {
          user_id: user.id,
          calories_target: Number(calories),
          protein_target: Number(protein),
          fat_target: Number(fat),
          carbs_target: Number(carbs),
          weight,
          goal_type: goal,
        },
      ]);
    }
    alert('Goals saved!');
    router.refresh();
  };

  useEffect(() => {
    const fetchGoals = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const { data } = await supabase.from('goals').select('*').eq('user_id', user.id).maybeSingle();

      if (data) {
        setCalories(String(data.calories_target));
        setProtein(String(data.protein_target));
        setFat(String(data.fat_target));
        setCarbs(String(data.carbs_target));
      }
    };
    fetchGoals();
  }, []);

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Goals & Settings</h1>
        <p className="text-gray-500 mt-2">Set your daily nutritional targets</p>
      </div>

      {/* DAILY TARGETS */}
      <div className="bg-white border border-gray-100 rounded-[32px] p-6 lg:p-7 shadow-sm">
        <div className="flex items-start gap-4 mb-8">
          <div className="h-12 w-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 text-xl">
            🎯
          </div>
          <div>
            <h2 className="text-2xl font-bold">Daily Targets</h2>
            <p className="text-gray-500 text-sm mt-1">Set your macronutrient goals</p>
          </div>
        </div>
        <div className="space-y-6">
          <div>
            <Label className="text-base font-semibold mb-3 block">
              Daily Calorie Target (kcal)
            </Label>
            <Input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="2000"
              className="h-14 rounded-2xl border-gray-200 text-lg px-5"
            />
            <p className="text-sm text-gray-400 mt-2">
              Recommended: 1500–2500 kcal for most adults
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-base font-semibold mb-3 block">Protein (g)</Label>
              <Input
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                placeholder="150"
                className="h-14 rounded-2xl border-blue-200 bg-blue-50/40 text-lg px-5"
              />
              <p className="text-xs text-blue-500 mt-2 font-medium">4 kcal/g</p>
            </div>
            <div>
              <Label className="text-base font-semibold mb-3 block">Fat (g)</Label>
              <Input
                type="number"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                placeholder="65"
                className="h-14 rounded-2xl border-yellow-200 bg-yellow-50/40 text-lg px-5"
              />
              <p className="text-xs text-orange-500 mt-2 font-medium">9 kcal/g</p>
            </div>
            <div>
              <Label className="text-base font-semibold mb-3 block">Carbs (g)</Label>
              <Input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                placeholder="250"
                className="h-14 rounded-2xl border-purple-200 bg-purple-50/40 text-lg px-5"
              />
              <p className="text-xs text-purple-500 mt-2 font-medium">4 kcal/g</p>
            </div>
          </div>

          {/* SUMMARY */}
          <div className="bg-gray-50 rounded-3xl p-5 border border-gray-100">
            <p className="text-sm text-gray-500 mb-2">Calculated from macros:</p>
            <h3 className="text-2xl font-bold">
              {Number(protein || 0) * 4 + Number(fat || 0) * 9 + Number(carbs || 0) * 4} kcal total
            </h3>
            <div className="flex gap-4 mt-4 flex-wrap text-sm font-semibold">
              <span className="text-blue-500">
                Protein:{' '}
                {Math.round( ((Number(protein || 0) * 4) / Math.max( Number(protein || 0) * 4 + Number(fat || 0) * 9 + Number(carbs || 0) * 4, 1 )) * 100 )} %
              </span>
              <span className="text-orange-500">
                Fat:{' '}
                {Math.round(
                  ((Number(fat || 0) * 9) /
                    Math.max(
                      Number(protein || 0) * 4 + Number(fat || 0) * 9 + Number(carbs || 0) * 4,
                      1
                    )) *
                    100
                )}
                %
              </span>
              <span className="text-purple-500">
                Carbs:{' '}
                {Math.round(
                  ((Number(carbs || 0) * 4) /
                    Math.max(
                      Number(protein || 0) * 4 + Number(fat || 0) * 9 + Number(carbs || 0) * 4,
                      1
                    )) *
                    100
                )}
                %
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PERSONAL INFO */}
      <div className="bg-white border border-gray-100 rounded-[32px] p-6 lg:p-7 shadow-sm">
        <div className="flex items-start gap-4 mb-8">
          <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 text-xl">
            ⚡
          </div>
          <div>
            <h2 className="text-2xl font-bold">Personal Information</h2>
            <p className="text-gray-500 text-sm mt-1">Optional details for better tracking</p>
          </div>
        </div>
        <div className="space-y-6">
          <div>
            <Label className="text-base font-semibold mb-3 block">Current Weight (kg)</Label>
            <Input
              type="number"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              placeholder="75"
              className="h-14 rounded-2xl border-gray-200 text-lg px-5"
            />
          </div>
          <div>
            <Label className="text-base font-semibold mb-4 block">Your Goal</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  label: 'Lose Weight',
                  value: 'Lose',
                  icon: '📉',
                },
                {
                  label: 'Maintain Weight',
                  value: 'Maintain',
                  icon: '🎯',
                },
                {
                  label: 'Gain Weight',
                  value: 'Gain',
                  icon: '📈',
                },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setGoal(item.value)}
                  className={`
                  rounded-3xl
                  border
                  p-5
                  h-28
                  flex
                  flex-col
                  items-center
                  justify-center
                  transition-all
                  ${
                    goal === item.value
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }
                `}
                >
                  <span className="text-xl mb-2">{item.icon}</span>
                  <span className="font-semibold text-sm">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SAVE */}
      <div className="bg-white border border-gray-100 rounded-[32px] p-5 shadow-sm">
        <Button
          onClick={handleSaveGoals}
          className="w-full h-14 rounded-2xl bg-green-500 hover:bg-green-600 text-white text-base font-semibold"
        >
          💾 Save Goals
        </Button>
      </div>

      {/* TIP */}
      <div className="bg-green-50 border border-green-100 rounded-[28px] p-5">
        <div className="flex items-start gap-3">
          <div className="text-xl">💡</div>
          <div>
            <h3 className="font-semibold text-green-900 mb-2">Pro Tip</h3>
            <p className="text-sm text-green-800 leading-relaxed">
              A balanced macro split is typically 30% protein, 30% fat, and 40% carbs. Adjust based
              on your personal goals and activity level.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
