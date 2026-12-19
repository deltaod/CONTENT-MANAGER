# Phase 12: shallow-clone the approved open-source repos into _vendor/ for review (nothing is installed or run).
# Owner runs: powershell -ExecutionPolicy Bypass -File content-head/tools/vendor_clone.ps1
# Claude then reads each SKILL.md / script / hook before anything is copied into .claude/skills.
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$dest = Join-Path $root "_vendor"
New-Item -ItemType Directory -Force $dest | Out-Null
$repos = @(
  "coreyhaines31/marketingskills",
  "heygen-com/hyperframes",
  "vercel/satori",
  "BayramAnnakov/claude-reflect",
  "thedotmack/claude-mem",
  "AgriciDaniel/claude-seo",
  "anthropics/claude-plugins-official",
  "hesreallyhim/awesome-claude-code",
  "m-bain/whisperX"
)
foreach ($r in $repos) {
  $name = $r.Split("/")[1]
  $path = Join-Path $dest $name
  if (Test-Path $path) { Write-Host "skip  $r (already there)"; continue }
  git clone --depth 1 -q "https://github.com/$r.git" $path
  if ($LASTEXITCODE -eq 0) { Write-Host "ok    $r" } else { Write-Host "FAIL  $r" }
}
