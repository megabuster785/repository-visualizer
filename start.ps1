Write-Host "Starting Asset Analyzer..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList @("-NoExit", "-Command", "Write-Host 'Backend starting...' -ForegroundColor Green; cd 'C:\Users\lenovo 6pin\OneDrive\Asset-Analyzer\artifacts\api-server'; `$env:PORT='3000'; `$env:GEMINI_API_KEY='AQ.Ab8RN6J7AWue_-xJqdxMQSsNB5sbQACnxLNcaCrEAZlDfCeItA'; node --enable-source-maps ./dist/index.mjs")

Start-Sleep -Seconds 3

Start-Process powershell -ArgumentList @("-NoExit", "-Command", "Write-Host 'Mockup Sandbox starting...' -ForegroundColor Yellow; cd 'C:\Users\lenovo 6pin\OneDrive\Asset-Analyzer\artifacts\mockup-sandbox'; `$env:PORT='3001'; `$env:BASE_PATH='/'; pnpm run dev")

Start-Process powershell -ArgumentList @("-NoExit", "-Command", "Write-Host 'Repo Visualizer starting...' -ForegroundColor Magenta; cd 'C:\Users\lenovo 6pin\OneDrive\Asset-Analyzer\artifacts\repo-visualizer'; `$env:PORT='3003'; `$env:BASE_PATH='/'; pnpm run dev")

Write-Host "All servers starting!" -ForegroundColor Cyan
Write-Host "Open http://localhost:3003 in your browser" -ForegroundColor Green
Start-Sleep -Seconds 5
Start-Process "http://localhost:3003"