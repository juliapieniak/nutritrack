import { z } from 'zod';

/** Request body accepted by POST /api/ai/estimate-recipe. */
export const EstimateRecipeRequest = z.object({
  description: z
    .string()
    .trim()
    .min(3, 'Description must be at least 3 characters.')
    .max(500, 'Description must be at most 500 characters.'),
});

export type EstimateRecipeRequest = z.infer<typeof EstimateRecipeRequest>;

const nonNegativeInt = z.number().int().min(0);

/**
 * The structured output the model must return.
 * This schema is the contract with the model: it is sent to the provider
 * as a JSON schema, and the response is validated against it.
 */
export const RecipeEstimate = z.object({
  name: z.string().min(1).describe('Short, descriptive recipe name in English.'),
  calories: nonNegativeInt.describe('Total energy of the whole meal in kcal.'),
  protein: nonNegativeInt.describe('Total protein in grams.'),
  fat: nonNegativeInt.describe('Total fat in grams.'),
  carbs: nonNegativeInt.describe('Total carbohydrates in grams.'),
  steps: z
    .array(z.string().min(1))
    .min(1)
    .max(8)
    .describe('Preparation steps, one short instruction each.'),
  assumptions: z
    .string()
    .describe('Portion sizes and ingredients assumed, e.g. "50 g oats, 1 medium banana".'),
});

export type RecipeEstimate = z.infer<typeof RecipeEstimate>;
