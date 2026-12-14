@echo off
setlocal
cd /d "%~dp0"
title Vaelen Loom - Story Lab
where node.exe >nul 2>nul
if errorlevel 1 goto missing
where npm.cmd >nul 2>nul
if errorlevel 1 goto missing
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)"
if errorlevel 1 goto missing
if not exist "node_modules\.bin\vite.cmd" (
  echo Installing the project's open-source development dependencies with npm ci.
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
set "HOST=127.0.0.1"
set "PORT=3001"
set "VAELEN_ENABLE_ONLINE=0"
set "DEV_ART=0"
echo Story Lab: http://127.0.0.1:3001/?debug=1
echo Press Ctrl+C here when finished. Story Lab never uses the game's save slot.
start "" /b node.exe scripts\open_story_lab.mjs
call npm.cmd run dev
if errorlevel 1 goto failed
exit /b 0
:missing
echo Story Lab needs Node.js 24 LTS and npm. The portable game does not.
:failed
echo.
pause
exit /b 1
