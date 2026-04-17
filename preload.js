const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("streakAPI", {
  load: () => ipcRenderer.invoke("load"),
  save: (data) => ipcRenderer.invoke("save", data),
  notify: (title, body) => ipcRenderer.invoke("notify", title, body),
});
