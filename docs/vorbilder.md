# Vorbilder und Ideenspeicher

Andere freie Schachprojekte haben gute Lösungen gefunden. Hier steht offen, wovon wir lernen, was wir übernommen haben und was als Nächstes infrage kommt. Danke an alle, die ihre Arbeit teilen.

## Regeln

1. **Idee, Daten oder Code?** Bei jedem Eintrag steht, was wir nutzen. Eine Idee bauen wir selbst, passend zu unseren Figuren und Lernregeln.
2. **Code nur mit geprüfter Lizenz.** Der Schachtrainer steht unter AGPL-3.0-or-later. Vor einer Übernahme die Lizenzdatei im Projekt lesen, Urheber und Lizenz im README unter „Grafik und Lizenzen“ nennen. „Nicht geprüft“ heißt: keinen Code übernehmen.
3. **Nutzen vor Menge.** Aufgenommen wird, was beim Lernen hilft. Reine Beschäftigung bleibt draußen.
4. **Ehrlich vergleichen.** Angaben stammen aus den Projektbeschreibungen, sofern nichts anderes dabeisteht.

## Projekte

| Projekt | Lizenz | Stark bei | Was wir nutzen |
|---|---|---|---|
| [Lichess](https://github.com/lichess-org) | AGPL-3.0 (lila), Daten siehe README | Partien, Aufgaben, Endspieldatenbank | Daten und Schnittstellen, Chessground als Brett |
| [Chess Self-Coach](https://pypi.org/project/chess-self-coach/) | MIT | Übungen aus eigenen Fehlern, Endspiele mit exaktem Urteil | Idee |
| [Chessboard Magic](https://github.com/HollowLeaf1981/chessboardmagic-os) | MIT | 30 kleine Lern- und Spielideen ([Übersicht](https://lichess.org/@/HollowLeaf/blog/30-open-source-chess-applications/QPkJlnNx)) | Idee |
| [Chessdriller](https://github.com/gtim/chessdriller) | nicht geprüft | Eröffnungen in Abständen wiederholen | Idee |
| [En Croissant](https://github.com/franciscoBSalgueiro/en-croissant) | GPL-3.0 | Analyse und Suche in großen Partiesammlungen | Idee |
| Listudy | AGPL-3.0 laut AlternativeTo, nicht selbst geprüft | Eröffnungen, Taktik und Blindaufgaben wiederholen | Idee |

## Ideenspeicher

| Stand | Idee | Vorbild | Nutzen |
|---|---|---|---|
| Übernommen in 1.89.0 | Vorschaukarten in Reihen zum Ziehen, beim Antippen vergrößert | [Drag-to-Scroll Carousel](https://codepen.io/editor/IreneMariyamPrince/pen/019f6480-1869-7182-a7e6-cd72ec683642) von Irene Mariyam Prince auf CodePen | „Heute“ zeigt alles auf wenig Höhe. Nur die Idee, eigener Code |
| Übernommen in 1.88.0 | Endspiele bis sieben Figuren exakt beurteilen | Chess Self-Coach, Lichess | Kein „Fehler“ bei einem Zug, der genauso gewinnt |
| Übernommen in 1.88.0 | Auffällige Züge ein zweites Mal länger rechnen | Chess Self-Coach (größere Suchtiefe) | Weniger falsche Übungen |
| Geplant | „Wer steht besser?“ Erst schätzen, dann auflösen | Chessboard Magic (Guess the Eval) | Stellungen beurteilen, passt zum Nachspielen der Großmeister |
| Geplant | Koordinaten als kurzes Minispiel in der Reise | Chessboard Magic (Coordinate Trainer) | Züge schneller lesen |
| Teilweise vorhanden | Wiederholungsabstände an die Person anpassen. Lernkarten und Taktikregeln nutzen FSRS-6, Strategiekarten und Grundübungen noch feste Stufen | Chess Self-Coach (SM-2) | Leichtes seltener, Schwieriges öfter |
| Prüfen | Stellung merken und nachbauen | Chessboard Magic (Memory Trainer) | Muster erkennen |
| Prüfen | Zeigen, wer welche Felder kontrolliert | Chessboard Magic (Space Visualizer) | Raum und Zentrum sehen |
| Verworfen | Kreuzworträtsel, Hangman, Schiebepuzzle | Chessboard Magic | Kein Lerngewinn am Brett |

Neue Ideen als Zeile ergänzen. Nach der Umsetzung den Stand und die Version eintragen.
