@echo off
echo ========================================
echo   XTOM LUA APK BUILDER
echo   One-Click Build System
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo.
    echo Please install Node.js first:
    echo 1. Go to: https://nodejs.org/
    echo 2. Download and install
    echo 3. Run this script again
    echo.
    pause
    exit /b 1
)

echo [1/5] Node.js found! Version:
node --version
echo.

echo [2/5] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)
echo Dependencies installed!
echo.

echo [3/5] Installing EAS CLI...
call npm install -g eas-cli
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install EAS CLI
    pause
    exit /b 1
)
echo EAS CLI installed!
echo.

echo [4/5] Logging in to Expo...
echo.
echo ========================================
echo   EXPO LOGIN REQUIRED
echo ========================================
echo.
echo If you don't have an Expo account:
echo 1. Go to: https://expo.dev/signup
echo 2. Create account (takes 1 minute)
echo 3. Come back here and enter credentials
echo.
call eas login
if %errorlevel% neq 0 (
    echo [ERROR] Login failed
    pause
    exit /b 1
)
echo Login successful!
echo.

echo [5/5] Building APK...
echo.
echo ========================================
echo   BUILDING YOUR APK
echo   This will take 15-20 minutes
echo ========================================
echo.
call eas build --platform android --profile preview
if %errorlevel% neq 0 (
    echo [ERROR] Build failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo   BUILD COMPLETE!
echo ========================================
echo.
echo Your APK download link is above!
echo Download it and install on your Android phone.
echo.
echo App Name: Xtom Lua
echo Login: BLACKXTOM / Yp1Kd8Lr8W
echo.
pause
