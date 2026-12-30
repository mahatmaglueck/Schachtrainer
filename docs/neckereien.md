# Neckereien zwischen zwei Trainern

Lernt ihr zu zweit und habt verschiedene Trainer, necken sich die beiden ab und zu. Was sie sagen, steht in dieser Tabelle. Die Texte liegen in elf Sprachen in `l10n/texts.csv` unter `zc.`, das Programm dazu ist `src/app/73k-zweitrainer.js`. Diese Datei schreibt `node tools/neckereien.cjs --schreiben`.

- **Wann:** Einmal nach dem dritten bis fünften Zug, passend zu dem, was gerade geschah, einmal später zwischen genau diesen beiden, und ein letztes Wort am Ende. Die Antwort kommt nach dem nächsten Zug.
- **Wer anfängt:** Der Trainer der Person, die eben gezogen hat.
- **Wann nicht:** Neben einem Fehler, einer offenen Frage oder beim Fallenstellen.
- **Platzhalter:** `{n}` ist der andere Trainer, `{e}` die Eröffnung, `{f}` das Feld.

| Trainer 1 | Trainer 2 | Anlass | Satz | Antwort |
|---|---|---|---|---|
| Gustav | alle | Eröffnung | {e}? Die spiele ich blind, {n}. | siehe unten |
| Erna | alle | Eröffnung | {e}? Die spiele ich nebenbei beim Backen, {n}. | siehe unten |
| Theo | alle | Eröffnung | {e}? Unser Heimspiel, {n}. | siehe unten |
| Fridolin | alle | Eröffnung | {e}? Dazu habe ich drei Regale voll, {n}. | siehe unten |
| Irina | alle | Eröffnung | {e}. Kenne ich auswendig, {n}. | siehe unten |
| Gustav | alle | Zug: Schach | Schach! Das habe sogar ich gehört, {n}. | siehe unten |
| Erna | alle | Zug: Schach | Schach! Dabei sind wir sonst so freundlich, {n}. | siehe unten |
| Theo | alle | Zug: Schach | Schach. Damit hast du nicht gerechnet, {n}, oder? | siehe unten |
| Fridolin | alle | Zug: Schach | Schach. Sie dürfen jetzt erschrecken, {n}. | siehe unten |
| Irina | alle | Zug: Schach | Schach. Noch Fragen, {n}? | siehe unten |
| Gustav | alle | Zug: Rochade | Zwei Züge auf einmal? Ich habe doch nur einen gehört, {n}! | siehe unten |
| Erna | alle | Zug: Rochade | So, der König sitzt im Warmen. Nimm dir ein Beispiel, {n}. | siehe unten |
| Theo | alle | Zug: Rochade | König sicher, Turm im Spiel. Notier dir das, {n}. | siehe unten |
| Fridolin | alle | Zug: Rochade | Eine vorschriftsmäßige Rochade. Sehen Sie genau hin, {n}. | siehe unten |
| Irina | alle | Zug: Rochade | König sicher. Weiter, {n}. | siehe unten |
| Gustav | alle | Zug: etwas geschlagen | Klack, geschlagen! Hast du das gehört, {n}? | siehe unten |
| Erna | alle | Zug: etwas geschlagen | Bei uns wird sofort aufgeräumt, {n}. | siehe unten |
| Theo | alle | Zug: etwas geschlagen | Geschlagen, genau nach Plan. Na, {n}? | siehe unten |
| Fridolin | alle | Zug: etwas geschlagen | Geschlagen. So steht es auch in meinem Buch, {n}. | siehe unten |
| Irina | alle | Zug: etwas geschlagen | Genommen. Ohne Bedauern, {n}. | siehe unten |
| Gustav | alle | Feld: d4, d5, e4, e5 | Auf {f}, mitten im Brett! Das finde sogar ich, {n}. | siehe unten |
| Erna | alle | Feld: d4, d5, e4, e5 | Auf {f} sitzt es sich am gemütlichsten, {n}. | siehe unten |
| Theo | alle | Feld: d4, d5, e4, e5 | {f} gehört zum Zentrum, {n}. Genau da wollten wir hin. | siehe unten |
| Fridolin | alle | Feld: d4, d5, e4, e5 | {f}. Das Zentrum, {n}. Seite eins in jedem Lehrbuch. | siehe unten |
| Irina | alle | Feld: d4, d5, e4, e5 | {f} ist besetzt, {n}. | siehe unten |
| Gustav | alle | Ende | Das klang bei euch fast so gut wie bei uns, {n}. |  |
| Erna | alle | Ende | Schön war das, {n}. Jetzt gibt es Kuchen für alle. |  |
| Theo | alle | Ende | Gutes Training, {n}. Das nächste Mal sind wir schneller. |  |
| Fridolin | alle | Ende | Nun gut, {n}. Ich erkenne Ihre Leistung an. Teilweise. |  |
| Irina | alle | Ende | Nicht übel, {n}. Das sage ich nur einmal. |  |
| Gustav | Erna | später im Durchgang | Erna, ich rieche Kuchen. Willst du uns ablenken? | Aber nein, Gustav. Dein Stück bekommst du erst nach dem letzten Zug. |
| Theo | Gustav | später im Durchgang | Gustav, hast du gesehen, wie sauber das war? | Gesehen nicht, Theo. Aber es klang ordentlich. |
| Gustav | Fridolin | später im Durchgang | Fridolin, lächelst du gerade? Ich höre nichts. | Innerlich, Gustav. Nur innerlich. |
| Irina | Gustav | später im Durchgang | Gustav, du lobst zu viel. | Und du zu wenig, Irina. Zusammen passt es genau. |
| Erna | Theo | später im Durchgang | Theo, setz eine Mütze auf. Auf deinem Pass zieht es. | Mir ist warm genug, Erna. Hier wird ja gearbeitet. |
| Fridolin | Erna | später im Durchgang | Ihr Schal ist zwei Maschen zu lang, Erna. | Und deine Stirn hat drei Falten zu viel, Fridolin. |
| Erna | Irina | später im Durchgang | Irina, hast du heute schon gelächelt? | Gestern. Das reicht, Erna. |
| Fridolin | Theo | später im Durchgang | Ihr Plan hat eine Lücke, Theo. | Eine Lücke? Das ist der Köder, Fridolin. |
| Theo | Irina | später im Durchgang | Irina, war das eben ein Lob? | Nein, Theo. Das war ein Atemzug. |
| Irina | Fridolin | später im Durchgang | Fridolin, du redest mehr, als du ziehst. | Gründlichkeit braucht Worte, Irina. |

## Antworten auf Eröffnung, Zug und Feld

| Trainer 2 | Antwort |
|---|---|
| Gustav | Na, na, {n}. Ich bin blind, nicht taub. |
| Gustav | Wartet nur ab, {n}. Wir haben ein gutes Gehör. |
| Erna | Nur Geduld, {n}. Wir sind auch noch da. |
| Erna | Angeben macht hungrig, {n}. Magst du ein Stück Kuchen? |
| Theo | Abwarten, {n}. Abgerechnet wird am Schluss. |
| Theo | Nicht schlecht, {n}. Das können wir aber auch. |
| Fridolin | Reden Sie ruhig, {n}. Ich zähle so lange die Züge. |
| Fridolin | Voreilig, {n}. Die Variante ist noch nicht zu Ende. |
| Irina | Viel Gerede, {n}. Wir ziehen. |
| Irina | Wir werden sehen, {n}. |
