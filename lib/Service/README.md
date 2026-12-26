# lib/Service · Fachlogik des Backends

<!-- Weg -->
[Schachtrainer](../../README.md) › [lib](../README.md)
<!-- /Weg -->

- **Sinn:** Partien, Turniere, Aufgaben, Auswertung, Archiv, Engine-Anbindung. Kein HTML.
- **Liest aus:** Datenbank, [data/puzzles.json](../../data/puzzles.json), [l10n/texts.csv](../../l10n/texts.csv), [engine/](../../engine/README.md) über HTTP.
- **Genutzt von:** [lib/Controller/](../Controller/README.md), [lib/BackgroundJob/](../BackgroundJob/README.md), [lib/Notification/](../Notification/README.md), [lib/Reference/](../Reference/README.md).
- **Regel:** Eine Klasse je Aufgabe. Ohne Engine muss die App weiter funktionieren.
