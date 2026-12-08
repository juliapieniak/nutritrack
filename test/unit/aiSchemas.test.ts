import { describe, expect, it } from 'vitest';
import { EstimateRecipeRequest, RecipeEstimate } from '@/lib/ai/schemas';

const valid = {
  name: 'Chicken salad',
  calories: 350,
  protein: 30,
  fat: 12,
  carbs: 20,
  steps: ['Grill the chicken.', 'Mix with the vegetables.'],
  assumptions: '150 g chicken breast, 100 g mixed greens',
};

describe('EstimateRecipeRequest', () => {
  it('trims the description', () => {
    expect(EstimateRecipeRequest.parse({ description: '  salad  ' }).description).toBe('salad');
  });

  it('rejects descriptions shorter than 3 characters after trimming', () => {
    expect(EstimateRecipeRequest.safeParse({ description: '  ab  ' }).success).toBe(false);
  });

  it('rejects descriptions longer than 500 characters', () => {
    expect(EstimateRecipeRequest.safeParse({ description: 'x'.repeat(501) }).success).toBe(false);
  });

  it('rejects a missing description', () => {
    expect(EstimateRecipeRequest.safeParse({}).success).toBe(false);
  });
});

describe('RecipeEstimate', () => {
  it('accepts a valid estimate', () => {
    expect(RecipeEstimate.safeParse(valid).success).toBe(true);
  });

  it('rejects negative macros', () => {
    expect(RecipeEstimate.safeParse({ ...valid, protein: -1 }).success).toBe(false);
  });

  it('rejects non-integer calories', () => {
    expect(RecipeEstimate.safeParse({ ...valid, calories: 350.5 }).success).toBe(false);
  });

  it('requires between 1 and 8 steps', () => {
    expect(RecipeEstimate.safeParse({ ...valid, steps: [] }).success).toBe(false);
    expect(RecipeEstimate.safeParse({ ...valid, steps: Array(9).fill('Stir.') }).success).toBe(
      false
    );
  });

  it('requires assumptions', () => {
    const withoutAssumptions: Partial<typeof valid> = { ...valid };
    delete withoutAssumptions.assumptions;
    expect(RecipeEstimate.safeParse(withoutAssumptions).success).toBe(false);
  });
});
