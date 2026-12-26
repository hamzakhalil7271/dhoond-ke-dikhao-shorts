#!/bin/bash
# make.sh N           story N -> <id>.mp4 + cover, everything on one computer
# make.sh N voice     only the story and voice -> w/N
# make.sh N frames K M   only part K of M of the pictures (GitHub runs the parts side by side)
# make.sh N finish    check, sound, mp4 and cover from the finished pictures
set -e -o pipefail; N=$1; S=${2:-all}; K=${3:-0}; M=${4:-1}; W=w/$N; mkdir -p $W
if [ $S = all ] || [ $S = voice ]; then python3 story.py $N $W/ep.json; python3 voice.py $W/ep.json $W/s.json; fi
r() { rm -rf $W/f; P=(); for j in 0 1 2 3; do node render.mjs $W/s.json $W/f $((K*4+j)) $((M*4)) & P+=($!); done; R=0; for p in "${P[@]}"; do wait $p || R=1; done; return $R; }
if [ $S = all ] || [ $S = frames ]; then r || r; fi
if [ $S = all ] || [ $S = finish ]; then
ID=$(python3 -c "import json;print(json.load(open('$W/ep.json',encoding='utf-8'))['id'])")
python3 check.py $W/s.json $W/f
python3 comp.py $W/s.json $W/f $ID.mp4
T=$(python3 -c "import json;s=json.load(open('$W/s.json'))['scenes'];print(round(s[0]['dur']+s[1]['dur']+s[2]['dur']*.75,2))")
ffmpeg -y -v error -ss $T -i $ID.mp4 -frames:v 1 -q:v 3 $ID-cover.jpg; echo "$ID"; fi
