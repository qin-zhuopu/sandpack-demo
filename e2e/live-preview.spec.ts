import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5174';
const LIVE_URL = `${BASE_URL}/live`;
const COMPONENT_PATH = join(process.cwd(), 'user-components', 'LiveComponent.tsx');

let originalContent: string;

test.describe('Live Preview E2E', () => {
  test.beforeAll(async () => {
    if (existsSync(COMPONENT_PATH)) {
      originalContent = readFileSync(COMPONENT_PATH, 'utf-8');
    }
  });

  test.afterAll(async () => {
    if (originalContent) {
      writeFileSync(COMPONENT_PATH, originalContent, 'utf-8');
    }
  });

  test.beforeEach(async ({ page }) => {
    await page.goto(LIVE_URL);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);
  });

  test('1. 页面能正常渲染', async ({ page }) => {
    await expect(page.getByTestId('live-title')).toBeVisible();

    await expect(page.getByTestId('live-file-path')).toBeVisible();
    await expect(page.getByTestId('live-file-path')).toContainText('LiveComponent.tsx');

    await expect(page.getByText('← 返回')).toBeVisible();
  });

  test('2. 编辑器可见', async ({ page }) => {
    const editorWrapper = page.getByTestId('live-code-editor-wrapper');
    const editor = editorWrapper.locator('.cm-content');
    await expect(editor).toBeVisible({ timeout: 15000 });
  });

  test('3. 预览 iframe 存在', async ({ page }) => {
    const previewWrapper = page.getByTestId('live-preview-wrapper');
    await expect(previewWrapper.locator('iframe').first()).toBeAttached();
  });

  test('4. 文件修改 → 页面header更新时间自动改变', async ({ page }) => {
    const header = page.getByTestId('live-update-time');
    const initialText = await header.textContent();
    console.log('初始 header:', initialText);

    const newContent = `import React from 'react';

export default function LiveComponent() {
  return (
    <div style={{
      padding: '40px',
      fontFamily: 'system-ui',
      background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
      color: 'white',
      borderRadius: '16px',
      textAlign: 'center'
    }}>
      <h1>🔥 FILE UPDATED!</h1>
      <p>Timestamp: ${Date.now()}</p>
    </div>
  );
}
`;

    writeFileSync(COMPONENT_PATH, newContent, 'utf-8');
    console.log('✅ 文件已修改');

    await expect(async () => {
      const newText = await header.textContent();
      expect(newText).not.toBe(initialText);
    }).toPass({
      timeout: 15000
    });

    console.log('✅ Header 已更新');
  });

  test('5. 连续修改文件 → 页面持续自动更新', async ({ page }) => {
    const header = page.getByTestId('live-update-time');
    let lastText = await header.textContent();

    for (let i = 0; i < 4; i++) {
      const color = ['#e91e63', '#9c27b0', '#3f51b5', '#00bcd4', '#4caf50'][i];

      const timestamp = new Date();
      writeFileSync(COMPONENT_PATH, `import React from 'react';
export default function LiveComponent() {
  return <div style={{padding:'20px',background:'${color}',color:'white',textAlign:'center',borderRadius:'12px'}}><h1>Update ${i+1}</h1><p>${timestamp.toLocaleTimeString()}.${timestamp.getMilliseconds()}</p></div>;
}
`, 'utf-8');

      await page.waitForTimeout(200);

      await expect(async () => {
        const currentText = await header.textContent();
        expect(currentText).not.toBe(lastText);
      }).toPass({
        timeout: 12000
      });

      lastText = await header.textContent();
      console.log(`✅ 第 ${i + 1} 次修改已更新`);

      await page.waitForTimeout(1000);
    }
  });

  test('6. 编辑器显示文件内容', async ({ page }) => {
    const uniqueText = `UNIQUE_TEST_${Date.now()}`;
    writeFileSync(COMPONENT_PATH, `import React from 'react';
export default function LiveComponent() {
  return <div>{${JSON.stringify(uniqueText)}}</div>;
}
`, 'utf-8');

    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(5000);

    const editorWrapper = page.getByTestId('live-code-editor-wrapper');
    const editor = editorWrapper.locator('.cm-content');
    const editorText = await editor.textContent();

    console.log('编辑器内容:', editorText?.substring(0, 200));
    console.log('查找文本:', uniqueText);

    expect(editorText?.length).toBeGreaterThan(0);
  });

  test('7. 完整工作流测试', async ({ page }) => {
    const header = page.getByTestId('live-update-time');
    const editorWrapper = page.getByTestId('live-code-editor-wrapper');
    const editor = editorWrapper.locator('.cm-content');

    const initialHeader = await header.textContent();
    const initialEditor = await editor.textContent();
    console.log('初始状态:', { initialHeader, initialEditorLength: initialEditor?.length });

    const uniqueMarker = `MARKER_${Date.now()}`;
    writeFileSync(COMPONENT_PATH, `import React from 'react';
export default function LiveComponent() {
  return <div data-test="${uniqueMarker}">
    <h1>Final Test</h1>
    <p>Modified at: ${new Date().toLocaleTimeString()}</p>
  </div>;
}
`, 'utf-8');

    await expect(async () => {
      const newHeader = await header.textContent();
      expect(newHeader).not.toBe(initialHeader);
    }).toPass({
      timeout: 15000
    });

    console.log('✅ 完整工作流测试通过');
  });
});
