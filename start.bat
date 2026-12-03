@echo off
setlocal EnableDelayedExpansion
title FoodVibe - Khoi Dong May Chu

REM Chuyen thu muc hien tai ve dung thu muc chua file start.bat
cd /d "%~dp0"

echo ========================================================
echo         CHAO MUNG BAN DEN VOI HE THONG FOODVIBE
echo    Website Review Quan An - Hom Nay An Gi - Ru Di An
echo ========================================================
echo.

REM 1. Kiem tra Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [LOI] May tinh cua ban chua cai dat Node.js!
    echo Vui long tai va cai dat Node.js tai: https://nodejs.org
    echo.
    echo Dang mo trinh duyet tai Node.js...
    start https://nodejs.org
    echo.
    echo Nhan phim bat ky de thoat...
    pause >nul
    exit /b 1
)

echo [OK] Da tim thay Node.js:
node -v
echo.

REM 2. Cai dat thu vien neu chua co thu muc node_modules
if not exist "node_modules\" (
    echo [1/3] Dang cai dat cac thu vien can thiet qua npm install...
    call npm.cmd install
    if !errorlevel! neq 0 (
        echo [LOI] Khong the cai dat thu vien! Vui long kiem tra ket noi Internet.
        pause
        exit /b 1
    )
    echo [OK] Cai dat thu vien thanh cong!
    echo.
) else (
    echo [1/3] Thu vien node_modules da san sang.
)

REM 3. Kiem tra Database SQLite va nap du lieu mau
if not exist "prisma\dev.db" (
    echo [2/3] Khoi tao co so du lieu SQLite va nap du lieu mau...
    call npx.cmd prisma db push
    call node prisma/seed.js
    echo [OK] Da nap du lieu quan an va tai khoan mau thanh cong!
    echo.
) else (
    echo [2/3] Co so du lieu SQLite da san sang.
)

REM 4. Khoi dong may chu FoodVibe va mo trinh duyet
echo [3/3] Dang khoi dong may chu FoodVibe tai http://localhost:3000...
echo.
echo ========================================================
echo   TRINH DUYET SE TU DONG MO SAU KHI MAY CHU HOAT DONG!
echo   Dia chi truy cap: http://localhost:3000
echo   (Nhan Ctrl + C de dung may chu khi khong su dung)
echo ========================================================
echo.

REM Tu dong mo trinh duyet sau khi may chu san sang
start "" cmd /c "ping 127.0.0.1 -n 4 >nul & start http://localhost:3000"

REM Chay may chu Next.js
call npm.cmd run dev

REM Neu may chu bi dung hoac gap loi, giu nguyen cua so
echo.
echo [THONG BAO] May chu da dung.
pause
