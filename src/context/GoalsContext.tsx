'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchGoals } from '@/services/goalService';
import { useUser } from '@/context/UserContext';
import type { Goals } from '@/types/goals.types';

interface GoalsContextValue {
  goals: Goals | null;
  loading: boolean;
  refetch: () => Promise<void>;
}

const GoalsContext = createContext<GoalsContextValue>({
  goals: null,
  loading: true,
  refetch: async () => {},
});

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const [goals, setGoals] = useState<Goals | null>(null);
  // The user whose data has finished loading. `loading` is derived from it during render,
  // so the effect below never has to set state synchronously.
  const [loadedFor, setLoadedFor] = useState<typeof user>(null);

  const refetch = useCallback(async () => {
    if (!user) return;
    const data = await fetchGoals(user.id);
    setGoals(data);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchGoals(user.id)
      .then((data) => {
        if (active) setGoals(data);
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
    <GoalsContext.Provider value={{ goals, loading, refetch }}>
      {children}
    </GoalsContext.Provider>
  );
}

export function useGoals() {
  return useContext(GoalsContext);
}
