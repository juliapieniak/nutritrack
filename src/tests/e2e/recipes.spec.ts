import { test, expect } from '@playwright/test';

test.describe('recipes page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/recipes');
  });

  test('renders recipes list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /recipes/i })).toBeVisible();
  });

  test('has link to add a new recipe', async ({ page }) => {
    const addLink = page.getByRole('link', { name: /add recipe/i });
    await expect(addLink).toBeVisible();
  });
});

test.describe('add recipe flow', () => {
  const RECIPE_NAME = `E2E Test Recipe ${Date.now()}`;

  test('creates a new recipe and redirects to /recipes', async ({ page }) => {
    await page.goto('/add-recipe');

    await page.getByLabel(/name/i).fill(RECIPE_NAME);
    await page.getByLabel(/calories/i).fill('500');
    await page.getByLabel(/protein/i).fill('40');
    await page.getByLabel(/fat/i).fill('15');
    await page.getByLabel(/carbs/i).fill('50');

    await page.getByRole('button', { name: /add recipe/i }).click();

    await expect(page).toHaveURL('/recipes', { timeout: 8_000 });
    await expect(page.getByText(RECIPE_NAME)).toBeVisible();
  });

  test('add recipe page has all required fields', async ({ page }) => {
    await page.goto('/add-recipe');

    await expect(page.getByLabel(/name/i)).toBeVisible();
    await expect(page.getByLabel(/calories/i)).toBeVisible();
    await expect(page.getByLabel(/protein/i)).toBeVisible();
    await expect(page.getByLabel(/fat/i)).toBeVisible();
    await expect(page.getByLabel(/carbs/i)).toBeVisible();
  });
});
