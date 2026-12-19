# Links the DealDock content manager's skills into ~/.claude/skills so every chat can use them,
# and its agents into this workspace's .claude/agents (they load when a chat is opened in this folder;
# from other folders the skills fall back to running the agent file with a general-purpose agent).
# Safe to re-run. It never deletes a real folder: a clash with a non-link folder is reported and skipped.
$ErrorActionPreference = 'Stop'
$Root       = 'C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER'
$Engine     = Join-Path $Root 'content-head'
$UserSkills = Join-Path $env:USERPROFILE '.claude\skills'

function Set-Link([string]$link, [string]$target) {
    if (Test-Path $link) {
        $item = Get-Item $link -Force
        if ($item.LinkType -eq 'Junction' -or $item.LinkType -eq 'SymbolicLink') {
            if (@($item.Target) -contains $target) { Write-Host "ok      $link"; return }
            Remove-Item $link -Force   # removes only the link, not the target
        } else { Write-Host "SKIPPED $link (a real folder with this name exists)"; return }
    }
    New-Item -ItemType Junction -Path $link -Target $target | Out-Null
    Write-Host "linked  $link -> $target"
}

New-Item -ItemType Directory -Force $UserSkills | Out-Null
Get-ChildItem (Join-Path $Engine 'skills') -Directory | ForEach-Object { Set-Link (Join-Path $UserSkills $_.Name) $_.FullName }

New-Item -ItemType Directory -Force (Join-Path $Root '.claude') | Out-Null
Set-Link (Join-Path $Root '.claude\agents') (Join-Path $Engine 'agents')
Set-Link (Join-Path $Root '.claude\skills') (Join-Path $Engine 'skills')

Write-Host ''
Write-Host 'Done. Start a new chat so the dealdock- skills load.'
