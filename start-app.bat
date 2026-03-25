@echo off
title XTOM AI AIMLOCK MOUSE - Launcher
color 0F

echo.
echo  ██╗  ██╗████████╗ ██████╗ ███╗   ███╗
echo  ╚██╗██╔╝╚══██╔══╝██╔═══██╗████╗ ████║
echo   ╚███╔╝    ██║   ██║   ██║██╔████╔██║
echo   ██╔██╗    ██║   ██║   ██║██║╚██╔╝██║
echo  ██╔╝ ██╗   ██║   ╚██████╔╝██║ ╚═╝ ██║
echo  ╚═╝  ╚═╝   ╚═╝    ╚═════╝ ╚═╝     ╚═╝
echo.
echo  AI AIMLOCK MOUSE - PROFESSIONAL AIMLOCK
echo  =========================================
echo.

:: Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found! Please install Python first.
    echo Download from: https://www.python.org/downloads/
    pause
    exit /b 1
)

:: Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found! Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo [1/4] Installing backend dependencies...
cd backend
pip install -r requirements.txt --quiet
if errorlevel 1 (
    echo [ERROR] Failed to install backend dependencies
    pause
    exit /b 1
)

echo [2/4] Starting backend server...
start /B python -m uvicorn server:app --host 127.0.0.1 --port 8001

:: Wait for backend
timeout /t 3 /nobreak > nul

echo [3/4] Installing frontend dependencies...
cd ../frontend
call npm install --silent

echo [4/4] Starting application...
call npm start

:: Cleanup on exit
taskkill /F /IM python.exe /FI "WINDOWTITLE eq *uvicorn*" 2>nul
