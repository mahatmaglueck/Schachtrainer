# Hinweise für KI-Assistenten (ChatGPT/Codex, Claude)

Bitte vor jeder Änderung lesen: [docs/veroeffentlichung.md](docs/veroeffentlichung.md).

Kurz:
1. Nur in `src/`, `l10n/`, `lib/`, `tools/`, `tests/`, `docs/` ändern. `templates/frame.html`, `js/st-app.js`,
   `css/st-frame.css`, `js/lang-*.js` und `engine/app/static/` entstehen mit `python3 src/build.py`.
2. Designregeln in [docs/design.md](docs/design.md) einhalten: Grundwerte, vorhandene Bausteine, Hauptbrett `#board`,
   Icons statt Emojis, alle Texte in 11 Sprachen. `tests/design_test.py` prüft alle eigenen UI-Quellen. Vor dem Push auch die Gegenproben und die Browserprüfung aus dem Designhandbuch ausführen.
3. Vor dem Push alle Prüfungen laufen lassen (Abschnitt 4 der Anleitung); gearbeitet wird über Pull-Requests.
4. Neue Version: Versionsnummer an drei Stellen, CHANGELOG, Release mit Tag `vX.Y.Z` legt Rene an.
5. Benutzerdaten (`ot-…`) nur erweitern, nie umdeuten. Datenbankänderungen nur als neue Migration.
6. Antworten und Commit-Nachrichten auf Deutsch.
7. Geschichte, Figuren und neue Kapitel nach [docs/story-bibel.md](docs/story-bibel.md).
