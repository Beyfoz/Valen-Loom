@echo off
setlocal
cd /d "%~dp0"
title Vaelen Loom - local game
if not exist "dist\index.html" goto missing_dist
set "PREVIEW=preview_build.py"
if not exist "%PREVIEW%" set "PREVIEW=scripts\preview_build.py"
if not exist "%PREVIEW%" goto missing_files
where py.exe >nul 2>nul
if errorlevel 1 goto test_python
py -3 -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" 2>nul
if errorlevel 1 goto test_python
echo Game: http://127.0.0.1:4173/
echo Keep this window open while playing. Press Ctrl+C here to stop.
py -3 "%PREVIEW%" --open
goto done
:test_python
where python.exe >nul 2>nul
if errorlevel 1 goto missing_python
python -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" 2>nul
if errorlevel 1 goto missing_python
echo Game: http://127.0.0.1:4173/
echo Keep this window open while playing. Press Ctrl+C here to stop.
python "%PREVIEW%" --open
goto done
:missing_python
echo Python 3.10 or later was not found. Use VaelenLoom.exe instead.
echo This launcher never installs anything automatically.
goto failed
:missing_dist
echo The game's dist folder is missing. Extract the complete Windows ZIP first.
goto failed
:missing_files
echo preview_build.py is missing. Extract the complete Windows ZIP first.
goto failed
:done
if errorlevel 1 goto failed
exit /b 0
:failed
echo.
pause
exit /b 1
