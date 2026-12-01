"""Serves a folder on one address without ever serving dotfiles (.env.deploy, .git …).

    python3 -I scripts/serve-safe.py <folder> <host> <port>

Used by scripts/serve-tailnet.sh.
"""
import http.server
import sys
from functools import partial

class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        parts = self.path.split("?")[0].split("/")
        if any(p.startswith(".") and p not in (".", "..") for p in parts) or ".." in parts:
            self.send_error(404)
            return None
        return super().send_head()

root, host, port = sys.argv[1], sys.argv[2], int(sys.argv[3])
http.server.ThreadingHTTPServer((host, port), partial(Handler, directory=root)).serve_forever()
