// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { APICallError, simulateReadableStream } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import type { LanguageModelV4StreamPart } from '@ai-sdk/provider';
import { callsFor, createFakeSupabase } from '../helpers/fakeSupabase';

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: vi.fn(),
}));
vi.mock('@/lib/ai/model', () => ({
  getModel: vi.fn(),
}));

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getModel } from '@/lib/ai/model';
import { POST } from '@/app/api/ai/chat/route';

const mockCreateClient = vi.mocked(createSupabaseServerClient);
const mockGetModel = vi.mocked(getModel);

const USER_ID = 'user-123';

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 5, text: 5, reasoning: undefined },
};

function streamOf(chunks: LanguageModelV4StreamPart[]) {
  return { stream: simulateReadableStream({ chunks }) };
}

/** Step 1: the model asks for getDailyTotals. */
const toolCallStep = streamOf([
  {
    type: 'tool-call',
    toolCallId: 'call-1',
    toolName: 'getDailyTotals',
    input: JSON.stringify({ from: '2026-12-07', to: '2026-12-09' }),
  },
  { type: 'finish', finishReason: { unified: 'tool-calls', raw: undefined }, usage },
]);

/** Step 2: the model answers using the tool result. */
const answerStep = streamOf([
  { type: 'text-start', id: 't1' },
  { type: 'text-delta', id: 't1', delta: 'You averaged 40 g of protein per day.' },
  { type: 'text-end', id: 't1' },
  { type: 'finish', finishReason: { unified: 'stop', raw: undefined }, usage },
]);

/** A mock model that plays the given steps in order. No real API is called. */
function modelWithSteps(...steps: ReturnType<typeof streamOf>[]) {
  let call = 0;
  return new MockLanguageModelV4({
    doStream: async () => steps[Math.min(call++, steps.length - 1)],
  });
}

function mockSignedIn(results: Parameters<typeof createFakeSupabase>[0] = {}) {
  const fake = createFakeSupabase(results);
  const client = Object.assign(fake.client, {
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: USER_ID } } }) },
  });
  mockCreateClient.mockResolvedValue(client as never);
  return fake;
}

function userMessage(text: string, id = 'm1') {
  return { id, role: 'user', parts: [{ type: 'text', text }] };
}

function makeRequest(body: unknown) {
  return new Request('http://localhost/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('POST /api/ai/chat', () => {
  it('returns 401 without a signed-in user', async () => {
    mockCreateClient.mockResolvedValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
    } as never);

    const res = await POST(makeRequest({ messages: [userMessage('Hi')] }));

    expect(res.status).toBe(401);
    expect(mockGetModel).not.toHaveBeenCalled();
  });

  it('returns 400 for a malformed body or messages', async () => {
    mockSignedIn();
    expect((await POST(makeRequest({ messages: [] }))).status).toBe(400);
    expect((await POST(makeRequest({ messages: [{ role: 'user' }] }))).status).toBe(400);
    expect(mockGetModel).not.toHaveBeenCalled();
  });

  it('returns 400 when the last message is not from the user or is too long', async () => {
    mockSignedIn();
    const assistantLast = [
      userMessage('Hi'),
      { id: 'a1', role: 'assistant', parts: [{ type: 'text', text: 'Hello' }] },
    ];
    expect((await POST(makeRequest({ messages: assistantLast }))).status).toBe(400);
    expect((await POST(makeRequest({ messages: [userMessage('x'.repeat(1001))] }))).status).toBe(
      400
    );
  });

  it('runs the tool loop: the model calls a tool, our code queries Supabase, the model answers', async () => {
    const fake = mockSignedIn({
      planned_meals: {
        data: [
          {
            planned_date: '2026-12-08',
            meal_type: 'lunch',
            recipe: { name: 'Chicken bowl', calories: 500, protein: 40, fat: 15, carbs: 30 },
          },
        ],
      },
    });
    const model = modelWithSteps(toolCallStep, answerStep);
    mockGetModel.mockReturnValue(model);

    const res = await POST(
      makeRequest({
        messages: [userMessage('How much protein did I eat on average this week?')],
        timeZone: 'Europe/Warsaw',
      })
    );
    const body = await res.text();

    expect(res.status).toBe(200);
    expect(res.headers.get('x-vercel-ai-ui-message-stream')).toBe('v1');

    // The tool ran with the signed-in user's id and the model's date range.
    expect(callsFor(fake.calls, 'planned_meals', 'eq')[0].args).toEqual(['user_id', USER_ID]);
    expect(callsFor(fake.calls, 'planned_meals', 'gte')[0].args).toEqual([
      'planned_date',
      '2026-12-07',
    ]);

    // The UI receives the tool call, its output and the final answer.
    expect(body).toContain('"type":"tool-input-available"');
    expect(body).toContain('"type":"tool-output-available"');
    expect(body).toContain('You averaged 40 g of protein per day.');

    // Step 2 sent the tool result back to the model.
    expect(model.doStreamCalls).toHaveLength(2);
    const secondPrompt = JSON.stringify(model.doStreamCalls[1].prompt);
    expect(secondPrompt).toContain('"role":"tool"');
    expect(secondPrompt).toContain('"loggedDays":1');
  });

  it("puts today's date from the user's time zone into the instructions", async () => {
    mockSignedIn();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-09T23:30:00Z'));
    const model = modelWithSteps(answerStep);
    mockGetModel.mockReturnValue(model);

    try {
      const res = await POST(makeRequest({ messages: [userMessage('Hi')], timeZone: 'Europe/Warsaw' }));
      await res.text();
    } finally {
      vi.useRealTimers();
    }

    const system = JSON.stringify(model.doStreamCalls[0].prompt[0]);
    expect(system).toContain('Thursday, 2026-12-10');
  });

  it('falls back to UTC for an invalid time zone', async () => {
    mockSignedIn();
    const model = modelWithSteps(answerStep);
    mockGetModel.mockReturnValue(model);

    const res = await POST(makeRequest({ messages: [userMessage('Hi')], timeZone: 'Not/AZone' }));
    await res.text();

    expect(res.status).toBe(200);
    expect(model.doStreamCalls).toHaveLength(1);
  });

  it('sends only the last 20 messages to the model', async () => {
    mockSignedIn();
    const model = modelWithSteps(answerStep);
    mockGetModel.mockReturnValue(model);
    const history = Array.from({ length: 30 }, (_, i) =>
      i % 2 === 0
        ? userMessage(`question ${i}`, `m${i}`)
        : { id: `m${i}`, role: 'assistant', parts: [{ type: 'text', text: `answer ${i}` }] }
    );
    history.push(userMessage('latest question', 'last'));

    await (await POST(makeRequest({ messages: history }))).text();

    const prompt = JSON.stringify(model.doStreamCalls[0].prompt);
    expect(prompt).toContain('latest question');
    expect(prompt).not.toContain('question 0');
  });

  it('streams a friendly message when the provider quota is exhausted', async () => {
    mockSignedIn();
    mockGetModel.mockReturnValue(
      new MockLanguageModelV4({
        doStream: async () => {
          throw new APICallError({
            message: 'Resource has been exhausted (e.g. check quota).',
            url: 'https://generativelanguage.googleapis.com/test',
            requestBodyValues: {},
            statusCode: 429,
            isRetryable: false,
          });
        },
      })
    );

    const body = await (await POST(makeRequest({ messages: [userMessage('Hi')] }))).text();

    expect(body).toContain('"type":"error"');
    expect(body).toContain('free quota reached');
    expect(body).not.toContain('generativelanguage');
  });

  it('streams a friendly message when the model is overloaded (503)', async () => {
    mockSignedIn();
    mockGetModel.mockReturnValue(
      new MockLanguageModelV4({
        doStream: async () => {
          throw new APICallError({
            message: 'This model is currently experiencing high demand.',
            url: 'https://generativelanguage.googleapis.com/test',
            requestBodyValues: {},
            statusCode: 503,
            isRetryable: false,
          });
        },
      })
    );

    const body = await (await POST(makeRequest({ messages: [userMessage('Hi')] }))).text();

    expect(body).toContain('overloaded right now');
  });
});
