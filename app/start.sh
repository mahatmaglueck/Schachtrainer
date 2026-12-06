#!/bin/sh
# Startet den Schachtrainer – entweder selbst gehostet (Port 8000) oder als Nextcloud-ExApp (AppAPI setzt APP_PORT).
if [ -n "$APP_PORT" ]; then
  exec uvicorn main:app --host "${APP_HOST:-0.0.0.0}" --port "$APP_PORT"
fi
exec uvicorn main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips "*"
