<#
Render, master and deliver the DealDock reel "How does a brand deal actually work?" (Jessica).

  .\motion-studio\src\clients\dealdock\videos\brand-deal-reply\tools\render-en.ps1 -Version v1

Same steps as render.ps1 (snapshot, render, master to -14 LUFS, copy to data/exports, QA) but for
composition DealDockHowABrandDealWorks. Output: exports/DealDock-How-A-Brand-Deal-Works-<Version>.mp4
#>
param([Parameter(Mandatory = $true)][string]$Version)
$ErrorActionPreference = 'Stop'
$video = Split-Path $PSScriptRoot -Parent
$studio = (Resolve-Path (Join-Path $video '..\..\..\..\..')).Path
$root = Split-Path $studio -Parent
$name = "DealDock-How-A-Brand-Deal-Works-$Version.mp4"
$final = Join-Path $video "exports\$name"
if (Test-Path $final) { throw "$name already exists. Use a new version name so approved versions are kept." }

foreach ($f in 'timing.ts', 'HowABrandDealWorks.tsx') {
  Copy-Item (Join-Path $video $f) (Join-Path $video "versions\$Version-$f.txt")
}

$raw = Join-Path $studio "out\DealDock-How-A-Brand-Deal-Works-$Version-raw.mp4"
Push-Location $studio
try {
  npx remotion render src/index.ts DealDockHowABrandDealWorks $raw --codec=h264 --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=92 --crf=18 --concurrency=2 --audio-codec=aac
  if ($LASTEXITCODE -ne 0) { throw 'Render failed' }
} finally { Pop-Location }

$m = (ffmpeg -hide_banner -nostats -i $raw -af 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json' -f null - 2>&1 | Out-String)
$j = [regex]::Match($m, '\{[^{}]*"input_i"[^{}]*\}').Value | ConvertFrom-Json
$filter = "loudnorm=I=-14:TP=-2:LRA=11:measured_I=$($j.input_i):measured_TP=$($j.input_tp):measured_LRA=$($j.input_lra):measured_thresh=$($j.input_thresh):offset=$($j.target_offset):linear=true,aresample=192000,alimiter=limit=0.56:attack=1:release=60:level=disabled,aresample=48000"
ffmpeg -y -v error -i $raw -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 17 -threads 2 -color_range tv -af $filter -c:a aac -b:a 192k -movflags +faststart $final
if ($LASTEXITCODE -ne 0) { throw 'Mastering failed' }
Copy-Item $final (Join-Path $root "data\exports\$name")
& (Join-Path $root 'tools\media-reader\read.ps1') qa $final
Write-Output "Delivered $final"
