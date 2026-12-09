import { test, expect, type Route } from '@playwright/test';

// The chat API is mocked with page.route, so no real LLM API is called.
// The body follows the AI SDK UI message stream protocol (Server-Sent Events).
function sse(chunks: object[]) {
  return chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join('') + 'data: [DONE]\n\n';
}

function fulfillStream(route: Route, chunks: object[]) {
  return route.fulfill({
    status: 200,
    headers: {
      'content-type': 'text/event-stream',
      'x-vercel-ai-ui-message-stream': 'v1',
    },
    body: sse(chunks),
  });
}

test.describe('assistant', () => {
  test('shows the tool call and the streamed answer', async ({ page }) => {
    let requestBody: { timeZone?: string } | undefined;
    await page.route('**/api/ai/chat', (route) => {
      requestBody = route.request().postDataJSON();
      return fulfillStream(route, [
        { type: 'start', messageId: 'msg-1' },
        { type: 'start-step' },
        {
          type: 'tool-input-available',
          toolCallId: 'call-1',
          toolName: 'getDailyTotals',
          input: { from: '2026-12-07', to: '2026-12-13' },
        },
        {
          type: 'tool-output-available',
          toolCallId: 'call-1',
          output: { loggedDays: 3, averagePerLoggedDay: { calories: 1900, protein: 95, fat: 60, carbs: 210 } },
        },
        { type: 'finish-step' },
        { type: 'start-step' },
        { type: 'text-start', id: 't1' },
        { type: 'text-delta', id: 't1', delta: 'You averaged 95 g of protein ' },
        { type: 'text-delta', id: 't1', delta: 'on the 3 days you planned.' },
        { type: 'text-end', id: 't1' },
        { type: 'finish-step' },
        { type: 'finish', finishReason: 'stop' },
      ]);
    });

    await page.goto('/assistant');
    await page.getByRole('button', { name: /protein did i eat on average/i }).click();

    await expect(page.getByText('Checked your daily totals for Dec 7 – Dec 13')).toBeVisible();
    await expect(page.getByText('You averaged 95 g of protein on the 3 days you planned.')).toBeVisible();
    expect(requestBody?.timeZone).toBeTruthy();
  });

  test('shows a friendly error when the quota is exhausted', async ({ page }) => {
    await page.route('**/api/ai/chat', (route) =>
      fulfillStream(route, [
        { type: 'start', messageId: 'msg-1' },
        { type: 'error', errorText: 'The AI is busy right now (free quota reached). Please try again later.' },
      ])
    );

    await page.goto('/assistant');
    await page.getByLabel('Message').fill('Hi');
    await page.getByRole('button', { name: 'Send' }).click();

    await expect(page.getByRole('alert')).toContainText('free quota reached');
  });
});
