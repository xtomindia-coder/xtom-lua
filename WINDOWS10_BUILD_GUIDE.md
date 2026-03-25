# XTOM AI AIMLOCK MOUSE - Windows 10 EXE Build Guide

## Quick Start (Windows 10)

### Step 1: Download from Emergent
1. Click **"Download Code"** in Emergent dashboard
2. Extract ZIP to `C:\XTOM-App`

### Step 2: Install Required Software
Download and install:
- **Node.js**: https://nodejs.org/ (LTS version)
- **Python**: https://python.org/downloads/ (Check "Add to PATH")

### Step 3: Build the EXE
1. Open the extracted folder
2. Double-click **`build-exe.bat`**
3. Wait for build to complete (~5-10 minutes)
4. Find your EXE in `electron\dist\` folder

---

## Files You'll Get

After building, you'll have in `electron\dist\`:
```
XTOM AI AIMLOCK MOUSE-1.0.0-Win10-Setup.exe    (Installer - 85MB)
XTOM AI AIMLOCK MOUSE-1.0.0-Win10-Portable.exe (Portable - 85MB)
```

**Installer**: Installs to Program Files, creates shortcuts
**Portable**: Single .exe file, runs from anywhere

---

## Manual Build Steps

If the batch file doesn't work:

```cmd
:: Open Command Prompt in the extracted folder

:: 1. Install backend
cd backend
pip install -r requirements.txt

:: 2. Build frontend  
cd ../frontend
npm install
set REACT_APP_BACKEND_URL=http://localhost:8001
npm run build

:: 3. Build EXE
cd ../electron
npm install
npm run build:win
```

---

## Folder Structure

```
C:\XTOM-App\
├── backend\
│   ├── server.py
│   ├── requirements.txt
│   └── .env
├── frontend\
│   ├── src\
│   ├── build\         (created after npm run build)
│   └── package.json
├── electron\
│   ├── main.js
│   ├── preload.js
│   ├── package.json
│   ├── assets\        (put icon.ico here)
│   └── dist\          (EXE files created here)
├── build-exe.bat
├── start-app.bat
└── ELECTRON_BUILD_GUIDE.md
```

---

## Windows 10 Requirements

- Windows 10 version 1903 or later
- 64-bit or 32-bit (both supported)
- 4GB RAM minimum
- Internet connection (for KeyAuth)

---

## Troubleshooting Windows 10

### "Windows protected your PC" message
1. Click "More info"
2. Click "Run anyway"

### "Python not found"
1. Reinstall Python
2. Check "Add Python to PATH" during install
3. Restart Command Prompt

### "npm not found"
1. Reinstall Node.js
2. Restart Command Prompt

### App won't start
1. Check if antivirus is blocking
2. Run as Administrator
3. Check Windows Defender settings

### Backend error
Make sure MongoDB is configured:
- Use MongoDB Atlas (cloud) - recommended
- Or install MongoDB locally

---

## MongoDB Setup for Desktop

### Option 1: MongoDB Atlas (Recommended)
1. Go to https://mongodb.com/atlas
2. Create free account
3. Create a cluster
4. Get connection string
5. Update `backend\.env`:
   ```
   MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/xtom_db
   ```

### Option 2: Local MongoDB
1. Download: https://www.mongodb.com/try/download/community
2. Install MongoDB Community Server
3. Keep default settings in `backend\.env`:
   ```
   MONGO_URL=mongodb://localhost:27017
   ```

---

## Creating App Icon

1. Create a 256x256 PNG image
2. Convert to .ico using: https://convertico.com/
3. Save as `electron\assets\icon.ico`

---

## Distribution

To share your app:
1. Use the **Portable** version - single file, no install needed
2. Or share the **Setup** installer for proper installation

Users need:
- Windows 10 (64-bit recommended)
- Internet connection for KeyAuth login
- No additional software required!

---

## Support

- Emergent Platform: support@emergent.sh
- KeyAuth: keyauth.cc/discord
