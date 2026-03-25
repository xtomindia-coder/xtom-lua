const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  
  // Platform info
  platform: process.platform,
  isElectron: true,
  
  // App info
  getVersion: () => ipcRenderer.invoke('get-version')
});

// Add custom title bar drag region
window.addEventListener('DOMContentLoaded', () => {
  // Make the title bar draggable
  const style = document.createElement('style');
  style.textContent = `
    .window-header {
      -webkit-app-region: drag;
    }
    .window-header button,
    .window-header .window-controls,
    .window-header input {
      -webkit-app-region: no-drag;
    }
  `;
  document.head.appendChild(style);
});
