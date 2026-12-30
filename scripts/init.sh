#!/bin/bash
# init.sh <studio>: create or repair a studio folder (never overwrites your films)
set -e
SK="$(cd "$(dirname "$0")/.." && pwd)"; ST="${1:?usage: init.sh <studio folder>}"
mkdir -p "$ST"; ST="$(cd "$ST" && pwd)"
mkdir -p "$ST/src/films" "$ST/public"
for f in package.json tsconfig.json remotion.config.ts; do cp "$SK/template/$f" "$ST/$f"; done
cp "$SK"/template/src/*.ts "$SK"/template/src/*.tsx "$ST/src/"; mkdir -p "$ST/src/kit"; cp "$SK"/template/src/kit/* "$ST/src/kit/"
[ -f "$ST/src/films/registry.ts" ] || cp "$SK/template/src/films/registry.ts" "$ST/src/films/"
for e in "$SK"/examples/*/; do n="$(basename "$e")"; [ -d "$ST/src/films/$n" ] || cp -R "$e" "$ST/src/films/$n"; done
python3 -c "import numpy" 2>/dev/null || echo "NOTE: python3 needs numpy for the sound: pip3 install numpy"
command -v ffmpeg >/dev/null || echo "NOTE: ffmpeg is missing (the npm package has its own for rendering; still needed for checks)"
cd "$ST"
NPM="npm install --no-audit --no-fund --loglevel=error"
# a broken ~/.npm cache (root-owned files) is common on Macs: fall back to a private cache
$NPM 2>/dev/null || { echo "npm failed once, trying again with a separate cache"; npm_config_cache="$HOME/.npm-studio" $NPM; }
python3 "$SK/scripts/build.py" "$ST"
echo "Studio ready: $ST"
