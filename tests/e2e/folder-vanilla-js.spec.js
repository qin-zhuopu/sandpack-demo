import { test, expect } from '@playwright/test';

test.describe('Folder: vanilla-js', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/folder/vanilla-js');
    await page.locator('.sp-wrapper').waitFor({ state: 'visible', timeout: 10000 });
  });

  test('should display index.js and styles.css tabs', async ({ page }) => {
    const tabTexts = await page.locator('.sp-tab-button').allTextContents();
    expect(tabTexts).toContain('index.js');
    expect(tabTexts).toContain('styles.css');
  });

  test('should show vanilla JS code in editor', async ({ page }) => {
    const editor = page.locator('.cm-content').first();
    await expect(editor).toBeVisible({ timeout: 10000 });

    const editorText = await editor.textContent();
    expect(editorText).toContain('getElementById');
  });

  test('should render Vanilla JS Demo heading in preview', async ({ page }) => {
    const previewIframe = page.frameLocator('iframe[title="Sandpack Preview"]');
    const heading = previewIframe.locator('h1');

    await expect(heading).toBeVisible({ timeout: 15000 });
    await expect(heading).toHaveText('Vanilla JS Demo');
  });
});
