import { NextResponse } from 'next/server';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  safeValidateUIMessages,
  streamText,
  toUIMessageStream,
} from 'ai';
import { z } from 'zod';
import { buildAssistantInstructions, MAX_ASSISTANT_STEPS } from '@/lib/ai/assistant';
import {
  describeError,
  isOverloadedError,
  isRateLimitError,
  OVERLOADED_MESSAGE,
  RATE_LIMIT_MESSAGE,
} from '@/lib/ai/errors';
import { getModel } from '@/lib/ai/model';
import { createAssistantTools } from '@/lib/ai/tools';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isValidTimeZone, todayInTimeZone } from '@/utils/dateRange';

export const maxDuration = 30;

/** Only the most recent messages are sent to the model, which caps tokens per request. */
const MAX_HISTORY_MESSAGES = 20;
const MAX_USER_TEXT_LENGTH = 1000;

const ChatRequest = z.object({
  messages: z.array(z.unknown()).min(1).max(100),
  timeZone: z.string().max(64).optional(),
});

function errorResponse(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

function toClientErrorMessage(error: unknown): string {
  console.error('[chat] stream failed:', describeError(error));
  if (isRateLimitError(error)) return RATE_LIMIT_MESSAGE;
  if (isOverloadedError(error)) return OVERLOADED_MESSAGE;
  return 'The assistant could not answer. Please try again.';
}

export async function POST(req: Request) {
  // 1. Auth: the tools below run with this user's session, so RLS applies.
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return errorResponse(401, 'You need to be signed in to use the assistant.');
  }

  // 2. Validate the request. The client sends the whole chat history, so treat it as untrusted.
  const parsed = ChatRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return errorResponse(400, 'Invalid request body.');
  }

  const tools = createAssistantTools({ supabase, userId: user.id });
  const validated = await safeValidateUIMessages({ messages: parsed.data.messages, tools });
  if (!validated.success) {
    return errorResponse(400, 'Invalid chat messages.');
  }

  const messages = validated.data;
  const lastMessage = messages.at(-1);
  if (lastMessage?.role !== 'user') {
    return errorResponse(400, 'The last message must come from the user.');
  }
  const lastText = lastMessage.parts
    .map((part) => (part.type === 'text' ? part.text : ''))
    .join('');
  if (!lastText.trim() || lastText.length > MAX_USER_TEXT_LENGTH) {
    return errorResponse(400, `Messages must be 1–${MAX_USER_TEXT_LENGTH} characters.`);
  }

  // 3. "Today" comes from the user's time zone; the server itself runs in UTC on Vercel.
  const timeZone =
    parsed.data.timeZone && isValidTimeZone(parsed.data.timeZone) ? parsed.data.timeZone : 'UTC';

  // 4. Let the model call tools in a loop (max MAX_ASSISTANT_STEPS steps) and stream the answer.
  const result = streamText({
    model: getModel(),
    instructions: buildAssistantInstructions(todayInTimeZone(timeZone)),
    messages: await convertToModelMessages(messages.slice(-MAX_HISTORY_MESSAGES), {
      tools,
      ignoreIncompleteToolCalls: true,
    }),
    tools,
    stopWhen: isStepCount(MAX_ASSISTANT_STEPS),
    maxRetries: 1,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream, onError: toClientErrorMessage }),
  });
}
