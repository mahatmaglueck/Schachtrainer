TOOLS - Werkzeuge für Entwicklung und Betrieb
Sinn: Skripte, die man von Hand startet. Kein Code, den die App zur Laufzeit braucht.
Inhalte: make_puzzles.py, learning_deck.cjs, lernkarten.cjs, stellungskatalog.cjs, verify_content.cjs u. a.
Figuren: figuren.py zeichnet die drei Figurensätze und schreibt src/figuren.css.
Betrieb: update.sh (Installation und Update auf Proxmox). Übersetzung: i18n/. Vorlesen: stimmen/.
Liest aus und schreibt nach: data/, src/, l10n/. Genutzt von: tests/ und .github/workflows/.
Regel: update.sh nicht verschieben, Anleitung und Tests nennen den Pfad. Abfragen drosseln (max. 1/s).
