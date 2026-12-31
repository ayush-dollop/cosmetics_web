@echo off
title Cosmetics Web Runner
cls
echo ========================================================
echo   Starting Cosmetics Web (Backend + Frontend)
echo ========================================================
echo.

:: Attempt to start MongoDB service if stopped
net start MongoDB >nul 2>&1

echo [1/2] Launching Backend on http://localhost:5000 ...
start "Cosmetics Backend (Port 5000)" cmd /k "cd /d "%~dp0BACKEND" && npm run dev"

echo [2/2] Launching Frontend on http://localhost:5173 ...
start "Cosmetics Frontend (Vite)" cmd /k "cd /d "%~dp0FRONTEND" && npm run dev"

echo.
echo ========================================================
echo   Both services started in separate terminal windows!
echo   - Frontend: http://localhost:5173
echo   - Backend:  http://localhost:5000/api
echo ========================================================
echo.
pause

