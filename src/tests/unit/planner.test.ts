import { describe, expect, it } from 'vitest';
import { normalizeDate, getCaloriesForDay } from '@/utils/planner';

describe('normalizeDate', () => {
  it('formats Date object to YYYY-MM-DD', () => {
    expect(normalizeDate(new Date('2026-05-27T12:00:00Z'))).toBe('2026-05-27');
  });

  it('normalizes ISO timestamp string to date only', () => {
    expect(normalizeDate('2026-05-27T08:30:00.000Z')).toBe('2026-05-27');
  });

  it('passes through plain date string unchanged', () => {
    expect(normalizeDate('2026-05-27')).toBe('2026-05-27');
  });
});

describe('getCaloriesForDay', () => {
  const meals = [
    { planned_date: '2026-05-27', recipe: { calories: 400 } },
    { planned_date: '2026-05-27', recipe: { calories: 300 } },
    { planned_date: '2026-05-26', recipe: { calories: 500 } },
  ];

  it('sums calories for the given date', () => {
    expect(getCaloriesForDay(meals, '2026-05-27')).toBe(700);
  });

  it('returns 0 when no meals on that date', () => {
    expect(getCaloriesForDay(meals, '2026-05-25')).toBe(0);
  });

  it('returns 0 for empty meals array', () => {
    expect(getCaloriesForDay([], '2026-05-27')).toBe(0);
  });

  it('only counts meals matching the exact date', () => {
    expect(getCaloriesForDay(meals, '2026-05-26')).toBe(500);
  });
});
