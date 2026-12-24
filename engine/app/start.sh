#!/bin/sh
# Startet den Schachtrainer: selbst gehostet (Port 8000) oder als Nextcloud-ExApp (AppAPI setzt APP_PORT).
if [ -z "$APP_PORT" ]; then
  exec uvicorn main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips "*"
fi
# Ohne Tunnel (HaRP mit „FRP deaktivieren“ oder der alte Docker Socket Proxy) hört die Engine direkt auf ihrem Port.
if [ -z "$HP_SHARED_KEY" ] || [ -z "$HP_FRP_ADDRESS" ] || [ -z "$HP_FRP_PORT" ]; then
  exec uvicorn main:app --host "${APP_HOST:-0.0.0.0}" --port "$APP_PORT"
fi
# HaRP, der Normalfall ab Nextcloud 32 und ab 36 der einzige Weg: Die Engine baut selbst einen Tunnel zu HaRP auf und
# braucht keinen offenen Port. Aufbau wie in nextcloud/HaRP, exapps_dev/start.sh. Zertifikate legt AppAPI vor dem Start ab.
conf=/tmp/frpc.toml
sock=/tmp/exapp.sock
(
  umask 077
  {
    printf 'serverAddr = "%s"\nserverPort = %s\nloginFailExit = false\n' "$HP_FRP_ADDRESS" "$HP_FRP_PORT"
    if [ -d /certs/frp ]; then
      printf 'transport.tls.enable = true\ntransport.tls.certFile = "/certs/frp/client.crt"\ntransport.tls.keyFile = "/certs/frp/client.key"\n'
      printf 'transport.tls.trustedCaFile = "/certs/frp/ca.crt"\ntransport.tls.serverName = "harp.nc"\n'
    else
      printf 'transport.tls.enable = false\n'
    fi
    printf 'metadatas.token = "%s"\n\n[[proxies]]\nname = "%s"\ntype = "tcp"\nremotePort = %s\n' "$HP_SHARED_KEY" "$APP_ID" "$APP_PORT"
    printf '[proxies.plugin]\ntype = "unix_domain_socket"\nunixPath = "%s"\n' "$sock"
  } > "$conf"
)
rm -f "$sock"
frpc -c "$conf" &
exec uvicorn main:app --uds "$sock"
