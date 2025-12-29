const { contextBridge } = require('electron');

function validateHost(host) {
  if (!host) return false;
  // Allow localhost and 127.0.0.1 by default, but warn for other hosts
  const localMatch = /^(localhost|127(?:\.\d{1,3}){3}|\[::1\]|::1)$/i;
  return localMatch.test(host);
}

async function proxyRpc(host, port, method, params, timeoutMs = 10000) {
  try {
    if (typeof host !== 'string' || typeof port === 'undefined') {
      throw new Error('Invalid host or port');
    }
    if (!validateHost(host)) {
      console.warn(`[preload] RPC host '${host}' is not localhost; ensure you trust this endpoint`);
    }
    const url = `http://${host}:${port}/json_rpc`;
    const body = { jsonrpc: '2.0', id: '0', method, params };

    const controller = new AbortController();
    const to = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    clearTimeout(to);
    const json = await res.json();
    return json;
  } catch (e) {
    console.error('[preload] proxyRpc error', e);
    return { error: e.message || String(e) };
  }
}

contextBridge.exposeInMainWorld('duckApi', {
  daemonRpc: (host = '127.0.0.1', port = '48081', method = '', params = {}) => proxyRpc(host, port, method, params),
  walletRpc: (host = '127.0.0.1', port = '48082', method = '', params = {}) => proxyRpc(host, port, method, params),
  ping: () => ({ ok: true, timestamp: Date.now() })
});
