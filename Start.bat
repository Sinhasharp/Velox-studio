@echo off
title Velox Studio Server
color 0B
echo ===================================================
echo             Velox Studio - Local Server           
echo ===================================================
echo.
echo Starting the backend server...
echo.
echo (Leave this window open while using the app. Close it to stop the server.)
echo.

:: Ensure dependencies are installed just in case
if not exist "node_modules" (
    echo First-time setup: Installing dependencies...
    call npm install
)

:: Run the server
node server/server.js
if errorlevel 1 (
    echo.
    echo [ERROR] Server exited with an error.
    pause
)
