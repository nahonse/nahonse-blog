#!/usr/bin/env bash
# 홈택스 흐름도 렌더: bash _tools/flow.sh <키>  → assets/images/flow/<키>.png (가로 1080, 높이는 내용에 맞춤)
set -euo pipefail
cd "$(dirname "$0")/.."
K="$1"; CH="/c/Program Files/Google/Chrome/Application/chrome.exe"; URL="file:///$(pwd -W)/_tools/flow.html#$K"
h=$("$CH" --headless=new --window-size=1080,800 --virtual-time-budget=5000 --dump-dom "$URL" 2>/dev/null | sed -n 's#.*<title>\([0-9]*\)</title>.*#\1#p')
[ -n "$h" ] && [ "$h" -gt 100 ] || { echo "흐름도 없음: $K" >&2; exit 1; }
mkdir -p assets/images/flow
"$CH" --headless=new --hide-scrollbars --window-size=1080,"$h" --virtual-time-budget=8000 --screenshot="$(pwd -W)/assets/images/flow/$K.png" "$URL" 2>/dev/null
echo "만듦: assets/images/flow/$K.png (1080x$h)"
