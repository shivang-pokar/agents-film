#!/bin/bash
# render.sh <studio> <slug> [thumbs|stills|film|screen|reel|all]
#   thumbs  12 frames of the film for the editor's clip bin (run after changing the film)
#   stills  a contact sheet of the whole screen version → out/<slug>/check.jpg
set -e
SK="$(cd "$(dirname "$0")/.." && pwd)"; ST="$(cd "$1" && pwd)"; S="$2"; W="${3:-all}"; J="${JOBS:-8}"
cd "$ST"; mkdir -p "out/$S" "public/$S"; python3 "$SK/scripts/build.py" "$ST" "$S"
R="npx remotion"
info(){ python3 -c "import json;c=json.load(open('src/films/$S/project.json'));p=json.load(open('src/films/$S/plan.json'));print(int(c['filmLen']*60),int(p['len']*60))"; }
read -r FF SF <<<"$(info)"
frames(){ python3 -c "import sys;n,k=int(sys.argv[1]),int(sys.argv[2]);print(','.join(str(int(n*(i+.5)/k)) for i in range(k)))" "$1" "$2"; }
grab(){ # comp frames scale outdir
  rm -rf "$4"; mkdir -p "$4"; $R bundle src/index.ts --out-dir "$4/b" --log=error >/dev/null
  echo "$2" | tr ',' '\n' | awk '{printf "%02d %s\n", NR-1, $1}' | xargs -P 4 -L 1 sh -c 'npx remotion still "$3/b" "$1" "$3/$4.jpeg" --frame="$5" --scale="$2" --image-format=jpeg --gl=angle --log=error' _ "$1" "$3" "$4"; rm -rf "$4/b"; }
T="$ST/.tmp-$S"
thumbs(){ grab "$S-film" "$(frames "$FF" 12)" 0.3 "$T"; for i in 00 01 02 03 04 05 06 07 08 09 10 11; do cp "$T/$i.jpeg" "public/$S/c$((10#$i)).jpg"; done; rm -rf "$T"; }
ls "public/$S"/c11.jpg >/dev/null 2>&1 || { [ "$W" = thumbs ] || thumbs; }
case "$W" in
  thumbs) thumbs;;
  stills) grab "$S-screen" "$(frames "$SF" 24)" 0.4 "$T"; ffmpeg -v error -y -framerate 1 -i "$T/%02d.jpeg" -vf "tile=3x8" -frames:v 1 "out/$S/check.jpg"; rm -rf "$T"; echo "out/$S/check.jpg";;
  film) $R render src/index.ts "$S-film" "out/$S/$S-film.mp4" --crf=16 --concurrency=$J --gl=angle --log=error;;
esac
if [ "$W" = screen ] || [ "$W" = all ]; then
  $R render src/index.ts "$S-screen" "out/$S/$S-laptop-16x9.mp4" --crf=16 --concurrency=$J --gl=angle --log=error; cp "out/$S/$S-laptop-16x9.mp4" "public/$S/screen.mp4"; fi
if [ "$W" = reel ] || [ "$W" = all ]; then
  $R render src/index.ts "$S-reel" "out/$S/$S-reel-9x16.mp4" --crf=17 --concurrency=$J --gl=angle --log=error; fi
