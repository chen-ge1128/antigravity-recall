@echo off
setlocal
cd /d "%~dp0" || exit /b 1
node setup.mjs install
if errorlevel 1 (
  pause
  exit /b 1
)
pause
