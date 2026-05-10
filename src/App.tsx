import { SandpackDemo } from './components/SandpackDemo';
import { LivePreview } from './components/LivePreview';

interface AppProps {
  route?: string;
}

// Read bundler URL from environment variable or use default
const bundlerURL = import.meta.env.VITE_SANDBACK_BUNDLER_URL;

function App({ route = window.location.pathname }: AppProps) {
  // 简单路由
  if (route === '/live' || route === '/live/') {
    return <LivePreview bundlerURL={bundlerURL} />;
  }

  return <SandpackDemo bundlerURL={bundlerURL} />;
}

export default App;
