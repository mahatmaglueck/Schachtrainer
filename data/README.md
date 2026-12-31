# data · geprüfte Aufgabendaten für Programme

<!-- Weg -->
[Schachtrainer](../README.md)
<!-- /Weg -->

- **Sinn:** Große JSON-Dateien, überwiegend von [tools/](../tools/README.md) erzeugt. Keine handgeschriebenen Strategiekarten.
- **Erzeugt von:** [tools/make_puzzles.py](../tools/make_puzzles.py) (puzzles.json), [tools/make_long_puzzles.py](../tools/make_long_puzzles.py) (puzzles-lang.json, 5 und 8 Züge), [tools/learning_deck.cjs](../tools/learning_deck.cjs) (learning-deck.json), [tools/kartenpruefung.cjs](../tools/kartenpruefung.cjs) (karten-pruefung.json: wie viel ein Zug gegenüber dem besten verliert, neu messen mit `--messen`), [tools/rettungen.cjs](../tools/rettungen.cjs) (rettungen.json, „Angegriffene Figur retten“, mit Stockfish geprüft). [zugtiefe.json](zugtiefe.json) (Karten für höhere Stufen, Zugtiefe je Karte, Leiter je Thema) kommt aus [tools/zugtiefe.cjs](../tools/zugtiefe.cjs). [grundsaetze.json](grundsaetze.json) (Stellungen zu den 22 Grundsätzen, wächst von Hand) rechnet [tools/grundsaetze.cjs](../tools/grundsaetze.cjs) nach. [stellungsindex.json](stellungsindex.json) (Aufgaben nach Bauernstruktur) schreibt [tools/stellungsindex.cjs](../tools/stellungsindex.cjs).
- **Genutzt von:** [lib/Service/Puzzles.php](../lib/Service/Puzzles.php) (puzzles.json, [puzzles-lang.json](puzzles-lang.json), stellungsindex.json), [src/build.py](../src/build.py) (skills, learning-deck, zugtiefe, grundsaetze, stellungsindex), [tests/](../tests/README.md).
- **Regel:** IDs nie ändern, Lernstände hängen daran. Stellungen nie löschen, siehe [inhalte/grundstock/](../inhalte/grundstock/README.md). Stellungen aus [praxistest-gesperrt.json](praxistest-gesperrt.json) nie üben lassen.
- **Achtung:** [tools/update.sh](../tools/update.sh) behält beim Update die alten Dateien aus data/ auf dem Server.
