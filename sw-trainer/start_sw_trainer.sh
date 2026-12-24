#!/usr/bin/env sh
# SW Trainer: starts the local server (macOS / Linux), which opens the app in the browser when it is ready. Needs Python 3.
# If an older copy of SW Trainer is still running, the server says so and offers to close it.
cd "$(dirname "$0")" || exit 1
exec python3 server.py --open
