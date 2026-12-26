# src/app · Bausteine der Trainer-Oberfläche

<!-- Weg -->
[Schachtrainer](../../README.md) › [src](../README.md)
<!-- /Weg -->

- **Sinn:** Eine Datei je Funktion (Brett, Taktik, Karten, Reise ...). Keine Kartendaten, kein Fremdcode.
- **Liest aus:** [src/learning.js](../learning.js) (ST_LEARNING) und den eingebauten Daten LP_SKILLS und LP_DECK.
- **Genutzt von:** [src/build.py](../build.py), das alle .js-Dateien nach Dateiname sortiert zu einem Skript verbindet.
- **Regel:** Die Nummer im Namen bestimmt die Reihenfolge, keine Unterordner anlegen. Sichtbare Texte in 11 Sprachen über [l10n/](../../l10n/README.md). Neue Bedienelemente brauchen einen Test in [tests/](../../tests/README.md).
