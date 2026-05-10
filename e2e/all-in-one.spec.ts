import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

test.describe('Sandpack Demo - 完整测试', () => {
  let page;

  // 在所有测试前只启动一次浏览器
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await page.goto(BASE_URL);
    await page.waitForLoadState('domcontentloaded');
  });

  // 所有测试后关闭
  test.afterAll(async () => {
    await page.close();
  });

  test('1. 页面标题', async () => {
    await expect(page).toHaveTitle(/sandpack-demo/);
  });

  test('2. 主标题可见', async () => {
    await expect(page.getByTestId('demo-title')).toBeVisible();
  });

  test('3. Bundler URL 信息显示', async () => {
    await expect(page.getByTestId('demo-bundler-info')).toBeVisible();
  });

  test('4. Header 样式检查', async () => {
    const header = page.getByTestId('demo-header');
    const bgColor = await header.evaluate(el => window.getComputedStyle(el).backgroundColor);
    expect(bgColor).toBe('rgb(26, 26, 26)');
  });

  test('5. 代码编辑器加载', async () => {
    const editorWrapper = page.getByTestId('code-editor-wrapper').locator('.cm-content').first();
    await expect(editorWrapper).toBeVisible({ timeout: 20000 });
  });

  test('6. 预览 iframe 存在', async () => {
    const previewWrapper = page.getByTestId('preview-wrapper');
    await expect(previewWrapper.locator('iframe').first()).toBeAttached();
  });

  test('7. 主容器渲染', async () => {
    await expect(page.locator('#root')).toBeVisible();
  });

  test('8. 响应式 - 桌面', async () => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.getByTestId('demo-title')).toBeVisible();
  });

  test('9. 响应式 - 平板', async () => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByTestId('demo-title')).toBeVisible();
  });

  test('10. 响应式 - 手机', async () => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.getByTestId('demo-title')).toBeVisible();
  });

  test('11. 按钮元素存在', async () => {
    const buttons = page.getByRole('button');
    const count = await buttons.count();
    expect(count).toBeGreaterThan(0);
  });

  test('12. 页面截图', async () => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.screenshot({
      path: 'e2e/screenshots/sandpack-demo-full.png',
      fullPage: true
    });
  });
});
