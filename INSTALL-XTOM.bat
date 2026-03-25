@echo off
setlocal EnableDelayedExpansion
title XTOM AI AIMLOCK MOUSE - One Click Installer
color 0A

echo.
echo  ╔═══════════════════════════════════════════════════════════╗
echo  ║     XTOM AI AIMLOCK MOUSE - ONE CLICK INSTALLER          ║
echo  ║                  Windows 10 Edition                       ║
echo  ╚═══════════════════════════════════════════════════════════╝
echo.

:: Check admin rights
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] Requesting Administrator privileges...
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)

set "INSTALL_DIR=%LOCALAPPDATA%\XTOM-AI-AIMLOCK"
set "DESKTOP=%USERPROFILE%\Desktop"
set "STARTMENU=%APPDATA%\Microsoft\Windows\Start Menu\Programs"

echo [INFO] Installation Directory: %INSTALL_DIR%
echo.

:: Create install directory
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

echo [1/6] Checking Python...
python --version >nul 2>&1
if %errorLevel% neq 0 (
    echo [*] Installing Python silently...
    powershell -Command "& {Invoke-WebRequest -Uri 'https://www.python.org/ftp/python/3.11.7/python-3.11.7-amd64.exe' -OutFile '%TEMP%\python_installer.exe'}"
    %TEMP%\python_installer.exe /quiet InstallAllUsers=0 PrependPath=1 Include_pip=1
    set "PATH=%LOCALAPPDATA%\Programs\Python\Python311;%LOCALAPPDATA%\Programs\Python\Python311\Scripts;%PATH%"
    echo [OK] Python installed
) else (
    echo [OK] Python found
)

echo [2/6] Checking Node.js...
node --version >nul 2>&1
if %errorLevel% neq 0 (
    echo [*] Installing Node.js silently...
    powershell -Command "& {Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.10.0/node-v20.10.0-x64.msi' -OutFile '%TEMP%\node_installer.msi'}"
    msiexec /i "%TEMP%\node_installer.msi" /qn
    set "PATH=%PROGRAMFILES%\nodejs;%PATH%"
    echo [OK] Node.js installed
) else (
    echo [OK] Node.js found
)

echo [3/6] Copying application files...
xcopy /E /I /Y "%~dp0backend" "%INSTALL_DIR%\backend" >nul
xcopy /E /I /Y "%~dp0frontend" "%INSTALL_DIR%\frontend" >nul
xcopy /E /I /Y "%~dp0electron" "%INSTALL_DIR%\electron" >nul
echo [OK] Files copied

echo [4/6] Installing backend dependencies...
cd /d "%INSTALL_DIR%\backend"
pip install -r requirements.txt --quiet --disable-pip-version-check 2>nul
echo [OK] Backend ready

echo [5/6] Building frontend...
cd /d "%INSTALL_DIR%\frontend"
call npm install --silent 2>nul
call npm run build --silent 2>nul
echo [OK] Frontend built

echo [6/6] Creating shortcuts...

:: Create launcher script
(
echo @echo off
echo title XTOM AI AIMLOCK MOUSE
echo cd /d "%INSTALL_DIR%\backend"
echo start /B python -m uvicorn server:app --host 127.0.0.1 --port 8001
echo timeout /t 3 /nobreak ^> nul
echo start "" "%INSTALL_DIR%\frontend\build\index.html"
echo exit
) > "%INSTALL_DIR%\Launch-XTOM.bat"

:: Create desktop shortcut
powershell -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%DESKTOP%\XTOM AI AIMLOCK MOUSE.lnk'); $s.TargetPath = '%INSTALL_DIR%\Launch-XTOM.bat'; $s.WorkingDirectory = '%INSTALL_DIR%'; $s.Description = 'XTOM AI AIMLOCK MOUSE'; $s.Save()"

:: Create start menu shortcut
powershell -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%STARTMENU%\XTOM AI AIMLOCK MOUSE.lnk'); $s.TargetPath = '%INSTALL_DIR%\Launch-XTOM.bat'; $s.WorkingDirectory = '%INSTALL_DIR%'; $s.Description = 'XTOM AI AIMLOCK MOUSE'; $s.Save()"

:: Create uninstaller
(
echo @echo off
echo title Uninstall XTOM AI AIMLOCK MOUSE
echo echo Uninstalling XTOM AI AIMLOCK MOUSE...
echo rmdir /s /q "%INSTALL_DIR%"
echo del "%DESKTOP%\XTOM AI AIMLOCK MOUSE.lnk"
echo del "%STARTMENU%\XTOM AI AIMLOCK MOUSE.lnk"
echo echo Uninstall complete!
echo pause
) > "%INSTALL_DIR%\Uninstall.bat"

echo [OK] Shortcuts created

echo.
echo  ╔═══════════════════════════════════════════════════════════╗
echo  ║           INSTALLATION COMPLETE!                          ║
echo  ╠═══════════════════════════════════════════════════════════╣
echo  ║  Desktop shortcut: XTOM AI AIMLOCK MOUSE                 ║
echo  ║  Install folder: %INSTALL_DIR%
echo  ║  To uninstall: Run Uninstall.bat in install folder       ║
echo  ╚═══════════════════════════════════════════════════════════╝
echo.
echo Press any key to launch XTOM AI AIMLOCK MOUSE...
pause >nul

:: Launch the app
start "" "%INSTALL_DIR%\Launch-XTOM.bat"
exit
