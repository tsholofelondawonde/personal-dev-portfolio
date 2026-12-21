import { test, expect } from '@playwright/test';

test.describe('Modern Web Lab', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/work/modern-web');
  });

  test('renders the page heading and title', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Modern Web Lab', level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(/modern web lab/i);
  });

  test('shows six live demos', async ({ page }) => {
    await expect(page.locator('article')).toHaveCount(6);
  });

  test('opens and closes the native dialog', async ({ page }) => {
    await page.getByRole('button', { name: 'Open dialog' }).click();
    const dialog = page.getByRole('dialog', { name: /no focus-trap library/i });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Got it' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('You chose “Got it”.')).toBeVisible();
  });

  test('credits the skill and its licence', async ({ page }) => {
    await expect(page.getByRole('link', { name: /apache license 2\.0/i })).toHaveAttribute(
      'href',
      'https://github.com/GoogleChrome/modern-web-guidance/blob/main/LICENSE'
    );
  });

  test('is linked from the Work hub', async ({ page }) => {
    await page.goto('/work');
    await expect(page.getByRole('link', { name: /modern web lab/i }).first()).toHaveAttribute(
      'href',
      '/work/modern-web'
    );
  });
});
