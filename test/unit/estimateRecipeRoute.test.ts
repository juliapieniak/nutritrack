// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { APICallError, RetryError } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: vi.fn(),
}));
vi.mock('@/lib/ai/model', () => ({
  getModel: vi.fn(),
}));

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getModel } from '@/lib/ai/model';
import { POST } from '@/app/api/ai/estimate-recipe/route';

const mockCreateClient = vi.mocked(createSupabaseServerClient);
const mockGetModel = vi.mocked(getModel);

const validEstimate = {
  name: 'Oatmeal with banana and peanut butter',
  calories: 420,
  protein: 13,
  fat: 14,
  carbs: 62,
  steps: ['Cook the oats with water.', 'Top with sliced banana and peanut butter.'],
  assumptions: '50 g oats, 1 medium banana, 15 g peanut butter',
};

function mockUser(user: object | null) {
  mockCreateClient.mockResolvedValue({
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user } }) },
  } as unknown as Awaited<ReturnType<typeof createSupabaseServerClient>>);
}

/** A mock model that returns the given text as its answer. No real API is called. */
function modelReturning(text: string) {
  return new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: 'text', text }],
      finishReason: { unified: 'stop', raw: undefined },
      usage: {
        inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
        outputTokens: { total: 20, text: 20, reasoning: undefined },
      },
      warnings: [],
    }),
  });
}

function modelThrowing(error: unknown) {
  return new MockLanguageModelV4({
    doGenerate: async () => {
      throw error;
    },
  });
}

function rateLimitError() {
  return new APICallError({
    message: 'Resource has been exhausted (e.g. check quota).',
    url: 'https://generativelanguage.googleapis.com/v1beta/models/test:generateContent',
    requestBodyValues: {},
    statusCode: 429,
    isRetryable: false,
  });
}

function makeRequest(body: unknown) {
  return new Request('http://localhost/api/ai/estimate-recipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('POST /api/ai/estimate-recipe', () => {
  it('returns 401 when there is no signed-in user', async () => {
    mockUser(null);
    const res = await POST(makeRequest({ description: 'oatmeal with banana' }));
    expect(res.status).toBe(401);
    expect(mockGetModel).not.toHaveBeenCalled();
  });

  it('returns 400 when the description is too short', async () => {
    mockUser({ id: 'user-1' });
    const res = await POST(makeRequest({ description: '  a ' }));
    expect(res.status).toBe(400);
    expect(mockGetModel).not.toHaveBeenCalled();
  });

  it('returns 400 when the description is too long', async () => {
    mockUser({ id: 'user-1' });
    const res = await POST(makeRequest({ description: 'x'.repeat(501) }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when the body is not valid JSON', async () => {
    mockUser({ id: 'user-1' });
    const res = await POST(makeRequest('not json'));
    expect(res.status).toBe(400);
  });

  it('returns 200 with the validated estimate', async () => {
    mockUser({ id: 'user-1' });
    mockGetModel.mockReturnValue(modelReturning(JSON.stringify(validEstimate)));

    const res = await POST(makeRequest({ description: 'oatmeal with a banana and peanut butter' }));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(validEstimate);
  });

  it('sends the trimmed description and a system prompt to the model', async () => {
    mockUser({ id: 'user-1' });
    const model = modelReturning(JSON.stringify(validEstimate));
    mockGetModel.mockReturnValue(model);

    await POST(makeRequest({ description: '  oatmeal with banana  ' }));

    const prompt = model.doGenerateCalls[0].prompt;
    expect(prompt[0].role).toBe('system');
    expect(JSON.stringify(prompt.at(-1))).toContain('oatmeal with banana');
    expect(JSON.stringify(prompt.at(-1))).not.toContain('  oatmeal');
  });

  it('returns 502 when the model output does not match the schema', async () => {
    mockUser({ id: 'user-1' });
    mockGetModel.mockReturnValue(
      modelReturning(JSON.stringify({ ...validEstimate, calories: -50, steps: [] }))
    );

    const res = await POST(makeRequest({ description: 'oatmeal with banana' }));
    expect(res.status).toBe(502);
  });

  it('returns 502 when the model returns text that is not JSON', async () => {
    mockUser({ id: 'user-1' });
    mockGetModel.mockReturnValue(modelReturning('Sorry, I cannot help with that.'));

    const res = await POST(makeRequest({ description: 'oatmeal with banana' }));
    expect(res.status).toBe(502);
  });

  it('returns 429 when the provider quota is exhausted', async () => {
    mockUser({ id: 'user-1' });
    mockGetModel.mockReturnValue(modelThrowing(rateLimitError()));

    const res = await POST(makeRequest({ description: 'oatmeal with banana' }));
    expect(res.status).toBe(429);
  });

  it('returns 429 when the rate limit error comes wrapped in a RetryError', async () => {
    mockUser({ id: 'user-1' });
    const error = new RetryError({
      message: 'Failed after 2 attempts.',
      reason: 'maxRetriesExceeded',
      errors: [rateLimitError(), rateLimitError()],
    });
    mockGetModel.mockReturnValue(modelThrowing(error));

    const res = await POST(makeRequest({ description: 'oatmeal with banana' }));
    expect(res.status).toBe(429);
  });

  it('returns 503 when the model is overloaded', async () => {
    mockUser({ id: 'user-1' });
    mockGetModel.mockReturnValue(
      modelThrowing(
        new APICallError({
          message: 'This model is currently experiencing high demand.',
          url: 'https://generativelanguage.googleapis.com/test',
          requestBodyValues: {},
          statusCode: 503,
          isRetryable: false,
        })
      )
    );

    const res = await POST(makeRequest({ description: 'oatmeal with banana' }));
    expect(res.status).toBe(503);
  });

  it('does not leak the raw provider error to the client', async () => {
    mockUser({ id: 'user-1' });
    mockGetModel.mockReturnValue(modelThrowing(new Error('internal provider detail xyz')));

    const res = await POST(makeRequest({ description: 'oatmeal with banana' }));
    const body = await res.json();

    expect(res.status).toBe(502);
    expect(JSON.stringify(body)).not.toContain('xyz');
  });
});
