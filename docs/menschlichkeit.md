# Menschlichkeit: Was gemessen wird und wie sicher es ist

<!-- Weg -->
[Schachtrainer](../README.md) › [docs](README.md)
<!-- /Weg -->

Der Server prüft Partien leise im Hintergrund (`lib/Service/Humanness.php`, in der Engine `human_uci`). Daraus entstehen der Orden „100 % menschlich“ und die Karte „Menschlichkeit“ im Profil.

## Regeln

- **Alle sehen die Zahl** (René, 27.12.2026): am Profilbild, in der Rangliste, in der Partieliste und am Brett einer Partie zwischen zwei Benutzern.
- **Eine Zahl je Spieler.** Der Spieler selbst sieht dieselbe wie alle anderen. Sie kommt aus den Partien gegen andere auf derselben Nextcloud. Erst wenn die nicht reichen, zählen alle eigenen Partien, auch gegen Bots und von Lichess und Chess.com. Wer genug Partien gegen andere hat, kann also mit Botpartien keine Partien mit Hilfe überdecken.
- **Nur die Zahl, keine Erklärung in der App.** Bei vollen 100 kommt im Profil der Orden „100 % menschlich“ dazu. Im Profil steht ohne genug Partien „– %“, an kleinen Bildern nichts.
- **Den Verlauf** sieht nur der Spieler selbst.
- **Bots** zeigen Zahl und Verlauf aus den eigenen Partien gegen sie. Ab 90 lobt die App sie. Drei Partien reichen, denn bei ihnen steht kein Ruf auf dem Spiel. Damit jeder Bot auf eine Zahl kommt, prüft der Server je Bot auch die fünf neuesten Partien, wenn sie länger her sind.
- **Nie nach einer Partie urteilen.** Der Wert gilt für die letzten zehn Partien, bei Spielern frühestens nach sechs Partien, immer mit zusammen mindestens 40 gezählten Stellungen.

## Zählung

Es zählen Stellungen ab dem neunten bis zum 43. Zug, die noch offen sind (Gewinnchance höchstens 0,75 von −1 bis 1) und in denen der beste Zug mindestens 0,02 besser ist als der zweitbeste.

1. **Erste Wahl der Engine.** Trifft jemand sie fast immer, sinkt der Wert: 100 % bis zu einer Quote von 0,65, 0 % ab 0,88.
2. **Rückschläge.** Ist Zurückschlagen der beste Zug, tut es fast jeder Mensch. Gedrosselte Bots lassen es oft aus: 100 % ab einer Quote von 0,70, 0 % bei 0,40.

Der kleinere der beiden Werte gilt. Sechs gedachte menschliche Stellungen je Quote dämpfen den Zufall.

## Messung vom 27.12.2026

Grundlage sind 112 echte Turnierpartien aus Übertragungen auf Lichess, 14 je Stufe von 1000 bis 2500 Elo, mit 6.668 Stellungen. Engine-Hilfe und Bots sind nachgestellt: Eine zweite Stockfish-Instanz zog in denselben Stellungen. Je Gruppe 3.000 zufällig zusammengestellte Spieler mit zehn Partien.

| Wer | hat 100 % | mittlerer Wert |
|---|---|---|
| Menschen bis 2300 Elo | 94 bis 97 % | 100 |
| Menschen ab 2300 Elo | 94 % | 100 |
| Engine in jedem Zug | 0 % | 21 |
| Engine in drei von vier Zügen | 1 % | 56 |
| Engine in jedem zweiten Zug | 36 % | 92 |
| Stockfish-Stufe 0 | 2 % | 34 |
| Stockfish-Stufe 5 bis 15 | 55 bis 66 % | 100 |

**Grenzen.** Wer sich nur an wenigen Stellen helfen lässt, fällt nicht auf. Mittlere Bot-Stufen spielen nach dieser Zählung oft wie Menschen. Eine andere Engine als Stockfish trifft seltener dieselbe erste Wahl. Und etwa einer von zwanzig ehrlichen Spielern steht zeitweise unter 100. Die Zahl ist deshalb ein Hinweis und kein Beweis.

## Was andere nutzen und warum es hier fehlt

- **Verlust an Gewinnchance je Zug.** Das offene Prüfprogramm [Irwin](https://github.com/lichess-org/irwin/blob/master/modules/game/AnalysedMove.py) von Lichess rechnet ihn mit. An denselben Daten geprüft: Bei gleich vielen Fehlalarmen erkennt die Trefferquote allein 64 % der Spieler mit halber Hilfe, zusammen mit dem Verlust 31 %. Deshalb bleibt er draußen.
- **Bedenkzeit je Zug im Vergleich zum eigenen Schnitt.** Auch das nutzt Irwin. Partien zwischen Freunden laufen hier über Tage und speichern keine Zeit je Zug. Kommen Live-Partien dazu, ist das der nächste sinnvolle Schritt.
