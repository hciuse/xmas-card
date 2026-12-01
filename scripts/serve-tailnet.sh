#!/usr/bin/env bash
#
# Serves the repository on your tailnet, e.g. to use tools/face-cropper.html from another
# device:
#
#   bash scripts/serve-tailnet.sh          start; prints the address
#   bash scripts/serve-tailnet.sh stop     stop again
#
# A local server on 127.0.0.1:8001 (scripts/serve-safe.py: never serves dotfiles such as
# .env.deploy or .git) behind Tailscale Serve on port 8000. Reachable from your tailnet
# only, and the macOS firewall needs no click at the machine. Files saved in the browser
# (face-crops.js) land on the device you use, not on this machine.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOCAL_PORT=8001
TAILNET_PORT=8000
PIDFILE="$ROOT/.serve-tailnet.pid" # a dotfile: never served
TS="$(command -v tailscale || echo /Applications/Tailscale.app/Contents/MacOS/Tailscale)"
[[ -x "$TS" ]] || { echo "Tailscale CLI not found" >&2; exit 1; }

running() { [[ -f "$PIDFILE" ]] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; }

case "${1:-start}" in
  stop)
    "$TS" serve --http="$TAILNET_PORT" off >/dev/null 2>&1 || true
    if running; then kill "$(cat "$PIDFILE")"; fi
    rm -f "$PIDFILE"
    echo "Stopped: nothing is served on the tailnet any more."
    ;;
  start)
    if ! running; then
      nohup python3 -I "$ROOT/scripts/serve-safe.py" "$ROOT" 127.0.0.1 "$LOCAL_PORT" >/dev/null 2>&1 &
      echo $! >"$PIDFILE"
      for _ in $(seq 1 20); do
        curl -s -o /dev/null --noproxy '*' "http://127.0.0.1:$LOCAL_PORT/" && break
        sleep 0.25
      done
    fi
    "$TS" serve --bg --http="$TAILNET_PORT" "http://127.0.0.1:$LOCAL_PORT" >/dev/null
    HOST="$("$TS" status --json | python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')"
    echo "Face cropper: http://$HOST:$TAILNET_PORT/tools/face-cropper.html (tailnet only)"
    echo "Stop with:    bash scripts/serve-tailnet.sh stop"
    ;;
  *)
    echo "Usage: bash scripts/serve-tailnet.sh [start|stop]" >&2
    exit 2
    ;;
esac
