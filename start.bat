@echo off
echo ============================================
echo   Pythia Web App - Setup and Launch
echo ============================================
echo.
echo [1/2] Installing dependencies...
npm install
if %ERRORLEVEL% neq 0 (
  echo ERROR: npm install failed!
  pause
  exit /b 1
)
echo.
echo [2/2] Starting development server...
echo Open http://localhost:3000 in your browser!
echo.
npm run dev
pause
