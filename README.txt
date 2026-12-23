SCHACHTRAINER - ORDNERKARTE
App-Kern:            appinfo/  lib/  templates/
Oberfläche:          src/ (Quelle)  ->  js/  css/  templates/*.html (erzeugt)  +  img/
Figuren, Szenen:     figuren/ (Bilder und Stimme je Figur)  quests/ (Questbilder)  ->  img/hero/ (erzeugt)  +  audio/
Lerninhalte:         lernkarten/  data/  l10n/
Zusatz-App Engine:   engine/
Doku, Didaktik:      docs/  screenshots/
Tests, Werkzeuge:    tests/  tools/  .github/
Regel: Quellen ändern, dann "python3 src/build.py". Erzeugte Dateien nie von Hand bearbeiten.
