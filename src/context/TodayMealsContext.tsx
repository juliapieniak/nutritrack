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
  // The user whose data has finished loading. `loading` is derived from it during render,
  // so the effect below never has to set state synchronously.
  const [loadedFor, setLoadedFor] = useState<typeof user>(null);

  const refetch = useCallback(async () => {
    if (!user) return;
    const data = await fetchTodayMeals(user.id);
    setMeals(data);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchTodayMeals(user.id)
      .then((data) => {
        if (active) setMeals(data);
      })
      .finally(() => {
        if (active) setLoadedFor(user);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const loading = user !== null && loadedFor !== user;

  return (
    <TodayMealsContext.Provider value={{ meals, loading, refetch }}>
      {children}
    </TodayMealsContext.Provider>
  );
}

export function useTodayMeals() {
  return useContext(TodayMealsContext);
}
