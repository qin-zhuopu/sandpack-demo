import { test, expect } from '@playwright/test';

test.describe('Folder: hello', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/folder/hello');
    await page.locator('.sp-wrapper').waitFor({ state: 'visible', timeout: 10000 });
  });

  test('should display index.html and styles.css tabs', async ({ page }) => {
    const tabTexts = await page.locator('.sp-tab-button').allTextContents();
    expect(tabTexts).toContain('index.html');
    expect(tabTexts).toContain('styles.css');
  });

  test('should show code in CodeMirror editor', async ({ page }) => {
    const editor = page.locator('.cm-content').first();
    await expect(editor).toBeVisible({ timeout: 10000 });

    const editorText = await editor.textContent();
    expect(editorText).toContain('你好1');
  });

  test('should render preview with h1', async ({ page }) => {
    const previewIframe = page.frameLocator('iframe[title="Sandpack Preview"]');
    const h1 = previewIframe.locator('h1');

    await expect(h1).toBeVisible({ timeout: 10000 });
    await expect(h1).toHaveText('你好1');
  });

  test('should have h1 with black color (CSS not linked)', async ({ page }) => {
    const previewIframe = page.frameLocator('iframe[title="Sandpack Preview"]');
    const h1 = previewIframe.locator('h1');

    await expect(h1).toBeVisible({ timeout: 10000 });

    const color = await h1.evaluate(el => getComputedStyle(el).color);
    expect(color).toBe('rgb(0, 0, 0)');
  });
});
