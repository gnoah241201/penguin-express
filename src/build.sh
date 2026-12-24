#!/bin/sh
# Joins the source parts into a single index.html. No dependencies.
cd "$(dirname "$0")"
{ cat 00_head.html 10_core.js 20_models.js thumbs.js 30_world.js 35_vfx.js 40_audio.js 50_game.js; echo "</script></body></html>"; } > ../index.html
