console.log('[renderer] script loaded');

// --- Tabs: switch and persist last active tab ---
function switchTab(name) {
  const tabs = document.querySelectorAll('.tab');
  const contents = document.querySelectorAll('.tab-content');
  tabs.forEach(t => {
    const isActive = t.dataset.tab === name;
    t.classList.toggle('active', isActive);
    t.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  contents.forEach(c => {
    c.classList.toggle('active', c.dataset.tab === name);
  });
  try { localStorage.setItem('lastTab', name); } catch (e) { /* ignore */ }
}

// Wire tab buttons
['daemon','wallet-rpc','wallet','transactions','settings'].forEach(tabName => {
  const btn = document.querySelector(`.tab[data-tab="${tabName}"]`);
  if (btn) btn.addEventListener('click', () => switchTab(tabName));
});

// Set initial tab (persisted)
(function initTab() {
  const last = (function() { try { return localStorage.getItem('lastTab'); } catch (e) { return null; } })();
  const defaultTab = last || 'daemon';
  switchTab(defaultTab);
})();

function setText(id, text) { const el = document.getElementById(id); if (el) el.innerText = text; else console.warn('[renderer] missing element', id); }

// Expose test hooks in test environment
try {
  if (typeof window !== 'undefined') {
    window.__duckbucks_test = window.__duckbucks_test || {};
    window.__duckbucks_test.switchTab = switchTab;
    window.__duckbucks_test.setText = setText;
  }
} catch (e) { /* ignore */ }

async function safeDaemonRpc(host, port, method, params) {
  if (window.duckApi && window.duckApi.daemonRpc) {
    return await window.duckApi.daemonRpc(host, port, method, params);
  }
  // fallback
  const res = await fetch('/daemon_rpc', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ jsonrpc: '2.0', id: '0', method, params }) });
  return await res.json();
}

async function safeWalletRpc(host, port, method, params) {
  if (window.duckApi && window.duckApi.walletRpc) {
    return await window.duckApi.walletRpc(host, port, method, params);
  }
  const res = await fetch('/wallet_rpc', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ jsonrpc: '2.0', id: '0', method, params }) });
  return await res.json();
}

// Start mining
document.getElementById('startMine').addEventListener('click', async () => {
  const host = document.getElementById('daemonHost').value || '127.0.0.1';
  const port = document.getElementById('daemonPort').value || '48081';
  const minerAddr = document.getElementById('minerAddr').value || '';
  const threads = parseInt(document.getElementById('threads').value || '1', 10);
  if (!minerAddr) {
    setText('daemonStatus', 'Enter a miner address to receive rewards.');
    return;
  }
  setText('daemonStatus', 'Starting mining...');
  try {
    const res = await safeDaemonRpc(host, port, 'start_mining', { miner_address: minerAddr, threads_count: threads });
    console.log('[renderer] start_mining response', res);
    setText('daemonStatus', JSON.stringify(res));
  } catch (e) {
    console.error('[renderer] start_mining error', e);
    setText('daemonStatus', 'Error: ' + (e && e.message ? e.message : String(e)));
  }
});

// Stop mining
document.getElementById('stopMine').addEventListener('click', async () => {
  const host = document.getElementById('daemonHost').value || '127.0.0.1';
  const port = document.getElementById('daemonPort').value || '48081';
  setText('daemonStatus', 'Stopping mining...');
  try {
    const res = await safeDaemonRpc(host, port, 'stop_mining', {});
    console.log('[renderer] stop_mining response', res);
    setText('daemonStatus', JSON.stringify(res));
  } catch (e) {
    console.error('[renderer] stop_mining error', e);
    setText('daemonStatus', 'Error: ' + (e && e.message ? e.message : String(e)));
  }
});

// Simple wallet balance query via wallet-rpc
document.getElementById('getBalance').addEventListener('click', async () => {
  const host = document.getElementById('walletHost').value || '127.0.0.1';
  const port = document.getElementById('walletPort').value || '48082';
  setText('walletStatus', 'Querying balance...');
  try {
    const res = await safeWalletRpc(host, port, 'get_balance', {});
    console.log('[renderer] get_balance response', res);
    setText('walletStatus', JSON.stringify(res.result || res));
  } catch (e) {
    console.error('[renderer] get_balance error', e);
    setText('walletStatus', 'Error: ' + (e && e.message ? e.message : String(e)));
  }
});

// Wallet lifecycle handlers (create / open / restore)
document.getElementById('createWallet').addEventListener('click', async () => {
  const host = document.getElementById('walletHost').value || '127.0.0.1';
  const port = document.getElementById('walletPort').value || '48082';
  const filename = document.getElementById('walletFilename').value || 'wallet';
  const password = document.getElementById('walletPassword').value || '';
  setText('walletOpStatus', 'Creating wallet...');
  try {
    const res = await safeWalletRpc(host, port, 'create_wallet', { filename, password, language: 'English' });
    console.log('[renderer] create_wallet res', res);
    if (res && res.error) setText('walletOpStatus', 'Error: ' + res.error);
    else setText('walletOpStatus', 'Wallet created: ' + filename);
  } catch (e) {
    console.error('[renderer] create_wallet error', e);
    setText('walletOpStatus', 'Error: ' + (e && e.message ? e.message : String(e)));
  }
});

document.getElementById('openWallet').addEventListener('click', async () => {
  const host = document.getElementById('walletHost').value || '127.0.0.1';
  const port = document.getElementById('walletPort').value || '48082';
  const filename = document.getElementById('walletFilename').value || 'wallet';
  const password = document.getElementById('walletPassword').value || '';
  setText('walletOpStatus', 'Opening wallet...');
  try {
    const res = await safeWalletRpc(host, port, 'open_wallet', { filename, password });
    console.log('[renderer] open_wallet res', res);
    if (res && res.error) setText('walletOpStatus', 'Error: ' + res.error);
    else setText('walletOpStatus', 'Wallet opened: ' + filename);
  } catch (e) {
    console.error('[renderer] open_wallet error', e);
    setText('walletOpStatus', 'Error: ' + (e && e.message ? e.message : String(e)));
  }
});

document.getElementById('restoreWallet').addEventListener('click', async () => {
  const host = document.getElementById('walletHost').value || '127.0.0.1';
  const port = document.getElementById('walletPort').value || '48082';
  const filename = document.getElementById('walletFilename').value || 'wallet';
  const password = document.getElementById('walletPassword').value || '';
  const seed = document.getElementById('restoreSeed').value || '';
  const restoreHeight = parseInt(document.getElementById('restoreHeight').value || '0', 10);
  if (!seed || seed.trim().split(/\s+/).length < 12) {
    setText('walletOpStatus', 'Provide a valid seed (at least 12 words).');
    return;
  }
  setText('walletOpStatus', 'Restoring wallet...');
  try {
    const res = await safeWalletRpc(host, port, 'restore_deterministic_wallet', { filename, seed, password, restore_height: restoreHeight });
    console.log('[renderer] restore_deterministic_wallet res', res);
    if (res && res.error) setText('walletOpStatus', 'Error: ' + res.error);
    else setText('walletOpStatus', 'Wallet restore started: ' + filename);
  } catch (e) {
    console.error('[renderer] restore_deterministic_wallet error', e);
    setText('walletOpStatus', 'Error: ' + (e && e.message ? e.message : String(e)));
  }
});

// Initial lightweight health checks for default endpoints
(async function startupChecks() {
  setText('daemonStatus', 'Checking daemon...');
  setText('walletStatus', 'Checking wallet RPC...');

  try {
    const d = await safeDaemonRpc('127.0.0.1', '48081', 'get_info', {});
    if (d && d.error) {
      setText('daemonStatus', 'Daemon error: ' + d.error);
    } else {
      setText('daemonStatus', 'Daemon: ' + (d && d.result ? JSON.stringify(d.result) : JSON.stringify(d)));
    }
  } catch (e) {
    console.warn('[renderer] daemon check failed', e);
    setText('daemonStatus', 'Daemon unreachable: ' + (e && e.error ? e.error : (e.message || String(e))));
  }

  try {
    const w = await safeWalletRpc('127.0.0.1', '48082', 'get_balance', {});
    if (w && w.error) {
      setText('walletStatus', 'Wallet RPC error: ' + w.error);
    } else {
      setText('walletStatus', 'Wallet RPC: ' + (w && w.result ? JSON.stringify(w.result) : JSON.stringify(w)));
    }
  } catch (e) {
    console.warn('[renderer] wallet check failed', e);
    setText('walletStatus', 'Wallet RPC unreachable: ' + (e && e.error ? e.error : (e.message || String(e))));
  }
})();
