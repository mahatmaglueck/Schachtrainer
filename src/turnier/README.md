# src/turnier · Turnierseite

<!-- Weg -->
[Schachtrainer](../../README.md) › [src](../README.md)
<!-- /Weg -->

- **Sinn:** Eigene Seite für Turniere vor Ort: Oberfläche, Auslosung und Uhr.
- **Liest aus:** [src/trainer.html](../trainer.html) (Farben), [src/vendor/qrcode.js](../vendor/qrcode.js), [l10n/texts.csv](../../l10n/texts.csv) (tour.*).
- **Genutzt von:** [src/build.py](../build.py) -> [templates/turnier.html](../../templates/turnier.html). Daten über [lib/Service/Tournament.php](../../lib/Service/Tournament.php).
- **Regel:** Geheime Zugangsdaten nie in die Ansicht der Spieler geben.
