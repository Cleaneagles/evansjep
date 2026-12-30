#!/usr/bin/env bash
set -euo pipefail
dst="$(cd "$(dirname "$0")/../public/media" && pwd)"
cd "$dst"
files=("$dst/opening-threshold.webp" "$dst/opening-curve.webp" "$dst/opening-facade.webp" "$dst/purpose-architecture-desktop.webp" "$dst/purpose-secondary.webp")
for mode in desktop mobile; do
  if [[ "$mode" == desktop ]]; then w=1280; h=720; cap=550k; else w=720; h=1280; cap=380k; fi
  inputs=(); graph=""
  for i in 0 1 2 3 4 5; do
    ix=$((i%5)); inputs+=(-i "${files[$ix]}")
    if [[ "$i" == 5 ]]; then n=32; zoom="1.02-0.02*on/31"; else n=84; zoom="1+0.065*on/83"; fi
    graph+="[$i:v]scale=$((w*2)):$((h*2)):force_original_aspect_ratio=increase,crop=$((w*2)):$((h*2)),setsar=1,zoompan=z='$zoom':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=$n:s=${w}x${h}:fps=24,format=yuv420p,settb=AVTB[v$i];"
  done
  graph+="[v0][v1]xfade=transition=fade:duration=0.5:offset=3[x1];[x1][v2]xfade=transition=fade:duration=0.5:offset=6[x2];[x2][v3]xfade=transition=fade:duration=0.5:offset=9[x3];[x3][v4]xfade=transition=fade:duration=0.5:offset=12[x4];[x4][v5]xfade=transition=fade:duration=0.5:offset=15[out]"
  ffmpeg -hide_banner -loglevel error -y -filter_complex_threads 2 "${inputs[@]}" -filter_complex "$graph" -map '[out]' -an -c:v libx264 -threads 3 -pix_fmt yuv420p -profile:v high -preset fast -crf 27 -maxrate "$cap" -bufsize 1M -movflags +faststart "opening-$mode.mp4"
  ffmpeg -hide_banner -loglevel error -y -i "opening-$mode.mp4" -frames:v 1 -c:v libwebp -quality 85 "opening-$mode.webp"
  ffprobe -v error -show_entries stream=codec_name,width,height,codec_type:format=duration,size -of json "opening-$mode.mp4"
done
