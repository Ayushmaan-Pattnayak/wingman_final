#!/bin/zsh
cd "$(dirname "$0")/frontend/dist" || exit 1
echo "Starting Wingman web app..."
echo "Open http://127.0.0.1:8081 in your browser."
echo "Leave this window open while using the app."
../../backend/.venv/bin/python -m http.server 8081 --bind 127.0.0.1
