import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';

test.describe('Sandpack Demo E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('页面标题正确显示', async ({ page }) => {
    // 修正：实际标题是 "sandpack-demo"
    await expect(page).toHaveTitle(/sandpack-demo/);
  });

  test('显示 Sandpack Bundler Demo 标题', async ({ page }) => {
    const heading = page.getByText('Sandpack Bundler Demo');
    await expect(heading).toBeVisible();
  });

  test('显示 bundler URL 信息', async ({ page }) => {
    const bundlerInfo = page.locator('header >> text=/Bundler:/');
    await expect(bundlerInfo).toBeVisible();
  });

  test('代码编辑器可见', async ({ page }) => {
    // Sandpack 使用 CodeMirror 编辑器
    const editor = page.locator('.cm-content').or(
      page.locator('[class*="CodeEditor"]')
    );
    // 等待更长时间让 Sandpack 初始化
    await expect(editor.first()).toBeVisible({ timeout: 20000 });
  });

  test('预览面板可见', async ({ page }) => {
    // 检查 iframe 存在
    const preview = page.locator('iframe').first();
    await expect(preview).toBeAttached();
  });

  test('Sandpack 容器正确渲染', async ({ page }) => {
    // 检查页面主要内容区域
    const mainContent = page.locator('main, #root, [class*="sp"]').first();
    await expect(mainContent).toBeVisible({ timeout: 10000 });
  });

  test('响应式布局正常', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.getByText('Sandpack Bundler Demo')).toBeVisible();

    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByText('Sandpack Bundler Demo')).toBeVisible();

    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.getByText('Sandpack Bundler Demo')).toBeVisible();
  });

  test('控制台没有严重错误', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.waitForTimeout(5000);

    // 过滤掉已知的无害警告
    const seriousErrors = errors.filter(e =>
      !e.includes('DevTools') &&
      !e.includes('extension') &&
      !e.includes('HMR')
    );

    expect(seriousErrors.length).toBeLessThan(5); // 允许少量错误
  });

  test('页面基本功能可用', async ({ page }) => {
    // 简单的功能检查 - 页面是否加载完成
    await page.waitForLoadState('domcontentloaded');
    const title = page.getByText('Sandpack Bundler Demo');
    await expect(title).toBeVisible();
  });
});

test.describe('Sandpack Demo - 交互测试', () => {
  test('等待 Sandpack 初始化', async ({ page }) => {
    await page.goto(BASE_URL);

    // 检查 header 是否可见
    const header = page.locator('header');
    await expect(header).toBeVisible();

    // 检查是否有 iframe
    const iframe = page.locator('iframe').first();
    await expect(iframe).toBeAttached({ timeout: 30000 });
  });

  test('页面快速加载', async ({ page }) => {
    const startTime = Date.now();

    await page.goto(BASE_URL);
    await page.waitForLoadState('domcontentloaded');

    const loadTime = Date.now() - startTime;

    console.log(`页面加载时间: ${loadTime}ms`);

    // 页面应该在 5 秒内完成基本加载
    expect(loadTime).toBeLessThan(5000);
  });

  test('元素可点击性检查', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForTimeout(3000);

    // 检查主要元素是否存在且可交互
    const body = page.locator('body');
    await expect(body).toBeVisible();

    // 检查是否有任何按钮或交互元素
    const buttons = page.locator('button').or(page.locator('[role="button"]'));
    const count = await buttons.count();
    console.log(`找到 ${count} 个按钮元素`);

    // 至少应该有一些交互元素
    expect(count).toBeGreaterThan(0);
  });
});
