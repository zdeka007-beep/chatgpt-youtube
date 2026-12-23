#!/usr/bin/env bash
# Сборка ролика: bash build.sh [куда-сохранить.mp4]
# Нужны: ffmpeg, Node с playwright (Chromium), шрифт Inter,
#        pip install "sherpa-onnx<2" soundfile numpy
set -euo pipefail
OUT=$(realpath -m "${1:-out.mp4}")
cd "$(dirname "$0")"
if ! ls voice/dmitri/*/*.onnx >/dev/null 2>&1; then
  mkdir -p voice/dmitri
  curl -sSfL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-ru_RU-dmitri-medium.tar.bz2 | tar xj -C voice/dmitri
fi
python3 tts.py
python3 mix.py
pids=()
for k in 0 1 2 3; do node render.js run $k 4 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
printf "file part%s.mp4\n" 0 1 2 3 > parts.txt
ffmpeg -y -loglevel error -f concat -i parts.txt -i mix.wav -c:v copy -af loudnorm=I=-14:TP=-1.5 \
  -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
echo "Готово: $OUT"
