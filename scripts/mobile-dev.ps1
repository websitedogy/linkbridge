param(
    [string]$DeviceId,
    [switch]$SetupOnly
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root "backend"
$mobile = Join-Path $root "mobile"
$apiBaseUrl = "http://127.0.0.1:8000/api/v1"
$apiProbeUrl = "http://127.0.0.1:8000/api/v1/auth/me"

function Test-LinksBridgeApi {
    try {
        Invoke-WebRequest -UseBasicParsing -Uri $apiProbeUrl -Headers @{ Accept = "application/json" } -TimeoutSec 3 | Out-Null
        return $false
    } catch {
        if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 401) {
            return $true
        }

        return $false
    }
}

& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "postgres.ps1")
if ($LASTEXITCODE -ne 0) {
    throw "Could not start the project PostgreSQL server."
}

$php = (Get-Command php -ErrorAction Stop).Source
Push-Location $backend
try {
    & $php artisan tinker --execute="Illuminate\Support\Facades\DB::connection()->getPdo(); echo 'Database connection OK';"
    if ($LASTEXITCODE -ne 0) {
        throw "The Laravel backend cannot connect to PostgreSQL."
    }
} finally {
    Pop-Location
}

if (-not (Test-LinksBridgeApi)) {
    $listeners = @(Get-NetTCPConnection -State Listen -LocalPort 8000 -ErrorAction SilentlyContinue)
    if ($listeners.Count -gt 0) {
        throw "Port 8000 is occupied by a server that is not the LinksBridge API. Stop that server, then retry."
    }

    $logDirectory = Join-Path $root ".local"
    New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
    $serverOut = Join-Path $logDirectory "mobile-api.out.log"
    $serverErr = Join-Path $logDirectory "mobile-api.err.log"

    Start-Process -FilePath $php `
        -ArgumentList @("artisan", "serve", "--host=127.0.0.1", "--port=8000") `
        -WorkingDirectory $backend `
        -WindowStyle Hidden `
        -RedirectStandardOutput $serverOut `
        -RedirectStandardError $serverErr | Out-Null

    $deadline = (Get-Date).AddSeconds(30)
    while ((Get-Date) -lt $deadline) {
        if (Test-LinksBridgeApi) {
            break
        }

        Start-Sleep -Seconds 1
    }

    if (-not (Test-LinksBridgeApi)) {
        throw "LinksBridge API did not become ready. Check .local\mobile-api.err.log."
    }
}

$adbCandidates = @()
if ($env:ANDROID_HOME) {
    $adbCandidates += Join-Path $env:ANDROID_HOME "platform-tools\adb.exe"
}
if ($env:ANDROID_SDK_ROOT) {
    $adbCandidates += Join-Path $env:ANDROID_SDK_ROOT "platform-tools\adb.exe"
}
if ($env:LOCALAPPDATA) {
    $adbCandidates += Join-Path $env:LOCALAPPDATA "Android\Sdk\platform-tools\adb.exe"
}

$adb = $adbCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $adb) {
    throw "Android Debug Bridge was not found. Install Android SDK Platform-Tools."
}

$connectedDevices = @(
    & $adb devices |
        Select-String "^\S+\s+device$" |
        ForEach-Object { ($_.Line -split "\s+")[0] }
)

if (-not $DeviceId) {
    if ($connectedDevices.Count -ne 1) {
        throw "Connect one Android device by USB, or pass its serial with -DeviceId."
    }
    $DeviceId = $connectedDevices[0]
} elseif ($connectedDevices -notcontains $DeviceId) {
    throw "Android device '$DeviceId' is not connected or has not authorized USB debugging."
}

& $adb -s $DeviceId reverse tcp:8000 tcp:8000
if ($LASTEXITCODE -ne 0) {
    throw "Could not forward the API port to Android device '$DeviceId'."
}

Write-Output "LinksBridge API and PostgreSQL are ready. USB API forwarding is active for $DeviceId."
Write-Output "The API runs separately from Flutter; keep this PC awake and the phone connected for long test sessions."

if ($SetupOnly) {
    exit 0
}

Push-Location $mobile
try {
    & flutter run -d $DeviceId "--dart-define=API_BASE_URL=$apiBaseUrl"
    $flutterExitCode = $LASTEXITCODE
} finally {
    Pop-Location
}

exit $flutterExitCode
