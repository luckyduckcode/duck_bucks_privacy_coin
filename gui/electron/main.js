const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  console.log('[gui] Creating window');
  const win = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadFile('index.html').catch(err => {
    console.error('[gui] Failed to load index.html', err);
  });

  // Open devtools when debugging
  if (process.env.DEBUG_GUI) {
    try { win.webContents.openDevTools({ mode: 'detach' }); } catch (e) { console.warn('[gui] Could not open DevTools', e); }
  }
}

app.on('ready', () => {
  console.log('[gui] app ready');
  createWindow();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

process.on('uncaughtException', (err) => {
  console.error('[gui] uncaughtException', err);
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
