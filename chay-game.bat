@echo off
title Thu Son Mon - game
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0cong-cu\may-chu.ps1" -Mo game
if errorlevel 1 pause
