const { app, BrowserWindow, globalShortcut, clipboard, ipcMain, screen } = require('electron');
const { exec } = require('child_process');
const path = require('path');

let mainWindow = null;
let autoCloseTimer = null;

/**
 * Creates the :PopupWindow: for translation.
 */
function createPopupWindow() {
  const cursorPoint = screen.getCursorScreenPoint();
  const display = screen.getDisplayNearestPoint(cursorPoint);
  const workArea = display.workArea;

  const width = 700;
  const height = 600;

  // Position 20 pixels below and 20 pixels to the right of the cursor
  let x = cursorPoint.x + 20;
  let y = cursorPoint.y + 20;

  // Boundary checks: Ensure window remains fully visible within the screen
  if (x + width > workArea.x + workArea.width) {
    x = workArea.x + workArea.width - width;
  }
  if (y + height > workArea.y + workArea.height) {
    y = workArea.y + workArea.height - height;
  }
  // Ensure it doesn't go off the left/top if the workArea is offset
  x = Math.max(workArea.x, x);
  y = Math.max(workArea.y, y);

  mainWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    transparent: false,
    backgroundColor: '#ffffff', // Fallback, will be styled by CSS
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // In production, load the build file. In dev, load the dev server.
  const startUrl = process.env.NODE_ENV === 'development' 
    ? 'http://localhost:5173' 
    : `file://${path.join(__dirname, 'dist/index.html')}`;

  mainWindow.loadURL(startUrl);

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (autoCloseTimer) clearTimeout(autoCloseTimer);
  });

  // :PopupWindow: auto-close after 10 seconds
  autoCloseTimer = setTimeout(() => {
    if (mainWindow) mainWindow.hide();
  }, 10000);
}

/**
 * :SelectionCapture: implementation for various platforms.
 * Captures highlighted text and restores clipboard if no selection is found.
 */
function captureSelectionAndTranslate() {
  const platform = process.platform;
  const previousText = clipboard.readText();
  let command = '';

  if (platform === 'darwin') {
    command = `osascript -e 'tell application "System Events" to keystroke "c" using {command down}'`;
  } else if (platform === 'win32') {
    command = `powershell -command "$wshell = New-Object -ComObject WScript.Shell; $wshell.SendKeys('^c')"`;
  } else if (platform === 'linux') {
    command = `xdotool key ctrl+c`;
  }

  exec(command, (error) => {
    if (error) {
      console.error(`[SelectionCapture Error]: Command execution failed: ${error.message}`);
    }
    
    // 200ms delay to allow OS clipboard update
    setTimeout(() => {
      const currentText = clipboard.readText();
      
      // Conformance to :codeplain::AdditionalFunctionality:: 
      // Check if text is valid (not empty or whitespace)
      const isValidSelection = currentText && currentText.trim().length > 0;

      if (isValidSelection) {
        if (!mainWindow) {
          createPopupWindow();
          mainWindow.webContents.once('did-finish-load', () => {
            mainWindow.webContents.send('translate-text', currentText);
          });
        } else {
          // If window exists, reposition it to the new cursor location before showing
          const cursorPoint = screen.getCursorScreenPoint();
          const display = screen.getDisplayNearestPoint(cursorPoint);
          const workArea = display.workArea;
          
          let x = cursorPoint.x + 20;
          let y = cursorPoint.y + 20;
          
          // Ensure window stays within bounds
          x = Math.min(x, workArea.x + workArea.width - mainWindow.getBounds().width);
          y = Math.min(y, workArea.y + workArea.height - mainWindow.getBounds().height);
          
          mainWindow.setPosition(Math.max(workArea.x, x), Math.max(workArea.y, y));
          mainWindow.show();
          mainWindow.webContents.send('translate-text', currentText);
        }
        console.log(`[SelectionCapture]: Captured ${currentText.length} characters. Showing popup.`);
      } else {
        // :codeplain::AdditionalFunctionality:: Do not show popup for empty/whitespace text
        // Restore previous clipboard content to avoid polluting it with empty strings
        clipboard.writeText(previousText);
        console.log('[SelectionCapture]: Selection was empty or whitespace. Popup suppressed. Clipboard restored.');
      }
    }, 200);
  });
}

app.whenReady().then(() => {
  // Register :GlobalShortcut: Ctrl+T
  const ret = globalShortcut.register('CommandOrControl+T', () => {
    captureSelectionAndTranslate();
  });

  if (!ret) {
    console.error('[GlobalShortcut]: Registration failed for Ctrl+T');
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createPopupWindow();
  });
});

app.on('window-all-closed', () => {
  // Keep app running in background to listen for shortcuts
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

ipcMain.on('close-popup', () => {
  if (mainWindow) {
    mainWindow.hide();
    console.log('[ElectronMain]: Window hidden via close-popup.');
  }
});

ipcMain.on('copy-to-clipboard', (event, text) => {
  clipboard.writeText(text);
});