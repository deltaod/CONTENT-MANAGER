# Registers the DealDock bot watchdog as a Windows scheduled task (every 5 minutes, current user, no admin needed).
#   powershell -ExecutionPolicy Bypass -File content-head/tools/register_tasks.ps1          # prints the command only
#   powershell -ExecutionPolicy Bypass -File content-head/tools/register_tasks.ps1 -Apply   # creates / updates the task
# The task runs watchdog.py with the same user, so DEALDOCK_TG_BOT_TOKEN must be a USER environment variable.
# Remove it later with:  schtasks /Delete /TN "DealDock Bot Watchdog" /F
param([switch]$Apply)

$tools = Split-Path -Parent $MyInvocation.MyCommand.Path
$py = (Get-Command pythonw.exe -ErrorAction SilentlyContinue).Source
if (-not $py) { $py = (Get-Command python.exe -ErrorAction SilentlyContinue).Source }
if (-not $py) { Write-Error "python not found on PATH"; exit 1 }
$watch = Join-Path $tools "watchdog.py"
$tr = "`"$py`" `"$watch`""
$cmd = "schtasks /Create /TN `"DealDock Bot Watchdog`" /SC MINUTE /MO 5 /TR '$tr' /F"
Write-Host "Command:"
Write-Host "  $cmd"
if (-not $env:DEALDOCK_TG_BOT_TOKEN) { Write-Host "Note: DEALDOCK_TG_BOT_TOKEN is not set in this shell; the task needs it as a user environment variable." }
if ($Apply) {
    & schtasks /Create /TN "DealDock Bot Watchdog" /SC MINUTE /MO 5 /TR $tr /F
    if ($LASTEXITCODE -ne 0) { Write-Host "schtasks failed (exit $LASTEXITCODE). If it says access denied, run this once from an elevated PowerShell." }
} else {
    Write-Host "Not applied. Add -Apply to create the task."
}
