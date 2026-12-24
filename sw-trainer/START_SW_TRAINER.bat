@echo off
rem SW Trainer: starts the local server, which opens the app in the browser when it is ready. Needs Python 3 (same as ShopLab).
rem If an older copy of SW Trainer is still running, the server says so and offers to close it.
title SW Trainer
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 server.py --open
  goto :done
)
where python >nul 2>nul
if %errorlevel%==0 (
  python server.py --open
  goto :done
)
echo Python 3 was not found. Install it from https://www.python.org/downloads/ (tick "Add python.exe to PATH").
echo You can still open index.html directly in Chrome or Edge, but the AI coach and PDF links need the server.
pause
goto :end
:done
rem keep the window open when the server could not start, so its message can be read
if errorlevel 1 pause
:end
