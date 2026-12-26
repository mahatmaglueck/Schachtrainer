# inhalte/lernkarten · kuratierte Strategie- und Polgár-Karten

<!-- Weg -->
[Schachtrainer](../../README.md) › [Inhalte](../README.md)
<!-- /Weg -->

- **Sinn:** [lernkarten_master.csv](lernkarten_master.csv) ist die einzige Quelle. Keine Logik, keine automatisch erzeugten Aufgaben (die gehören nach [data/](../../data/README.md)). Aufbau: [DESIGNVORLAGE.md](DESIGNVORLAGE.md). Abläufe, Abnahme: [PROZESSKARTEN.md](PROZESSKARTEN.md).
- **Liest aus:** nichts. Kandidaten aus der GM-Pipeline erst nach Durchsicht übernehmen.
- **Genutzt von:** [src/build.py](../../src/build.py) (nur Karten aus [freigabe.txt](freigabe.txt)), [tools/lernkarten.cjs](../../tools/lernkarten.cjs) und [tests/](../../tests/README.md).
- **Regel:** Nur Gold-Standard. Trainertexte unter 140 Zeichen. FEN und Züge müssen legal sein. Jeder Strategie-Archetyp braucht mindestens ein Gegenbeispiel (is_counterexample = true). Nach jeder Änderung "node [tools/lernkarten.cjs](../../tools/lernkarten.cjs)" ausführen.
