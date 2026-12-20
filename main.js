// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Electron entry point: opens the course window and keeps the installed app up to date.
const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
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
ipcMain.on('updater:install', () => autoUpdater.quitAndInstall());

app.whenReady().then(() => { createWindow(); setupUpdater(); });
app.on('window-all-closed', () => app.quit());
