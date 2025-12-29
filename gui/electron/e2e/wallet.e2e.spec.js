const path = require('path');
const { _electron: electron, test, expect } = require('@playwright/test');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

test.describe('Wallet e2e', () => {
  let mockProc;
  let electronApp;

  test.beforeAll(async () => {
    mockProc = spawn(process.execPath, [path.join(ROOT, 'e2e', 'mock-wallet-rpc.js')], { stdio: 'inherit', env: process.env });
    // give mock server a moment to start
    await new Promise(r => setTimeout(r, 250));

    electronApp = await electron.launch({ args: [ROOT] });
  });

  test.afterAll(async () => {
    try { await electronApp.close(); } catch (e) { /* ignore */ }
    if (mockProc && !mockProc.killed) mockProc.kill();
  });

  test('create wallet via UI', async () => {
    const win = await electronApp.firstWindow();
    // show wallet tab
    await win.click('#tabBtnWallet');
    await win.fill('#walletFilename', 'e2ewallet');
    await win.fill('#walletPassword', 'e2e');
    await win.click('#createWallet');
    // wait for status text change
    await expect(win.locator('#walletOpStatus')).toHaveText(/Wallet created/,{ timeout: 5000 });
  });

  test('restore wallet via UI', async () => {
    const win = await electronApp.firstWindow();
    await win.click('#tabBtnWallet');
    const seed = new Array(13).fill('seed').join(' ');
    await win.fill('#walletFilename', 'e2erestore');
    await win.fill('#walletPassword', 'e2e');
    await win.fill('#restoreSeed', seed);
    await win.fill('#restoreHeight', '10');
    await win.click('#restoreWallet');
    await expect(win.locator('#walletOpStatus')).toHaveText(/Wallet restore started: e2erestore/, { timeout: 5000 });
  });
});
