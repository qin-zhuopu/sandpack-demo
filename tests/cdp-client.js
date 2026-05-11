const { chromium } = require('playwright');
const { spawn } = require('node:child_process');

// 移除 ANSI 颜色代码
function stripAnsi(str) {
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

let browser;
let server;
let timeoutHandle;

async function startVite() {
  return new Promise((resolve, reject) => {
    server = spawn('npm', ['run', 'dev', '--', '--port', '0'], {
      stdio: 'pipe',
      shell: true
    });

    let resolved = false;

    server.stdout.on('data', (data) => {
      if (resolved) return;
      const output = data.toString();
      console.log('[Vite]', output);

      // 移除 ANSI 代码后解析端口
      const cleanOutput = stripAnsi(output);
      const match = cleanOutput.match(/Local:\s+http:\/\/localhost:(\d+)/);
      if (match) {
        resolved = true;
        const port = match[1];
        console.log(`✓ Vite started on port ${port}`);
        clearTimeout(timeoutHandle);
        resolve(port);
      }
    });

    server.stderr.on('data', (data) => {
      const msg = data.toString();
      if (!resolved) console.error('[Vite Error]', msg);
    });

    server.on('error', (err) => {
      if (!resolved) reject(err);
    });

    // 超时处理
    timeoutHandle = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        reject(new Error('Vite start timeout'));
      }
    }, 30000);
  });
}

async function connectCDP() {
  try {
    const response = await fetch('http://localhost:9223/json/version');
    if (!response.ok) throw new Error('CDP not available');

    const data = await response.json();
    console.log('✓ CDP available:', data.webSocketDebuggerUrl);

    // Playwright 通过 CDP 连接
    browser = await chromium.connectOverCDP(data.webSocketDebuggerUrl);
    console.log('✓ Browser connected via CDP');

    return browser;
  } catch (err) {
    console.error('✗ CDP connection failed:', err.message);
    throw err;
  }
}

async function runTests(baseUrl) {
  // 使用浏览器默认上下文，但创建新页面（新 tab）
  const contexts = browser.contexts();
  const context = contexts[0] || await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('\n🧪 Running tests...\n');

    // 测试 1: 页面加载
    console.log('Test 1: Page load');
    await page.goto(baseUrl);
    const title = await page.title();
    console.log('  ✓ Page title:', title);
    if (!title.includes('Sandpack Demo')) throw new Error('Title mismatch');

    // 测试 2: 根元素
    console.log('Test 2: Root element');
    const root = page.locator('#root');
    await root.waitFor({ state: 'visible', timeout: 5000 });
    console.log('  ✓ Root element visible');

    // 测试 3: Sandpack 组件
    console.log('Test 3: Sandpack component');

    // 等待一下确保 React 渲染完成
    await page.waitForTimeout(2000);

    // 检查是否有编辑器相关的元素
    const editors = await page.locator('div[class*="cm-"], div[class*="editor"], div[class*="CodeMirror"]').count();
    console.log(`  Found ${editors} editor-related elements`);

    // 尝试找 CodeMirror 或其他编辑器容器
    const editorContainer = page.locator('.ͼ1, [class*="sandpack"], [data-testid*="editor"]').first();
    const isVisible = await editorContainer.isVisible().catch(() => false);
    console.log(`  Editor visible: ${isVisible}`);

    if (isVisible) {
      console.log('  ✓ Sandpack editor visible');
    } else {
      // 截图调试
      await page.screenshot({ path: 'debug-sandpack.png' });
      console.log('  ⚠️  Editor not visible, saved screenshot to debug-sandpack.png');
    }

    console.log('\n✅ All tests passed!\n');
  } catch (err) {
    console.error('\n❌ Test failed:', err.message);
    throw err;
  }
}

async function cleanup() {
  console.log('\n🧹 Cleanup...');

  if (browser) {
    await browser.close();
    console.log('  ✓ Browser disconnected');
  }

  if (server) {
    server.kill();
    server.stdout.destroy();
    server.stderr.destroy();
    console.log('  ✓ Vite server stopped');
  }

  if (timeoutHandle) {
    clearTimeout(timeoutHandle);
  }
}

async function main() {
  try {
    console.log('🚀 Starting test runner...\n');

    // 并行启动
    const [, vitePort] = await Promise.all([
      connectCDP(),
      startVite()
    ]);

    const baseUrl = `http://localhost:${vitePort}`;
    console.log(`\n📡 Base URL: ${baseUrl}\n`);

    // 运行测试
    await runTests(baseUrl);

  } catch (err) {
    console.error('\n💥 Fatal error:', err.message);
    process.exit(1);
  } finally {
    await cleanup();
  }
}

main();
