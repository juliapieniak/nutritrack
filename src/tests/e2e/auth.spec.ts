import { test, expect } from '@playwright/test';

test.describe('auth wall', () => {
  test('unauthenticated user is redirected from / to /auth', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/auth');
  });

  test('unauthenticated user is redirected from /planner to /auth', async ({ page }) => {
    await page.goto('/planner');
    await expect(page).toHaveURL('/auth');
  });

  test('unauthenticated user is redirected from /settings to /auth', async ({ page }) => {
    await page.goto('/settings');
    await expect(page).toHaveURL('/auth');
  });

  test('auth page renders email and password fields', async ({ page }) => {
    await page.goto('/auth');
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign Up' })).toBeVisible();
  });

  test('login button is disabled while submitting', async ({ page }) => {
    await page.goto('/auth');
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Password').fill('password123');

    const loginBtn = page.getByRole('button', { name: /login|loading/i });
    await loginBtn.click();

    // button becomes disabled during in-flight request
    await expect(loginBtn).toBeDisabled();
  });
});
