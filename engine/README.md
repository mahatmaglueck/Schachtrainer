# engine · zweite App "Schachtrainer Engine"

<!-- Weg -->
[Schachtrainer](../README.md)

| Ordner | Was |
|---|---|
| [app/](app/README.md) | Programm des Engine-Dienstes |
| [appinfo/](appinfo/README.md) | Ausweis der Engine-App |
| [img/](img/README.md) | Symbole der Engine-App |
<!-- /Weg -->

- **Sinn:** Eigener Docker-Dienst mit Stockfish und Maia/lc0. Läuft als Nextcloud-ExApp oder eigenständig.
- **Liest aus:** [src/](../src/README.md) (die Oberfläche in [app/static/](app/static/README.md) entsteht mit [src/build.py](../src/build.py)).
- **Genutzt von:** [lib/Service/Engine.php](../lib/Service/Engine.php) über HTTP. Der Schachtrainer läuft auch ohne diese App.
- **Regel:** Version und Image-Tag müssen zur Haupt-App passen. .env und [data/](../data/README.md) nie einchecken. Python-Code liegt in [app/](app/README.md), die App-Beschreibung in [appinfo/](appinfo/README.md).
