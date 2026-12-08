import { test, expect } from '@playwright/test';

// The AI route is mocked with page.route, so no real LLM API is called.
test.describe('fill recipe with AI', () => {
  test('prefills the form with the AI estimate', async ({ page }) => {
    await page.route('**/api/ai/estimate-recipe', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          name: 'Oatmeal with banana',
          calories: 420,
          protein: 13,
          fat: 14,
          carbs: 62,
          steps: ['Cook the oats.', 'Top with banana and peanut butter.'],
          assumptions: '50 g oats, 1 medium banana',
        }),
      })
    );

    await page.goto('/add-recipe');
    await page.getByLabel(/describe your meal/i).fill('oatmeal with a banana');
    await page.getByRole('button', { name: /estimate with ai/i }).click();

    await expect(page.getByPlaceholder('e.g., Grilled Chicken Salad')).toHaveValue(
      'Oatmeal with banana'
    );
    await expect(page.getByPlaceholder('e.g., 350')).toHaveValue('420');
    await expect(page.getByText('AI estimate, please review')).toBeVisible();
    await expect(page.getByText(/50 g oats, 1 medium banana/)).toBeVisible();
  });

  test('shows a friendly error when the quota is exhausted', async ({ page }) => {
    await page.route('**/api/ai/estimate-recipe', (route) =>
      route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'The AI estimate is busy right now.' }),
      })
    );

    await page.goto('/add-recipe');
    await page.getByLabel(/describe your meal/i).fill('oatmeal with a banana');
    await page.getByRole('button', { name: /estimate with ai/i }).click();

    await expect(page.getByRole('alert')).toHaveText('The AI estimate is busy right now.');
  });
});
