import { test, expect } from '@playwright/test';

test.describe('Folder: react-counter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/folder/react-counter');
    await page.locator('.sp-wrapper').waitFor({ state: 'visible', timeout: 10000 });
  });

  test('should display App.js tab', async ({ page }) => {
    const tabTexts = await page.locator('.sp-tab-button').allTextContents();
    expect(tabTexts).toContain('App.js');
  });

  test('should show React code in editor', async ({ page }) => {
    const editor = page.locator('.cm-content').first();
    await expect(editor).toBeVisible({ timeout: 10000 });

    const editorText = await editor.textContent();
    expect(editorText).toContain('useState');
    expect(editorText).toContain('Counter');
  });

  test('should render counter heading in preview', async ({ page }) => {
    const previewIframe = page.frameLocator('iframe[title="Sandpack Preview"]');
    const heading = previewIframe.locator('h1');

    await expect(heading).toBeVisible({ timeout: 15000 });
    await expect(heading).toContainText('Counter');
  });
});
