LERNKARTEN - kuratierte Strategie- und Polgár-Karten
Sinn: lernkarten_master.csv ist die einzige Quelle. Keine Logik, keine automatisch erzeugten
Aufgaben (die gehören nach data/). Aufbau: DESIGNVORLAGE.md. Abläufe, Abnahme: PROZESSKARTEN.md.
Liest aus: nichts. Kandidaten aus der GM-Pipeline erst nach Durchsicht übernehmen.
Genutzt von: src/build.py (nur Karten aus freigabe.txt), tools/lernkarten.cjs und tests/.
Regel: Nur Gold-Standard. Trainertexte unter 140 Zeichen. FEN und Züge müssen legal sein.
Jeder Strategie-Archetyp braucht mindestens ein Gegenbeispiel (is_counterexample = true).
Nach jeder Änderung "node tools/lernkarten.cjs" ausführen.
