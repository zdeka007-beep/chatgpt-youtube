#!/usr/bin/env bash
# Собрать ролики: bash build.sh [id ...]   (без аргументов — все из videos.json; результат в ../../video/)
# Нужны: ffmpeg, Node с playwright (Chromium), шрифт Inter, pip install "sherpa-onnx<2" soundfile numpy
# SKIP_TTS=1 — не перезаписывать уже готовый голос
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p ../../video build models/tts models/asr
G=https://github.com/k2-fsa/sherpa-onnx/releases/download
ls models/tts/*/voice.bin >/dev/null 2>&1 || curl -sSfL $G/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj -C models/tts
ls models/asr/*/tokens.txt >/dev/null 2>&1 || curl -sSfL $G/asr-models/sherpa-onnx-nemo-transducer-punct-giga-am-v3-russian-2025-12-16.tar.bz2 | tar xj -C models/asr
[ $# -gt 0 ] || set -- $(python3 -c "import json;print(*json.load(open('videos.json')))")
for id in "$@"; do
  { [ "${SKIP_TTS:-}" = 1 ] && [ -f build/$id/voice.wav ]; } || python3 tts.py "$id" 2> >(grep -vE 'esampler|sample_rate|^$' >&2 || true)
  python3 mix.py "$id"
  pids=(); for k in 0 1 2 3; do node render.js "$id" run $k 4 & pids+=($!); done
  for p in "${pids[@]}"; do wait "$p"; done
  printf "file part%s.mp4\n" 0 1 2 3 > build/$id/parts.txt
  ffmpeg -y -loglevel error -f concat -i build/$id/parts.txt -i build/$id/mix.wav -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest ../../video/$id.mp4
  echo "готово: $id"
done
