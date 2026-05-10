import { useState, useEffect, useCallback } from 'react';
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
} from '@codesandbox/sandpack-react';

interface LivePreviewProps {
  bundlerURL?: string;
}

// 默认组件
const DEFAULT_COMPONENT = `import React from 'react';

export default function LiveComponent() {
  const [count, setCount] = React.useState(0);

  return (
    <div style={{
      padding: '20px',
      fontFamily: 'system-ui',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      borderRadius: '12px',
      textAlign: 'center',
      minHeight: '200px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px'
    }}>
      <h2 style={{ margin: 0 }}>Live Preview! 🔴</h2>
      <p>编辑 user-components/LiveComponent.tsx 文件</p>
      <p>保存后预览会自动更新</p>
      <button
        onClick={() => setCount(c => c + 1)}
        style={{
          padding: '10px 24px',
          fontSize: '16px',
          borderRadius: '8px',
          border: 'none',
          background: 'white',
          color: '#667eea',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        Count: {count}
      </button>
    </div>
  );
}
`;

export function LivePreview({ bundlerURL }: LivePreviewProps) {
  const [code, setCode] = useState(DEFAULT_COMPONENT);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 获取文件内容
  const fetchFile = useCallback(async () => {
    try {
      const response = await fetch('/api/file?path=LiveComponent.tsx');
      if (response.ok) {
        const text = await response.text();
        if (text) {
          setCode(text);
          setLastUpdate(new Date());
        }
      }
    } catch (err) {
      console.log('使用默认代码');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 初始加载
  useEffect(() => {
    fetchFile();
  }, [fetchFile]);

  // SSE 连接获取实时更新
  useEffect(() => {
    const eventSource = new EventSource('/api/events');

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'update' && data.path === 'LiveComponent.tsx') {
          console.log('📝 文件已更新，重新获取...');
          fetchFile();
        }
      } catch (err) {
        // 忽略解析错误
      }
    };

    return () => {
      eventSource.close();
    };
  }, [fetchFile]);

  // 保存代码
  const handleCodeUpdate = async (newCode: string) => {
    setCode(newCode);
    try {
      const response = await fetch('/api/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: 'LiveComponent.tsx', code: newCode }),
      });
      if (response.ok) {
        setLastUpdate(new Date());
      }
    } catch (err) {
      console.error('保存失败:', err);
    }
  };

  // 构建完整的 App 代码
  const appCode = `import React from 'react';
import { createRoot } from 'react-dom/client';

${code}

const root = createRoot(document.getElementById('root'));
root.render(React.createElement(LiveComponent));
`;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header data-testid="live-header" style={{
        padding: '12px 20px',
        background: '#1a1a1a',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #333'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <a href="/" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>← 返回</a>
          <h2 data-testid="live-title" style={{ margin: 0 }}>🔴 Live Preview</h2>
          <span data-testid="live-file-path" style={{ fontSize: '12px', opacity: 0.7 }}>
            文件: user-components/LiveComponent.tsx
          </span>
        </div>
        <div data-testid="live-update-time" style={{ fontSize: '12px', opacity: 0.7 }}>
          {lastUpdate && `更新: ${lastUpdate.toLocaleTimeString()}`}
          {isLoading && ' (加载中...)'}
        </div>
      </header>

      <div style={{ flex: 1 }}>
        <SandpackProvider
          template="react"
          theme="dark"
          files={{
            '/App.tsx': {
              code: appCode,
            },
          }}
          options={{
            bundlerURL,
            autorun: true,
            recompileMode: 'immediate',
          }}
        >
          <SandpackLayout>
            <div data-testid="live-code-editor-wrapper">
              <SandpackCodeEditor
                customStyle={{
                  height: '100%',
                  fontSize: '14px',
                }}
                initCode={code}
                onCodeUpdate={handleCodeUpdate}
              />
            </div>
            <div data-testid="live-preview-wrapper">
              <SandpackPreview
                showOpenInCodeSandbox={false}
                showRefreshButton={false}
                showSandpackErrorOverlay
                customStyle={{ height: '100%' }}
              />
            </div>
          </SandpackLayout>
        </SandpackProvider>
      </div>
    </div>
  );
}
