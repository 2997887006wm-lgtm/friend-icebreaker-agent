#!/usr/bin/env bash
# 启动好友破冰 Agent 本地 Web
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-8765}"
cd "$DIR/app"

if command -v python3 &>/dev/null; then
  echo "好友破冰 Agent → http://127.0.0.1:${PORT}"
  echo "按 Ctrl+C 停止"
  exec python3 -m http.server "$PORT" --bind 127.0.0.1
elif command -v python &>/dev/null; then
  exec python -m http.server "$PORT" --bind 127.0.0.1
else
  echo "需要 Python 3。或直接用浏览器打开: $DIR/app/index.html"
  open "$DIR/app/index.html" 2>/dev/null || xdg-open "$DIR/app/index.html" 2>/dev/null || true
fi
