'use client';

import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useRouter, usePathname } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { useGoals } from '@/context/GoalsContext';
import { useTodayMeals } from '@/context/TodayMealsContext';
import { Sparkles } from 'lucide-react';

/** `ai: 'page'` = the whole page is an AI feature; `ai: 'feature'` = the page contains one. */
export const layoutLinks: { label: string; path: string; ai?: 'page' | 'feature' }[] = [
  { label: 'Dashboard', path: '/' },
  { label: 'Recipes', path: '/recipes' },
  { label: 'Planner', path: '/planner' },
  { label: 'Add Recipe', path: '/add-recipe', ai: 'feature' },
  { label: 'Assistant', path: '/assistant', ai: 'page' },
  { label: 'Goals', path: '/settings' },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const { goals } = useGoals();
  const { meals: todayMeals } = useTodayMeals();
  const router = useRouter();
  const pathname = usePathname();

  const goalCalories = goals?.calories_target ?? 0;
  const todayCalories = todayMeals.reduce((sum, meal) => sum + (meal.recipe?.calories ?? 0), 0);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  if (pathname === '/auth') {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-65 bg-white border-r border-gray-100 flex flex-col justify-between px-5 py-6">
        <div>
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-green-600">NutriTrack</h1>
            <p className="text-sm text-gray-400 mt-1">Your meal planner</p>
          </div>
          <nav className="flex flex-col gap-2">
            {layoutLinks.map((layoutLink) => {
              const active = pathname === layoutLink.path;
              const activeClass =
                layoutLink.ai === 'page'
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-green-100 text-green-700';
              return (
                <Link
                  key={layoutLink.label}
                  href={layoutLink.path}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl transition font-medium ${
                    active ? activeClass : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {layoutLink.label}
                  {layoutLink.ai && (
                    <Sparkles className="h-4 w-4 text-purple-500" aria-hidden="true" />
                  )}
                  {layoutLink.ai && (
                    <span className="ml-auto rounded-full bg-linear-to-r from-purple-500 to-fuchsia-500 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm">
                      AI
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-4">
          <div className="bg-linear-to-br from-green-500 to-emerald-600 text-white rounded-3xl p-5 shadow-lg">
            <p className="text-sm opacity-80">Daily Goal</p>
            <h2 className="text-3xl font-bold mt-2">{goalCalories} kcal</h2>
            <div className="mt-5">
              <div className="flex justify-between text-sm mb-2">
                <span>{todayCalories} eaten</span>
                <span>{Math.max(goalCalories - todayCalories, 0)} left</span>
              </div>
              <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all"
                  style={{
                    width: `${goalCalories ? Math.min((todayCalories / goalCalories) * 100, 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="font-semibold truncate">{user?.email?.split('@')[0]}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full py-3 rounded-xl border border-gray-200 hover:bg-gray-100 transition font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
