import { useState } from 'react';
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
} from '@codesandbox/sandpack-react';

interface SandpackDemoProps {
  bundlerURL?: string;
}

const DEFAULT_CODE = `export default function App() {
  const [count, setCount] = React.useState(0);

  return (
    <div style={{
      padding: '40px',
      fontFamily: 'system-ui, sans-serif',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      borderRadius: '15px',
      textAlign: 'center',
      margin: '20px'
    }}>
      <h1>Hello Sandpack! 🚀</h1>
      <p>Click the button to increase counter</p>
      <button
        onClick={() => setCount(c => c + 1)}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          borderRadius: '8px',
          border: 'none',
          background: 'white',
          color: '#667eea',
          cursor: 'pointer',
          marginTop: '10px'
        }}
      >
        Count: {count}
      </button>
    </div>
  );
}`;

export function SandpackDemo({ bundlerURL }: SandpackDemoProps) {
  const [isReady, setIsReady] = useState(false);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header data-testid="demo-header" style={{
        padding: '16px',
        background: '#1a1a1a',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <h2 data-testid="demo-title" style={{ margin: 0 }}>Sandpack Bundler Demo</h2>
          <nav style={{ display: 'flex', gap: '10px' }}>
            <a
              href="/"
              style={{
                padding: '6px 12px',
                background: '#333',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              基础演示
            </a>
            <a
              href="/live"
              style={{
                padding: '6px 12px',
                background: '#e53935',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              🔴 实时预览
            </a>
          </nav>
        </div>
        <div data-testid="demo-bundler-info" style={{ fontSize: '14px', opacity: 0.8 }}>
          Bundler: {bundlerURL || 'default (online)'}
        </div>
      </header>
      <div style={{ flex: 1 }}>
        <SandpackProvider
          template="react"
          theme="dark"
          files={{
            '/App.tsx': {
              code: DEFAULT_CODE,
            },
          }}
          options={{
            bundlerURL,
            externalResources: [
              'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4',
            ],
            recompileMode: 'delayed',
            recompileDelay: 500,
            autorun: true,
          }}
          onMessage={(msg) => {
            if (msg.type === 'initialized') {
              setIsReady(true);
            }
          }}
        >
          <SandpackLayout>
            <div data-testid="code-editor-wrapper">
              <SandpackCodeEditor style={{ height: '100%' }} />
            </div>
            <div data-testid="preview-wrapper">
              <SandpackPreview
                showOpenInCodeSandbox={false}
                showRefreshButton
                showSandpackErrorOverlay
                style={{ height: '100%' }}
              />
            </div>
          </SandpackLayout>
        </SandpackProvider>
      </div>
      {!isReady && (
        <div style={{
          position: 'fixed',
          bottom: '16px',
          right: '16px',
          padding: '12px 20px',
          background: '#ffa726',
          color: 'white',
          borderRadius: '8px',
          fontSize: '14px'
        }}>
          Loading bundler...
        </div>
      )}
    </div>
  );
}
