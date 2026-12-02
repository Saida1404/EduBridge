@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo [1/2] Node.js paketlari o'rnatilmoqda...
call npm install
if errorlevel 1 (echo Node paketlarini o'rnatishda xato. Node.js va internetni tekshiring.& pause & exit /b 1)
echo [2/2] Python gRPC paketlari o'rnatilmoqda...
python -m pip install -r rpc_demo\requirements.txt
if errorlevel 1 (echo Python paketlarini o'rnatishda xato. Python va internetni tekshiring.& pause & exit /b 1)
echo Tayyor! Endi START_RPC.bat faylini ishga tushiring.
pause
