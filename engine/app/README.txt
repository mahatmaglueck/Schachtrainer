ENGINE/APP - Programm des Engine-Dienstes
Sinn: Python-Server, Bots, Taktik und Dockerfile. Keine Nextcloud-PHP-Dateien.
gm.py: Großmeister der FIDE-Liste und ihre Turnierpartien (Lichess, CC BY-SA 4.0), eigene Datei gm.db.
  Aufrufe: GET /gm (Suche, Land, Seite), /gm/{id}/profile, /gm/{id}/games; POST /gm/update?players=1 lädt nur die Spielerliste.
Von Hand laden: python3 gm.py im Container.
Liest aus: catalog.json und static/ (beide erzeugt), style-norms.json.
Genutzt von: release.yml (Docker-Image) und engine/docker-compose.yml.
Regel: Neue Python-Dateien auch in die COPY-Zeile im Dockerfile eintragen.
catalog.json entsteht mit src/build.py, nicht von Hand ändern.
