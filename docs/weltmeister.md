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

## Als Gegner nachbauen

Die Nextcloud schickt bis zu 150 Partien an die eigene Engine (`site: wm`). Daraus entstehen Eröffnungsbuch und Stil wie bei Spielern von Lichess und Chess.com. Weil es für die ersten Weltmeister keine Elo gibt, gilt für alle 2700. Der Bot eröffnet wie sein Vorbild, er rechnet aber nicht wie es.
