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
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    if (!user) return;
    const data = await fetchGoals(user.id);
    setGoals(data);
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
    <GoalsContext.Provider value={{ goals, loading, refetch }}>
      {children}
    </GoalsContext.Provider>
  );
}

export function useGoals() {
  return useContext(GoalsContext);
}
