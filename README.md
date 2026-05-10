# Sandpack Demo

一个使用 Sandpack Bundler 的 React 演示项目，展示了如何集成代码编辑器和实时预览功能。

## 功能特性

- 🎨 实时代码编辑和预览
- 🚀 支持本地或在线 Sandpack Bundler
- 📦 开箱即用的 React 模板
- ⚡️ 基于 Vite 构建
- ✅ 完整的单元测试覆盖

## 快速开始

### 使用默认在线 Bundler

```bash
cd ~/repo/sandpack-demo
npm install
npm run dev
```

访问 http://localhost:5173 查看应用。

### 使用本地 Bundler

1. 启动本地 Sandpack Bundler：
```bash
cd ~/repo/github.com/codesandbox/sandpack-bundler
yarn dev
```

2. 启动 Demo 应用：
```bash
cd ~/repo/sandpack-demo
npm run dev
```

Demo 会自动连接到 `http://localhost:1234` 的本地 bundler。

## 运行测试

```bash
# 运行测试
npm test

# 运行测试（单次）
npm run test:run

# 测试覆盖率
npm run test:coverage
```

## 项目结构

```
sandpack-demo/
├── src/
│   ├── components/
│   │   ├── SandpackDemo.tsx      # 主组件
│   │   └── SandpackDemo.test.tsx # 单元测试
│   ├── test/
│   │   └── setup.ts              # 测试配置
│   └── App.tsx
├── package.json
├── vite.config.ts
└── README.md
```

## 配置

通过环境变量 `VITE_SANDBACK_BUNDLER_URL` 指定 bundler 地址：

```bash
# .env
VITE_SANDBACK_BUNDLER_URL=http://localhost:1234
```

## 单元测试覆盖

- ✅ 组件渲染测试
- ✅ Props 传递测试
- ✅ 状态管理测试
- ✅ 子组件渲染测试
- ✅ 加载状态测试
