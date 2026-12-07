#!/bin/bash
# Gera no Dark Planner a narração de cada roteiro que ainda não tem áudio em build/<id>/
cd "$(dirname "$0")/.."
for r in roteiros/*.json; do
  id=$(basename "$r" .json)
  [ -s "build/$id/narracao.mp3" ] && continue
  for t in 1 2 3; do
    node tools/darkplanner.js "$r" "build/$id" && break
    echo "tentativa $t falhou para $id"; sleep 20
  done
  sleep 7
done
echo FIM
