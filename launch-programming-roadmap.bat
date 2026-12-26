@echo off
setlocal
set "HTML_FILE=%~dp0programming-roadmap.html"

if not exist "%HTML_FILE%" (
    echo Could not find programming-roadmap.html next to this script.
    pause
    exit /b 1
)

start "" "%HTML_FILE%"
exit /b 0
