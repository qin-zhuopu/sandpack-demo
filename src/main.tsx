import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// 根据路径渲染不同组件
const path = window.location.pathname;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App route={path} />
  </StrictMode>,
)
