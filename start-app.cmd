@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Please install Node.js or add it to PATH.
  pause
  exit /b 1
)

echo Starting Ecolingo Sound Lab...
echo App URL: http://127.0.0.1:4175
echo Keep this window open while using the app.
echo.

start "" "http://127.0.0.1:4175"
node server.js

echo.
echo Server stopped.
pause
