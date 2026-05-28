const { contextBridge, ipcRenderer } = require('electron');

try {
  contextBridge.exposeInMainWorld('optimiseImg', {
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    optimizeImages: (options) => ipcRenderer.invoke('optimize-images', options),
    onProgress: (callback) => {
      const handler = (_event, data) => callback(data);
      ipcRenderer.on('optimize-progress', handler);
      return () => ipcRenderer.removeListener('optimize-progress', handler);
    },
    isElectron: true,
  });
} catch (err) {
  console.error('preload.js : impossible d\'exposer optimiseImg', err);
}
