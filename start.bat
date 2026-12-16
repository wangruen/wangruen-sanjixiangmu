@echo off
chcp 65001 >nul
title 拼多多三级项目 本地服务 8528
echo ============================================
echo   拼多多三级项目 - 本地启动
echo ============================================
echo.

REM 检查 node
where node >nul 2>&1
if errorlevel 1 (
  echo ❌ 找不到 node.exe，请先安装 Node.js
  pause
  exit /b 1
)

REM 检查 MySQL 服务
sc query MySQL80 | findstr "RUNNING" >nul 2>&1
if errorlevel 1 (
  echo ⚠️  MySQL 服务未运行，正在启动...
  net start MySQL80 >nul 2>&1
  timeout /t 2 /nobreak >nul
)

REM 切目录
cd /d "d:\Python\高级网页\wbporojectwangruen\24002120528-王如恩\三级项目\backend"

REM 杀旧 node
taskkill /f /im node.exe >nul 2>&1

echo.
echo ✅ 正在启动 Express...
echo    前端: http://localhost:8528/index.html
echo    后台: http://localhost:8528/admin.html
echo.
echo ⚠️  本窗口保持打开 = 服务运行中
echo    关闭窗口 = 停止服务
echo ============================================

"D:\Python\高级网页\node.exe" server.js
pause
