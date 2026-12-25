# Designvorlage für Lernkarten

So wird eine Zeile in `lernkarten_master.csv` geschrieben. Den Ablauf beschreibt [PROZESSKARTEN.md](PROZESSKARTEN.md).

## Grundsätze

1. Jede Karte ist eine Aufgabe am Brett. Kein Umdrehen, keine Selbsteinschätzung.
2. Das Brett erklärt, der Text begleitet. Kreise und Pfeile zuerst, dann höchstens zwei kurze Sätze.
3. Trainertexte haben höchstens 139 Zeichen.
4. Jeder Archetyp hat mindestens ein Gegenbeispiel, bei dem derselbe Plan nicht passt.
5. Texte zunächst nur auf Deutsch.

## Drei Formate

| Version | Elo | Dauer | Aufgabe |
|---|---|---|---|
| `v1_basis` | 0–750 | kurz | Regeln, hängende Figuren, Matt in 1. Ab 800 Elo ausgeblendet. |
| `v2_polgar_quick` | 750–1800 | 10–20 Sekunden | Ein Feld, eine Figur oder ein Zug |
| `v3_strategy_dialog` | 900–2100 | 2–3 Minuten | Prophylaxe, Diagnose, Plan, Umsetzung |

## Felder

Mehrere Werte in einem Feld werden durch Leerzeichen getrennt.

| Feld | Inhalt | Beispiel |
|---|---|---|
| `card_id` | eindeutig, Kleinbuchstaben, Ziffern, Bindestrich. Nie ändern. | `strategie-03c` |
| `karteikartenversion` | eines der drei Formate | `v2_polgar_quick` |
| `archetype_id` | gemeinsames Prinzip, daran hängt die Wiederholung | `bauernkette_basis` |
| `leitsatz` | ein Merksatz, für alle Karten des Archetyps gleich | Greif die Kette an ihrer Basis an. |
| `min_elo`, `max_elo` | innerhalb der Grenzen des Formats | `750`, `1800` |
| `st_learning_stage` | Startstufe 0 bis 5 für die Abstände 0, 1, 3, 7, 14, 30 Tage | `0` |
| `question_type` | `zug_am_brett` oder `feld_am_brett` (Klick auf `expected_square`) | `zug_am_brett` |
| `title`, `source`, `skill` | Titel, Herkunft, Fähigkeit aus `data/skills.json` | `strategy.weakness` |
| `fen` | Stellung **vor** dem gegnerischen Zug | |
| `moves` | gegnerischer Zug, dann die Antwort (UCI) | `e4e5 c7c5` |
| `question`, `explanation` | Auftrag und Auflösung | |
| `is_counterexample` | `true` oder `false` | `true` |
| `step0_prophylaxis`, `threat_arrows` | Drohung des Gegners, rote Pfeile | `d2d4` |
| `target_problem_squares` | Feld der Schwäche oder der Problemfigur | `d4` |
| `target_goal_squares` | Zielfeld des Plans | `c5` |
| `plan_options`, `plan_arrows` | Auswahl der Pläne, Pfeile zum richtigen Plan | `c7c5` |
| `hint_question` | Frage hinter „Tipp“, Antwort ist ein Feld | Welches Feld ist die Basis der Kette? |
| `expected_square` | richtige Antwort auf den Tipp | `d4` |
| `hint_explanation` | erscheint bei falscher Eingabe: Warum genau dieses Feld? | |
| `expected_moves` | alle richtigen Züge nach dem gegnerischen Zug | `c7c5` |
| `highlight_squares` | Kreise auf dem Brett | `d4 e5` |

Für `v3_strategy_dialog` sind Leitsatz, Prophylaxe, Problemfeld, Zielfeld, Planauswahl und Planpfeile Pflicht.

## Gute und schwache Texte

| Schwach | Besser |
|---|---|
| Falsch! | d4 trägt e5. Fällt d4, verliert die ganze Kette ihren Halt. |
| Verbessere deine Stellung. | Greif die Basis der Kette mit einem Bauern an. |
| Die Lösung ist c5. | Welches Feld ist die Basis der Kette? |

Der Tipp führt zum Gedanken und nennt den Lösungszug nicht.

## Prüfen

```sh
node tools/lernkarten.cjs                          # Schema, FEN, Züge, Längen, Gegenbeispiele
node tools/lernkarten.cjs --export strategie-03c   # Datei für den Einzelimport
```
