@echo off
title PeerPath Launcher
cd /d "%~dp0"
set OLLAMA_KEEP_ALIVE=1h

echo [1/5] Restarting Ollama...
taskkill /f /im "ollama app.exe" >nul 2>&1
taskkill /f /im ollama.exe >nul 2>&1
start "PeerPath Ollama" /min cmd /k "ollama serve"
for /l %%i in (1,1,30) do (
  curl -s http://localhost:11434 >nul 2>&1 && goto ollama_ready
  timeout /t 1 /nobreak >nul
)
echo Ollama did not start.
:ollama_ready

if not exist "server\node_modules" call npm install --prefix server
if not exist "client\node_modules" call npm install --prefix client

echo [2/5] Demo data
choice /c YN /t 10 /d N /m "Reset demo data with seed.js"
if errorlevel 2 goto skip_seed
pushd server
node seed.js
popd
:skip_seed

echo [3/5] Starting server and client...
netstat -ano | findstr /r /c:":5000 .*LISTENING" >nul
if errorlevel 1 start "PeerPath Server" /d "%~dp0server" cmd /k "npm run dev"
netstat -ano | findstr /r /c:":5173 .*LISTENING" >nul
if errorlevel 1 start "PeerPath Client" /d "%~dp0client" cmd /k "npm run dev"

echo [4/5] Loading the AI model, please wait...
curl -s http://localhost:11434/api/generate -d "{\"model\":\"qwen3.5:4b\",\"options\":{\"num_ctx\":8192}}"
echo.

echo [5/5] Opening the site and slides...
for /l %%i in (1,1,30) do (
  curl -s http://localhost:5173 >nul 2>&1 && goto site_ready
  timeout /t 1 /nobreak >nul
)
:site_ready
start "" http://localhost:5173
for %%f in (PeerPath-slides*.html) do start "" "%%f"

echo.
echo Ready. You can close this window.
pause >nul
