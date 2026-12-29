# Veröffentlichung und Zusammenarbeit

Diese Anleitung gilt für alle, die am Schachtrainer arbeiten: Rene, ChatGPT/Codex und Claude.
Ziel: Jede Version ist aus dem Quellcode nachbaubar, geprüft und landet sauber in der Nextcloud.

## 1. Wer macht was

| Wer | Aufgabe |
|---|---|
| ChatGPT/Codex | Änderungen im Repository als Pull-Request (Quelldateien, Tests, CHANGELOG) |
| Claude | Prüft Pull-Requests und Stände, behebt Fehler, baut das Release-Archiv |
| Rene | Führt Pull-Requests zusammen, legt das GitHub-Release an, spielt das Update ein |

Immer nur **eine** Partei arbeitet gleichzeitig an `main`. Vor jeder Arbeit `git pull`; wer fertig ist, sagt Bescheid.
Claude darf keine Releases anlegen (GitHub antwortet mit 403) – das macht Rene.

## 2. Quellcode statt fertiger Dateien

**Niemals die gebauten Dateien direkt ändern.** Sie entstehen aus `src/` mit `python3 src/build.py`:

| Quelle (hier ändern) | wird gebaut zu (nicht von Hand ändern) |
|---|---|
| `src/trainer.html` (Gerüst und Stile), `src/reise.css` | `templates/frame.html`, `css/st-frame.css` |
| `src/app/*.js` (nach Funktionen, Reihenfolge = Dateiname), `src/learning.js` | `js/st-app.js`, was erst nach „Heute“ kommt (`SPAET` in `src/build.py`) `js/st-mehr.js` |
| `l10n/ui.csv`, `l10n/texts.csv` | `js/lang-<sprache>.js` |
| alles zusammen | `engine/app/static/` (Engine-Container) |

Nach jeder Änderung bauen und Quelle **und** gebaute Dateien zusammen einchecken. Die Prüfung auf GitHub baut neu und
bricht ab, wenn sich dabei etwas ändert.

Ein fertiges App-Archiv (zip/tar.gz) lässt sich nicht zurück in das Repository übernehmen, ohne jede Änderung von Hand
in `src/` nachzubauen. Deshalb: direkt im Repository arbeiten.

## 3. Regeln für den Code

1. **Designsystem:** Schriftgrößen, Rundungen und Stärken nur über die Grundwerte oben in `src/trainer.html`
   (`var(--fs-…)`, `var(--r-…)`, `var(--fw-…)`, `var(--sp-…)`, Brett `--b-…`). Keine festen `font-size:13px`.
   Kleinste Schrift 12 px. `tests/design_test.py` prüft das.
2. **Icons statt Emojis** in Bedienelementen: `icon('lock')`, `icx('🔒')` aus `src/app/01b-icons.js`.
   Ausnahmen: Schachfiguren-Zeichen, Sticker im Narrenkalender, Ersatz-Emoji der Charaktere.
3. **Texte in 11 Sprachen** (de, en, fr, es, pt, ru, nl, it, pl, ja, zh):
   - feste Schlüssel: `T('key')` → `l10n/texts.csv`
   - Texte im Code: `stT(['Deutsch','English'])` → Zeile mit beiden in `l10n/ui.csv`, alle Spalten gefüllt
   - Platzhalter wie `{n}` in jeder Sprache gleich; ein übersetzbarer Text steht als eigener Textknoten
     (z. B. `<span>Teilen</span>`, nicht zusammen mit einem Emoji)
4. **Bilder** vor dem Einchecken verkleinern (JPEG, Qualität ~75, progressiv). Richtwerte: Porträt 256 px,
   Szene 1000×667, Karte ≤ 600 KB. Die Startseite lädt nur kleine Vorschauen (z. B. `atlas-s.jpg`), nie große Bilder.
5. **Startzeit:** nichts beim Start vorladen, was erst später zu sehen ist (Bilder, Daten, Sprachdateien).
6. **Benutzerdaten erhalten:** gespeicherte Werte (`ot-…` in localStorage, per `stPush` zur Nextcloud) nur
   erweitern, nie umdeuten oder löschen. Alte Einträge müssen weiter lesbar sein. Neue Schlüssel beim Zurücksetzen
   (`stgResetAsk`) mit aufnehmen.
7. **Freischaltung:** Wer Navigation oder Reiter ändert, passt die Selektoren in `STG_EL`
   (`src/app/39-held-stufen.js`) und den Rundgang im Prolog an.
8. **Datenbank:** Änderungen nur über neue Dateien in `lib/Migration/`. Bestehende Migrationen nie ändern.
9. **Format:** Prettier setzt den Code in `src/app/`, eine Anweisung je Zeile (`.prettierrc.json`). Vor dem Bauen
   `npm --prefix tests run format` ausführen, die Prüfung auf GitHub vergleicht. Das erzeugte
   `52b-offen-daten.js` ist ausgenommen, die Texte der Geschichten liegen in `inhalte/`.

## 4. Prüfen vor jedem Push

```bash
npm ci --prefix tests --ignore-scripts && npm --prefix tests run format:check
python3 src/build.py && git status --short          # nach dem Bauen darf nichts Unerwartetes geändert sein
python3 tests/design_test.py
python3 tests/i18n_test.py
python3 tests/todo_test.py
python3 tests/learning_i18n_test.py
node --test tests/learning.test.cjs
node tests/learning-dom.cjs
node tests/puzzles.cjs
node tests/engine.test.js
bash tests/install.sh
find lib templates appinfo -name '*.php' -print0 | xargs -0 -n1 php -l
```

Dieselben Schritte laufen bei jedem Push automatisch (`.github/workflows/check.yml`). Erst wenn sie grün sind,
wird zusammengeführt.

## 5. Neue Version

Bis zum nächsten Release sammeln wir Änderungen unter der noch unveröffentlichten Nummer. Eine neue Nummer gibt es erst, wenn die bisherige veröffentlicht ist.

1. Versionsnummer an **drei** Stellen gleich setzen:
   `appinfo/info.xml` (`<version>`), `engine/appinfo/info.xml` (`<version>` und `<image-tag>`).
2. `CHANGELOG.md`: neuer Abschnitt oben, `## 1.25.0 – JJJJ-MM-TT`, in verständlichen Sätzen für Nutzer.
3. Bauen, prüfen (Abschnitt 4), einchecken, pushen, auf die grüne Prüfung warten.
4. Release-Archiv bauen:
   ```bash
   bash tools/paket.sh /tmp/rel
   ```
5. Rene legt auf GitHub das Release an: **Tag `v1.25.0`** (genau die Versionsnummer mit „v“), Ziel `main`,
   `schachtrainer.tar.gz` anhängen, veröffentlichen. Die Release-Pipeline (`release.yml`) prüft die Versionsnummern, baut neu und lädt
   in den Nextcloud App Store hoch (dafür sind die Secrets `APP_PRIVATE_KEY`, `APPSTORE_TOKEN`, `ENGINE_PRIVATE_KEY`
   nötig).
   Der App Store nimmt höchstens 30 MiB je Paket an. Deshalb kommt ins Paket nur, welche Aufnahmen es gibt und wo sie liegen
   ([stimmen/](../stimmen/README.md)). Die Aufnahmen selbst liegen für jede Sprache beim Release `stimmen`. Dieses Release nie löschen, sonst schweigen
   die Trainer auf allen Servern. Bis zum ersten Release danach ist es ein Entwurf, `release.yml` gibt es frei und prüft jede Datei.
   Die Stimmen am Brett holt der Server nach Installation und Update von selbst (`BackgroundJob/LoadVoices`, beim nächsten Cron-Lauf), die Geschichten,
   sobald die Verwaltung sie lädt, danach auch bei Updates. `tools/paket.sh` bricht ab 28 MiB ab, die Prüfung auf GitHub baut
   das Paket bei jeder Änderung zur Probe. Auch nach `tools/update.sh` holt der Server die Aufnahmen vom Release.
6. Neue Geschichten brauchen kein Release: Ordner unter `inhalte/geschichten/narrenkalender/`, mergen, dann Actions → **Geschichten** starten ([Anleitung](../inhalte/ANLEITUNG.txt)).
   Das Release `geschichten` ist nur die Ablage dafür. Nicht löschen, sonst finden die Server ihre Geschichten nicht mehr.
   Jede Nextcloud sieht einmal am Tag nach und meldet Neues auf „Heute“ und, wer es eingeschaltet hat, in der Glocke.
   **Frische Rätsel** kommen ganz ohne Zutun: Actions → **Rätsel** läuft am 6. jedes Monats, weil Lichess seine Sammlung etwa zum Monatsanfang erneuert.
   Der Lauf nimmt 2.000 neue Aufgaben dazu, prüft jede am Brett und unterschreibt. Alte Aufgaben bleiben. Das erste Mal von Hand starten.
   Wird er rot, bleibt das letzte Paket gültig. Das Release `raetsel` nicht löschen. Nach 60 Tagen ohne Änderung im Repository schaltet GitHub Zeitpläne ab, dann unter Actions wieder einschalten.
7. Nextcloud-Kompatibilität steht in `appinfo/info.xml` (min 30, max 35). Bei einer neuen Nextcloud-Hauptversion
   `max-version` anheben.

## 6. Update auf Renes Proxmox

Auf dem Proxmox-Host (103 = Nextcloud-Container):

```bash
curl -fsSL https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/main/tools/update.sh -o update.sh
bash update.sh 103 main
```

Worauf achten:

1. **Zwischenspeicher:** `raw.githubusercontent.com` liefert bis zu 5 Minuten lang die alte Fassung aus. Direkt nach
   einer Änderung am Skript die Commit-Nummer statt `main` in die Adresse setzen
   (`…/Schachtrainer/<commit>/tools/update.sh`) und mit `grep` prüfen, ob die neue Fassung angekommen ist.
2. **Ablauf des Skripts:** Paket prüfen → Dateien tauschen (alte Dateien als Sicherung außerhalb von Nextcloud) →
   `occ upgrade` → `occ app:enable schachtrainer` → Versionsprüfung. Ohne `occ upgrade` meldet Nextcloud
   „require upgrade“ und die neue Version wird nicht aktiv.
3. **Kein Zurück nach `occ upgrade`:** Danach passt die Datenbank zur neuen Version. Alte Dateien zurückzuholen würde
   Nextcloud blockieren. Das Skript stellt nur bei Fehlern **vor** dem Upgrade die alte Version wieder her.
4. **Vorher sichern:** Das Skript sichert nur die App-Dateien, nicht die Datenbank und nicht die Fortschritte der
   Spieler. Vor größeren Versionen ein Proxmox-Backup des Containers machen.
5. Im Container selbst: `bash update.sh --local main`. Anderer Nextcloud-Pfad: `NCDIR=/pfad bash update.sh 103 main`.
6. Nach dem Update im Browser neu laden. Übrig gebliebene Ordner `/var/www/.schachtrainer-test.*` von
   Fehlversuchen dürfen gelöscht werden.

## 7. Häufige Fehler

| Fehler | Ursache | Abhilfe |
|---|---|---|
| Prüfung „Oberfläche bauen …“ rot | gebaute Dateien nicht neu gebaut oder von Hand geändert | `python3 src/build.py`, alles einchecken |
| Release-Pipeline „Version prüfen“ rot | Tag und `<version>` passen nicht zusammen | alle drei Versionsangaben und den Tag angleichen |
| Englische oder deutsche Reste in anderen Sprachen | Text fehlt in `ui.csv` oder ist mit einem Emoji verklebt | Zeile ergänzen, Text in eigenes Element |
| Update meldet „require upgrade“ | `occ upgrade` fehlte | aktuelles `update.sh` verwenden (Abschnitt 6) |
| Neue Funktion meldet nach dem Einspielen derselben Version „404“ | Nextcloud merkt sich Adressen bis zu eine Stunde und erneuert sie sofort nur bei neuer Versionsnummer | App einmal öffnen, `FreshRoutes` leert die Liste (seit 1.89.0). Sonst eine Stunde warten |
| Neue Skriptfassung wirkt nicht | Zwischenspeicher von GitHub | Commit-Adresse verwenden |
| Startseite lädt langsam | großes Bild oder Daten beim Start | Vorschau verwenden, erst bei Bedarf laden |
