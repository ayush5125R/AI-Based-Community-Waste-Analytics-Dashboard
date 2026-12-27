@echo off
setlocal

set "PROJECT_ROOT=%~dp0"

rem Reuse services that are already responding; start only what is missing.
curl.exe --silent --fail http://127.0.0.1:5000/api/summary >nul 2>&1
if errorlevel 1 (
    start "Wastewise Flask API" powershell.exe -NoExit -Command "Set-Location -LiteralPath '%PROJECT_ROOT%backend'; .\.venv\Scripts\python.exe app.py"
)

curl.exe --silent --fail http://127.0.0.1:5173/ >nul 2>&1
if errorlevel 1 (
    start "Wastewise React" powershell.exe -NoExit -Command "Set-Location -LiteralPath '%PROJECT_ROOT%frontend'; npm.cmd run dev -- --host 127.0.0.1"
)

echo Waiting for Wastewise to be ready.
echo If Flask asks for a database password, enter it in the Flask PowerShell window.
set /a WAIT_SECONDS=0

:wait_for_services
curl.exe --silent --fail http://127.0.0.1:5000/api/summary >nul 2>&1
if errorlevel 1 goto wait_again
curl.exe --silent --fail http://127.0.0.1:5173/ >nul 2>&1
if errorlevel 1 goto wait_again

start "" "http://127.0.0.1:5173/"
exit /b 0

:wait_again
if %WAIT_SECONDS% GEQ 180 goto timed_out
timeout /t 1 /nobreak >nul
set /a WAIT_SECONDS+=1
goto wait_for_services

:timed_out
echo.
echo The dashboard did not become ready within 3 minutes.
echo Check the Flask and React PowerShell windows for errors, then run this launcher again.
pause
exit /b 1
