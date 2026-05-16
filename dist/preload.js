const { contextBridge, ipcRenderer } = require('electron');

/**
 * Exposes electronAPI to the renderer process.
 * Conforms to :plainImplementationReqs:.
 */
contextBridge.exposeInMainWorld('electronAPI', {
  onTranslate: (callback) => {
    ipcRenderer.on('translate-text', (_event, text) => callback(text));
  },
  copyToClipboard: (text) => {
    ipcRenderer.send('copy-to-clipboard', text);
  },
  closePopup: () => {
    ipcRenderer.send('close-popup');
  }
});