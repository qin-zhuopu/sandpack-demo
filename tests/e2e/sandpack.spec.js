import { test, expect } from '@playwright/test';

test.describe('Sandpack Component', () => {
  test('should render Sandpack editor', async ({ page }) => {
    await page.goto('/');

    // Sandpack 应该渲染编辑器区域
    const editor = page.locator('[class*="sandpack"]').first();
    await expect(editor).toBeVisible({ timeout: 5000 });
  });

  test('should show default code in editor', async ({ page }) => {
    await page.goto('/');

    // 检查是否有代码编辑器
    const codeEditor = page.locator('textarea, [role="textbox"], [contenteditable="true"]').first();
    await expect(codeEditor).toBeVisible({ timeout: 5000 });
  });
});
