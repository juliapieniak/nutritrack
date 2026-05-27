import { test, expect } from '@playwright/test';

test.describe('dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test("renders today's date header", async ({ page }) => {
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    await expect(page.getByText(today)).toBeVisible();
  });

  test('shows calorie progress section', async ({ page }) => {
    await expect(page.getByText('Calories')).toBeVisible();
    await expect(page.getByText(/remaining/i)).toBeVisible();
  });

  test('shows macro progress bars', async ({ page }) => {
    await expect(page.getByText('Protein')).toBeVisible();
    await expect(page.getByText('Fat')).toBeVisible();
    await expect(page.getByText('Carbs')).toBeVisible();
  });

  test('stays on / after load (not redirected to /auth)', async ({ page }) => {
    await expect(page).toHaveURL('/');
  });
});
