@echo off
chcp 65001 >nul
title 数独游戏

echo ================================
echo      数独游戏 - 启动中...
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

REM 检查依赖是否安装
python -c "import flask" >nul 2>&1
if errorlevel 1 (
    echo [提示] 正在安装依赖包...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo [错误] 依赖安装失败！
        pause
        exit /b 1
    )
)

echo [启动] 正在启动游戏服务器...
echo [提示] 浏览器将自动打开
echo [提示] 按 Ctrl+C 可以停止游戏
echo.

python run.py

if errorlevel 1 (
    echo.
    echo [错误] 程序运行出错！
    pause
)

pause

