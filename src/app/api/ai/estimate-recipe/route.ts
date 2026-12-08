import { NextResponse } from 'next/server';
import { APICallError, generateText, Output, RetryError } from 'ai';
import { getModel } from '@/lib/ai/model';
import { EstimateRecipeRequest, RecipeEstimate } from '@/lib/ai/schemas';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const maxDuration = 30;

const SYSTEM_PROMPT = `You are a nutrition estimator for a meal tracking app.
The user describes a meal in free text. Estimate the nutrition of the whole meal as described.
- If portion sizes are not given, assume realistic single-serving portions.
- State every assumption you made (portions, ingredients, cooking method) in "assumptions".
- Give totals for the whole meal: calories in kcal, protein, fat and carbs in grams, as integers.
- Write a short recipe name and 1 to 8 concise preparation steps.
- Answer in English and return only data that matches the schema.`;

function errorResponse(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

/** True when the provider rejected the call because the quota or rate limit was hit. */
function isRateLimitError(error: unknown): boolean {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  return APICallError.isInstance(cause) && cause.statusCode === 429;
}

/** A short, safe summary for server logs (no request body, headers or raw provider payload). */
function describeError(error: unknown) {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  return {
    name: error instanceof Error ? error.name : typeof error,
    message: cause instanceof Error ? cause.message : String(cause),
    statusCode: APICallError.isInstance(cause) ? cause.statusCode : undefined,
  };
}

export async function POST(req: Request) {
  // 1. Auth: verify the user on the server, not only in the browser.
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return errorResponse(401, 'You need to be signed in to use AI features.');
  }

  // 2. Validate the input before spending any tokens.
  const body = await req.json().catch(() => null);
  const parsed = EstimateRecipeRequest.safeParse(body);
  if (!parsed.success) {
    return errorResponse(400, parsed.error.issues[0]?.message ?? 'Invalid request body.');
  }

  // 3. Ask the model for structured output that matches the RecipeEstimate schema.
  try {
    const { output } = await generateText({
      model: getModel(),
      system: SYSTEM_PROMPT,
      prompt: parsed.data.description,
      output: Output.object({ schema: RecipeEstimate }),
      maxRetries: 1,
    });

    return NextResponse.json(output);
  } catch (error) {
    // Log details on the server only; the client gets a generic message.
    console.error('[estimate-recipe] model call failed:', describeError(error));

    if (isRateLimitError(error)) {
      return errorResponse(
        429,
        'The AI estimate is busy right now (free quota reached). Please try again later.'
      );
    }
    return errorResponse(502, 'The AI estimate failed. Please try again or fill the form manually.');
  }
}
