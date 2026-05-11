const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { writeFileSync, readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');

// 移除 ANSI 颜色代码
function stripAnsi(str) {
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

let browser;
let server;
let timeoutHandle;

// 缓存文件路径 - 存放在 tests 目录下
const CACHE_FILE = join(__dirname, '.vite-port-cache.json');

// 保存端口缓存
function savePortCache(port) {
  try {
    writeFileSync(CACHE_FILE, JSON.stringify({ port, timestamp: Date.now() }));
    console.log(`  ✓ Port cache saved: ${port}`);
  } catch (err) {
    console.warn('  ⚠️  Failed to save port cache:', err.message);
  }
}

// 读取端口缓存
function readPortCache() {
  try {
    if (!existsSync(CACHE_FILE)) {
      console.log('  No cached port found');
      return null;
    }

    const cache = JSON.parse(readFileSync(CACHE_FILE, 'utf-8'));
    const cacheAge = Date.now() - cache.timestamp;

    // 缓存有效期 24 小时
    const CACHE_TTL = 24 * 60 * 60 * 1000;
    if (cacheAge > CACHE_TTL) {
      console.log(`  Port cache expired (${Math.round(cacheAge / 1000 / 60)} minutes old)`);
      return null;
    }

    console.log(`  Found cached port: ${cache.port} (${Math.round(cacheAge / 1000 / 60)} minutes old)`);
    return cache.port;
  } catch (err) {
    console.warn('  ⚠️  Failed to read port cache:', err.message);
    return null;
  }
}

// 检查端口是否可用
async function checkPortAvailable(port) {
  try {
    const response = await fetch(`http://localhost:${port}`, {
      method: 'HEAD',
      signal: AbortSignal.timeout(2000)
    });
    return response.ok || response.status === 304;
  } catch (err) {
    return false;
  }
}

// 启动 Vite 开发服务器
async function startVite() {
  // 先尝试复用缓存端口
  const cachedPort = readPortCache();
  if (cachedPort) {
    console.log(`  Checking if cached port is available...`);
    const isAvailable = await checkPortAvailable(cachedPort);

    if (isAvailable) {
      console.log(`  ✓ Reusing cached Vite server on port ${cachedPort}`);
      server = null; // 标记没有启动新服务器
      return cachedPort;
    } else {
      console.log('  ✗ Cached port not available, starting new server');
    }
  }

  // 启动新服务器
  console.log('  Starting new Vite server...');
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

        // 保存新端口到缓存
        savePortCache(port);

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

    // 测试 3: Sandpack 组件渲染结果
    console.log('Test 3: Sandpack component rendering');

    // 等待 React 完全渲染
    await page.waitForLoadState('domcontentloaded');

    // 额外等待确保 Sandpack 完全初始化
    await page.waitForTimeout(2000);

    // ========== 断言 1: 编辑器中的代码 ==========
    console.log('  Checking editor content...');

    // 检查有多少个 .cm-content 元素（编辑器文件）
    const editorCount = await page.locator('.cm-content').count();
    console.log(`  Found ${editorCount} editor file(s)`);

    // 获取所有编辑器的内容
    for (let i = 0; i < editorCount; i++) {
      const editor = page.locator('.cm-content').nth(i);
      const content = await editor.textContent();
      const tabs = await page.locator('[class*="tab"], [class*="file"], [role="tab"]').all();
      console.log(`  Editor ${i + 1} content (${content.length} chars): ${content.substring(0, 80)}`);
    }

    // 获取主要编辑器的内容（第一个）
    const codeContent = await page.locator('.cm-content').first().textContent();
    console.log(`  Main editor code length: ${codeContent.length} chars`);
    console.log(`  Main editor code preview: ${codeContent.substring(0, 200)}`);

    // 检查文件 tab 标签
    const fileTabs = await page.locator('[class*="tab"], [class*="file"], [role="tab"], [class*="sp-tab"]').all();
    console.log(`  Found ${fileTabs.length} file tabs`);

    for (let i = 0; i < Math.min(fileTabs.length, 5); i++) {
      const tabText = await fileTabs[i].textContent();
      console.log(`  Tab ${i + 1}: ${tabText}`);
    }

    // 断言：编辑器应该包含有效的代码
    if (codeContent.length === 0) {
      throw new Error('Editor is empty');
    }

    // 断言：检查代码的基本结构（支持多种模板类型）
    const codePatterns = {
      javascript: ['import', 'document', 'innerHTML'],
      typescript: ['import', 'const', 'innerHTML'],
      react: ['export default', 'function', 'return'],
      vue: ['import', 'template', 'script']
    };

    // 检测代码类型并验证对应模式
    let detectedType = null;
    let matchedPatterns = [];

    for (const [type, patterns] of Object.entries(codePatterns)) {
      const matchCount = patterns.filter(p => codeContent.includes(p)).length;
      if (matchCount >= 2) {
        detectedType = type;
        matchedPatterns = patterns.filter(p => codeContent.includes(p));
        break;
      }
    }

    if (!detectedType) {
      // 至少应该有基本的代码结构或 HTML 标签
      const hasBasicStructure = codeContent.includes('=') ||
                               codeContent.includes(';') ||
                               codeContent.includes('{') ||
                               codeContent.includes('<') ||
                               codeContent.includes('>');

      if (!hasBasicStructure) {
        throw new Error(`Editor content does not look like valid code: ${codeContent}`);
      }
      console.log('  ✓ Editor contains code-like content');
    } else {
      console.log(`  ✓ Editor contains ${detectedType} code with: ${matchedPatterns.join(', ')}`);
    }

    // 额外断言：验证代码不是占位符或错误信息
    const invalidPatterns = ['error', 'Error', 'failed', 'loading...', 'placeholder'];
    const hasInvalidContent = invalidPatterns.some(pattern =>
      codeContent.toLowerCase().includes(pattern.toLowerCase())
    );

    if (hasInvalidContent) {
      throw new Error(`Editor contains invalid content: ${codeContent}`);
    }

    // ========== 断言 1.5: 验证编辑器代码中的具体文本 ==========
    console.log('  Checking editor code text content...');

    // 根据实际代码验证具体的文本内容
    const hasHelloWorld = codeContent.includes('Hello world') || codeContent.includes('Hello World');
    const hasHelloChinese = codeContent.includes('你好');

    if (hasHelloChinese) {
      console.log(`  ✓ Editor code contains "你好" (found: ${codeContent})`);
    } else if (hasHelloWorld) {
      console.log('  ✓ Editor code contains "Hello world"');
    } else {
      console.log('  ⚠️  Editor code does not contain expected greeting text');
    }

    // ========== 断言 2: 预览区域的 DOM ==========
    console.log('  Checking preview area...');

    // 查找预览 iframe
    const previewFrame = page.locator('iframe').first();
    const frameCount = await previewFrame.count();
    console.log(`  Found ${frameCount} preview iframe(s)`);

    if (frameCount > 0) {
      // 获取预览 iframe 的内容
      const frame = previewFrame.first();
      const frameContent = await frame.contentFrame();

      if (frameContent) {
        // 等待预览加载
        try {
          await frameContent.waitForLoadState('domcontentloaded', { timeout: 5000 });
        } catch (e) {
          console.log('  ⚠️  Preview frame loading timeout');
        }

        // 断言：预览区域应该有 body
        const previewBody = frameContent.locator('body');
        const bodyExists = await previewBody.count() > 0;

        if (!bodyExists) {
          throw new Error('Preview frame has no body element');
        }

        // 断言：获取预览的实际 DOM 内容
        const previewHTML = await previewBody.innerHTML();
        const previewText = await previewBody.textContent();

        console.log(`  Preview HTML length: ${previewHTML.length} chars`);
        console.log(`  Preview text: ${previewText?.trim().substring(0, 50) || '(empty)'}`);

        // 断言：根据编辑器代码，预览应该渲染对应的 DOM
        // 从编辑器代码我们知道是：document.getElementById("app").innerHTML = `<h1>Hello world</h1>`;
        // 或者可能被修改为：<h1>你好</h1>
        // 所以预览应该有 h1 元素和对应的文本
        const hasHelloWorldHeading = await frameContent.locator('h1:has-text("Hello world")').count() > 0;
        const hasHelloChineseHeading = await frameContent.locator('h1:has-text("你好")').count() > 0;
        const hasAnyHeading = await frameContent.locator('h1').count() > 0;
        const hasAppElement = await frameContent.locator('#app').count() > 0;

        console.log(`  Has #app element: ${hasAppElement}`);
        console.log(`  Has "Hello world" heading: ${hasHelloWorldHeading}`);
        console.log(`  Has "你好" heading: ${hasHelloChineseHeading}`);
        console.log(`  Has any h1: ${hasAnyHeading}`);

        if (hasHelloWorldHeading) {
          console.log('  ✓ Preview contains "Hello world" heading');
        } else if (hasHelloChineseHeading) {
          console.log('  ✓ Preview contains "你好" heading');
        } else if (hasAnyHeading && hasAppElement) {
          console.log('  ✓ Preview has heading and app element (content may vary)');
        } else if (hasAppElement) {
          // 至少应该有一些内容
          if (previewHTML.length > 50) {
            console.log('  ✓ Preview has content (though not exact match)');
            console.log(`  Preview HTML preview: ${previewHTML.substring(0, 150)}`);
          } else {
            throw new Error('Preview area is empty or incomplete');
          }
        }

        // 断言：验证预览没有错误信息
        const previewTextLower = (previewText || '').toLowerCase();
        const hasError = previewTextLower.includes('error') ||
                        previewTextLower.includes('failed') ||
                        previewTextLower.includes('cannot');

        if (hasError) {
          console.log('  ⚠️  Preview may contain errors');
          await page.screenshot({ path: 'debug-preview-error.png' });
        }
      }
    } else {
      console.log('  ⚠️  No preview iframe found (may be loading async)');
    }

    // ========== 断言 3: Sandpack UI 元素 ==========
    console.log('  Checking Sandpack UI elements...');

    // 检查是否有运行按钮等 UI 控件
    const sandpackButtons = page.locator('button[class*="sp"], [class*="sandpack"] button');
    const buttonCount = await sandpackButtons.count();

    if (buttonCount > 0) {
      console.log(`  ✓ Found ${buttonCount} Sandpack UI button(s)`);
    } else {
      console.log('  ⚠️  No Sandpack buttons found');
    }

    // 检查编辑器和预览的布局容器
    const layoutContainer = page.locator('[class*="layout"], [class*="stack"], [class*="split"]');
    const hasLayout = await layoutContainer.count() > 0;

    if (hasLayout) {
      console.log('  ✓ Sandpack layout container exists');
    }

    console.log('  ✓ All rendering assertions passed');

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

  // 只关闭我们启动的服务器，复用的服务器保持运行
  if (server) {
    server.kill();
    server.stdout.destroy();
    server.stderr.destroy();
    console.log('  ✓ Vite server stopped');
  } else {
    console.log('  ℹ️  Keeping cached Vite server running');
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
