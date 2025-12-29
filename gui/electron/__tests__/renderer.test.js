/** @jest-environment jsdom */

const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
document.documentElement.innerHTML = html;

// Load renderer.js to populate functions
// mock fetch for health checks
global.fetch = jest.fn().mockResolvedValue({ json: async () => ({}) });
require(path.join(__dirname, '..', 'renderer.js'));

describe('renderer tab switching and helpers', () => {
  beforeEach(() => {
    // reset DOM active classes
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    localStorage.clear();
  });

  test('switchTab activates the correct tab and persists selection', () => {
    expect(document.querySelector('.tab.active')).toBeNull();
    expect(document.querySelector('.tab-content.active')).toBeNull();

    window.__duckbucks_test.switchTab('wallet');

    const activeBtn = document.querySelector('.tab[data-tab="wallet"]');
    const activeContent = document.querySelector('.tab-content[data-tab="wallet"]');
    expect(activeBtn.classList.contains('active')).toBe(true);
    expect(activeContent.classList.contains('active')).toBe(true);
    expect(localStorage.getItem('lastTab')).toBe('wallet');
  });

  test('setText updates element text or warns when missing', () => {
    window.__duckbucks_test.setText('walletStatus', 'OK');
    expect(document.getElementById('walletStatus').innerText).toBe('OK');

    // missing element should not throw
    expect(() => window.__duckbucks_test.setText('nonexistent', 'x')).not.toThrow();
  });
});
