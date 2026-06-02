$ErrorActionPreference = "Stop"

$port = 5178
$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$python = "C:\Users\M1971\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"

if (-not (Test-Path $python)) {
  $python = "python"
}

$listeners = netstat -ano |
  Select-String ":$port" |
  Where-Object { $_.Line -match "LISTENING" } |
  ForEach-Object {
    ($_.Line.Trim() -split "\s+")[-1]
  } |
  Sort-Object -Unique

foreach ($pidValue in $listeners) {
  if ($pidValue -and $pidValue -ne "0") {
    Write-Host "停止旧服务进程：$pidValue"
    Stop-Process -Id ([int]$pidValue) -Force -ErrorAction Stop
  }
}

Start-Sleep -Milliseconds 500
Start-Process -FilePath $python -ArgumentList "server.py" -WorkingDirectory $projectDir -WindowStyle Hidden
Start-Sleep -Seconds 1

Write-Host "PosterFlow 已重启：http://localhost:$port/index.html"
