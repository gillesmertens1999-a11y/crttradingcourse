// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Electron entry point: opens the course window, keeps the installed app up to date,
// and sends session reminders (optionally from the system tray when the window is closed).
const { app, BrowserWindow, Menu, shell, ipcMain, net, Notification, Tray, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

let win = null, tray = null, quitting = false;
const PORTABLE = !!process.env.PORTABLE_EXECUTABLE_DIR;
const START_HIDDEN = process.argv.includes('--hidden');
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
  if (START_HIDDEN && rem.tray) win.once('ready-to-show', () => win.hide());
  // with "keep running in the tray" on, closing the window only hides it, so reminders keep coming
  win.on('close', e => {
    if (quitting || !rem.tray) return;
    e.preventDefault(); win.hide();
    if (!rem.trayHintShown && Notification.isSupported()) { new Notification({ title: 'CRT Trading Course™', body: rem.text.trayHint || 'Still running in the tray for your reminders.' }).show(); rem.trayHintShown = true; saveRem(); }
  });
}
function showWin(page) {
  if (!win || win.isDestroyed()) createWindow();
  win.show(); win.focus();
  if (page) win.webContents.send('app:open', page);
}

// ---- session reminders
const REM_FILE = () => path.join(app.getPath('userData'), 'reminders.json');
const TEXT = { london: 'London opens soon', ny: 'New York opens soon', nasdaq: 'The Nasdaq opens soon', body: 'Time for your pre-session checklist.' };
let rem = { london: false, ny: false, nasdaq: false, before: 15, tray: false, startup: false, text: {}, trayHintShown: false };
function loadRem() { try { rem = { ...rem, ...JSON.parse(fs.readFileSync(REM_FILE(), 'utf8')) }; } catch { /* first run */ } }
function saveRem() { try { fs.writeFileSync(REM_FILE(), JSON.stringify(rem)); } catch { /* ignore */ } }
const OPENS = [
  { id: 'london', tz: 'Europe/London', h: 8, m: 0 },
  { id: 'ny', tz: 'America/New_York', h: 8, m: 0 },
  { id: 'nasdaq', tz: 'America/New_York', h: 9, m: 30 }
];
const fired = new Set();
function zoneNow(tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, wd: p.weekday, min: +p.hour * 60 + +p.minute };
}
function checkReminders() {
  for (const o of OPENS) {
    if (!rem[o.id]) continue;
    const z = zoneNow(o.tz), at = o.h * 60 + o.m - rem.before, key = o.id + z.day;
    if (z.wd === 'Sat' || z.wd === 'Sun' || fired.has(key)) continue;
    if (z.min >= at && z.min < at + 5) {                   // fire once, inside a 5-minute window (the PC may have been asleep)
      fired.add(key);
      if (!Notification.isSupported()) continue;
      const n = new Notification({ title: rem.text[o.id] || TEXT[o.id], body: rem.text.body || TEXT.body });
      n.on('click', () => showWin('checklist')); n.show();
    }
  }
}
function applyTray() {
  if (rem.tray && !tray) {
    const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png'));
    tray = new Tray(icon); tray.setToolTip('CRT Trading Course™');
    tray.setContextMenu(Menu.buildFromTemplate([{ label: rem.text.open || 'Open', click: () => showWin() }, { label: rem.text.quit || 'Quit', click: () => { quitting = true; app.quit(); } }]));
    tray.on('click', () => showWin());
  } else if (!rem.tray && tray) { tray.destroy(); tray = null; }
}
function applyStartup() {
  if (PORTABLE || !app.isPackaged) return;                // the portable .exe moves around, so it can't start with Windows
  app.setLoginItemSettings({ openAtLogin: !!(rem.startup && rem.tray), args: ['--hidden'] });
}
ipcMain.handle('reminders:get', () => ({ ...rem, canStartup: !PORTABLE && app.isPackaged }));
ipcMain.handle('reminders:set', (_e, r) => {
  const keep = ['london', 'ny', 'nasdaq', 'tray', 'startup'];
  for (const k of keep) if (k in r) rem[k] = !!r[k];
  if ([5, 10, 15, 30, 60].includes(r.before)) rem.before = r.before;
  if (r.text && typeof r.text === 'object') rem.text = Object.fromEntries(Object.entries(r.text).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.slice(0, 200)]));
  saveRem(); applyTray(); applyStartup();
  return { ...rem, canStartup: !PORTABLE && app.isPackaged };
});
ipcMain.handle('reminders:test', () => {
  if (!Notification.isSupported()) return false;
  const n = new Notification({ title: rem.text.london || TEXT.london, body: rem.text.body || TEXT.body });
  n.on('click', () => showWin('checklist')); n.show(); return true;
});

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
ipcMain.on('updater:install', () => { quitting = true; autoUpdater.quitAndInstall(); });

// one copy of the app at a time: opening it again just shows the window
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => showWin());
  app.setAppUserModelId('com.crt.tradingcourse');   // Windows needs this to show notifications
  app.on('before-quit', () => { quitting = true; });
  app.whenReady().then(() => {
    loadRem(); createWindow(); setupUpdater(); applyTray(); applyStartup();
    setInterval(checkReminders, 20 * 1000); checkReminders();
  });
  app.on('window-all-closed', () => { if (!rem.tray) app.quit(); });
}
