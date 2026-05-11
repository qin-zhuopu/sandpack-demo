import { test, expect } from '@playwright/test';

test.describe('Sandpack Demo App', () => {
  test('should load and display title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Sandpack Demo/);
  });

  test('should render root element', async ({ page }) => {
    await page.goto('/');
    const root = page.locator('#root');
    await expect(root).toBeVisible();
  });

  test('should display Hello Vite content', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Hello Vite')).toBeVisible();
  });
});
