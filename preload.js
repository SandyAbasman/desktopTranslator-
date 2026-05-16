const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  onTranslate: (callback) => {
    ipcRenderer.on("translate", (_event, text) => {
      callback(text);
    });
  },

  copyToClipboard: (text) => {
    ipcRenderer.send("copy-to-clipboard", text);
  },

  closePopup: () => {
    ipcRenderer.send("close-popup");
  },

  onLoadSettings: (callback) => {
    ipcRenderer.on("load-settings", (_event, settings) => callback(settings));
  },

  saveSettings: (settings) => {
    ipcRenderer.send("save-settings", settings);
  },

  updateTimeout: (timeout) => {
    ipcRenderer.send("update-timeout", timeout);
  },

  resizePopup: (width, height) => {
    ipcRenderer.send("resize-popup", { width, height });
  },
});
