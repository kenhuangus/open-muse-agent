# Open-Muse — local environment probe
$ErrorActionPreference = "Continue"
$fail = $false

function Test-Command($Name) {
  if (Get-Command $Name -ErrorAction SilentlyContinue) {
    $v = & $Name --version 2>&1 | Select-Object -First 1
    Write-Host "[ok] $Name : $v"
    return $true
  }
  Write-Host "[fail] $Name not found on PATH"
  $script:fail = $true
  return $false
}

Write-Host "Open-Muse environment check"
Write-Host ""

Test-Command "node" | Out-Null
Test-Command "pnpm" | Out-Null
Test-Command "docker" | Out-Null
Test-Command "curl" | Out-Null

$llmBase = $env:LLM_BASE_URL
if (-not $llmBase) {
  $envFile = Join-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) ".env"
  if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
      if ($_ -match '^\s*LLM_BASE_URL\s*=\s*(.+)\s*$') {
        $llmBase = $Matches[1].Trim()
      }
    }
  }
}
if (-not $llmBase) { $llmBase = "http://127.0.0.1:8080/v1" }

$modelsUrl = ($llmBase.TrimEnd("/")) + "/models"
Write-Host ""
Write-Host "Probing LLM models at $modelsUrl"
try {
  $resp = curl.exe -fsS -m 8 $modelsUrl 2>&1
  if ($LASTEXITCODE -eq 0) {
    Write-Host "[ok] LLM /v1/models reachable"
    $ids = ($resp | ConvertFrom-Json).data.id -join ", "
    if ($ids) { Write-Host "       models: $ids" }
  } else {
    Write-Host "[warn] LLM probe failed (exit $LASTEXITCODE): $resp"
    Write-Host "       Start your local inference server or set LLM_BASE_URL"
  }
} catch {
  Write-Host "[warn] LLM probe error: $_"
}

Write-Host ""
if ($fail) {
  Write-Host "Environment check: FAILED (install missing tools)"
  exit 1
}
Write-Host "Environment check: PASSED (core CLI tools present)"