@echo off
chcp 65001 > nul
REM GitHub 저장소(pluskj/jiwoncheck)로 코드 업로드
cd /d "%~dp0"
git push -u origin main
if %ERRORLEVEL% NEQ 0 (
    echo [오류] 업로드에 실패했습니다. 위 메시지를 확인해 주세요.
    pause
    exit /b %ERRORLEVEL%
)
echo [완료] GitHub 업로드가 성공적으로 끝났습니다!
pause
