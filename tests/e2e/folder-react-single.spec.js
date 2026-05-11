import { test, expect } from '@playwright/test';

test.describe('Folder: react-single', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/folder/react-single');
    await page.locator('.sp-wrapper').waitFor({ state: 'visible', timeout: 10000 });
  });

  test('should display App.js tab', async ({ page }) => {
    const tabTexts = await page.locator('.sp-tab-button').allTextContents();
    expect(tabTexts).toContain('App.js');
  });

  test('should show Todo App code in editor', async ({ page }) => {
    const editor = page.locator('.cm-content').first();
    await expect(editor).toBeVisible({ timeout: 10000 });

    const editorText = await editor.textContent();
    expect(editorText).toContain('useState');
    expect(editorText).toContain('Todo');
  });

  test('should render Todo App heading in preview', async ({ page }) => {
    const previewIframe = page.frameLocator('iframe[title="Sandpack Preview"]');
    const heading = previewIframe.locator('h1');

    await expect(heading).toBeVisible({ timeout: 15000 });
    await expect(heading).toHaveText('Todo App');
  });
});
