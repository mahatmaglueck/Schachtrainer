# Schachtrainer Engine in Nextcloud einrichten

Der Schachtrainer läuft auch ohne Engine. Mit ihr kommen dazu: menschlich spielende Gegner (Maia), Gegner nach echten Spielern von Lichess und
Chess.com, Großmeisterpartien und die Auswertung deiner Partien im Hintergrund.

Nextcloud startet solche Apps in **Docker** und steuert Docker über **HaRP**, ein Programm von Nextcloud. Das richtest du einmal ein. Danach
installierst und aktualisierst du die Engine wie jede andere App.

**Du brauchst:** Nextcloud 32 oder neuer, einen Rechner oder Container mit Docker (dieselbe Maschine oder eine andere im selben Netz), rund 1 GB Platz für die
Engine und weitere 1 bis 1,5 GB, wenn du die Großmeisterpartien laden willst. Der Prozessor muss ein üblicher 64-Bit-Prozessor von Intel oder AMD sein.

In den Beispielen heißt die Nextcloud `cloud.example.org`, der Rechner mit Docker hat die Adresse `192.168.1.20`, der Server mit Nextcloud `192.168.1.10`.
Ersetze alle drei.

## 1. HaRP starten

Auf dem Rechner mit Docker:

```bash
docker network create nextcloud-apps
(umask 077; openssl rand -hex 24 > /root/harp.key)
docker run -d --name appapi-harp -h appapi-harp --restart unless-stopped \
  --network nextcloud-apps -p 8780:8780 \
  -e HP_SHARED_KEY="$(cat /root/harp.key)" -e NC_INSTANCE_URL="https://cloud.example.org" \
  -v /var/run/docker.sock:/var/run/docker.sock -v /root/harp-certs:/certs \
  ghcr.io/nextcloud/nextcloud-appapi-harp:release
```

Wer den Schlüssel aus `/root/harp.key` hat, kann über HaRP Docker steuern. Behandle ihn wie ein Passwort und gib Port 8780 nicht ins Internet frei.

## 2. Weiterleitung im Webserver

Nextcloud erreicht die Engine unter `https://cloud.example.org/exapps/…`. **Ohne diese Weiterleitung bleibt die Engine auf „deaktiviert“ stehen.**
Für Nginx gehört das in den `server`-Block deiner Nextcloud, vor `location / {`. Gibt es davor einen Reverse Proxy, dann dort:

```nginx
location ^~ /exapps/ {
    allow 192.168.1.10;   # nur die Nextcloud selbst
    deny all;
    proxy_pass http://192.168.1.20:8780/exapps/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 1800s;
}
```

Die Zeilen `allow` und `deny` lässt du weg, wenn du andere Apps dieser Art nutzt, die der Browser direkt aufruft, oder wenn du die Engine mit anderen
Nextclouds teilst. Dann mit `nginx -t` prüfen und Nginx neu laden. Beispiele für Apache, Caddy und Traefik stehen in der [Anleitung von HaRP](https://github.com/nextcloud/HaRP#configuring-your-reverse-proxy).

## 3. HaRP in Nextcloud eintragen

Unter **Apps** die App **AppAPI** aktivieren. Dann **Verwaltungseinstellungen → AppAPI → Daemon registrieren**, Vorlage **„HaRP Proxy (Docker)“**:

| Feld | Wert |
|---|---|
| HaRP-Host | `192.168.1.20:8780` |
| Gemeinsamer HaRP-Schlüssel | Inhalt von `/root/harp.key` |
| Nextcloud-URL | `https://cloud.example.org` |
| Docker-Netzwerk | `nextcloud-apps` |
| FRP-Serveradresse | `appapi-harp:8782` (Vorgabe) |
| FRP deaktivieren | aus. Nur für die Engine bis 1.86.0 einschalten, sie kennt den Tunnel noch nicht |

Mit **„Verbindung prüfen“** testen, dann registrieren.

## 4. Engine installieren

Unter **Apps** die **Schachtrainer Engine** suchen, herunterladen und aktivieren. Der erste Start dauert einige Minuten.
Der Schachtrainer findet sie danach von selbst. Unter **Verwaltungseinstellungen → Schachtrainer** steht, ob Maia läuft.

Hast du dort früher eine Adresse für eine eigene Engine eingetragen, dann leere das Feld. Sonst nimmt der Schachtrainer weiter die alte.

## Wenn etwas hakt

| Du siehst | Ursache |
|---|---|
| „Standard-Deploy-Daemon ist nicht zugänglich“ | Schritt 1 oder 3 fehlt noch, oder Port 8780 ist von der Nextcloud aus nicht erreichbar |
| Engine bleibt „deaktiviert“ | Die Weiterleitung aus Schritt 2 fehlt oder lässt die Nextcloud nicht durch |
| Maia fehlt, Stockfish läuft | Das Protokoll der Engine nennt den Grund: `docker logs nc_app_schachtrainer_engine` |
| Keine Auswertung im Hintergrund | Nextcloud braucht Cron für Hintergrundaufgaben, und die Auswertung muss unter **Verwaltungseinstellungen → Schachtrainer** an sein |
