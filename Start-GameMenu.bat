@echo off
title GameMenu Launcher Backend
cd /d "%~dp0"
start "" pythonw.exe "%~dp0server.py"
if errorlevel 1 (
    python.exe "%~dp0server.py"
)
