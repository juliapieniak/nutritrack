'use client';

import './globals.css';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, usePathname } from 'next/navigation';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = useState('');
  const [goalCalories, setGoalCalories] = useState(0);
  const [todayCalories, setTodayCalories] = useState(0);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user && pathname !== '/auth') {
        router.push('/auth');
        return;
      }
      if (user && pathname === '/auth') {
        router.push('/');
      }
      setUserEmail(user?.email || '');
      if (user) {
        const today = new Date().toISOString().split('T')[0];
        const { data: goalsData } = await supabase
          .from('goals')
          .select('calories_target')
          .eq('user_id', user.id)
          .maybeSingle();
        if (goalsData) {
          setGoalCalories(goalsData.calories_target || 0);
        }
        const { data: mealsData } = await supabase
          .from('planned_meals')
          .select(`recipe:recipes (calories)`)
          .eq('user_id', user.id)
          .eq('planned_date', today);
        if (mealsData) {
          const total = mealsData.reduce((sum, meal: any) => sum + (meal.recipe?.calories || 0), 0);
          setTodayCalories(total);
        }
      }
    };
    checkUser();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUserEmail(session?.user?.email || '');
      if (!session?.user) {
        router.push('/auth');
      }
    });
    return () => subscription.unsubscribe();
  }, [pathname, router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserEmail('');
    router.push('/auth');
  };

  if (pathname === '/auth') {
    return (
      <html lang="en">
        <body>{children}</body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className="bg-[#F7F9F8] text-[#1F2937]">
        <div className="flex min-h-screen">
          {/* SIDEBAR */}
          <aside className="w-[260px] bg-white border-r border-gray-100 flex flex-col justify-between px-5 py-6">
            <div>
              {/* LOGO */}
              <div className="mb-10">
                <h1 className="text-3xl font-bold text-green-600">NutriTrack</h1>
                <p className="text-sm text-gray-400 mt-1">Your meal planner</p>
              </div>

              {/* NAVIGATION */}
              <nav className="flex flex-col gap-2">
                <Link
                  href="/"
                  className={`px-4 py-3 rounded-xl transition font-medium ${
                    pathname === '/'
                      ? 'bg-green-100 text-green-700'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/recipes"
                  className={`px-4 py-3 rounded-xl transition font-medium ${
                    pathname === '/recipes'
                      ? 'bg-green-100 text-green-700'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  Recipes
                </Link>
                <Link
                  href="/planner"
                  className={`px-4 py-3 rounded-xl transition font-medium ${
                    pathname === '/planner'
                      ? 'bg-green-100 text-green-700'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  Planner
                </Link>
                <Link
                  href="/add-recipe"
                  className={`px-4 py-3 rounded-xl transition font-medium ${
                    pathname === '/add-recipe'
                      ? 'bg-green-100 text-green-700'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  Add Recipe
                </Link>
                <Link
                  href="/settings"
                  className={`px-4 py-3 rounded-xl transition font-medium ${
                    pathname === '/settings'
                      ? 'bg-green-100 text-green-700'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  Goals
                </Link>
              </nav>
            </div>

            {/* USER PANEL */}
            <div className="space-y-4">
              {/* DAILY GOAL */}
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-3xl p-5 shadow-lg">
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
                        width: `${
                          goalCalories ? Math.min((todayCalories / goalCalories) * 100, 100) : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* ACCOUNT */}
              <div className="bg-white border border-gray-100 rounded-2xl p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">
                    {userEmail?.charAt(0).toUpperCase()}
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-semibold truncate">{userEmail?.split('@')[0]}</p>
                    <p className="text-xs text-gray-400 truncate">{userEmail}</p>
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

          {/* MAIN CONTENT */}
          <main className="flex-1 p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
