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
    const res = await window.duckApi.daemonRpc(host, port, 'start_mining', { miner_address: minerAddr, threads_count: threads });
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
    const res = await window.duckApi.daemonRpc(host, port, 'stop_mining', {});
    document.getElementById('daemonStatus').innerText = JSON.stringify(res);
  } catch (e) {
    document.getElementById('daemonStatus').innerText = 'Error: ' + e.message;
  }
});

// Simple wallet balance query via wallet-rpc
document.getElementById('getBalance').addEventListener('click', async () => {
  const host = document.getElementById('walletHost').value || 'localhost';
  const port = document.getElementById('walletPort').value || '48081';
  document.getElementById('walletStatus').innerText = 'Querying balance...';
  try {
    const res = await window.duckApi.walletRpc(host, port, 'get_balance', {});
    document.getElementById('walletStatus').innerText = JSON.stringify(res.result || res);
  } catch (e) {
    document.getElementById('walletStatus').innerText = 'Error: ' + e.message;
  }
});
