// Prevent "write EIO" crashes when Electron runs without a terminal (Cursor, tray, etc.)
(function patchConsoleForHeadless() {
  for (const method of ["log", "error", "warn", "info", "debug"]) {
    const original = console[method].bind(console);
    console[method] = (...args) => {
      try {
        original(...args);
      } catch (err) {
        if (err && err.code !== "EIO") {
          throw err;
        }
      }
    };
  }
})();

process.on("uncaughtException", (err) => {
  if (err && err.code === "EIO") {
    return;
  }
  try {
    console.error("Uncaught exception:", err);
  } catch {
    // ignore
  }
});

const {
  app,
  globalShortcut,
  clipboard,
  BrowserWindow,
  screen,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
} = require("electron");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

let popup = null;
let tray = null;
let popupReadyPromise = null;
let previousClipboard = "";
let settings = {
  autoCloseTimeout: 10000,
};

let popupContentWidth = 832;
let popupContentHeight = 420;

const POPUP_HTML = path.join(__dirname, "dist", "dist", "popup.html");
const DEFAULT_POPUP_WIDTH = 832;
const DEFAULT_POPUP_HEIGHT = 420;
const MIN_POPUP_WIDTH = 320;
const MAX_POPUP_WIDTH = 900;
const MIN_POPUP_HEIGHT = 200;
const MAX_POPUP_HEIGHT = 700;

function getPopupLoadTarget() {
  if (fs.existsSync(POPUP_HTML)) {
    return { type: "file", path: POPUP_HTML };
  }
  if (process.env.NODE_ENV === "development") {
    return { type: "url", url: "http://localhost:3000/popup.html" };
  }
  return null;
}

async function fitPopupToContent() {
  if (!popup || popup.isDestroyed()) return;
  try {
    const size = await popup.webContents.executeJavaScript(`
      (() => {
        const el = document.querySelector('.translation-popup');
        if (!el) return { width: ${DEFAULT_POPUP_WIDTH}, height: ${DEFAULT_POPUP_HEIGHT} };
        const r = el.getBoundingClientRect();
        return { width: Math.ceil(r.width), height: Math.ceil(r.height) };
      })()
    `);
    if (size?.width && size?.height) {
      popupContentWidth = Math.min(Math.max(size.width, MIN_POPUP_WIDTH), MAX_POPUP_WIDTH);
      popupContentHeight = Math.min(Math.max(size.height, MIN_POPUP_HEIGHT), MAX_POPUP_HEIGHT);
      popup.setContentSize(popupContentWidth, popupContentHeight);
    }
  } catch {
    // sizing failed — keep default window size
  }
}

function scheduleFitPopup() {
  setTimeout(fitPopupToContent, 100);
  setTimeout(fitPopupToContent, 400);
}

function createPopup() {
  if (popup && !popup.isDestroyed()) {
    return popupReadyPromise;
  }

  popup = new BrowserWindow({
    width: DEFAULT_POPUP_WIDTH,
    height: DEFAULT_POPUP_HEIGHT,
    useContentSize: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    transparent: false,
    hasShadow: true,
    backgroundColor: "#ffffff",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  popup.on("close", (e) => {
    e.preventDefault();
    popup.hide();
  });

  popupReadyPromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Popup failed to load in time"));
    }, 15000);

    popup.webContents.once("did-finish-load", async () => {
      clearTimeout(timeout);
      await fitPopupToContent();
      resolve();
    });

    popup.webContents.once(
      "did-fail-load",
      (_event, errorCode, errorDescription) => {
        clearTimeout(timeout);
        reject(new Error(errorDescription));
      }
    );

    const target = getPopupLoadTarget();
    if (!target) {
      clearTimeout(timeout);
      reject(
        new Error(
          "Popup not built. Run: npm run build --prefix dist"
        )
      );
      return;
    }

    const loadPromise =
      target.type === "file"
        ? popup.loadFile(target.path)
        : popup.loadURL(target.url);

    loadPromise.catch((err) => {
      clearTimeout(timeout);
      reject(err);
    });
  });

  return popupReadyPromise;
}

async function ensurePopupReady() {
  await createPopup();
  await popupReadyPromise;
}

function simulateCopy() {
  return new Promise((resolve) => {
    previousClipboard = clipboard.readText();

    if (process.platform === "darwin") {
      exec(
        'osascript -e \'tell application "System Events" to keystroke "c" using command down\'',
        () => resolve()
      );
    } else if (process.platform === "win32") {
      exec(
        'powershell -command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait(\'^c\')"',
        () => resolve()
      );
    } else {
      exec("xdotool key ctrl+c", () => resolve());
    }
  });
}

async function handleHotkey() {
  try {
    await simulateCopy();
    await new Promise((resolve) => setTimeout(resolve, 200));

    const text = clipboard.readText().trim();
    await ensurePopupReady();

    const cursorPoint = screen.getCursorScreenPoint();
    const display = screen.getDisplayNearestPoint(cursorPoint);
    const bounds = display.workArea;

    await fitPopupToContent();

    let x = cursorPoint.x + 10;
    let y = cursorPoint.y + 10;

    if (x + popupContentWidth > bounds.x + bounds.width) {
      x = cursorPoint.x - popupContentWidth - 10;
    }
    if (y + popupContentHeight > bounds.y + bounds.height) {
      y = cursorPoint.y - popupContentHeight - 10;
    }

    popup.setPosition(Math.round(x), Math.round(y));
    popup.showInactive();

    if (text) {
      popup.webContents.send("translate", text);
    }

    scheduleFitPopup();

    setTimeout(() => {
      if (popup && popup.isVisible()) {
        popup.hide();
      }
    }, settings.autoCloseTimeout);
  } catch {
    // hotkey failed silently — avoid crashing the app
  }
}

function createSettingsWindow() {
  const settingsWindow = new BrowserWindow({
    width: 400,
    height: 300,
    frame: true,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  settingsWindow.loadFile(path.join(__dirname, "settings.html"));

  settingsWindow.webContents.on("did-finish-load", () => {
    settingsWindow.webContents.send("load-settings", settings);
  });
}

function createTray() {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Show Translator",
      click: async () => {
        try {
          await ensurePopupReady();
          popup.showInactive();
        } catch {
          // ignore
        }
      },
    },
    {
      label: "Test Translation (from clipboard)",
      click: () => handleHotkey(),
    },
    { type: "separator" },
    {
      label: "Settings",
      click: () => createSettingsWindow(),
    },
    { type: "separator" },
    {
      label: "Quit",
      click: () => {
        if (popup && !popup.isDestroyed()) {
          popup.destroy();
        }
        app.quit();
      },
    },
  ]);

  tray.setToolTip("Desktop Translator");
  tray.setContextMenu(contextMenu);
}

ipcMain.on("copy-to-clipboard", (_event, text) => {
  clipboard.writeText(text);
});

ipcMain.on("close-popup", () => {
  if (popup) {
    popup.hide();
  }
});

ipcMain.on("save-settings", (_event, newSettings) => {
  settings = { ...settings, ...newSettings };
});

ipcMain.on("update-timeout", (_event, timeout) => {
  settings.autoCloseTimeout = timeout;
});

ipcMain.on("resize-popup", (_event, { width, height }) => {
  if (!popup || !width || !height) return;
  popupContentWidth = Math.min(Math.max(Math.round(width), MIN_POPUP_WIDTH), MAX_POPUP_WIDTH);
  popupContentHeight = Math.min(Math.max(Math.round(height), MIN_POPUP_HEIGHT), MAX_POPUP_HEIGHT);
  popup.setContentSize(popupContentWidth, popupContentHeight);
});

app.whenReady().then(() => {
  createTray();

  const registered = globalShortcut.register("Control+T", handleHotkey);
  if (!registered) {
    // shortcut registration failed (often already taken by another app)
  }
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", (e) => {
  e.preventDefault();
});
