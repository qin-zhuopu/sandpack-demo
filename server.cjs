const express = require('express');
const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');

const app = express();
const PORT = 3001;
const WATCH_DIR = path.join(__dirname, 'user-components');

// 解析 JSON
app.use(express.json());

// 确保目录存在
if (!fs.existsSync(WATCH_DIR)) {
  fs.mkdirSync(WATCH_DIR, { recursive: true });
}

// WebSocket 客户端集合
const clients = new Set();

// SSE 端点 - 推送文件更新
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const clientId = Date.now();
  clients.add({ id: clientId, res });

  req.on('close', () => {
    clients.delete(clientId);
  });

  // 发送初始连接确认
  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);
});

// 获取文件内容
app.get('/api/file', (req, res) => {
  const filePath = req.query.path;
  if (!filePath) {
    return res.status(400).send('Missing path');
  }

  // 安全检查：防止路径遍历
  const safePath = path.basename(filePath);
  const fullPath = path.join(WATCH_DIR, safePath);

  if (!fs.existsSync(fullPath)) {
    return res.status(404).send('File not found');
  }

  const content = fs.readFileSync(fullPath, 'utf-8');
  res.send(content);
});

// 保存文件
app.post('/api/file', (req, res) => {
  const { path: filePath, code } = req.body;
  if (!filePath || !code) {
    return res.status(400).send('Missing path or code');
  }

  // 安全检查
  const safePath = path.basename(filePath);
  const fullPath = path.join(WATCH_DIR, safePath);

  fs.writeFileSync(fullPath, code, 'utf-8');
  res.json({ success: true, path: safePath });

  // 通知所有客户端
  const message = JSON.stringify({ type: 'update', path: safePath });
  clients.forEach(client => {
    try {
      client.res.write(`data: ${message}\n\n`);
    } catch (err) {
      clients.delete(client);
    }
  });
});

// 列出所有组件
app.get('/api/components', (req, res) => {
  const files = fs.readdirSync(WATCH_DIR)
    .filter(f => f.endsWith('.tsx') || f.endsWith('.jsx'))
    .map(f => ({
      name: f,
      content: fs.readFileSync(path.join(WATCH_DIR, f), 'utf-8')
    }));
  res.json(files);
});

// 创建默认组件
const defaultComponentPath = path.join(WATCH_DIR, 'LiveComponent.tsx');
if (!fs.existsSync(defaultComponentPath)) {
  fs.writeFileSync(defaultComponentPath, `import React from 'react';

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
`);
}

// 监听文件变化
const watcher = chokidar.watch(WATCH_DIR, {
  ignored: /(^|[\/\\])\../, // 忽略隐藏文件
  persistent: true
});

watcher.on('change', (filePath) => {
  const fileName = path.basename(filePath);
  console.log(`📝 文件已更新: ${fileName}`);

  // 通过 SSE 通知所有客户端
  const message = JSON.stringify({ type: 'update', path: fileName });
  clients.forEach(client => {
    try {
      client.res.write(`data: ${message}\n\n`);
    } catch (err) {
      clients.delete(client);
    }
  });
});

watcher.on('ready', () => {
  console.log('👀 正在监听文件变化:', WATCH_DIR);
});

app.listen(PORT, () => {
  console.log(`🚀 API 服务器运行在 http://localhost:${PORT}`);
  console.log(`📁 监听目录: ${WATCH_DIR}`);
});
