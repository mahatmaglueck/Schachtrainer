# engine/app · Programm des Engine-Dienstes

<!-- Weg -->
[Schachtrainer](../../README.md) › [engine](../README.md)

| Ordner | Was |
|---|---|
| [img/](img/README.md) | Symbole des Engine-Dienstes |
| [js/](js/README.md) | Einbettung in Nextcloud |
| [static/](static/README.md) | Oberfläche der eigenständigen Variante |
<!-- /Weg -->

- **Sinn:** Python-Server, Bots, Taktik und Dockerfile. Keine Nextcloud-PHP-Dateien. [gm.py](gm.py): Großmeister der FIDE-Liste und ihre Turnierpartien (Lichess, CC BY-SA 4.0), eigene Datei gm.db.   Aufrufe: GET /gm (Suche, Land, Seite), /gm/{id}/profile, /gm/{id}/games; POST /gm/update?players=1 lädt nur die Spielerliste.
- **Von Hand laden:** python3 [gm.py](gm.py) im Container.
- **Liest aus:** [catalog.json](catalog.json) und [static/](static/README.md) (beide erzeugt), [style-norms.json](style-norms.json).
- **Genutzt von:** release.yml (Docker-Image) und [engine/docker-compose.yml](../docker-compose.yml).
- **Regel:** Neue Python-Dateien auch in die COPY-Zeile im Dockerfile eintragen. [catalog.json](catalog.json) entsteht mit [src/build.py](../../src/build.py), nicht von Hand ändern.
