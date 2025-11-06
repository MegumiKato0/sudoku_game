@echo off
chcp 65001 >nul
title 打包数独游戏

echo ================================
echo    数独游戏 - EXE打包工具
echo ================================
echo.

REM 切换到批处理文件所在目录
cd /d "%~dp0"

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Python环境！
    echo 请先安装Python 3.7或更高版本。
    echo.
    pause
    exit /b 1
)

REM 检查PyInstaller是否安装
python -c "import PyInstaller" >nul 2>&1
if errorlevel 1 (
    echo [提示] 正在安装PyInstaller...
    pip install pyinstaller
    if errorlevel 1 (
        echo [错误] PyInstaller安装失败！
        pause
        exit /b 1
    )
)

REM 检查Flask是否安装
python -c "import flask" >nul 2>&1
if errorlevel 1 (
    echo [提示] 正在安装Flask...
    pip install flask
    if errorlevel 1 (
        echo [错误] Flask安装失败！
        pause
        exit /b 1
    )
)

echo [开始] 正在打包应用...
echo [提示] 这可能需要几分钟时间，请耐心等待...
echo.

python build.py

if errorlevel 1 (
    echo.
    echo [错误] 打包失败！
    pause
    exit /b 1
)

echo.
echo ================================
echo [成功] 打包完成！
echo ================================
echo.
echo 可执行文件位置：dist\数独游戏.exe
echo.
echo 您可以将此EXE文件复制到任何Windows电脑上运行。
echo.

pause

