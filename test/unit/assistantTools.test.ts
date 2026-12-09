// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { checkRange, createAssistantTools } from '@/lib/ai/tools';
import { callsFor, createFakeSupabase } from '../helpers/fakeSupabase';

const USER_ID = 'user-123';
// Tool execution options are not used by these tools; the cast keeps the test focused.
const options = { toolCallId: 'call-1', messages: [] } as never;

function setup(results: Parameters<typeof createFakeSupabase>[0]) {
  const fake = createFakeSupabase(results);
  return { ...fake, tools: createAssistantTools({ supabase: fake.client, userId: USER_ID }) };
}

describe('checkRange', () => {
  it('accepts a range of up to 31 days', () => {
    expect(checkRange('2026-12-01', '2026-12-31')).toBeNull();
  });

  it('rejects reversed and too long ranges', () => {
    expect(checkRange('2026-12-07', '2026-12-01')).toMatch(/on or after/);
    expect(checkRange('2026-11-01', '2026-12-31')).toMatch(/at most 31 days/);
  });
});

describe('assistant tools', () => {
  it('getGoals reads the goals row of the signed-in user', async () => {
    const goals = { calories_target: 2000, protein_target: 120, fat_target: 70, carbs_target: 220 };
    const { tools, calls } = setup({ goals: { data: goals } });

    const result = await tools.getGoals.execute!({}, options);

    expect(result).toEqual(goals);
    expect(callsFor(calls, 'goals', 'eq')[0].args).toEqual(['user_id', USER_ID]);
  });

  it('getGoals explains when no goals are set', async () => {
    const { tools } = setup({ goals: { data: null } });
    expect(await tools.getGoals.execute!({}, options)).toEqual({
      message: 'The user has not set any goals yet.',
    });
  });

  it('getPlannedMeals filters by user and date range and flattens recipes', async () => {
    const { tools, calls } = setup({
      planned_meals: {
        data: [
          {
            planned_date: '2026-12-02',
            meal_type: 'lunch',
            recipe: { name: 'Chicken bowl', calories: 500, protein: 45, fat: 15, carbs: 30 },
          },
        ],
      },
    });

    const result = await tools.getPlannedMeals.execute!(
      { from: '2026-12-01', to: '2026-12-07' },
      options
    );

    expect(result).toEqual({
      from: '2026-12-01',
      to: '2026-12-07',
      meals: [
        {
          date: '2026-12-02',
          mealType: 'lunch',
          recipe: 'Chicken bowl',
          calories: 500,
          protein: 45,
          fat: 15,
          carbs: 30,
        },
      ],
    });
    expect(callsFor(calls, 'planned_meals', 'eq')[0].args).toEqual(['user_id', USER_ID]);
    expect(callsFor(calls, 'planned_meals', 'gte')[0].args).toEqual(['planned_date', '2026-12-01']);
    expect(callsFor(calls, 'planned_meals', 'lte')[0].args).toEqual(['planned_date', '2026-12-07']);
  });

  it('returns an error to the model instead of querying for a too long range', async () => {
    const { tools, calls } = setup({});
    const result = await tools.getDailyTotals.execute!(
      { from: '2026-01-01', to: '2026-12-31' },
      options
    );
    expect(result).toEqual({ error: expect.stringMatching(/at most 31 days/) });
    expect(calls).toHaveLength(0);
  });

  it('getDailyTotals returns per-day totals and averages', async () => {
    const { tools } = setup({
      planned_meals: {
        data: [
          {
            planned_date: '2026-12-01',
            meal_type: 'dinner',
            recipe: { name: 'Salmon', calories: 600, protein: 40, fat: 30, carbs: 20 },
          },
        ],
      },
    });

    const result = await tools.getDailyTotals.execute!(
      { from: '2026-12-01', to: '2026-12-02' },
      options
    );

    expect(result).toMatchObject({
      loggedDays: 1,
      averagePerLoggedDay: { calories: 600, protein: 40, fat: 30, carbs: 20 },
    });
    expect('days' in result && result.days).toHaveLength(2);
  });

  it('searchRecipes limits results to own and default recipes and escapes wildcards', async () => {
    const { tools, calls } = setup({
      recipes: {
        data: [
          { id: 'r1', name: 'Protein pancakes', calories: 450, protein: 35, fat: 10, carbs: 50, is_default: true },
        ],
      },
    });

    const result = (await tools.searchRecipes.execute!(
      { query: ' 100%_protein ', maxCalories: 600, minProtein: 30 },
      options
    )) as { recipes: { id: string; name: string; isDefault: boolean }[] };

    expect(result.recipes[0]).toMatchObject({ id: 'r1', name: 'Protein pancakes', isDefault: true });
    expect(callsFor(calls, 'recipes', 'or')[0].args).toEqual([`is_default.eq.true,user_id.eq.${USER_ID}`]);
    expect(callsFor(calls, 'recipes', 'ilike')[0].args).toEqual(['name', '%100\\%\\_protein%']);
    expect(callsFor(calls, 'recipes', 'lte')[0].args).toEqual(['calories', 600]);
    expect(callsFor(calls, 'recipes', 'gte')[0].args).toEqual(['protein', 30]);
    expect(callsFor(calls, 'recipes', 'limit')[0].args).toEqual([10]);
  });

  it('propagates Supabase errors so the model sees a failed tool call', async () => {
    const { tools } = setup({ goals: { data: null, error: new Error('permission denied') } });
    await expect(tools.getGoals.execute!({}, options)).rejects.toThrow('permission denied');
  });
});
