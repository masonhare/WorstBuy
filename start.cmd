@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
    echo Install Node.js 24 or newer to run WorstBuy.
    pause
    exit /b 1
)
if not exist "node_modules\express\package.json" (
    call npm.cmd ci --no-audit --no-fund
    if errorlevel 1 (
        echo WorstBuy could not install its dependencies.
        pause
        exit /b 1
    )
)
node server.js --local %*
if errorlevel 1 (
    pause
    exit /b 1
)
