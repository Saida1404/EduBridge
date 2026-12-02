@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js topilmadi. Avval Node.js o'rnating.& pause & exit /b 1)
where python >nul 2>nul || (echo Python topilmadi. Avval Python o'rnating.& pause & exit /b 1)
start "EduBridge gRPC Server" cmd /k "cd /d "%~dp0" && python rpc_demo\server.py"
timeout /t 2 /nobreak >nul
start "EduBridge API Gateway" cmd /k "cd /d "%~dp0" && npm run start:gateway"
timeout /t 3 /nobreak >nul
start "" "%~dp0amaliyot_platforma_updated\index.html"
echo EduBridge ishga tushirildi. Ikkala terminal oynasini yopmang.
pause
