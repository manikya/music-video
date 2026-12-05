#!/bin/bash
# usage: run.sh ID [ID...]   build then close-up render into _cache/dbg.png
B=/Applications/Blender.app/Contents/MacOS/Blender
cd "$(dirname "$0")"
for i in "$@"; do $B -b --python build_character.py -- $i 2>&1 | grep -E "Error|Traceback|wrote|assert" ; done
