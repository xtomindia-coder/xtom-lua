@echo off
title XTOM AI AIMLOCK MOUSE - Build EXE
color 0A

echo.
echo  Building XTOM AI AIMLOCK MOUSE Desktop App
echo  ===========================================
echo.

:: Check prerequisites
echo Checking prerequisites...

python --version >nul 2>&1
if errorlevel 1 (
    echo [X] Python not found
    goto :error
) else (
    echo [OK] Python found
)

node --version >nul 2>&1
if errorlevel 1 (
    echo [X] Node.js not found
    goto :error
) else (
    echo [OK] Node.js found
)

npm --version >nul 2>&1
if errorlevel 1 (
    echo [X] npm not found
    goto :error
) else (
    echo [OK] npm found
)

echo.
echo Step 1: Installing backend dependencies...
cd backend
pip install -r requirements.txt --quiet
if errorlevel 1 goto :error

echo Step 2: Installing frontend dependencies...
cd ../frontend
call npm install --silent
if errorlevel 1 goto :error

echo Step 3: Building frontend for production...
call npm run build
if errorlevel 1 goto :error

echo Step 4: Installing Electron dependencies...
cd ../electron
call npm install --silent
if errorlevel 1 goto :error

echo Step 5: Building Windows executable...
call npm run build:win
if errorlevel 1 goto :error

echo.
echo =============================================
echo  BUILD SUCCESSFUL!
echo =============================================
echo.
echo Your executable files are in: electron\dist\
echo.
echo Files created:
dir /b dist\*.exe 2>nul
echo.
pause
exit /b 0

:error
echo.
echo =============================================
echo  BUILD FAILED!
echo =============================================
echo Please check the error messages above.
pause
exit /b 1
