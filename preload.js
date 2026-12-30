'use strict';
// Renderer bridge: only the updater API and the vocabulary
// export save dialog are exposed (plus dev-only screenshot
// flags main adds when unpackaged). No Node access.
// Progress data stays in localStorage (Electron userData).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('dailyKnowledge', {
  // Save the CozyInk export text via a native dialog in main;
  // main validates the payload and filename.
  exportVocab: (text, filename) =>
    ipcRenderer.invoke('vocab:export-save', { text, filename }),
  // Contextual translation (0.5): main fetches one allowlisted
  // translation/dictionary URL; see main.js translateFetch.
  translateFetch: (url) => ipcRenderer.invoke('translate:fetch', { url }),
  updater: {
    getState: () => ipcRenderer.invoke('updater:get-state'),
    check: () => ipcRenderer.invoke('updater:check'),
    install: () => ipcRenderer.invoke('updater:install'),
    onState: (cb) => {
      const listener = (e, payload) => cb(payload);
      ipcRenderer.on('updater:state', listener);
      return () => ipcRenderer.removeListener('updater:state', listener);
    },
    onProgress: (cb) => {
      const listener = (e, payload) => cb(payload);
      ipcRenderer.on('updater:progress', listener);
      return () => ipcRenderer.removeListener('updater:progress', listener);
    },
  },
});

// Dev screenshot hooks: main only passes these argv flags when
// the app is unpackaged AND DAILY_KNOWLEDGE_SCREENSHOT is set, so
// this object never exists in the packaged build.
const dev = {};
for (const arg of process.argv) {
  const m = /^--dk-dev-(view|lang|seed|update|scroll)=(.+)$/.exec(arg);
  if (m) dev[m[1]] = m[2];
}
if (Object.keys(dev).length) contextBridge.exposeInMainWorld('dkDev', dev);
