const { contextBridge } = require('electron');

async function proxyRpc(host, port, method, params) {
  const url = `http://${host}:${port}/json_rpc`;
  const body = { jsonrpc: '2.0', id: '0', method, params };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

contextBridge.exposeInMainWorld('duckApi', {
  daemonRpc: (host, port, method, params) => proxyRpc(host, port, method, params),
  walletRpc: (host, port, method, params) => proxyRpc(host, port, method, params)
});
