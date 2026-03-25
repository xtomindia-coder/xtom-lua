# XTOM AI AIMLOCK MOUSE - Desktop App Conversion Guide

## Overview
This guide will help you convert the XTOM AI AIMLOCK MOUSE web application into a standalone Windows desktop executable (.exe) using Electron.

---

## Step 1: Download Code from Emergent

1. Go to your Emergent dashboard
2. Click on **"Download Code"** button for this project
3. Extract the downloaded ZIP file to a folder (e.g., `C:\XTOM-App`)

---

## Step 2: Install Prerequisites

### Install Node.js
1. Download Node.js from: https://nodejs.org/ (LTS version recommended)
2. Run the installer and follow the prompts
3. Verify installation by opening Command Prompt and typing:
   ```
   node --version
   npm --version
   ```

### Install Python (for backend)
1. Download Python from: https://www.python.org/downloads/
2. During installation, CHECK "Add Python to PATH"
3. Verify: `python --version`

---

## Step 3: Setup the Desktop App

### 3.1 Create Electron App Folder
Create a new folder called `xtom-desktop` and copy these files into it:

```
xtom-desktop/
├── electron/
│   ├── main.js          (provided below)
│   ├── preload.js       (provided below)
│   └── package.json     (provided below)
├── frontend/            (copy from downloaded code)
├── backend/             (copy from downloaded code)
└── start-app.bat        (provided below)
```

### 3.2 Create electron/main.js
```javascript
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

// Backend server port
const BACKEND_PORT = 8001;
const FRONTEND_PORT = 3000;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    frame: false, // Frameless for custom title bar
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a0a',
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load the React app
  mainWindow.loadURL(`http://localhost:${FRONTEND_PORT}`);

  // Open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function startBackend() {
  const backendPath = path.join(__dirname, '..', 'backend');
  
  // Start Python backend
  backendProcess = spawn('python', ['-m', 'uvicorn', 'server:app', '--host', '0.0.0.0', '--port', String(BACKEND_PORT)], {
    cwd: backendPath,
    shell: true
  });

  backendProcess.stdout.on('data', (data) => {
    console.log(`Backend: ${data}`);
  });

  backendProcess.stderr.on('data', (data) => {
    console.error(`Backend Error: ${data}`);
  });
}

app.whenReady().then(() => {
  startBackend();
  
  // Wait for backend to start
  setTimeout(createWindow, 3000);
});

app.on('window-all-closed', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
```

### 3.3 Create electron/preload.js
```javascript
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  isElectron: true
});
```

### 3.4 Create electron/package.json
```json
{
  "name": "xtom-ai-aimlock-mouse",
  "version": "1.0.0",
  "description": "XTOM AI AIMLOCK MOUSE - Professional Aimlock Software",
  "main": "main.js",
  "author": "XTOM AI_BRAZIL",
  "license": "MIT",
  "scripts": {
    "start": "electron .",
    "build": "electron-builder",
    "build:win": "electron-builder --win",
    "build:portable": "electron-builder --win portable"
  },
  "build": {
    "appId": "com.xtom.aimlock",
    "productName": "XTOM AI AIMLOCK MOUSE",
    "directories": {
      "output": "dist"
    },
    "files": [
      "**/*",
      "../frontend/build/**/*",
      "../backend/**/*"
    ],
    "win": {
      "target": [
        {
          "target": "nsis",
          "arch": ["x64"]
        },
        {
          "target": "portable",
          "arch": ["x64"]
        }
      ],
      "icon": "icon.ico"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "installerIcon": "icon.ico",
      "uninstallerIcon": "icon.ico",
      "installerHeaderIcon": "icon.ico"
    }
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.9.1"
  }
}
```

---

## Step 4: Build Process

### 4.1 Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 4.2 Build Frontend
```bash
cd frontend
npm install
npm run build
```

### 4.3 Update Frontend Environment
Edit `frontend/.env` before building:
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

### 4.4 Install Electron Dependencies
```bash
cd electron
npm install
```

### 4.5 Build the EXE
```bash
cd electron
npm run build:win
```

The .exe files will be created in `electron/dist/` folder:
- `XTOM AI AIMLOCK MOUSE Setup.exe` - Installer version
- `XTOM AI AIMLOCK MOUSE.exe` - Portable version

---

## Step 5: Quick Start Script

### Create start-app.bat (for development/testing)
```batch
@echo off
title XTOM AI AIMLOCK MOUSE

echo Starting XTOM AI AIMLOCK MOUSE...
echo.

:: Start Backend
cd backend
start /B python -m uvicorn server:app --host 0.0.0.0 --port 8001

:: Wait for backend
timeout /t 3 /nobreak > nul

:: Start Frontend
cd ../frontend
start /B npm start

:: Wait for frontend
timeout /t 5 /nobreak > nul

:: Open in browser (for testing)
start http://localhost:3000

echo.
echo XTOM AI AIMLOCK MOUSE is running!
echo Press any key to stop...
pause > nul

:: Cleanup
taskkill /F /IM python.exe 2>nul
taskkill /F /IM node.exe 2>nul
```

---

## Alternative: Simpler Portable Method

If you want a simpler approach without full Electron packaging:

### Use electron-packager
```bash
npm install -g electron-packager
cd electron
electron-packager . "XTOM AI AIMLOCK MOUSE" --platform=win32 --arch=x64 --icon=icon.ico --out=dist
```

---

## Troubleshooting

### "Python not found"
- Make sure Python is added to PATH
- Try using `python3` instead of `python`

### "Module not found" errors
- Run `pip install -r requirements.txt` in backend folder
- Run `npm install` in frontend and electron folders

### Backend won't start
- Check if port 8001 is available
- Try running backend manually: `python -m uvicorn server:app --port 8001`

### White screen in Electron
- Backend may not be running
- Check console for errors (Ctrl+Shift+I in Electron window)

---

## File Structure After Setup

```
xtom-desktop/
├── electron/
│   ├── main.js
│   ├── preload.js
│   ├── package.json
│   ├── icon.ico          (your app icon)
│   └── dist/             (built exe files)
├── frontend/
│   ├── build/            (production build)
│   ├── src/
│   ├── package.json
│   └── .env
├── backend/
│   ├── server.py
│   ├── requirements.txt
│   └── .env
└── start-app.bat
```

---

## Notes

1. **MongoDB**: The app uses MongoDB. For desktop, you can:
   - Use MongoDB Atlas (cloud) - update MONGO_URL in backend/.env
   - Install MongoDB locally
   - Use SQLite instead (requires code changes)

2. **KeyAuth**: The app connects to KeyAuth servers for authentication. Make sure internet is available.

3. **Icon**: Replace `icon.ico` with your own 256x256 .ico file for branding.

---

## Support

For questions about:
- **Emergent Platform**: support@emergent.sh
- **KeyAuth Integration**: keyauth.cc/discord
- **Electron**: electronjs.org/docs

