import { test, expect } from '@playwright/test';

test.describe('Sandpack Demo App', () => {
  test('should load home page with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Sandpack Demo/);
  });

  test('should render root element', async ({ page }) => {
    await page.goto('/');
    const root = page.locator('#root');
    await expect(root).toBeVisible();
  });

  test('should display folder list on home page', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Sandpack Demo' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'hello', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'hello-world' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'react-counter' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'vanilla-js' })).toBeVisible();
  });

  test('should navigate to folder page when clicking link', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'hello', exact: true }).click();
    await expect(page).toHaveURL(/\/folder\/hello/);
    await expect(page.locator('.sp-wrapper')).toBeVisible({ timeout: 10000 });
  });

  test('should show 404 for unknown folder', async ({ page }) => {
    await page.goto('/folder/nonexistent');
    await expect(page.getByText('404 - Folder not found')).toBeVisible();
    await expect(page.getByText('nonexistent')).toBeVisible();
  });
});
