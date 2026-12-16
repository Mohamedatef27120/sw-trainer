#!/usr/bin/env sh
# SW Trainer — starts the local server (macOS / Linux). Needs Python 3.
cd "$(dirname "$0")" || exit 1
URL="http://127.0.0.1:${BI_PORT:-8770}"
( sleep 1; (command -v xdg-open >/dev/null && xdg-open "$URL") || (command -v open >/dev/null && open "$URL") ) >/dev/null 2>&1 &
exec python3 server.py
