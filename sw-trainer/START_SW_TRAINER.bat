@echo off
rem SW Trainer — starts the local server and opens the app. Needs Python 3 (same as ShopLab).
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8770
  py -3 server.py
  goto :end
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8770
  python server.py
  goto :end
)
echo Python 3 was not found. Install it from https://www.python.org/downloads/ (tick "Add python.exe to PATH").
echo You can still open index.html directly in Chrome or Edge, but the AI coach and PDF links need the server.
pause
:end
