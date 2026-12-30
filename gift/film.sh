#!/usr/bin/env bash
# Ролик 1080x1920: bash film.sh <p|l|r|t> "<пожелание>" <файл.mp4>
# Нужны ffmpeg, Node с playwright (Chromium), python3 с numpy
set -euo pipefail
D=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
python3 "$D/music.py" "$T/a.wav"
N=$(nproc); pids=()
for ((k=0;k<N;k++)); do node "$D/render.js" "$1" "$2" $k $N "$T" & pids+=($!); echo "file part$k.mp4" >> "$T/parts.txt"; done
for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -y -loglevel error -f concat -i "$T/parts.txt" -i "$T/a.wav" -c:v copy -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest "$3"
