#!/bin/zsh
# Lance la voix (port 8096) et le site (port 8095). Ctrl+C arrête les deux.
cd "${0:A:h}"
source ~/dweyeti-voix/bin/activate
python tts_server.py &
VOIX_PID=$!
trap 'kill $VOIX_PID 2>/dev/null' EXIT
python server.py
