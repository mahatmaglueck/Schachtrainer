# Lernwirkung 1.86.0 – Stand der Erprobung

## Ausprobieren

In **Trainieren → Mit deinem Trainer üben** eine Zeit wählen oder mit der Lernprobe beginnen. Auf „Heute“ erscheint dieselbe Aufgabe. Die Lernprobe enthält sechs neue Positionen, von leicht nach schwer, und endet nach zwei Fehlversuchen in Folge. Eine richtige Antwort kann eine Voraussetzung für die Planung freischalten. Sie zählt nicht als Beherrschung. „Aus“ pausiert die Karten. Die normale Lernreise bleibt erhalten.

Die ersten Übungen fragen nach dem Weg einer bestimmten Figur zu einem Zielfeld. Jede legale Lösung mit dem verlangten Figurentyp zum Zielfeld zählt. Bei späteren Taktikaufgaben gilt die Lösungsfolge der Datenbank oder ein direktes Matt. Die Karten verändern die Taktikwertung nicht. Ein vorzeitiges Verlassen ist kein Fehler. Eine Lösung mit Hilfe wird früher wiederholt. Ein Fehlversuch oder eine aufgedeckte Lösung zählt als „nochmal“. „Faustregel“ startet eines von 22 Brettbeispielen. Die Rückseite nennt eine Grenze der Regel. Das Regelgedächtnis wird separat geführt.

In der **Partieanalyse** eigene Farbe und zuverlässige Analyse prüfen. Beim Öffnen analysierter Serverpartien ergänzt der Browser die bisherige Zusammenfassung um mot2. Im Profil unter **Deine Entwicklung** zeigen wiederholte Fehler die Ausgangspartie. Das Uhrsymbol zählt Fälle unter zehn Prozent der Grundzeit. Es erscheint nur mit auswertbaren Uhrdaten. Das ist keine Aussage über die Ursache.

Die Flagge öffnet in Nextcloud den Meldeweg. Vor dem Senden Stellung, Zug, Text und Empfänger prüfen. Die Instanzverwaltung kann alle Meldungen prüfen. Gruppenadministratoren können Anmerkungen für ihre Gruppen veröffentlichen oder zurückziehen. Mitgliedschaft und Rechte werden bei jedem Abruf geprüft. Die ursprüngliche Aufgabe bleibt erhalten. Der GitHub-Knopf öffnet einen Entwurf mit Stellung, Zug und Version. Auch eine Stellung kann wiedererkennbar sein. Der PGN-Knopf fügt eine Anmerkung für den Export der aktuellen Partie ein. Importierte Kommentare erteilen keine Rechte.

## Modell und Grenzen

- Der Graph enthält 48 Fähigkeiten auf sechs Stufen. Der Katalog enthält 1.927 Zuordnungen zu 48 Fähigkeiten und 1.567 verschiedene Ausgangsstellungen nach dem Vorzug. Davon sind 1.657 Zuordnungen für neue Aufgaben aktiv. Karten können zu mehreren Fähigkeiten passen. Pro Karten-ID wird nur ein erster Versuch gezählt. Offene Themen ohne passenden Bestand werden nicht automatisch durch ein anderes Thema ersetzt. Es gibt keine Garantie für 30 Stellungen je Spielstärke.
- Das Kartensystem plant ungefähr die Hälfte für fällige Wiederholungen, ein Viertel für beobachtete Fehler und ein Viertel für neue oder zugewiesene Inhalte. Freie Plätze werden aufgefüllt. Die Zeit basiert anfangs auf einer Minute je Stellung, später auf der beobachteten Dauer. Die Zeit ist eine Schätzung. Die Lernprobe ist unabhängig davon höchstens sechs Aufgaben lang.
- Die Planung kann eine aktive eigene Fehlerstellung aus der vorhandenen Lernkette vorziehen. Die bisherige Terminlogik für Eröffnungen und die Lernreise bleibt parallel bestehen. Zuweisungen und Turnieraufgaben sind als Daten vorbereitet. Es gibt keine automatische Veröffentlichung oder Trainerfreigabe. Ein Eintrag in assignments enthält source (assigned:Gruppe oder tournament:Abend), skill, optional key, from, until und loss. Damit sind keine Gruppenrechte verbunden.
- FSRS-6 mit Standardgewichten und 90 Prozent Zielabruf steuert die neuen Karten. Glicko-2 schätzt die Schwierigkeit neuer Taktikkarten je Fähigkeit. Eine Aufgabe entspricht einer Wertungsperiode mit angenommener Aufgaben-RD 60. Diese Werte sind keine Spiel-Elo. Der Stand liegt lokal und pro Konto unter st_lp. Bei konkurrierenden Geräten gewinnt der jüngere Stand.
- Kandidaten für die Diagnose benötigen zwei verlässliche Bewertungen und 150 Centipawns Verlust. Die Erkennung verwendet legale Züge und geometrische Merkmale. Ein Motiv ist eine Hypothese. Unklare Fehler bleiben ohne Namen. Es gibt keine unabhängige fachliche Validierung aller Motive. Der neue Vergleich beginnt mit dem ersten gezielten Kartenversuch. Er trennt Quelle und Zeitformat und schließt unsichere Metadaten teilweise aus. Plattformdaten erlauben keine sichere Trennung aller Botgegner oder Vorgabepartien.
- Je Fenster zählen höchstens 30 Partien mit mindestens zehn Partien und 600 eigenen Zügen. Das Intervall der Differenz beruht auf 5.000 Stichproben mit Zurücklegen ganzer Partien. Eine sinkende Fehlerquote ist kein Kausalnachweis. Ein Transfer erfordert zusätzlich mindestens fünf erkannte Chancen in drei Partien mit mindestens 80 Prozent Erfolg. Als niedrig gilt höchstens ein halber Fehler pro 100 Züge in beiden Zeiträumen ohne Anstieg. Für einen Hinweis im Profil sind zusätzlich vier von fünf selbständigen Lösungen an drei Tagen über mindestens 48 Stunden nötig.
- Der bisherige Pausenkanal berücksichtigt fällige Karten. Inaktivität allein löst keine Nachricht aus. Weitere persönliche Anlässe und ein vollständiger Praxistest stehen aus.
- Für importierte Gegner enthält engine/app/style-norms.json bewusst keine erfundenen Referenzwerte. tools/make_style_norms.py erwartet anonymisierte JSONL-Profile mit anonymous_id, elo, speed und analysis. Vergleich nur ab 200 Personen im gleichen 200er-Band und Tempo, mindestens 20 analysierten Partien und 400 Zügen pro Person. Für Phasen gelten 200 Züge. Erst nach fachlicher Prüfung reale Referenzen übernehmen.

## Prüfen

- python3 src/build.py und python3 tests/style184.py
- node tools/learning_deck.cjs und node tests/engine.test.js
- node tools/offene-stellungen.cjs --check und node tests/open-report.cjs --quiet
- node tools/verify_content.cjs --full --out /tmp/stockfish.jsonl

Die Ausgangsprüfung fand bei Tiefe 18 in 845 Kandidaten 88 Abweichungen. Die offenen Stellungen werden nach Ausschluss schwacher Antworten neu erzeugt. Die beiden Turmrettungen haben neue Musterzüge. Bei der Umwandlungsaufgabe ist der Lehrzweck das Umwandeln, obwohl ein Königszug schneller mattsetzt. Neun Theorieabweichungen bleiben erkennbar und zeigen die Engine-Alternative. Die strikte Prüfung meldet solche Abweichungen weiterhin mit Exitcode 1. Sie prüft keine vollständige Endspielstrategie und ersetzt keine Trainerabnahme.

Grundlagen der Formeln siehe [FSRS](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm) und [Glicko-2](https://www.glicko.net/glicko/glicko2.pdf).

Der abgeglichene Bestand enthält 775 Kandidaten. Alle 71 geprüften Antworten der neu erzeugten offenen Aufgaben liegen innerhalb der Toleranz. Der Abgleich in tests/content184.cjs vergleicht FEN, Zug und Grenze mit data/engine-review.json. Die weiteren Spalten sind Enginezug, Bewertungstyp und Wert des besten Zuges, Bewertungstyp und Wert des Kandidaten und das Prüfergebnis. Die Datei enthält ausschließlich Ergebnisse der Tiefenprüfung. Bei Änderungen zuerst neu rechnen und Abweichungen prüfen.

## Durchlauf zur Prüfung

Mit `node tools/stellungskatalog.cjs --check` prüft man Vorzüge, Hauptfolgen und hinterlegte Alternativen. Ohne `--check` erhält man je Zuordnung eine JSON-Zeile mit Ziel, Voraussetzungen, Stellung, Zugrecht, Varianten und Prüfstatus. Mehrfach verwendete Stellungen müssen je Lernziel beurteilt werden. Fehlende Erklärungen und Gegenbeispiele sind als null markiert. Es liegt keine fachliche Einzelfreigabe vor.

Die neue Analyse ordnet 14 von 48 Fähigkeiten automatisch zu. Dazu zählen nun Rochade und en passant, wenn der legale Zug als erste Wahl der geprüften Variante vorliegt. Eine bloß mögliche Rochade belegt keine verpasste Gelegenheit. Bestehende Analysen enthalten die neuen Merkmale erst nach erneuter Berechnung. Für jede Fähigkeit weist der Export die Abdeckung unter `automatic` aus.

Die freien Spiele unter Reise verändern weder Unterrichtsplan noch Taktikwertung. Eine dort gesehene Karte wird im Lernstand als bekannt markiert und für die nächste Lernprobe ausgelassen. Die kurze Zeitaufgabe lässt nach dem Richtwert weiteres Nachdenken zu. Beim Endspiel läuft dagegen für beide Seiten eine Uhr mit zwei Sekunden Zuschlag. Verlassen pausiert die Übung auf diesem Gerät. Ist nur noch ein einzelner König auf der Gegenseite, führt die Zeitüberschreitung der stärkeren Seite zum Remis.
