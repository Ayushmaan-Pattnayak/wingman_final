#!/bin/zsh
cd "$(dirname "$0")/backend" || exit 1
echo "Starting Wingman backend..."
echo "Leave this window open while using the app."
.venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8000
