#!/bin/bash
# usage: ./clip.sh <shot.txt> <frames> <out.mp4> [width]
# Renders in chunks of 48 frames with a 20 s cool-down between chunks (the laptop runs hot).
cd "$(dirname "$0")"; SHOT=$1; N=$2; OUT=$3; W=${4:-1080}; H=$((W*16/9))
mkdir -p out/frames; rm -f out/frames/*.png
for ((s=0; s<N; s+=48)); do
  c=$(( N-s<48 ? N-s : 48 ))
  ./render.exe d $W $H $s $c $SHOT | ffmpeg -hide_banner -loglevel error -y -f rawvideo -pix_fmt rgb24 -s ${W}x${H} -r 24 -i pipe:0 -start_number $s out/frames/f%04d.png
  echo "frames $s..$((s+c-1)) done"; [ $((s+c)) -lt $N ] && sleep 20
done
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i out/frames/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 17 -preset slow -movflags +faststart "$OUT"
echo "wrote $OUT"
