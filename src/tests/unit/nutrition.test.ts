import { describe, expect, it } from 'vitest';
import { calculateTotalCalories } from '@/utils/nutrition';

describe('calculateTotalCalories', () => {
  it('correctly calculates calories from macros', () => {
    const result = calculateTotalCalories(20, 30, 10);

    expect(result).toBe(290);
  });

  it('returns 0 for empty values', () => {
    const result = calculateTotalCalories(0, 0, 0);

    expect(result).toBe(0);
  });
});
