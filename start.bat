@echo off
REM start.bat — Windows build & run script
REM One command to install, build, and start the GitHub Contribution Dashboard.
REM
setlocal enabledelayedexpansion

cd /d "%~dp0"

echo === GitHub Contribution Dashboard ===
echo.

REM 1. Install dependencies
echo [1/3] Installing dependencies...
cd server
call npm install --silent
cd ..

cd client
call npm install --silent
cd ..
echo   ^| Dependencies installed
echo.

REM 2. Build the frontend
echo [2/3] Building frontend (vite)...
cd client
call npm run build
cd ..
echo   ^| Frontend built
echo.

REM 3. Start the Express server (serves built frontend + API)
echo [3/3] Starting server on http://localhost:4000
echo.
cd server
call npx tsx index.ts

endlocal
