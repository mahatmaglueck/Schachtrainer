# Prozesskarten

Welche Felder es gibt, steht in der [Designvorlage](DESIGNVORLAGE.md). Die Abläufe 2 bis 5 beschreiben das Ziel für den nächsten Umbau. In der App sind sie noch nicht umgesetzt.

## 1. Neue Karte aufnehmen

1. Archetyp wählen. Fehlt er, zuerst Leitsatz und Gegenbeispiel festlegen.
2. Stellung aus einer Partie, einem Buch mit geklärten Rechten oder eigener Arbeit nehmen. Vorschläge aus der GM-Pipeline sind nur Kandidaten.
3. Zeile in `lernkarten_master.csv` schreiben.
4. `node tools/lernkarten.cjs` ausführen, bis kein Fehler bleibt.
5. Mit Stockfish prüfen. Verliert die Lösung mehr als 1,5 Bauern gegenüber dem besten Zug, ist sie ungeeignet.
6. Stellung auf dem Brett durchspielen: Hat der Gegner eine einfache Antwort, die den Plan widerlegt?
7. Fachlich abnehmen und unten eintragen. Erst danach darf die Karte in die App.

## 2. Schnelle Übung (`v2_polgar_quick`)

1. Stellung zeigen, der Gegner zieht.
2. Eine Frage stellen. Der Schüler klickt ein Feld oder zieht.
3. Richtig: Leitsatz und Markierung zeigen, nächste Karte.
4. Falsch: Feld markieren, `hint_explanation` zeigen, noch einmal versuchen. Zählt als Übung mit Hilfe.

## 3. Strategie-Dialog (`v3_strategy_dialog`)

| Schritt | Frage | Eingabe | Brett |
|---|---|---|---|
| 0 Prophylaxe | Was plant der Gegner? | ansehen, weiter | rote `threat_arrows` |
| 1 Diagnose | Wo liegt das Problem? | Klick auf `target_problem_squares`, Züge gesperrt | Kreis |
| 2 Plan | Wohin soll es gehen? | Klick auf `target_goal_squares`, dann Plan wählen | `plan_arrows`, Leitsatz |
| 3 Umsetzung | Spiel den Plan. | 1 bis 3 eigene Züge | Stockfish nur als Veto bei mehr als 1,5 Bauern Verlust |

## 4. Tipp

1. „Tipp“ öffnet `hint_question` und ein Eingabefeld.
2. Gültig sind Feld oder Zug, deutsch oder englisch, groß oder klein: `d5`, `D5`, `Sd5`, `Nd5`.
3. Bei falscher Eingabe `expected_square` markieren und `hint_explanation` zeigen.

## 5. Wiederholung

1. Die Abstände 0, 1, 3, 7, 14 und 30 Tage gelten je `archetype_id`.
2. Bei Fälligkeit kommt eine **andere** Stellung desselben Prinzips, auch das Gegenbeispiel.
3. Nur eine Lösung ohne Hilfe rückt eine Stufe weiter. Ein Fehler setzt auf Stufe 0.

## Stand der fachlichen Abnahme

Leitsätze, Tipps und die Karten 03c und 05c sind Entwürfe. Stockfish 16 hat alle Lösungszüge mit Tiefe 22 geprüft.

| Archetyp | Karten | Gegenbeispiel | Abnahme | Anmerkung |
|---|---|---|---|---|
| `isolierter_bauer` | 01a, 01b | 01b | offen | **01b überarbeiten:** Nach Td4 vertreibt …c5 den Turm sofort. Die Blockade hält nicht. |
| `rueckstaendiger_bauer` | 02a, 02b | 02b | offen | In 02a gewinnt auch Txd6 sofort einen Bauern. |
| `bauernkette_basis` | 03a, 03b, 03c | 03c | offen | |
| `springer_vorposten` | 04a, 04b | 04b | offen | |
| `offene_linie` | 05a, 05b, 05c | 05c | offen | In 05a und 05b sind mehrere Turmzüge etwa gleich gut. |
| `tausch_berechnen` | 06a, 06b | 06b | offen | In 06b sind mehrere Turmzüge gleich gut. |
| `uebergang_bauernendspiel` | 07a, 07b | 07b | offen | |
