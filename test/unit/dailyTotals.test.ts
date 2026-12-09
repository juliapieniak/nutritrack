import { describe, expect, it } from 'vitest';
import { summarizeDailyTotals } from '@/utils/dailyTotals';

const oats = { calories: 400, protein: 15, fat: 10, carbs: 60 };
const chicken = { calories: 500, protein: 45, fat: 15, carbs: 30 };

describe('summarizeDailyTotals', () => {
  it('sums meals per day and includes empty days', () => {
    const result = summarizeDailyTotals(
      [
        { planned_date: '2026-12-01', recipe: oats },
        { planned_date: '2026-12-01', recipe: chicken },
        { planned_date: '2026-12-03', recipe: oats },
      ],
      '2026-12-01',
      '2026-12-03'
    );

    expect(result.days).toEqual([
      { date: '2026-12-01', meals: 2, calories: 900, protein: 60, fat: 25, carbs: 90 },
      { date: '2026-12-02', meals: 0, calories: 0, protein: 0, fat: 0, carbs: 0 },
      { date: '2026-12-03', meals: 1, calories: 400, protein: 15, fat: 10, carbs: 60 },
    ]);
  });

  it('averages only over days with at least one meal', () => {
    const result = summarizeDailyTotals(
      [
        { planned_date: '2026-12-01', recipe: chicken },
        { planned_date: '2026-12-03', recipe: oats },
      ],
      '2026-12-01',
      '2026-12-07'
    );

    expect(result.loggedDays).toBe(2);
    expect(result.averagePerLoggedDay).toEqual({ calories: 450, protein: 30, fat: 13, carbs: 45 });
  });

  it('returns null averages when nothing was planned', () => {
    const result = summarizeDailyTotals([], '2026-12-01', '2026-12-02');
    expect(result.loggedDays).toBe(0);
    expect(result.averagePerLoggedDay).toBeNull();
  });

  it('ignores meals outside the range and meals without a recipe', () => {
    const result = summarizeDailyTotals(
      [
        { planned_date: '2026-11-30', recipe: oats },
        { planned_date: '2026-12-01', recipe: null },
      ],
      '2026-12-01',
      '2026-12-01'
    );
    expect(result.days[0].meals).toBe(0);
  });

  it('accepts timestamps and keeps the calendar date', () => {
    const result = summarizeDailyTotals(
      [{ planned_date: '2026-12-01T00:00:00', recipe: oats }],
      '2026-12-01',
      '2026-12-01'
    );
    expect(result.days[0].calories).toBe(400);
  });
});
