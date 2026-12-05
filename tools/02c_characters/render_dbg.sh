#!/bin/bash
# usage: render_dbg.sh ID  -> _cache/dbg.png (front, 3/4, back close-up)
cd "$(dirname "$0")"
IDS=$1 CLOSE=${2:-1.0} YAWS=0,40,180 LINEUP=_dbg.png /Applications/Blender.app/Contents/MacOS/Blender -b --python verify_and_render.py 2>&1 | grep -E "Error|Traceback"
mv ../../02_previz_threejs/public/characters/_dbg.png _cache/dbg.png
