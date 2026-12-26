# src · Quelle der Oberfläche

<!-- Weg -->
[Schachtrainer](../README.md)

| Ordner | Was |
|---|---|
| [app/](app/README.md) | Bausteine der Trainer-Oberfläche |
| [reference/](reference/README.md) | Auswahl "Schachpartie" im Smart Picker |
| [stockfish/](stockfish/README.md) | Schachprogramm für den Browser |
| [turnier/](turnier/README.md) | Turnierseite |
| [vendor/](vendor/README.md) | fremde Bibliotheken |
<!-- /Weg -->

- **Sinn:** Hier wird entwickelt. JavaScript, HTML und CSS ohne Framework. Kein PHP, keine Lernkarten.
- **Liest aus:** l10n/*.csv, [data/skills.json](../data/skills.json), [data/learning-deck.json](../data/learning-deck.json). Erzeugt mit [build.py](build.py): [js/](../js/README.md), [css/st-frame.css](../css/st-frame.css), templates/*.html, [engine/app/static/](../engine/app/static/README.md).
- **Regel:** Nach jeder Änderung "python3 [src/build.py](build.py)" ausführen und das Ergebnis mit einchecken. [vendor/](vendor/README.md) und [stockfish/](stockfish/README.md) sind Fremdcode und bleiben unverändert. Gestaltung nach [docs/design.md](../docs/design.md).
