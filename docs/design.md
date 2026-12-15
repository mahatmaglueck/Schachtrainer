# Designhandbuch Schachtrainer

Neue Funktionen und Änderungen an bestehenden Ansichten folgen denselben Regeln. Vor der Umsetzung festlegen, welche Aufgabe die Seite erfüllt und welche Aktion als Nächstes sinnvoll ist.

## 1. Aufgaben und Reihenfolge

| Bereich | Frage des Spielers | Zuerst sichtbar | Weitere Inhalte |
|---|---|---|---|
| Heute | Was kann ich heute üben? | Begrüßung durch den aktuellen Mentor, Trainingsstart und Tagesplan | Reisevorschau, freiwillige Aufgaben, Kennzahlen |
| Trainieren | Was möchte ich verbessern? | Gewählte Übung mit Brett und Erklärung | Repertoire, Partien, Fehler und Auswertung |
| Spielen | Gegen wen möchte ich spielen? | Auswahl von Spielart und Gegner | Einstellungen, Live-Angebote und Turnierleitung |
| Reise | Wie geht es weiter? | Held, Kapitel und nächster Schritt | Karte oder Kapitel am selben Platz, Reisetagebuch |
| Profil | Was habe ich gelernt? | Entwicklung, Stärken und konkreter Übungsvorschlag | Details pro Bereich, Trophäen, Helden der Cloud |

- **Heute** enthält höchstens drei reguläre Übungen. Der Startknopf führt zur ersten offenen Aufgabe. Die Dauer ist die Summe der noch offenen Planzeiten. Nach dem Abschluss verschwindet der Startknopf. Episode und Wochenquest bleiben separat erreichbar und beeinflussen weder Dauer noch Abschluss des Plans.
- **Eine Entscheidung je Bereich.** Eine zusammengehörige Gruppe wie eine Aktionszeile, ein Dialog oder eine Karte hat höchstens eine sichtbare Hauptaktion. Gleichwertige Alternativen bleiben neutral. Kein zweiter hervorgehobener Startknopf für dasselbe Ziel.
- **Platz auf kleinen Geräten.** Bei 390 px die Hauptinhalte untereinander anordnen. Lange Namen und übersetzte Texte dürfen umbrechen. Nur klar erkennbare Teilbereiche wie eine Reiterleiste oder die Karte dürfen horizontal scrollen. Die untere Navigation darf das Ende der Seite nicht verdecken.
- **Zusatzinformationen** erst nach der Hauptaufgabe zeigen. Eine lange Liste durch Filter, eine Detailansicht oder ein aufklappbares Element gliedern. Neue Inhalte ersetzen vorhandene Bausteine am selben Ort, wenn sich die Ansichten gegenseitig ausschließen.

## 2. Bausteinkatalog

| Zweck | Baustein und Einsatz |
|---|---|
| Hauptaktion | `.btn.pri` für den nächsten Schritt. Für weitere Aktionen `.btn`, für kurze Beschriftungen `.btn.sm` mit unveränderter Tippfläche. |
| Auswahl | `.seg.tabs` für einen Ansichtswechsel, `.chip` für Filter. Auswahlzustand auch für assistive Technik kennzeichnen. |
| Liste | `.tbox` mit `.trow`, Text in `.tgh`, Aktionen in `.tgb`. Listenknöpfe `.btn.tl.sm` bleiben neutral. |
| Training | `.gcard` als Karte, `.tdrow` für Plan und Extras, `.mgcard` für Minispiele. Vorhandenes Markup und seine Zustände wiederverwenden. |
| Spielbrett | Neue Spielarten verwenden `#board` über `EXTM` und `extG/extTap/extCard`. Kein eigenes Spielfenster oder zweites Spielbrett. |
| Brettinformationen | `#ocard` mit `#otitle`, `#olabel`, `#oside` und `#otext`. `extRow(a,b,primary)` setzt die Aktionen in `#prepa` und `#prepb` zurück. `primary` ist `'a'`, `'b'` (Standard) oder `null`. |
| Gespräche | `coBubHTML(text)` oder `.cobub.one` mit `coach()` für den Trainer, `.obub` für Gegner. |
| Fortschritt | `.hhbar` für Kapitel, `.goalCard` und `.crest` für Lernziele und Wappen. Stufe und Wert auch als Text zeigen. |
| Dialoge und Rückmeldungen | `hjModal` für Details, `hjToast(text,xp)` für kurze Bestätigungen. Ein Fehler bleibt lesbar und bietet einen nächsten Schritt. |
| Leere Ansicht | In einer Karte mit `.hint` erklären, welche Daten fehlen und wie sie entstehen. Fehlende Messwerte als Strich statt als Null zeigen. |
| Symbole | `icon(name)` aus `01b-icons.js`. Keine neuen Emojis in Bedienelementen. Ausnahmen sind ★ und ☆ sowie Figurensymbole aus `CHARS`. Symbolknöpfe brauchen zugängliche Namen. |

## 3. Grundwerte und Sprache

Die gemeinsame Quelle ist der Abschnitt „Designsystem“ in [trainer.html](../src/trainer.html). Der Build übernimmt die Grundwerte auch für die Turnierseite.

| Eigenschaft | Vorgaben |
|---|---|
| Schrift | `--fs-xs` 12, `--fs-s` 14, `--fs-m` 16, `--fs-l` 18, `--fs-xl` 22, `--fs-2xl` 28, `--fs-3xl` 34 px |
| Hierarchie | Begrüßung 3xl, Seite 2xl, Abschnitt xl, Kartentitel l, Text m, Zusatz s, Beschriftung xs |
| Gewicht | `--fw-r`, `--fw-m`, `--fw-b`, `--fw-x` |
| Abstände | `--sp-1` bis `--sp-6` für 4, 8, 12, 16, 24 und 32 px |
| Rundungen | `--r-xs`, `--r-s`, `--r-m`, `--r-l`, `--r-xl`, `--r-pill` |
| Farben | `--ink`, `--mute`, `--acc`, `--acc-ink`, `--acc-soft`, `--surf`, `--surf2`, `--card`, `--bg`, `--line`, `--ok`, `--bad`, `--gold` |
| Brett | `--b-last`, `--b-sel`, `--b-hint`, `--b-err`, `--b-dest`, `--b-good`, `--b-bad`, `--b-plan` |
| Bedienung | `--tap` für mindestens 40 × 40 CSS-Pixel pro Aktion. Das Symbol darin darf kleiner sein. Tastaturfokus sichtbar halten. |

Neue Stile über Klassen und Grundwerte definieren. Keine festen Schriftgrößen, Hex-Farben oder Inline-Stile. Dynamische Bildquellen und Fortschrittswerte gehören in die bestehenden Hilfsfunktionen. Kontrast in beiden Farbschemata prüfen.

Texte über `T(key)` in [texts.csv](../l10n/texts.csv) oder `stT([de,en])` in [ui.csv](../l10n/ui.csv) für alle elf Sprachen pflegen. Freundlich und kurz in der Du-Form schreiben. Gegner beim Namen nennen. Einzahl und Mehrzahl beachten. Werte auch ohne Farbe verständlich machen.

## 4. Automatische Prüfung und Sichtkontrolle

```bash
python3 src/build.py
python3 tests/design_test.py
python3 tests/design_rules_test.py
npm ci --prefix tests --ignore-scripts
tests/node_modules/.bin/playwright install --only-shell chromium
node tests/design-browser.cjs
```

Der Quelltest durchsucht eigene HTML-, CSS- und JavaScript-Dateien unter `src/`, einschließlich Reise und Turnier, sowie die eigenen Nextcloud-Stile, Skripte und PHP-Templates. Fremdcode unter `vendor/` und `stockfish/` bleibt ausgenommen. Die Tests erkennen typische Muster. Dynamisch zusammengesetztes Markup und alle CSS-Kaskaden lassen sich so nicht vollständig beurteilen.

[design-legacy.json](../tests/design-legacy.json) dokumentiert unveränderte Altbefunde aus 1.35.0 nach Pfad, Regel, Prüfsumme der Zeile und Anzahl. Neue Dateien, zusätzliche Kopien oder veränderte Zeilen erhalten keine automatische Ausnahme. Bei Änderungen die betroffene Zeile bereinigen und veraltete Einträge entfernen. Die Liste nicht aus dem aktuellen Arbeitsstand neu erzeugen.

Der Browserlauf lädt die gebaute Oberfläche mit Testdaten. Für alle fünf Reiter entstehen Aufnahmen bei 390, 768 und 1280 px in Hell und Dunkel. Geprüft werden unter anderem die Seitenbreite, ausgewählte Tippflächen, sichtbare Hauptaktionen je direkter Gruppe und das Überlappen der Kartensteuerung. Die Bilder allein entscheiden nicht über die Freigabe.

Im GitHub-Lauf das Artefakt **design-…** herunterladen, entpacken und `index.html` öffnen. Die Galerie zeigt helle und dunkle Varianten nebeneinander. Vor dem Zusammenführen mit dem letzten Stand und mit einer bestehenden Ansicht vergleichen. Insbesondere Textumbruch, Fokus, Kontrast, Knopfreihen und den nächsten Schritt kontrollieren. Neue Dialoge, seltene Spielzustände und das Turnier zusätzlich manuell prüfen.
