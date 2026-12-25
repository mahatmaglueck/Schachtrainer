TOOLS/STIMMEN - Vorlesen der Hauptgeschichte
Sinn: Sprechliste, Besetzung und Aufnahme mit ElevenLabs. Läuft nie in der App, die App spielt nur fertige Dateien.
Inhalte: sprechliste.txt (wer sagt was in der Geschichte), brett.txt (Trainer und Gegner am Brett, erzeugt von tests/brettsaetze.cjs), stumm.txt (wo niemand spricht und warum, geprüft von tests/stimmen-waechter.cjs), stimmen.json (Modell und Format), aufnehmen.py, liste.py, paket.py (alle Aufnahmen in einer Datei, für das Release).
Liest aus: figuren/<Name>/figur.json (Stimme je Figur). Schreibt nach: audio/de/ und figuren/<Name>/stimmprobe.mp3. Genutzt von: src/build.py, tests/stimmen_test.py, .github/workflows/aufnahme.yml.
Andere Sprachen: sprachen/<Sprache>.txt (erzeugt von tests/sprachliste.cjs), gesprochen.csv (was die Stimme bei Zügen, Zahlen und Namen sagt), sprache.py (aufnehmen und packen), proben.py (Hörproben). Die Aufnahmen liegen beim Release „stimmen“, ihr Verzeichnis in data/stimmen-<Sprache>.json.
Geräusche: Ein Absatz […-ton] mit „ton: Sekunden Beschreibung“ läuft vor dem ersten Absatz der Szene.
Regel: API-Schlüssel nie ins Repo. Ändert sich ein Text, wird die alte Aufnahme nicht mehr angeboten, bis sie neu gemacht ist.
