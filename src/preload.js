const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (cfg) => ipcRenderer.invoke('save-config', cfg),
  resize: (size) => ipcRenderer.invoke('resize', size),
  quit: () => ipcRenderer.invoke('quit'),
  onOpenConfig: (cb) => ipcRenderer.on('open-config', cb),
});
