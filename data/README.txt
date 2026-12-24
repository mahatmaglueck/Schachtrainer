DATA - geprüfte Aufgabendaten für Programme
Sinn: Große JSON-Dateien, überwiegend von tools/ erzeugt. Keine handgeschriebenen Strategiekarten.
Erzeugt von: tools/make_puzzles.py (puzzles.json), tools/make_long_puzzles.py (puzzles-lang.json, 5 und 8 Züge), tools/learning_deck.cjs (learning-deck.json), tools/rettungen.cjs (rettungen.json, „Angegriffene Figur retten“, mit Stockfish geprüft).
Genutzt von: lib/Service/Puzzles.php (puzzles.json, puzzles-lang.json), src/build.py (skills, learning-deck), tests/.
Regel: IDs nie ändern, Lernstände hängen daran. Stellungen aus praxistest-gesperrt.json nie üben lassen.
Achtung: tools/update.sh behält beim Update die alten Dateien aus data/ auf dem Server.
