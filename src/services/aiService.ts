import type { RecipeEstimate } from '@/lib/ai/schemas';

/**
 * Asks the server to estimate a recipe from a free-text meal description.
 * The browser only talks to our own API route; the LLM key stays on the server.
 */
export async function estimateRecipe(description: string): Promise<RecipeEstimate> {
  const res = await fetch('/api/ai/estimate-recipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error ?? 'The AI estimate failed. Please try again.');
  }
  return data as RecipeEstimate;
}
