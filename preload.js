// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// The only bridge between the app screen and Electron: update status, restart-to-update, the app version,
// real market data, and session reminders.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('updater', {
  onStatus: cb => ipcRenderer.on('updater:status', (_e, s) => cb(s)),
  install: () => ipcRenderer.send('updater:install'),
  version: () => ipcRenderer.invoke('app:version')
});

contextBridge.exposeInMainWorld('market', {
  get: sym => ipcRenderer.invoke('market:get', sym)
});

contextBridge.exposeInMainWorld('reminders', {
  get: () => ipcRenderer.invoke('reminders:get'),
  set: r => ipcRenderer.invoke('reminders:set', r),
  test: () => ipcRenderer.invoke('reminders:test'),
  onOpen: cb => ipcRenderer.on('app:open', (_e, page) => cb(page))
});
