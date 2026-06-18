@echo off
setlocal

set "ROOT=%CLAUDE_PLUGIN_ROOT%"
if "%ROOT%"=="" set "ROOT=%~dp0.."

rem Avoid project-specific NODE_OPTIONS breaking plugin hooks.
set "NODE_OPTIONS="

if defined NODE_BIN if exist "%NODE_BIN%" (
  "%NODE_BIN%" "%ROOT%\dist\index.js" %*
  exit /b %errorlevel%
)

where node >nul 2>nul
if %errorlevel%==0 (
  node "%ROOT%\dist\index.js" %*
  exit /b %errorlevel%
)

echo Error: Node.js not found. Is node in your PATH? 1>&2
echo - The CodeTime Claude Code plugin requires Node to run. 1>&2
echo - set NODE_BIN to the absolute path of node.exe 1>&2
exit /b 127
