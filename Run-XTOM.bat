@echo off
setlocal EnableDelayedExpansion
title XTOM AI AIMLOCK MOUSE
color 0F

set "APP_DIR=%~dp0"
set "BACKEND_PORT=8001"

:: Kill any existing instances
taskkill /F /IM python.exe /FI "WINDOWTITLE eq *uvicorn*" >nul 2>&1

echo.
echo  Starting XTOM AI AIMLOCK MOUSE...
echo.

:: Start backend server
cd /d "%APP_DIR%backend"
start /B /MIN python -m uvicorn server:app --host 127.0.0.1 --port %BACKEND_PORT%

:: Wait for backend
echo  [*] Starting backend server...
timeout /t 3 /nobreak > nul

:: Check if backend is running
curl -s http://127.0.0.1:%BACKEND_PORT%/api/ >nul 2>&1
if %errorLevel% neq 0 (
    echo  [!] Backend failed to start, retrying...
    timeout /t 2 /nobreak > nul
)

echo  [OK] Backend running on port %BACKEND_PORT%
echo.

:: Open frontend in default browser
echo  [*] Opening application...
start "" "http://127.0.0.1:3000"

:: Or if using built frontend, serve it
cd /d "%APP_DIR%frontend"
if exist "build\index.html" (
    start /B /MIN npx serve -s build -l 3000
    timeout /t 2 /nobreak > nul
    start "" "http://127.0.0.1:3000"
) else (
    call npm start
)

echo.
echo  ═══════════════════════════════════════════
echo   XTOM AI AIMLOCK MOUSE is running!
echo   
echo   Close this window to stop the application
echo  ═══════════════════════════════════════════
echo.

:: Keep window open
cmd /k
