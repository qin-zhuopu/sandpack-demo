import { useState, useEffect, useCallback } from 'react';
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
} from '@codesandbox/sandpack-react';

interface LivePreviewProps {
  bundlerURL?: string;
  watchPath?: string;  // 要监听的文件路径
}

// 默认组件模板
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
      <h2 style={{ margin: 0 }}>Live Preview! 🚀</h2>
      <p>编辑下方的代码，预览会实时更新</p>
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

export function LivePreview({ bundlerURL, watchPath = './LiveComponent.tsx' }: LivePreviewProps) {
  const [code, setCode] = useState(DEFAULT_COMPONENT);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // 从服务器获取文件内容
  const fetchFile = useCallback(async () => {
    try {
      const response = await fetch(`/api/file?path=${encodeURIComponent(watchPath)}`);
      if (response.ok) {
        const text = await response.text();
        if (text) {
          setCode(text);
          setLastUpdate(new Date());
        }
      }
    } catch (err) {
      console.log('使用默认代码');
    }
  }, [watchPath]);

  // 初始加载
  useEffect(() => {
    fetchFile();
  }, [fetchFile]);

  // 轮询文件更新
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/file?path=${encodeURIComponent(watchPath)}&t=${Date.now()}`);
        if (response.ok) {
          const text = await response.text();
          if (text && text !== code) {
            setCode(text);
            setLastUpdate(new Date());
          }
        }
      } catch (err) {
        // 忽略错误
      }
    }, 1000); // 每秒检查一次

    return () => clearInterval(interval);
  }, [watchPath, code]);

  // 保存代码到服务器
  const saveCode = async (newCode: string) => {
    setCode(newCode);
    try {
      const response = await fetch('/api/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: watchPath, code: newCode }),
      });
      if (response.ok) {
        setLastUpdate(new Date());
      }
    } catch (err) {
      console.error('保存失败:', err);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        padding: '12px 20px',
        background: '#1a1a1a',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #333'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ margin: 0 }}>🔴 Live Preview</h2>
          <span style={{ fontSize: '12px', opacity: 0.7 }}>
            文件: {watchPath}
          </span>
        </div>
        <div style={{ fontSize: '12px', opacity: 0.7 }}>
          {lastUpdate && `更新: ${lastUpdate.toLocaleTimeString()}`}
        </div>
      </header>

      <div style={{ flex: 1 }}>
        <SandpackProvider
          template="react"
          theme="dark"
          files={{
            '/App.tsx': {
              code: `import React from 'react';
import { createRoot } from 'react-dom/client';
${code}

const root = createRoot(document.getElementById('root'));
root.render(React.createElement(LiveComponent));
`,
            },
          }}
          options={{
            bundlerURL,
            autorun: true,
            recompileMode: 'immediate',
          }}
          onMessage={(msg) => {
            if (msg.type === 'initialized') {
              setIsConnected(true);
            }
          }}
        >
          <SandpackLayout>
            <SandpackCodeEditor
              customStyle={{
                height: '100%',
                fontSize: '14px',
              }}
              onCodeUpdate={(newCode) => {
                // 提取组件代码部分
                const match = newCode.match(/export default function[\s\S]+/);
                if (match) {
                  saveCode(match[0]);
                }
              }}
            />
            <SandpackPreview
              showOpenInCodeSandbox={false}
              showRefreshButton={false}
              showSandpackErrorOverlay
              customStyle={{ height: '100%' }}
            />
          </SandpackLayout>
        </SandpackProvider>
      </div>
    </div>
  );
}
