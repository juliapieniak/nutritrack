import { listDates } from '@/utils/dateRange';

export interface MacroTotals {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface DayTotals extends MacroTotals {
  date: string;
  meals: number;
}

export interface DailyTotalsSummary {
  days: DayTotals[];
  /** Days in the range with at least one planned meal. */
  loggedDays: number;
  /** Average per logged day (rounded), or null when nothing was planned. */
  averagePerLoggedDay: MacroTotals | null;
}

/**
 * Sums planned meals per day for an inclusive date range.
 * Days without meals are included with zeros, so the caller can see gaps.
 */
export function summarizeDailyTotals(
  meals: { planned_date: string; recipe: MacroTotals | null }[],
  from: string,
  to: string
): DailyTotalsSummary {
  const days: DayTotals[] = listDates(from, to).map((date) => ({
    date,
    meals: 0,
    calories: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
  }));
  const byDate = new Map(days.map((day) => [day.date, day]));

  for (const meal of meals) {
    // planned_date is a Postgres `date` ("YYYY-MM-DD"); slicing avoids time-zone shifts on the server.
    const day = byDate.get(meal.planned_date.slice(0, 10));
    if (!day || !meal.recipe) continue;
    day.meals += 1;
    day.calories += meal.recipe.calories;
    day.protein += meal.recipe.protein;
    day.fat += meal.recipe.fat;
    day.carbs += meal.recipe.carbs;
  }

  const logged = days.filter((day) => day.meals > 0);
  const average = (key: keyof MacroTotals) =>
    Math.round(logged.reduce((sum, day) => sum + day[key], 0) / logged.length);

  return {
    days,
    loggedDays: logged.length,
    averagePerLoggedDay: logged.length
      ? {
          calories: average('calories'),
          protein: average('protein'),
          fat: average('fat'),
          carbs: average('carbs'),
        }
      : null,
  };
}
