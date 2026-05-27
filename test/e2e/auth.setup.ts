import { test as setup, expect } from '@playwright/test';
import path from 'path';

export const AUTH_STATE_FILE = path.join(__dirname, '.auth-state.json');

setup('authenticate', async ({ page }) => {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;

  if (!email || !password) {
    console.warn('E2E_EMAIL / E2E_PASSWORD not set — skipping auth setup');
    return;
  }

  await page.goto('/auth');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL('/', { timeout: 10_000 });

  await page.context().storageState({ path: AUTH_STATE_FILE });
});
