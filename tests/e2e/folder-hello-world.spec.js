import { test, expect } from '@playwright/test';

test.describe('Folder: hello-world', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/folder/hello-world');
    await page.locator('.sp-wrapper').waitFor({ state: 'visible', timeout: 10000 });
  });

  test('should display index.html and styles.css tabs', async ({ page }) => {
    const tabTexts = await page.locator('.sp-tab-button').allTextContents();
    expect(tabTexts).toContain('index.html');
    expect(tabTexts).toContain('styles.css');
  });

  test('should render Hello World heading in preview', async ({ page }) => {
    const previewIframe = page.frameLocator('iframe[title="Sandpack Preview"]');
    const h1 = previewIframe.locator('h1');

    await expect(h1).toBeVisible({ timeout: 10000 });
    await expect(h1).toHaveText('Hello World');
  });
});
