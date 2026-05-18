const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("novelvoice", {
  captureRegion: () => ipcRenderer.invoke("capture:readSelection"),
  getRegion: () => ipcRenderer.invoke("region:getSelection"),
  selectRegion: () => ipcRenderer.invoke("region:startSelection"),
});

contextBridge.exposeInMainWorld("novelvoiceSelection", {
  cancel: () => ipcRenderer.send("region:selectionCancelled"),
  complete: (region) => ipcRenderer.send("region:selectionCompleted", region),
});
