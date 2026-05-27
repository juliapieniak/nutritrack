'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchTodayMeals } from '@/services/mealService';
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
    const data = await fetchTodayMeals(user.id);
    setMeals(data);
  }, [user]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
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
