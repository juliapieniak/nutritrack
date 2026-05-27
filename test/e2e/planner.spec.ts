import { test, expect } from '@playwright/test';

test.describe('planner page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/planner');
  });

  test('renders the calendar', async ({ page }) => {
    await expect(page.getByRole('grid')).toBeVisible();
  });

  test('shows today highlighted in the calendar', async ({ page }) => {
    const todayNumber = new Date().getDate().toString();
    const todayCell = page
      .locator('.day-today button')
      .filter({ hasText: new RegExp(`^${todayNumber}$`) });
    await expect(todayCell).toBeVisible();
  });

  test('stays on /planner (not redirected)', async ({ page }) => {
    await expect(page).toHaveURL('/planner');
  });

  test('shows planned meals section', async ({ page }) => {
    await expect(page.getByText(/planned meal|no meal|add meal/i)).toBeVisible();
  });
});
