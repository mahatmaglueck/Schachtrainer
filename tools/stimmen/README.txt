TOOLS/STIMMEN - Aufnahme der Stimmen mit ElevenLabs
Sinn: Was gesprochen wird, steht unter stimmen/<Sprache>/. Hier liegen die Werkzeuge dazu. Sie laufen nie in der App, die spielt nur fertige Aufnahmen.
Inhalte: liste.py (liest Texte und Verzeichnisse, packt), aufnehmen.py (nimmt auf, was in einer Sprache fehlt), holen.sh (holt vorhandene Aufnahmen vom Release „stimmen“), proben.py (Hörproben), stimmen.json (Modell und Format), gesprochen.csv (was die Stimme in anderen Sprachen bei Zügen, Zahlen und Namen sagt), stumm.txt (wo niemand spricht und warum, geprüft von tests/stimmen-waechter.cjs).
Liest aus: stimmen/, inhalte/geschichten/ (sprecher.txt), inhalte/figuren/<Name>/figur.json (Stimme je Figur). Schreibt nach: stimmen/<Sprache>/…/aufnahmen.json und inhalte/figuren/<Name>/stimmprobe.mp3.
Genutzt von: src/build.py, tools/geschichten/paket.py, tests/stimmen_test.py, .github/workflows/aufnahme.yml und geschichten.yml.
Geräusche: Ein Absatz […-ton] mit „ton: Sekunden Beschreibung“ läuft vor dem ersten Absatz der Szene.
Regel: API-Schlüssel nie ins Repo. Ändert sich ein Text, wird die alte Aufnahme nicht mehr angeboten, bis sie neu gemacht ist.
