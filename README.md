# Schachtrainer

Ein Schach-Trainingscenter für deine Nextcloud – mit persönlichem Trainer.
*A chess training center for Nextcloud – with a personal coach and a story. Available in 11 languages.*

![Trainer](screenshots/1-trainer.png)

* **Heute:** persönliche Startseite – dein Trainer begrüßt dich, schlägt einen kleinen Tagesplan vor (höchstens drei Übungen) und hakt Erledigtes selbst ab.
* **Profil:** Skill-Netz aus deinen letzten 30 Partien (Eröffnung, Mittelspiel, Endspiel, Taktik, Sicherheit) mit Trend
  und einem konkreten Vorschlag, was du als Nächstes üben solltest. Fünf Trainer-Persönlichkeiten – von der lieben
  Oma Erna bis zur eisernen Irina – kommentieren beim Spielen, jede in ihrem eigenen Ton.
* **Trainieren:** Eröffnungs-Repertoire und Katalog mit 59 Varianten (Zug für Zug erklärt), Taktik-Aufgaben aus der
  freien Lichess-Puzzle-Datenbank, Grundendspiele gegen Stockfish.
  Eigene Partien importieren (PGN, Lichess, Chess.com); sie werden im Hintergrund mit Stockfish ausgewertet.
  **Deine eigenen Fehler üben** – sortiert nach Fehlerart (Figur ungedeckt, Matt übersehen, Drohung übersehen, Taktik übersehen).
  Sich auf einen bestimmten Gegner vorbereiten.
* **Spielen:** gegen Charaktere mit eigenem Stil und Sprüchen, gegen nachgebaute echte Spieler oder live auf Lichess/Chess.com.
* **Freunde:** Fernschach gegen andere Benutzer deiner Nextcloud, mit Benachrichtigung, wenn du am Zug bist.
  Den Partie-Link in Talk einfügen – dort erscheint die Partie als Karte mit Brett.
* **Heldenreise:** eine Geschichte in acht Kapiteln – die Trainer als Mentoren, die Bots als Gegner, mit Training, Duellen, Sternen und Stufen.
  Alle in deiner Nextcloud sehen die Reise der anderen in einer gemeinsamen Rangliste „Die Helden der Cloud“.
* **Gustavs Narrenkalender:** 12 kuriose Tage im Jahr (Quietscheentchen, Dicker Pulli, Weltschachtag, Piraten-Tag …)
  als Mini-Kapitel mit Gastfiguren, witzigen Duell-Bedingungen und Sticker-Album. Jedes Blatt ist eine Woche lang offen.
* **Trophäen:** Errungenschaften, Wappen aus den Weekly Missions und der Narrenkalender gesammelt unter „Trainer“.
* **Sanfter Einstieg:** Neue Spieler werden Schritt für Schritt herangeführt – jede neue Funktion stellt eine Figur der
  Geschichte vor. Erfahrene schalten mit „Ich kenne Schach schon“ (oder einem Rating ab 1400) sofort alles frei.
* **KI-Trainer (optional):** über die KI der Nextcloud (Assistant); vorgeschlagene Züge prüft Stockfish.

| | |
|---|---|
| ![Skill-Netz](screenshots/2-skill-netz.png) | ![Lernen](screenshots/3-lernen.png) |
| ![Spielen mit Trainer](screenshots/4-spielen.png) | ![Gegner vorbereiten](screenshots/5-gegner.png) |
| ![Deine Fehler üben](screenshots/6-deine-fehler.png) | |

*Alle Screenshots mit Beispieldaten.*

## Installation
1. App aus dem Nextcloud App Store installieren (oder dieses Verzeichnis nach `apps/schachtrainer` kopieren).
2. Für die **Auswertung im Hintergrund** Stockfish auf dem Server installieren: `apt install stockfish`
   (Debian/Ubuntu). Ohne Stockfish – z. B. bei Nextcloud AIO – übernimmt die Schachtrainer Engine das, sonst der Browser.
3. Hintergrundaufgaben auf **Cron** stellen (*Verwaltung → Grundeinstellungen*), damit die Auswertung auch ohne offene Seite läuft.
4. Unter *Verwaltung → Schachtrainer*: Auswertung, Rechenzeit, Engine, KI-Trainer und Übersetzungen einstellen.

## Sprachen / Übersetzen
Die App ist komplett übersetzt in **11 Sprachen**: Deutsch, Englisch, Französisch, Spanisch, Portugiesisch, Russisch,
Niederländisch, Italienisch, Polnisch, Chinesisch (vereinfacht) und Japanisch – inklusive Geschichte, Eröffnungs-Erklärungen
und Trainer-Sprüchen. Figurenkürzel folgen der jeweiligen Landesnotation; der KI-Trainer antwortet in der Sprache der Oberfläche.

Die Texte stehen in zwei Tabellen: [`l10n/texts.csv`](l10n/texts.csv) (kurze Oberflächentexte) und
[`l10n/ui.csv`](l10n/ui.csv) (alle übrigen Texte, Quelltext Deutsch) – eine Zeile je Text, eine Spalte je Sprache.
Eine neue Sprache = eine neue Spalte. Admins können Übersetzungen unter *Verwaltung → Schachtrainer → Übersetzungen*
direkt verbessern und per Knopf hier vorschlagen. Die Übersetzungen wurden mit KI-Hilfe erstellt – Korrekturen von
Muttersprachlern sind sehr willkommen.

*Fully translated into 11 languages. All texts live in [`l10n/texts.csv`](l10n/texts.csv) and [`l10n/ui.csv`](l10n/ui.csv) –
one row per text, one column per language. Corrections by native speakers are very welcome as issues or pull requests.*

## Warum es den Schachtrainer gibt
Ich nutze Nextcloud seit Jahren als Zentrum meines digitalen Alltags – selbst gehostet, frei und ohne Konzern dazwischen.
Der Schachtrainer ist mein Dankeschön an Nextcloud und an alle, die Open Source möglich machen. Er soll allen gehören:
Kopiert ihn, nutzt ihn, verbessert ihn. Wer ihn weiterentwickelt, gibt die Verbesserungen bitte wieder an die Gemeinschaft
zurück – so wie es die AGPL vorsieht.

*Rene Wolff – entwickelt mit Unterstützung von Claude (Anthropic)*

### Why Schachtrainer exists
For years Nextcloud has been the center of my digital life – self-hosted, free, and without a corporation in between.
Schachtrainer is my thank-you to Nextcloud and to everyone who makes open source possible. It is meant to belong to everyone:
copy it, use it, improve it. If you develop it further, please give your improvements back to the community – just as the AGPL intends.

*Rene Wolff – developed with the help of Claude (Anthropic)*

## Zwei Apps

| App | Was | Voraussetzung |
|---|---|---|
| **Schachtrainer** (`schachtrainer`, dieses Verzeichnis) | die ganze Oberfläche; Daten in der Nextcloud-Datenbank; Stockfish im Browser und – falls installiert – auf dem Server | jede Nextcloud 30–35, **kein Docker** |
| **Schachtrainer Engine** (`schachtrainer_engine`, Ordner `engine/`) | rechnet zusätzlich: menschlich spielende Gegner (Maia/lc0) und Bots nach echten Lichess-/Chess.com-Spielern | AppAPI mit Docker-Deploy-Daemon – oder ein eigener Server mit Docker |

Die Engine ist optional. Auf derselben Nextcloud findet der Schachtrainer sie automatisch.
Sie lässt sich auch mit **anderen Nextclouds teilen** – z. B. mit Freunden ohne Docker:

1. Engine-Einstellung `ENGINE_REMOTE=1` setzen.
2. Je Nextcloud einen Zugangsschlüssel ausstellen (im Container):
   `python3 engine_keys.py add "Name"` · `list` · `limit NR --moves 5000 --builds 5` · `revoke NR`
3. In der anderen Nextcloud unter *Verwaltung → Schachtrainer* die Adresse der Engine und den Schlüssel eintragen.

Die Engine erhält dabei nur Spielernamen und Zugfolgen; Ergebnisse werden nach dem Abholen gelöscht (spätestens nach 24 h).
Jeder Schlüssel hat Tageslimits.

## Engine ohne Nextcloud (eigener Server, Login über OpenID Connect)
Im Ordner `engine/` – mit derselben Oberfläche, Login z. B. über Authentik:
```bash
cd engine
cp .env.example .env
openssl rand -hex 32          # → SECRET_KEY
nano .env                     # OIDC-Daten, PUBLIC_URL, optional ANTHROPIC_API_KEY, ENGINE_REMOTE=1
mkdir -p data && chown 1000:1000 data
docker compose up -d --build  # erster Build 10–20 Min. (lc0), braucht ca. 3 GB RAM
```

## Entwicklung
* Oberfläche: Quellen in `src/`, bauen mit `python3 src/build.py` (erzeugt `templates/frame.html` und `engine/app/static/index.html`).
* Taktik-Aufgaben: `python3 tools/make_puzzles.py lichess_db_puzzle.csv.zst` (erledigt der Release-Workflow).
* Release: Tag `vX.Y.Z` → GitHub Actions baut beide Apps, das Docker-Image (`ghcr.io/mahatmaglueck/schachtrainer-engine`)
  und veröffentlicht im App Store, wenn die Geheimnisse `APP_PRIVATE_KEY`, `ENGINE_PRIVATE_KEY` und `APPSTORE_TOKEN` hinterlegt sind.

## Grafik
* Figurensatz „cburnett“ von Colin M. L. Burnett (GPL), wie er auch in Lichess und Chessground verwendet wird.

## Fair Play & Daten
* Der Schachtrainer ist ein unabhängiges Open-Source-Projekt und steht in keiner Verbindung zu Lichess oder Chess.com.
* Gespielt wird nur gegen die eigenen Bots. Live-Partien gegen Menschen laufen auf Lichess oder Chess.com selbst;
  die App verlinkt dorthin und spielt dort nicht mit.
* Bitte nutze den Trainer nicht während laufender Online-Partien. Engine-Hilfe im Live-Spiel verstößt gegen die
  Fair-Play-Regeln beider Plattformen. Der Trainer ist für Übung und Nachbereitung gedacht.
* Daten kommen nur über die offiziellen, öffentlichen Schnittstellen (Lichess-API, Chess.com Published-Data-API),
  ohne Scraping. Importiert werden die eigenen Partien des Nutzers und seine öffentlichen Wertungen.
* Namen und Marken gehören ihren Inhabern; sie werden nur genannt, um die Herkunft der Daten anzugeben.

## Datenschutz / externe Dienste
* Alle Partien, Auswertungen und Ergebnisse bleiben in der Datenbank deiner Nextcloud.
* Der Browser ruft Lichess (`lichess.org`) und Chess.com (`api.chess.com`) nur beim Import eigener Partien und für die
  Anzeige deiner öffentlichen Wertungen ab.
* Die Engine ruft Lichess und Chess.com nur beim Bot-Bau ab.
* KI: nur über den KI-Anbieter, den die Nextcloud-Administration eingerichtet hat.

## Lizenzen
* Schachtrainer: **AGPL-3.0-or-later** (`LICENSE`)
* Stockfish 19 – GPL-3.0 (`js/STOCKFISH-LICENSE.txt`), lc0 – GPL-3.0, Maia-Gewichte (CSSLab) – GPL-3.0,
  chess.js – BSD-2-Clause (`src/vendor/chess.js.LICENSE`),
  chessground 9.2.1 (Brett von Lichess, https://github.com/lichess-org/chessground) – GPL-3.0-or-later (`src/vendor/chessground.js`, `src/vendor/chessground.css`)
* Taktik-Aufgaben: Lichess-Puzzle-Datenbank (CC0)

## Installation und Update direkt von GitHub

**Direkt in der Nextcloud-Shell** (z. B. als `root@next`) vor dem Update die Nextcloud einschließlich Datenbank sichern. Für die lokale Installation genügen diese Befehle ohne Container-ID und ohne `pct`.

```bash
curl -fsSL https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/main/tools/update.sh -o update.sh &&
bash update.sh --local main
```

Standardpfad ist `/var/www/nextcloud`. Liegt `occ` in einem anderen Ordner, diesen mit `NCDIR` angeben, z. B. `NCDIR=/srv/nextcloud bash update.sh --local main`.

### Alternative über Proxmox

Auf dem Proxmox-Host die Nummer des eigenen Nextcloud-Containers einsetzen. Das Beispiel verwendet 103. Das Skript lädt den Stand von `main` einschließlich der Taktikaufgaben. Ein Release ist dafür nicht erforderlich.

```bash
curl -fsSL https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/main/tools/update.sh -o update.sh
bash update.sh 103 main
```

Statt `main` kann das zweite Argument eine Commit-ID oder ein lokal vorliegendes Testarchiv mit dem Stammordner `schachtrainer/` sein. Für einen abweichenden Nextcloud-Pfad zum Beispiel `NCDIR=/srv/nextcloud bash update.sh 103 main` verwenden. Das Skript sucht in `apps`, `custom_apps` und `extra-apps`. Es setzt eine betriebsbereite Nextcloud mit PHP-CLI und dem Webserverkonto `www-data` voraus.

Vor dem Test die Nextcloud einschließlich Datenbank sichern. Das Skript erhält die vorhandene Aufgabensammlung und legt die bisherigen App-Dateien außerhalb des Nextcloud-Verzeichnisses ab. Es zeigt den Sicherungspfad an. Falls die Aktivierung oder Versionsprüfung scheitert, stellt es die vorherigen Dateien wieder her. Datenbankänderungen und Benutzerfortschritte sind von dieser Dateisicherung ausgenommen. Am Ende im Browser neu laden und im Tagesplan den ersten Abschnitt ausprobieren.

### Lernaufbau und Tagesplan

Kurze Eröffnungsabschnitte werden trainerabhängig eingeführt, angeleitet geübt und selbstständig wiederholt. Details zu Fortschritt, bestehenden Daten und Tests: [Lernaufbau](docs/learning.md).
