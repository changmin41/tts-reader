const { app, BrowserWindow, desktopCapturer, ipcMain, nativeImage, screen } = require("electron");
const path = require("node:path");
const { startBackendServer, stopBackendServer } = require("./backend-server.cjs");

const projectRoot = path.join(__dirname, "..");
const rendererUrl = process.env.NOVELVOICE_RENDERER_URL;
const builtRendererPath = path.join(projectRoot, "frontend", "dist", "index.html");
const preloadPath = path.join(__dirname, "preload.cjs");

let selectedRegion = null;
let selectionWindow = null;
let selectionResolve = null;

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 860,
    webPreferences: {
      contextIsolation: true,
      preload: preloadPath,
    },
  });

  if (rendererUrl) {
    window.loadURL(rendererUrl);
  } else if (require("node:fs").existsSync(builtRendererPath)) {
    window.loadFile(builtRendererPath);
  } else {
    window.loadURL("http://localhost:5173");
  }
}

function registerIpcHandlers() {
  ipcMain.handle("region:getSelection", () => selectedRegion);

  ipcMain.handle("region:startSelection", async () => {
    selectedRegion = await selectScreenRegion();
    return selectedRegion;
  });

  ipcMain.handle("capture:readSelection", async () => {
    if (!selectedRegion) {
      throw new Error("먼저 화면 영역을 선택하세요.");
    }

    const imageDataUrl = await captureSelectedRegion(selectedRegion);
    return { imageDataUrl, region: selectedRegion };
  });

  ipcMain.on("region:selectionCompleted", (_event, region) => {
    completeSelection(normalizeRegion(region));
  });

  ipcMain.on("region:selectionCancelled", () => {
    completeSelection(null);
  });
}

function selectScreenRegion() {
  if (selectionWindow) {
    selectionWindow.focus();
    return Promise.resolve(selectedRegion);
  }

  const display = screen.getPrimaryDisplay();
  const bounds = display.bounds;

  selectionWindow = new BrowserWindow({
    ...bounds,
    alwaysOnTop: true,
    frame: false,
    fullscreenable: false,
    resizable: false,
    transparent: true,
    webPreferences: {
      contextIsolation: true,
      preload: preloadPath,
    },
  });

  selectionWindow.setIgnoreMouseEvents(false);
  selectionWindow.loadURL(selectionOverlayUrl(bounds));
  selectionWindow.on("closed", () => {
    selectionWindow = null;
    completeSelection(null);
  });

  return new Promise((resolve) => {
    selectionResolve = resolve;
  });
}

function completeSelection(region) {
  if (selectionResolve) {
    selectionResolve(region);
    selectionResolve = null;
  }

  if (selectionWindow && !selectionWindow.isDestroyed()) {
    const currentWindow = selectionWindow;
    selectionWindow = null;
    currentWindow.close();
  }
}

function normalizeRegion(region) {
  if (!region) {
    return null;
  }

  const x = Math.max(0, Math.round(Number(region.x) || 0));
  const y = Math.max(0, Math.round(Number(region.y) || 0));
  const width = Math.max(1, Math.round(Number(region.width) || 0));
  const height = Math.max(1, Math.round(Number(region.height) || 0));
  return { x, y, width, height };
}

async function captureSelectedRegion(region) {
  const display = screen.getPrimaryDisplay();
  const sources = await desktopCapturer.getSources({
    thumbnailSize: display.size,
    types: ["screen"],
  });
  const source = sources[0];

  if (!source) {
    throw new Error("캡처할 화면을 찾지 못했습니다.");
  }

  const scaleFactor = display.scaleFactor || 1;
  const cropRect = {
    x: Math.round((region.x - display.bounds.x) * scaleFactor),
    y: Math.round((region.y - display.bounds.y) * scaleFactor),
    width: Math.round(region.width * scaleFactor),
    height: Math.round(region.height * scaleFactor),
  };
  const cropped = nativeImage.createFromDataURL(source.thumbnail.toDataURL()).crop(cropRect);
  return cropped.toDataURL();
}

function selectionOverlayUrl(bounds) {
  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body { height: 100%; margin: 0; overflow: hidden; cursor: crosshair; }
      body { background: rgba(20, 28, 38, 0.22); font-family: sans-serif; }
      #box { position: fixed; border: 2px solid #3b82f6; background: rgba(59, 130, 246, 0.18); display: none; }
      #hint { position: fixed; left: 20px; top: 20px; color: white; background: rgba(15, 23, 42, 0.8); padding: 10px 12px; border-radius: 6px; }
    </style>
  </head>
  <body>
    <div id="hint">읽을 영역을 드래그하세요. Esc로 취소.</div>
    <div id="box"></div>
    <script>
      const box = document.getElementById("box");
      let start = null;
      let current = null;
      function render() {
        if (!start || !current) return;
        const left = Math.min(start.x, current.x);
        const top = Math.min(start.y, current.y);
        const width = Math.abs(start.x - current.x);
        const height = Math.abs(start.y - current.y);
        box.style.display = "block";
        box.style.left = left + "px";
        box.style.top = top + "px";
        box.style.width = width + "px";
        box.style.height = height + "px";
      }
      window.addEventListener("mousedown", (event) => {
        start = { x: event.clientX, y: event.clientY };
        current = start;
        render();
      });
      window.addEventListener("mousemove", (event) => {
        if (!start) return;
        current = { x: event.clientX, y: event.clientY };
        render();
      });
      window.addEventListener("mouseup", (event) => {
        if (!start) return;
        current = { x: event.clientX, y: event.clientY };
        const left = Math.min(start.x, current.x);
        const top = Math.min(start.y, current.y);
        const width = Math.abs(start.x - current.x);
        const height = Math.abs(start.y - current.y);
        if (width >= 10 && height >= 10) {
          window.novelvoiceSelection.complete({
            x: left + ${bounds.x},
            y: top + ${bounds.y},
            width,
            height
          });
        } else {
          window.novelvoiceSelection.cancel();
        }
      });
      window.addEventListener("keydown", (event) => {
        if (event.key === "Escape") window.novelvoiceSelection.cancel();
      });
    </script>
  </body>
</html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

app.whenReady().then(() => {
  registerIpcHandlers();
  startBackendServer(projectRoot);
  createWindow();
});

app.on("before-quit", () => {
  stopBackendServer();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
