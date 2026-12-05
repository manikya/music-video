#!/bin/bash
# usage: character_sheets.sh [ID...]   (default: all)  renders shots with Blender, composes project/character_sheets/*.png
B=/Applications/Blender.app/Contents/MacOS/Blender
cd "$(dirname "$0")"
python3 character_sheets.py plan "$@" > _cache/sheets_plan.txt || exit 1
xargs -n 1 -P 3 -I{} sh -c "$B -b --python character_sheets_render.py -- {} 2>&1 | grep -E 'Error|Traceback|^INFO'" < _cache/sheets_plan.txt
python3 character_sheets.py compose "$@"
