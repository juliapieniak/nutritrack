import { APICallError, RetryError } from 'ai';

export const RATE_LIMIT_MESSAGE =
  'The AI is busy right now (free quota reached). Please try again later.';

export const OVERLOADED_MESSAGE =
  'The AI model is overloaded right now. Please try again in a moment.';

function unwrap(error: unknown): unknown {
  return RetryError.isInstance(error) ? error.lastError : error;
}

function statusCodeOf(error: unknown): number | undefined {
  const cause = unwrap(error);
  return APICallError.isInstance(cause) ? cause.statusCode : undefined;
}

/** True when the provider rejected the call because the quota or rate limit was hit. */
export function isRateLimitError(error: unknown): boolean {
  return statusCodeOf(error) === 429;
}

/** True when the provider is temporarily overloaded (HTTP 503). */
export function isOverloadedError(error: unknown): boolean {
  return statusCodeOf(error) === 503;
}

/** A short, safe summary for server logs (no request body, headers or raw provider payload). */
export function describeError(error: unknown) {
  const cause = unwrap(error);
  return {
    name: error instanceof Error ? error.name : typeof error,
    message: cause instanceof Error ? cause.message : String(cause),
    statusCode: statusCodeOf(error),
  };
}
