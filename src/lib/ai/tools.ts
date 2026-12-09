import 'server-only';
import { tool } from 'ai';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import { fetchMealsInRange, fetchUserGoals, searchUserRecipes } from '@/lib/ai/assistantData';
import { countDaysInRange, isValidIsoDate } from '@/utils/dateRange';
import { summarizeDailyTotals } from '@/utils/dailyTotals';

export const MAX_RANGE_DAYS = 31;

const isoDate = z
  .string()
  .refine(isValidIsoDate, 'Expected a calendar date in YYYY-MM-DD format.');

const dateRange = z.object({
  from: isoDate.describe('First day of the range, inclusive, YYYY-MM-DD.'),
  to: isoDate.describe('Last day of the range, inclusive, YYYY-MM-DD.'),
});

/** Returns an error message for the model, or null when the range is usable. */
export function checkRange(from: string, to: string): string | null {
  if (to < from) return '"to" must be on or after "from".';
  if (countDaysInRange(from, to) > MAX_RANGE_DAYS) {
    return `The range can cover at most ${MAX_RANGE_DAYS} days. Split it into smaller ranges.`;
  }
  return null;
}

interface ToolDeps {
  supabase: SupabaseClient;
  userId: string;
}

/**
 * The assistant's tools. The model only decides which tool to call and with which
 * arguments; our code runs the query, with the signed-in user's permissions.
 * All tools are read-only.
 */
export function createAssistantTools({ supabase, userId }: ToolDeps) {
  return {
    getGoals: tool({
      description:
        "Get the user's daily targets: calories (kcal), protein, fat and carbs (grams), body weight and goal type.",
      inputSchema: z.object({}),
      execute: async () => {
        const goals = await fetchUserGoals(supabase, userId);
        return goals ?? { message: 'The user has not set any goals yet.' };
      },
    }),

    getPlannedMeals: tool({
      description:
        'List the meals the user planned for a date range (max 31 days), with each recipe name, meal type and macros.',
      inputSchema: dateRange,
      execute: async ({ from, to }) => {
        const rangeError = checkRange(from, to);
        if (rangeError) return { error: rangeError };

        const rows = await fetchMealsInRange(supabase, userId, from, to);
        return {
          from,
          to,
          meals: rows
            .filter((row) => row.recipe)
            .map((row) => ({
              date: row.planned_date,
              mealType: row.meal_type,
              recipe: row.recipe!.name,
              calories: row.recipe!.calories,
              protein: row.recipe!.protein,
              fat: row.recipe!.fat,
              carbs: row.recipe!.carbs,
            })),
        };
      },
    }),

    getDailyTotals: tool({
      description:
        'Get calories and macros summed per day for a date range (max 31 days), plus the average per day that has at least one planned meal. Use this for totals and averages instead of adding numbers yourself.',
      inputSchema: dateRange,
      execute: async ({ from, to }) => {
        const rangeError = checkRange(from, to);
        if (rangeError) return { error: rangeError };

        const rows = await fetchMealsInRange(supabase, userId, from, to);
        return { from, to, ...summarizeDailyTotals(rows, from, to) };
      },
    }),

    searchRecipes: tool({
      description:
        "Search the user's own recipes and the built-in default recipes. All filters are optional.",
      inputSchema: z.object({
        query: z.string().max(100).optional().describe('Text to look for in the recipe name.'),
        maxCalories: z.number().int().min(0).optional().describe('Maximum kcal per recipe.'),
        minProtein: z.number().int().min(0).optional().describe('Minimum protein in grams.'),
      }),
      execute: async ({ query, maxCalories, minProtein }) => {
        const recipes = await searchUserRecipes(supabase, userId, {
          query: query?.trim() || undefined,
          maxCalories,
          minProtein,
          limit: 10,
        });
        return {
          recipes: recipes.map((recipe) => ({
            id: recipe.id,
            name: recipe.name,
            calories: recipe.calories,
            protein: recipe.protein,
            fat: recipe.fat,
            carbs: recipe.carbs,
            isDefault: recipe.is_default,
          })),
        };
      },
    }),
  };
}

export type AssistantTools = ReturnType<typeof createAssistantTools>;
