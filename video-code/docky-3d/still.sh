#!/bin/bash
# usage: ./still.sh <frame> [shot.txt] [width] -> out/still-<frame>.png  (9:16)
cd "$(dirname "$0")"; W=${3:-1080}; H=$((W*16/9)); mkdir -p out
./render.exe d $W $H $1 1 ${2:-} | ffmpeg -hide_banner -loglevel error -y -f rawvideo -pix_fmt rgb24 -s ${W}x${H} -i pipe:0 -frames:v 1 out/still-$1.png
echo out/still-$1.png
