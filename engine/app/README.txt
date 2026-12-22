ENGINE/APP - Programm des Engine-Dienstes
Sinn: Python-Server, Bots, Taktik und Dockerfile. Keine Nextcloud-PHP-Dateien.
Liest aus: catalog.json und static/ (beide erzeugt), style-norms.json.
Genutzt von: release.yml (Docker-Image) und engine/docker-compose.yml.
Regel: Neue Python-Dateien auch in die COPY-Zeile im Dockerfile eintragen.
catalog.json entsteht mit src/build.py, nicht von Hand ändern.
