SRC - Quelle der Oberfläche
Sinn: Hier wird entwickelt. JavaScript, HTML und CSS ohne Framework. Kein PHP, keine Lernkarten.
Liest aus: l10n/*.csv, data/skills.json, data/learning-deck.json.
Erzeugt mit build.py: js/, css/st-frame.css, templates/*.html, engine/app/static/.
Regel: Nach jeder Änderung "python3 src/build.py" ausführen und das Ergebnis mit einchecken.
vendor/ und stockfish/ sind Fremdcode und bleiben unverändert. Gestaltung nach docs/design.md.
