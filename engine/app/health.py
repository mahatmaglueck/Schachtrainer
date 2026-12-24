"""Lebt der Server? Für HEALTHCHECK im Dockerfile. Findet selbst heraus, worauf start.sh ihn hören lässt."""
import http.client
import os
import socket

port = os.environ.get("APP_PORT")
c = http.client.HTTPConnection("127.0.0.1", int(port or 8000), timeout=4)
if port and all(os.environ.get(k) for k in ("HP_SHARED_KEY", "HP_FRP_ADDRESS", "HP_FRP_PORT")):
    c.sock = socket.socket(socket.AF_UNIX)
    c.sock.settimeout(4)
    c.sock.connect("/tmp/exapp.sock")
c.request("GET", "/heartbeat" if port else "/healthz")
raise SystemExit(0 if c.getresponse().status == 200 else 1)
