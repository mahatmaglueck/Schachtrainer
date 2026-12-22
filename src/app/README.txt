SRC/APP - Bausteine der Trainer-Oberfläche
Sinn: Eine Datei je Funktion (Brett, Taktik, Karten, Reise ...). Keine Kartendaten, kein Fremdcode.
Liest aus: src/learning.js (ST_LEARNING) und den eingebauten Daten LP_SKILLS und LP_DECK.
Genutzt von: src/build.py, das alle .js-Dateien nach Dateiname sortiert zu einem Skript verbindet.
Regel: Die Nummer im Namen bestimmt die Reihenfolge, keine Unterordner anlegen.
Sichtbare Texte in 11 Sprachen über l10n/. Neue Bedienelemente brauchen einen Test in tests/.
