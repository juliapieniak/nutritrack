import { describe, expect, it } from 'vitest';
import {
  calculateTotalCalories,
  calculateProgress,
  calculateRemaining,
  calculateMacroPercent,
} from '@/utils/nutrition';

describe('calculateTotalCalories', () => {
  it('correctly calculates calories from macros', () => {
    expect(calculateTotalCalories(20, 30, 10)).toBe(290);
  });

  it('returns 0 for all-zero inputs', () => {
    expect(calculateTotalCalories(0, 0, 0)).toBe(0);
  });

  it('uses 4 kcal/g for protein and carbs, 9 kcal/g for fat', () => {
    expect(calculateTotalCalories(10, 0, 0)).toBe(40);
    expect(calculateTotalCalories(0, 10, 0)).toBe(40);
    expect(calculateTotalCalories(0, 0, 10)).toBe(90);
  });
});

describe('calculateProgress', () => {
  it('returns percentage of consumed vs target', () => {
    expect(calculateProgress(50, 200)).toBe(25);
  });

  it('caps at 100 when consumed exceeds target', () => {
    expect(calculateProgress(300, 200)).toBe(100);
  });

  it('returns 0 when target is 0 (avoids division by zero)', () => {
    expect(calculateProgress(50, 0)).toBe(0);
  });

  it('returns 100 when consumed equals target', () => {
    expect(calculateProgress(200, 200)).toBe(100);
  });
});

describe('calculateRemaining', () => {
  it('returns target minus consumed', () => {
    expect(calculateRemaining(600, 2000)).toBe(1400);
  });

  it('returns negative when over target', () => {
    expect(calculateRemaining(2200, 2000)).toBe(-200);
  });

  it('returns 0 when consumed equals target', () => {
    expect(calculateRemaining(2000, 2000)).toBe(0);
  });
});

describe('calculateMacroPercent', () => {
  it('calculates macro share of total calories', () => {
    // 50g protein * 4 kcal/g = 200 kcal out of 400 total = 50%
    expect(calculateMacroPercent(50, 4, 400)).toBe(50);
  });

  it('returns 0 when total calories is 0', () => {
    expect(calculateMacroPercent(50, 4, 0)).toBe(0);
  });

  it('rounds to nearest integer', () => {
    // 10 * 4 / 30 = 13.33...% → 13
    expect(calculateMacroPercent(10, 4, 120)).toBe(33);
  });
});
