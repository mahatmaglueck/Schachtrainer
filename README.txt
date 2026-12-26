SCHACHTRAINER - ORDNERKARTE
App-Kern:            appinfo/  lib/  templates/
Oberfläche:          src/ (Quelle)  ->  js/  css/  templates/*.html (erzeugt)  +  img/
Zum Selbstpflegen:   inhalte/ (Geschichten, Figuren, Lernkarten, siehe inhalte/ANLEITUNG.txt)  ->  img/hero/ (erzeugt)
Stimmen:             stimmen/ (je Sprache: reise und brett)
Lerninhalte:         data/  l10n/
Zusatz-App Engine:   engine/
Doku, Didaktik:      docs/  screenshots/
Tests, Werkzeuge:    tests/  tools/  .github/
Neue Geschichte:     tools/storymaker.html im Browser öffnen, sie führt durch alle Schritte
Regel: Quellen ändern, dann "python3 src/build.py". Erzeugte Dateien nie von Hand bearbeiten.
