#!/usr/bin/env bash
# scripts/contact-sheet.sh <out.png> <frame> <frame> <frame> <frame> — 2x2 sheet of half-size frames pulled from the rendered MP4
out=$1; shift; sel=""; for f in "$@"; do sel="${sel}eq(n\,$f)+"; done
ffmpeg -y -loglevel error -i out/says-who.mp4 -vf "select='${sel%+}',scale=960:540,tile=2x2" -frames:v 1 -vsync 0 "$out"
