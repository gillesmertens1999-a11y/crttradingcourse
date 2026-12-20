// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Electron entry point: opens the course window and keeps the installed app up to date.
const { app, BrowserWindow, Menu, shell, ipcMain, net } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

let win = null;
const send = status => { if (win && !win.isDestroyed()) win.webContents.send('updater:status', status); };

function createWindow() {
  win = new BrowserWindow({
    width: 1360,
    height: 900,
    minWidth: 980,
    minHeight: 660,
    backgroundColor: '#0f1218',
    title: 'CRT Trading Course™ by MrtnsTrades',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  Menu.setApplicationMenu(null);
  // open any external link in the normal browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}

// ---- auto-update: only for the installed app (the portable .exe cannot update itself)
function setupUpdater() {
  if (!app.isPackaged || process.env.PORTABLE_EXECUTABLE_DIR) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', i => send({ state: 'available', version: i.version }));
  autoUpdater.on('download-progress', p => send({ state: 'progress', percent: p.percent }));
  autoUpdater.on('update-downloaded', i => send({ state: 'downloaded', version: i.version }));
  autoUpdater.on('update-not-available', () => send({ state: 'none' }));
  autoUpdater.on('error', e => send({ state: 'error', message: String(e && e.message || e) }));
  const check = () => autoUpdater.checkForUpdates().catch(() => { /* offline: try again later */ });
  setTimeout(check, 4000);
  setInterval(check, 60 * 60 * 1000); // and every hour while the app is open
}

ipcMain.handle('app:version', () => app.getVersion());

// ---- real 5-minute market data for real-chart practice (Yahoo Finance, last 60 days), cached for 6 hours
const MARKET_SYMBOLS = ['GC=F', 'EURUSD=X', 'NQ=F'];
ipcMain.handle('market:get', async (_e, sym) => {
  if (!MARKET_SYMBOLS.includes(sym)) throw new Error('Unknown market');
  const file = path.join(app.getPath('userData'), 'market-' + sym.replace(/[^A-Za-z0-9]/g, '_') + '.json');
  let cached = null;
  try { cached = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* no cache yet */ }
  if (cached && Date.now() - cached.at < 6 * 3600e3) return cached.bars;
  try {
    const url = 'https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(sym) + '?interval=5m&range=60d';
    const r = await net.fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const res = (await r.json()).chart.result[0], q = res.indicators.quote[0];
    const bars = res.timestamp.map((t, i) => [t * 1000, q.open[i], q.high[i], q.low[i], q.close[i]]).filter(b => b.every(v => v != null));
    fs.writeFileSync(file, JSON.stringify({ at: Date.now(), bars }));
    return bars;
  } catch (e) {
    if (cached) return cached.bars;   // offline: use the last download
    throw e;
  }
});
ipcMain.on('updater:install', () => autoUpdater.quitAndInstall());

app.whenReady().then(() => { createWindow(); setupUpdater(); });
app.on('window-all-closed', () => app.quit());
