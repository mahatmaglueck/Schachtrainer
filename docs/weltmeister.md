# Du spielst wie …: Was verglichen wird und wie gut es trägt

<!-- Weg -->
[Schachtrainer](../README.md) › [docs](README.md)
<!-- /Weg -->

`lib/Service/Champions.php` kennt alle 23 Weltmeister, auch die FIDE-Weltmeister von 1993 bis 2006. Ihre Partien kommen aus den Weltmeisterschaften, die die Administration geladen hat. Sind keine da, fehlt nur die Kachel.

## Regeln

- **Nur Name und Zahl in der App, keine Erklärung** (René, 27.12.2026).
- Verglichen werden die neuesten 100 eigenen Partien, frühestens ab 20. Importierte fremde Partien zählen nicht.
- **Jeder wird an seinesgleichen gemessen.** Der Benutzer an Turnierspielern seiner Elo, der Weltmeister an den anderen Weltmeistern. Ohne diesen Schritt bekämen fast alle denselben Namen.
- **Der Name wechselt nicht bei jeder Partie.** Der bisherige bleibt, solange kein anderer deutlich näher ist (0,08).
- Andere sehen Name und Zahl nur, wenn jemand seine Charakterseite freigegeben hat.

## Acht Merkmale

| Merkmal | Gewicht |
|---|---|
| Erster Zug mit Weiß: e4 oder d4 | 0,85 |
| Antwort mit Schwarz: e5 oder d5 | 0,55 |
| Zeitpunkt der Rochade | 0,31 |
| Anteil der Königszüge | 0,18 |
| Anteil der Springerzüge | 0,11 |
| Damenzüge in den ersten 15 Zügen | 0,09 |
| Figurenzüge über die Mitte | 0,08 |
| Anteil der Damenzüge | 0,03 |

Das Gewicht sagt, wie verlässlich ein Merkmal in zwei Hälften der Partien desselben Spielers wiederkehrt.

## Messung vom 27.12.2026

Grundlage sind 4.719 Turnierpartien aus Übertragungen auf Lichess.

- 143 Spieler unter 2200 Elo verteilten sich auf 18 von 20 Vergleichsspielern, der häufigste Name kam bei 18 % vor.
- Mit neuen Partien desselben Spielers bleibt der Name nach 20 Partien in 72 % der Fälle gleich, nach 40 in 83 %. Zufall wären 5 %.
- Unter den ersten drei ist er in 84 und 91 % der Fälle.
- Die Nähe liegt meist zwischen 61 und 92 %.

**Grenzen.** Der Vergleich beruht vor allem auf Eröffnungen und Rochade. Er sagt nichts über die Spielstärke. Die Weltmeister sind nur mit ihren WM-Partien vertreten, manche mit wenigen: Unter zehn Partien wird niemand verglichen. Von der Weltmeisterschaft 2026 gab es bei PGN Mentor noch keine Datei, deshalb hat Javokhir Sindarov noch keine Partien.

## Wer als Gegner auftritt

Nur zehn: Steinitz, Lasker, Capablanca, Aljechin, Euwe, Botwinnik, Smyslow, Tal, Petrosjan und Fischer (Entscheidung von René, 27.12.2026).

- Sie sind alle seit mehr als zehn Jahren tot. Lebende Spieler und Boris Spasski (gestorben 2025) fordern nicht heraus und lassen sich nicht nachbauen.
- Alle 23 behalten ihre Seite, ihre WM-Partien und ihren Platz in „Du spielst wie …“.
- Die Liste steht in `Champions::LEGENDS` und in `WC_DUEL` (`src/app/47b-herausforderung.js`), `tests/inhalte_test.py` vergleicht beide. Der Server lehnt den Nachbau aller anderen ab.
- Wer vor 1.95.6 einen anderen nachgebaut hat, behält ihn.
- Die Großmeistersuche schlägt die Chess.com-Konten von Magnus Carlsen und Gukesh Dommaraju nicht vor. Ein genau eingegebener Kontoname lässt sich weiter nachbauen, wie bei jedem anderen Konto.
- Auf der Seite nachgebauter Großmeister steht „Computergegner. Kein Spieler ist an dieser App beteiligt.“ (`pr.real`).

## Als Gegner nachbauen

Die Nextcloud schickt bis zu 150 Partien an die eigene Engine (`site: wm`). Daraus entstehen Eröffnungsbuch und Stil wie bei Spielern von Lichess und Chess.com. Weil es für die ersten Weltmeister keine Elo gibt, gilt für alle 2700. Der Bot eröffnet wie sein Vorbild, er rechnet aber nicht wie es.

## Herausforderung nach der Geschichte

Nach der letzten Szene von „Heimkehr“ fordern die zehn Legenden der Reihe nach heraus, von Steinitz bis Fischer (`src/app/47b-herausforderung.js`, Wunsch von René, 27.12.2026).

- **Seiten, Partien und „Du spielst wie …“ sind für alle offen.** Nur die Herausforderung gehört ans Ende der Geschichte.
- **Einmal pro Woche** meldet sich der, der dran ist, in „Heute“, als allerletzte Karte (Entscheidung von René, 27.12.2026). „Jetzt nicht“ verschiebt nur die nächste Meldung. Unter „Spielen → Bots“ wartet er immer, auch dort als Letzter der Reihe.
- **Stärke:** eigene Elo aus dem Schachtrainer plus 100, je weitere Runde 50 dazu, gerundet auf 50, zwischen 400 und 2800. Während einer Partie bleibt sie gleich. Wer verliert, trifft ihn danach etwas schwächer.
- **Eröffnung:** Zuerst zählen seine geladenen WM-Partien, bis zum zwölften Zug. Passt keine mehr, gelten zwei bis drei Lieblingseröffnungen aus `WC_ALL`. Sie sind von Hand gewählt und nicht gemessen.
- Nach der Eröffnung rechnet dieselbe Engine wie bei den Figuren der Reise. Wer seinen Stil in der ganzen Partie will, baut ihn nach (Abschnitt „Als Gegner nachbauen“).
- Mit Vorgabe oder im Lernmodus gewonnen zählt nicht. Die Sammlung steht im Profil. Nach allen zehn beginnt die nächste Runde.
- Gespeichert in `HJ.s.wc`, der Server führt zwei Geräte zusammen (`Progress.php`). Eine neue Reise ändert daran nichts.
- **Mitteilung der Nextcloud** (`JourneyPlan::champion`, Häkchen „Herausforderungen und Revanchen“): einmal je Herausforderung, nach dem Einschalten, außerhalb der Ruhezeit und höchstens eine Meldung am Tag. Mehrere Herausforderungen stehen zusammen darin. Antippen öffnet seine Frage in „Heute“.
- „Du spielst wie …“ steht nur im Profil, nicht in „Heute“.
