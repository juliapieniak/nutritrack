'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/context/UserContext';
import type { PlannedMeal } from '@/types/planned-meal.types';

interface TodayMealsContextValue {
  meals: PlannedMeal[];
  loading: boolean;
  refetch: () => Promise<void>;
}

const TodayMealsContext = createContext<TodayMealsContextValue>({
  meals: [],
  loading: true,
  refetch: async () => {},
});

export function TodayMealsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const [meals, setMeals] = useState<PlannedMeal[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('planned_meals')
      .select('*, recipe:recipes(id, name, calories, protein, fat, carbs, is_default)')
      .eq('user_id', user.id)
      .eq('planned_date', today);
    setMeals(data ?? []);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    refetch().finally(() => setLoading(false));
  }, [user, refetch]);

  return (
    <TodayMealsContext.Provider value={{ meals, loading, refetch }}>
      {children}
    </TodayMealsContext.Provider>
  );
}

export function useTodayMeals() {
  return useContext(TodayMealsContext);
}
