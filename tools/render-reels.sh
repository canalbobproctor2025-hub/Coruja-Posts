#!/bin/bash
# Renderiza os Reels cujo áudio já existe em build/<id>/ e grava em media/<id>/ (video.mp4 + capa.jpg).
# Uso: tools/render-reels.sh [par|impar|todos]
cd "$(dirname "$0")/.."
parte=${1:-todos}; i=0
for r in roteiros/*.json; do
  id=$(basename "$r" .json); i=$((i+1))
  [ "$parte" = par ] && [ $((i%2)) = 1 ] && continue
  [ "$parte" = impar ] && [ $((i%2)) = 0 ] && continue
  [ -s "media/$id/video.mp4" ] && continue
  for w in $(seq 1 180); do [ -s "build/$id/palavras.srt" ] && break; sleep 10; done
  [ -s "build/$id/palavras.srt" ] || { echo "SEM AUDIO $id"; continue; }
  node anim/reel.js "$r" "build/$id/narracao.mp3" "build/$id/palavras.srt" "build/$id/out" && mkdir -p "media/$id" && cp "build/$id/out/video.mp4" "build/$id/out/capa.jpg" "media/$id/"
done
echo FIM $parte
