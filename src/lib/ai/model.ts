import 'server-only';
import { google } from '@ai-sdk/google';
import type { LanguageModel } from 'ai';

/**
 * Default Gemini model used when AI_MODEL is not set.
 * A Flash-class model: fast, cheap and available on the Google AI Studio free tier.
 */
export const DEFAULT_AI_MODEL = 'gemini-3.5-flash-lite';

/**
 * The single place where the app creates its language model.
 *
 * The provider reads GOOGLE_GENERATIVE_AI_API_KEY from the server environment,
 * so the key never reaches the browser. Switching to another provider
 * (e.g. Groq) only requires changing this function.
 */
export function getModel(): LanguageModel {
  const modelId = process.env.AI_MODEL?.trim() || DEFAULT_AI_MODEL;
  return google(modelId);
}
