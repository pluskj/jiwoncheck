@echo off
chcp 65001 > nul
REM 지원금체크 로컬 개발 서버 실행
cd /d "%~dp0web"
call npm.cmd run dev
pause
