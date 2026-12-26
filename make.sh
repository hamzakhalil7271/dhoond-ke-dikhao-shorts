#!/bin/bash
# make.sh N : story N -> <id>.mp4 + cover, everything automatic
set -e; N=$1; W=w/$N; mkdir -p $W; python3 story.py $N $W/ep.json; python3 voice.py $W/ep.json $W/s.json
ID=$(python3 -c "import json;print(json.load(open('$W/ep.json'))['id'])")
r() { rm -rf $W/f; P=(); for k in 0 1 2 3; do node render.mjs $W/s.json $W/f $k 4 & P+=($!); done; R=0; for p in "${P[@]}"; do wait $p || R=1; done; return $R; }
r || r
python3 check.py $W/s.json $W/f
python3 comp.py $W/s.json $W/f $ID.mp4
T=$(python3 -c "import json;s=json.load(open('$W/s.json'))['scenes'];print(round(s[0]['dur']+s[1]['dur']+s[2]['dur']*.75,2))")
ffmpeg -y -v error -ss $T -i $ID.mp4 -frames:v 1 -q:v 3 $ID-cover.jpg; echo "$ID"
