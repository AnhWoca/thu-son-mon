@echo off
title Thu Son Mon - trang quan ly
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0cong-cu\may-chu.ps1" -Mo web
if errorlevel 1 pause
