// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// The only bridge between the app screen and Electron: update status, restart-to-update, and the app version.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('updater', {
  onStatus: cb => ipcRenderer.on('updater:status', (_e, s) => cb(s)),
  install: () => ipcRenderer.send('updater:install'),
  version: () => ipcRenderer.invoke('app:version')
});

contextBridge.exposeInMainWorld('market', {
  get: sym => ipcRenderer.invoke('market:get', sym)
});
