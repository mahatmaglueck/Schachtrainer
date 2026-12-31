# tools · Werkzeuge für Entwicklung und Betrieb

<!-- Weg -->
[Schachtrainer](../README.md)

| Ordner | Was |
|---|---|
| [baukasten/](baukasten/README.md) | Design-Vorlagen mit Bild und Code |
| [geschichten/](geschichten/README.md) | Geschichten ohne App-Update packen |
| [i18n/](i18n/README.md) | Hilfen für Übersetzungen |
| [raetsel/](raetsel/README.md) | frische Rätsel aus der Lichess-Sammlung |
| [stimmen/](stimmen/README.md) | Aufnahme der Stimmen mit ElevenLabs |
| [storymaker/](storymaker/README.md) | Seite zum Schreiben neuer Geschichten |
<!-- /Weg -->

- **Sinn:** Skripte, die man von Hand startet. Kein Code, den die App zur Laufzeit braucht.
- **Inhalte:** [make_puzzles.py](make_puzzles.py), [learning_deck.cjs](learning_deck.cjs), [kartenpruefung.cjs](kartenpruefung.cjs), [zugtiefe.cjs](zugtiefe.cjs), [stellungsindex.cjs](stellungsindex.cjs), [grundstock.cjs](grundstock.cjs), [grundsaetze.cjs](grundsaetze.cjs) mit [grundsaetze-regeln.cjs](grundsaetze-regeln.cjs), [lernkarten.cjs](lernkarten.cjs), [stellungskatalog.cjs](stellungskatalog.cjs), [verify_content.cjs](verify_content.cjs) u. a.
- **Geschichten:** [inhalte.py](inhalte.py) liest und prüft sie, [storymaker.html](storymaker.html) führt durch eine neue.
- **Design:** [baukasten.html](baukasten.html) zeigt alle Bausteine der App mit Bild und Code.
- **Übersichten:** [netz.py](netz.py) verknüpft alle Ordner miteinander.
- **Figuren:** [figuren.py](figuren.py) zeichnet die drei Figurensätze und schreibt [src/figuren.css](../src/figuren.css).
- **Nächstes Todo:** [todo.py](todo.py) zeigt, was auf dem Board als Nächstes dran ist, und nimmt die Übergabe an. Ablauf in [AGENTS.md](../AGENTS.md).
- **Betrieb:** [update.sh](update.sh) (Installation und Update auf Proxmox). Übersetzung: [i18n/](i18n/README.md). Vorlesen: [stimmen/](stimmen/README.md).
- **Liest aus und schreibt nach:** [data/](../data/README.md), [src/](../src/README.md), [l10n/](../l10n/README.md). Genutzt von: [tests/](../tests/README.md) und [.github/workflows/](../.github/workflows/README.md).
- **Regel:** [update.sh](update.sh) nicht verschieben, Anleitung und Tests nennen den Pfad. Abfragen drosseln (max. 1/s).
