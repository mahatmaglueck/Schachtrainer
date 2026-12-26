# tools/stimmen · Aufnahme der Stimmen mit ElevenLabs

<!-- Weg -->
[Schachtrainer](../../README.md) › [tools](../README.md)
<!-- /Weg -->

- **Sinn:** Was gesprochen wird, steht unter [stimmen/](../../stimmen/README.md)&lt;Sprache&gt;/. Hier liegen die Werkzeuge dazu. Sie laufen nie in der App, die spielt nur fertige Aufnahmen.
- **Inhalte:** [liste.py](liste.py) (liest Texte und Verzeichnisse, packt), [aufnehmen.py](aufnehmen.py) (nimmt auf, was in einer Sprache fehlt), [holen.sh](holen.sh) (holt vorhandene Aufnahmen vom Release „stimmen“), [proben.py](proben.py) (Hörproben), [stimmen.json](stimmen.json) (Modell und Format), [gesprochen.csv](gesprochen.csv) (was die Stimme in anderen Sprachen bei Zügen, Zahlen und Namen sagt), [stumm.txt](stumm.txt) (wo niemand spricht und warum, geprüft von [tests/stimmen-waechter.cjs](../../tests/stimmen-waechter.cjs)).
- **Liest aus:** [stimmen/](../../stimmen/README.md), [inhalte/geschichten/](../../inhalte/geschichten/README.md) (sprecher.txt), [inhalte/figuren/](../../inhalte/figuren/README.md)&lt;Name&gt;/figur.json (Stimme je Figur). Schreibt nach: [stimmen/](../../stimmen/README.md)&lt;Sprache&gt;/…/aufnahmen.json und [inhalte/figuren/](../../inhalte/figuren/README.md)&lt;Name&gt;/stimmprobe.mp3.
- **Genutzt von:** [src/build.py](../../src/build.py), [tools/geschichten/paket.py](../geschichten/paket.py), [tests/stimmen_test.py](../../tests/stimmen_test.py), [.github/workflows/aufnahme.yml](../../.github/workflows/aufnahme.yml) und geschichten.yml.
- **Geräusche:** Ein Absatz […-ton] mit „ton: Sekunden Beschreibung“ läuft vor dem ersten Absatz der Szene.
- **Regel:** API-Schlüssel nie ins Repo. Ändert sich ein Text, wird die alte Aufnahme nicht mehr angeboten, bis sie neu gemacht ist.
