/** @jest-environment jsdom */

const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
document.documentElement.innerHTML = html;

// load renderer to attach handlers
require(path.join(__dirname, '..', 'renderer.js'));

describe('wallet handlers validation and error paths', () => {
  beforeEach(() => {
    // mock fetch for health-checks to silence warnings
    global.fetch = jest.fn().mockResolvedValue({ json: async () => ({}) });

    // reset text and stubs
    document.getElementById('walletFilename').value = '';
    document.getElementById('walletPassword').value = '';
    document.getElementById('restoreSeed').value = '';
    document.getElementById('restoreHeight').value = '';
    document.getElementById('walletOpStatus').innerText = '';

    // provide a mock duckApi with walletRpc
    window.duckApi = window.duckApi || {};
    window.duckApi.walletRpc = jest.fn();
  });

  test('createWallet success shows created message', async () => {
    document.getElementById('walletFilename').value = 'mywallet';
    document.getElementById('walletPassword').value = 'pwd';
    window.duckApi.walletRpc.mockResolvedValueOnce({ result: {} });

    // simulate click
    document.getElementById('createWallet').click();

    // wait for promise microtasks
    await new Promise(r => setTimeout(r, 0));

    expect(document.getElementById('walletOpStatus').innerText).toMatch(/Wallet created: mywallet/);
    // accept localhost (dom default) or 127.0.0.1
    expect(window.duckApi.walletRpc).toHaveBeenCalledWith(expect.stringMatching(/^(localhost|127\.0\.0\.1)$/), '48082', 'create_wallet', expect.any(Object));
  });

  test('createWallet error displays rpc error', async () => {
    document.getElementById('walletFilename').value = 'badwallet';
    window.duckApi.walletRpc.mockResolvedValueOnce({ error: 'disk full' });

    document.getElementById('createWallet').click();
    await new Promise(r => setTimeout(r, 0));

    expect(document.getElementById('walletOpStatus').innerText).toBe('Error: disk full');
  });

  test('restore validation rejects short seed', async () => {
    document.getElementById('restoreSeed').value = 'one two three';
    document.getElementById('restoreWallet').click();
    expect(document.getElementById('walletOpStatus').innerText).toBe('Provide a valid seed (at least 12 words).');
    expect(window.duckApi.walletRpc).not.toHaveBeenCalled();
  });

  test('restore starts when valid seed provided', async () => {
    const words = new Array(13).fill('word').join(' ');
    document.getElementById('walletFilename').value = 'restored';
    document.getElementById('walletPassword').value = 'pwd';
    document.getElementById('restoreSeed').value = words;
    document.getElementById('restoreHeight').value = '100';

    window.duckApi.walletRpc.mockResolvedValueOnce({ result: {} });
    document.getElementById('restoreWallet').click();
    await new Promise(r => setTimeout(r, 0));

    expect(window.duckApi.walletRpc).toHaveBeenCalledWith(expect.stringMatching(/^(localhost|127\.0\.0\.1)$/), '48082', 'restore_deterministic_wallet', expect.objectContaining({ filename: 'restored', password: 'pwd' }));
    expect(document.getElementById('walletOpStatus').innerText).toMatch(/Wallet restore started: restored/);
  });
});
