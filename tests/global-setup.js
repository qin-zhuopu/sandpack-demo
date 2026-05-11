module.exports = async config => {
  console.log('\n🔍 Pre-flight checks...');

  // 检查 CDP 端口
  try {
    const cdpRes = await fetch('http://localhost:9223/json/version');
    if (!cdpRes.ok) throw new Error('CDP port 9223 not responding');
    const cdpData = await cdpRes.json();
    process.env.CDP_WS_URL = cdpData.webSocketDebuggerUrl;
    console.log('  ✓ CDP available:', cdpData.webSocketDebuggerUrl);
  } catch (err) {
    console.error('  ✗ CDP check failed:', err.message);
    console.error('  Please start Chrome with: --remote-debugging-port=9223');
    process.exit(1);
  }

  // 等待 webServer 启动并检查
  const maxRetries = 30;
  const delay = 1000;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const wsPort = config.webServer?.port;
      const wsUrl = `http://localhost:${wsPort}`;
      const webRes = await fetch(wsUrl);
      if (webRes.ok) {
        console.log(`  ✓ WebServer available: ${wsUrl}`);
        process.env.WEB_SERVER_URL = wsUrl;
        return;
      }
    } catch (err) {
      if (i < maxRetries - 1) {
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }

  console.error('  ✗ WebServer check failed: timeout');
  process.exit(1);
};
