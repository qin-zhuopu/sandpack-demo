import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

test.describe('Sandpack Demo E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('页面标题正确显示', async ({ page }) => {
    await expect(page).toHaveTitle(/sandpack-demo/);
  });

  test('显示 Sandpack Bundler Demo 标题', async ({ page }) => {
    await expect(page.getByTestId('demo-title')).toBeVisible();
  });

  test('显示 bundler URL 信息', async ({ page }) => {
    await expect(page.getByTestId('demo-bundler-info')).toBeVisible();
  });

  test('代码编辑器可见', async ({ page }) => {
    const editorWrapper = page.getByTestId('code-editor-wrapper');
    const editor = editorWrapper.locator('.cm-content').first();
    await expect(editor).toBeVisible({ timeout: 20000 });
  });

  test('预览面板可见', async ({ page }) => {
    const previewWrapper = page.getByTestId('preview-wrapper');
    await expect(previewWrapper.locator('iframe').first()).toBeAttached();
  });

  test('Sandpack 容器正确渲染', async ({ page }) => {
    await expect(page.getByTestId('demo-header')).toBeVisible({ timeout: 10000 });
  });

  test('响应式布局正常', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.getByTestId('demo-title')).toBeVisible();

    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByTestId('demo-title')).toBeVisible();

    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.getByTestId('demo-title')).toBeVisible();
  });

  test('控制台没有严重错误', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.waitForTimeout(5000);

    const seriousErrors = errors.filter(e =>
      !e.includes('DevTools') &&
      !e.includes('extension') &&
      !e.includes('HMR')
    );

    expect(seriousErrors.length).toBeLessThan(5);
  });

  test('页面基本功能可用', async ({ page }) => {
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('demo-title')).toBeVisible();
  });
});

test.describe('Sandpack Demo - 交互测试', () => {
  test('等待 Sandpack 初始化', async ({ page }) => {
    await page.goto(BASE_URL);

    await expect(page.getByTestId('demo-header')).toBeVisible();

    const previewWrapper = page.getByTestId('preview-wrapper');
    await expect(previewWrapper.locator('iframe').first()).toBeAttached({ timeout: 30000 });
  });

  test('页面快速加载', async ({ page }) => {
    const startTime = Date.now();

    await page.goto(BASE_URL);
    await page.waitForLoadState('domcontentloaded');

    const loadTime = Date.now() - startTime;

    console.log(`页面加载时间: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(5000);
  });

  test('元素可点击性检查', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForTimeout(3000);

    await expect(page.getByTestId('demo-header')).toBeVisible();

    const buttons = page.getByRole('button');
    const count = await buttons.count();
    console.log(`找到 ${count} 个按钮元素`);

    expect(count).toBeGreaterThan(0);
  });
});
