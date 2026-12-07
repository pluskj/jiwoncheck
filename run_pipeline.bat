@echo off
chcp 65001 > nul
REM 지원금체크 공공데이터 수집 및 요약 파이프라인 실행
set "PYTHON_EXE=C:\Users\mplus\AppData\Local\Python\pythoncore-3.14-64\python.exe"
if not exist "%PYTHON_EXE%" (
    set "PYTHON_EXE=python"
)
"%PYTHON_EXE%" "%~dp0pipeline\collect_grants.py"
if %ERRORLEVEL% NEQ 0 (
    echo [오류] 파이프라인 실행 중 문제가 발생했습니다.
    pause
    exit /b %ERRORLEVEL%
)
echo [완료] 데이터 동기화가 끝났습니다.
pause
