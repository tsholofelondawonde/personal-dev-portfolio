import { test, expect } from '@playwright/test';

test.describe('Keyboard access and theming', () => {
  test('first Tab reaches the skip link, which moves focus to the main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');

    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();

    await skipLink.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('declares light and dark colour schemes to the browser', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light dark');
  });

  test('native UI follows the active theme', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    const scheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    expect(scheme).toBe('dark');

    await page.evaluate(() => document.documentElement.classList.remove('dark'));
    const lightScheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    expect(lightScheme).toBe('light');
  });

  test('mobile menu button points at the menu it controls', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Toggle menu' });
    await expect(toggle).toHaveAttribute('aria-controls', 'mobile-menu');
    await toggle.click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
  });
});
