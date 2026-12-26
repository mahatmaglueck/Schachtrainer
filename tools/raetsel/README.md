# tools/raetsel · frische Rätsel aus der Lichess-Sammlung

<!-- Weg -->
[Schachtrainer](../../README.md) › [tools](../README.md)
<!-- /Weg -->

- **Sinn:** [paket.py](paket.py) wählt monatlich 2.000 neue Aufgaben aus, [pruefen.cjs](pruefen.cjs) spielt jede am Brett nach.
- **Liest aus:** der freien [Lichess-Sammlung](https://database.lichess.org/#puzzles) (CC0) und [data/](../../data/README.md), damit nichts doppelt kommt.
- **Genutzt von:** [raetsel.yml](../../.github/workflows/raetsel.yml) und [tests/raetsel_test.py](../../tests/raetsel_test.py). Der Server holt das Paket mit [PuzzlePack.php](../../lib/Service/PuzzlePack.php).
- **Regel:** Das Paket wächst nur. Einmal Ausgeliefertes bleibt, damit Wiederholungen ihre Aufgabe behalten.
