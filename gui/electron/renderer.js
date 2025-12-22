document.getElementById('startMine').addEventListener('click', async () => {
  const host = document.getElementById('daemonHost').value || 'localhost';
  const port = document.getElementById('daemonPort').value || '48081';
  const minerAddr = document.getElementById('minerAddr').value || '';
  const threads = parseInt(document.getElementById('threads').value || '1', 10);
  if (!minerAddr) {
    document.getElementById('daemonStatus').innerText = 'Enter a miner address to receive rewards.';
    return;
  }
  document.getElementById('daemonStatus').innerText = 'Starting mining...';
  try {
    let res;
    if (window.duckApi && window.duckApi.daemonRpc) {
      res = await window.duckApi.daemonRpc(host, port, 'start_mining', { miner_address: minerAddr, threads_count: threads });
    } else {
      // Browser fallback via local proxy
      res = await fetch('/daemon_rpc', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ jsonrpc: '2.0', id: '0', method: 'start_mining', params: { miner_address: minerAddr, threads_count: threads } }) });
      res = await res.json();
    }
    document.getElementById('daemonStatus').innerText = JSON.stringify(res);
  } catch (e) {
    document.getElementById('daemonStatus').innerText = 'Error: ' + e.message;
  }
});

document.getElementById('stopMine').addEventListener('click', async () => {
  const host = document.getElementById('daemonHost').value || 'localhost';
  const port = document.getElementById('daemonPort').value || '48081';
  document.getElementById('daemonStatus').innerText = 'Stopping mining...';
  try {
    let res;
    if (window.duckApi && window.duckApi.daemonRpc) {
      res = await window.duckApi.daemonRpc(host, port, 'stop_mining', {});
    } else {
      res = await fetch('/daemon_rpc', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ jsonrpc: '2.0', id: '0', method: 'stop_mining', params: {} }) });
      res = await res.json();
    }
    document.getElementById('daemonStatus').innerText = JSON.stringify(res);
  } catch (e) {
    document.getElementById('daemonStatus').innerText = 'Error: ' + e.message;
  }
});

// Simple wallet balance query via wallet-rpc
document.getElementById('getBalance').addEventListener('click', async () => {
  const host = document.getElementById('walletHost').value || 'localhost';
  const port = document.getElementById('walletPort').value || '48082';
  document.getElementById('walletStatus').innerText = 'Querying balance...';
  try {
    let res;
    if (window.duckApi && window.duckApi.walletRpc) {
      res = await window.duckApi.walletRpc(host, port, 'get_balance', {});
      document.getElementById('walletStatus').innerText = JSON.stringify(res.result || res);
    } else {
      res = await fetch('/wallet_rpc', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ jsonrpc: '2.0', id: '0', method: 'get_balance', params: {} }) });
      res = await res.json();
      document.getElementById('walletStatus').innerText = JSON.stringify(res.result || res);
    }
  } catch (e) {
    document.getElementById('walletStatus').innerText = 'Error: ' + e.message;
  }
});
