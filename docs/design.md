# Designregeln Schachtrainer

Verbindlich für alle neuen Funktionen – egal ob von Rene, ChatGPT/Codex oder Claude.
`tests/design_test.py` prüft die Regeln automatisch; neue Module ab `src/app/43-…` werden streng geprüft.

## 1. Grundwerte statt fester Zahlen

Alle Werte stehen als Variablen in `src/trainer.html` (Abschnitt „Designsystem“).

| Was | Variablen |
|---|---|
| Schriftgrößen | `--fs-xs` 12 · `--fs-s` 14 · `--fs-m` 16 · `--fs-l` 18 · `--fs-xl` 22 · `--fs-2xl` 28 · `--fs-3xl` 34 |
| Schriftstärken | `--fw-r` · `--fw-m` · `--fw-b` · `--fw-x` |
| Abstände | `--sp-1` … `--sp-6` |
| Rundungen | `--r-xs` · `--r-s` · `--r-m` · `--r-l` · `--r-pill` |
| Farben | `--ink` `--mute` `--acc` `--acc-soft` `--surf` `--surf2` `--card` `--bg` `--line` `--ok` `--gold` … |
| Brett-Markierungen | `--b-last` `--b-sel` `--b-hint` `--b-err` `--b-dest` `--b-good` `--b-bad` `--b-plan` |
| Mindestgröße zum Tippen | `--tap` (40 px) |

Keine festen `px`-Schriftgrößen, keine Hex-Farben, keine Inline-Styles (`style="…"`) in neuem Code.
Hell und Dunkel funktionieren dann von selbst.

## 2. Vorhandene Bausteine benutzen – nichts Eigenes erfinden

| Zweck | Baustein |
|---|---|
| Schachbrett | **immer das Hauptbrett** `#board`. Neue Spielarten laufen als Modus (`EXTM`, `extG/extTap/extCard`), nie in einem eigenen Fenster oder mit eigenem Brett |
| Text unter dem Brett | Karte `#ocard`: `#otitle`, `#olabel`, `#oside`, `#otext` |
| Knöpfe unter dem Brett | `extRow(a, b)` → `#prepa` / `#prepb` |
| Trainer spricht | `coBubHTML(text)` oder `.cobub.one` mit `coach()`; Gegner spricht mit `.obub` |
| Rechte Spalte | `.gcard` (Karte), `.tbox` + `.trow` (Liste mit Knöpfen), `.chip`, `.seg.tabs` |
| Symbole | `icon(name)` aus `01b-icons.js` – **keine Emojis** in Oberflächentexten (Ausnahme: Sterne ★ ☆ und das Symbol einer Figur aus `CHARS`) |
| Meldungen | `hjToast(text, xp)` |

Knöpfe: höchstens **ein** hervorgehobener Knopf (`.pri`) je Bereich; Knöpfe in Listen (`.btn.tl.sm`) sind nie `.pri`.

## 3. Texte

- Jeder sichtbare Text über `stT([de, en])` (bzw. `T(key)`), alle 11 Sprachen in `l10n/ui.csv`.
- Einzahl/Mehrzahl beachten („1 Stellung“, nicht „1 Stellungen“).
- Gegner beim Namen nennen statt „sein/ihr“.
- Ton: freundlich, kurz, du-Form; nie düster.

## 4. Prüfen vor dem Push

1. `python3 tests/design_test.py`
2. Ansicht am Desktop (1280 px) **und** am Handy (390 px) ansehen, hell und dunkel.
3. Neue Ansicht neben einer bestehenden vergleichen (z. B. Bot-Partie): gleiche Karten, Knöpfe, Abstände.
