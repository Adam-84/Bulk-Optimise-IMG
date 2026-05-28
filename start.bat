@echo off
cd /d "%~dp0"

REM Ajoute Node.js au PATH pour cette session (install standard Windows)
set "NODE_DIR=C:\Program Files\nodejs"
if exist "%NODE_DIR%\node.exe" (
  set "PATH=%NODE_DIR%;%PATH%"
)

where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo Node.js n'est pas installe ou pas dans le PATH.
  echo.
  echo Installez Node.js LTS : https://nodejs.org/
  echo Ou dans PowerShell : winget install OpenJS.NodeJS.LTS
  echo.
  echo Puis fermez et rouvrez ce terminal avant de relancer start.bat
  pause
  exit /b 1
)

echo Installation des dependances si necessaire...
call npm install
if errorlevel 1 (
  echo.
  echo Echec de npm install. Verifiez votre connexion Internet.
  pause
  exit /b 1
)

echo.
echo Demarrage d'Optimise Img...
call npm start
pause
