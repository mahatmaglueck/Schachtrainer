# Schachtrainer

**Lerne Schach mit deinen eigenen Partien.** Importiere eine Partie, finde den entscheidenden Fehler und spiele die Stellung noch einmal. Auf deiner Heldenreise begleiten dich fünf Trainer mit unterschiedlichen Methoden – von Oma Ernas ersten Tipps bis zu Irinas Herausforderungen.

*Chess training for Nextcloud in 11 languages. Learn from your own games, follow a story with five coaches, or host a tournament where guests join by QR code.*

[Installation](#installation-und-updates) · [Turniere](#turniere-vor-ort) · [Lernaufbau](docs/learning.md) · [Änderungen](CHANGELOG.md) · [Releases](https://github.com/mahatmaglueck/Schachtrainer/releases)

![Persönlicher Trainer mit Trainingsvorschlägen](screenshots/1-trainer.png)

## Deine erste Trainingseinheit

1. Öffne **Heute**. Der Trainer deines aktuellen Kapitels schlägt dir bis zu drei Übungen vor. Erledigte Aufgaben werden automatisch abgehakt.
2. Wähle eine Eröffnung. Du beginnst mit drei eigenen Zügen. Oma Erna zeigt dir die Zugfolge und hilft beim Nachspielen. Theo lässt dich bekannte Abschnitte selbstständig spielen. Neue Abschnitte darfst du auch bei ihm zuerst ansehen.
3. Brauchst du einen Hinweis, wiederholst du nur den kurzen Abschnitt. Nach selbstständigen Erfolgen an zwei verschiedenen Tagen kommen zwei eigene Züge hinzu. Dein Fortschritt bleibt beim Trainerwechsel erhalten.

Neue Spieler lernen die Funktionen nach und nach kennen. Mit **„Ich kenne Schach schon – alles freischalten“** kannst du direkt einsteigen. Ab einer Wertung von 1400 sind alle Bereiche automatisch zugänglich.

## Was du in der App findest

### Trainieren

- Erkunde das Eröffnungsrepertoire mit 59 Varianten und Erklärungen zu den einzelnen Zügen. Löse Taktikaufgaben aus der freien Lichess-Datenbank oder spiele Grundendspiele gegen Stockfish.
- Unter **Deine Partien** findest du abgeschlossene Bot-Partien auch vor der Analyse. Eigene Partien kannst du als PGN oder von Lichess und Chess.com importieren.
- Stockfish wertet deine Partien aus. Unter **Deine Fehler üben** kannst du gezielt Stellungen wiederholen, in denen du etwa eine Figur ungedeckt gelassen oder ein Matt übersehen hast.
- Bereite dich auf einen bestimmten Gegner vor. Optional erklärt dir der KI-Trainer über Nextcloud Assistant eine Stellung. Stockfish prüft seine Zugvorschläge.

### Spielen

Spiele gegen Figuren aus der Geschichte oder fordere Freunde in deiner Nextcloud zum Fernschach heraus. Du wirst benachrichtigt, wenn du am Zug bist. In Nextcloud Talk erscheint ein geteilter Partielink als Karte mit Brett.

Unter **Spielen → Live** erreichst du Lichess, Chess.com und die Turnierleitung. Für Online-Partien öffnest du die jeweilige Plattform. Die optionale [Schachtrainer Engine](#zwei-apps) kann außerdem den Spielstil echter Spieler nachbilden.

### Reise

In acht Kapiteln triffst du auf Mentoren und Gegner, trainierst und bestreitest Duelle. Wechsle zwischen der **Karte** und den klassischen **Kapitelkacheln**. Mit deinen Lernerfolgen verändern sich Orte wie die Brücke, die Festung und der Turm.

Das **Reisetagebuch** sammelt Begegnungen, Siege, Illustrationen und Lernwappen. Abgeschlossene Szenen kannst du auch nach einem neuen Durchlauf wieder lesen. In **Gustavs Narrenkalender** warten zwölf besondere Tage mit Gastfiguren, ungewöhnlichen Duellen und Stickern. Jedes Blatt bleibt eine Woche geöffnet.

### Profil

Das Skill-Netz zeigt deine Entwicklung aus den letzten 30 ausgewerteten Partien. Wähle **Eröffnung, Mittelspiel, Endspiel, Taktik oder Sicherheit**, um die Lernkurven und passende Übungen zu sehen.

Zu jedem Bereich gehören zwei Lernziele. Tippe auf eine Kachel, um die Schwellen für Bronze, Silber und Gold zu sehen. Unter **Trophäen** behältst du dein jeweils höchstes Lernwappen. Im Profil findest du auch die gemeinsame Rangliste **Die Helden der Cloud**. In den Einstellungen bestimmst du, ob deine Reise und deine Charakterseite für andere sichtbar sind.

**Am Brett** schaltet der Knopf oben rechts den Zen-Modus ein und wieder aus. Auf Seiten ohne Brett öffnet das Zahnrad an derselben Stelle die Einstellungen. Dort kannst du den Zen-Knopf ausblenden und Kartenanimationen abschalten.

## Turniere vor Ort

Für einen Schachabend reicht ein Nextcloud-Konto für die Turnierleitung. Gäste spielen am echten Brett und nehmen über ihr Handy teil.

1. Öffne **Spielen → Live → Turnier**. Wähle Paarungen nach ähnlicher Spielstärke, das Schweizer System oder „Jeder gegen jeden“.
2. Öffne die Anmeldung und zeige den **QR-Code**. Gäste wählen einen Namen und brauchen kein Nextcloud-Konto. Ein eigener TV-Link zeigt die Tabelle auf einem großen Bildschirm.
3. Lose die Runde aus. Pro Brett steht eine gemeinsame **Schachuhr** mit sechs Bedenkzeiten bereit. Für Blitzpartien empfiehlt sich ein gemeinsames Handy mit Verbindung zur Nextcloud.
4. Beide Spieler melden das Ergebnis. Die Leitung bestätigt es, auch bei Zeitablauf. Wer pausiert, kann ab der nächsten Auslosung aussetzen und später zurückkehren. Die laufende Runde, Punkte und Turnier-Elo bleiben erhalten.

Bis zu 64 Spieler und 64 Runden sind möglich. Die Turnier-Elo gilt nur für dieses Turnier. Öffne die Nextcloud über eine für die Handys erreichbare HTTPS-Adresse. Hinweise zu Gastlinks, Proxy und Uhr findest du im [Turnierleitfaden](docs/turnier.md).

## Einblicke

| Fortschritt | Training |
|---|---|
| ![Skill-Netz im Profil](screenshots/2-skill-netz.png) | ![Eine Eröffnung lernen](screenshots/3-lernen.png) |
| ![Partie mit Trainerkommentaren](screenshots/4-spielen.png) | ![Auf einen Gegner vorbereiten](screenshots/5-gegner.png) |

![Eigene Fehler aus früheren Partien üben](screenshots/6-deine-fehler.png)

*Die Screenshots zeigen Beispieldaten. Einzelne Ansichten stammen aus früheren Versionen.*

## Installation und Updates

Die Haupt-App unterstützt **Nextcloud 30–35** und läuft ohne Docker. Sobald der Schachtrainer im Nextcloud App Store verfügbar ist, kannst du ihn über die App-Verwaltung installieren. Für die direkte Installation von GitHub brauchst du keinen Store-Eintrag.

**Sichere vor dem Update die Nextcloud einschließlich Datenbank.** Das [Update-Skript](tools/update.sh) setzt eine betriebsbereite Nextcloud mit PHP-CLI und dem Webserverkonto `www-data` voraus. Die folgenden Beispiele verwenden die feste [Version v1.28.1](https://github.com/mahatmaglueck/Schachtrainer/releases/tag/v1.28.1). Für ein neueres Release ändere `VERSION` auf dessen Tag. Wähle genau einen der beiden Wege.

### Direkt auf dem Nextcloud-Server oder im Container

Als root in einem Arbeitsordner außerhalb des Webverzeichnisses ausführen, zum Beispiel im Home-Verzeichnis von `root@next`. Hier brauchst du weder eine Container-ID noch `pct`.

```bash
VERSION=v1.28.1
curl -fsSL "https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/$VERSION/tools/update.sh" -o update.sh &&
bash update.sh --local "$VERSION"
```

### Alternativ auf dem Proxmox-Host

Ersetze `103` durch die ID deines Nextcloud-Containers. Dieser Aufruf verwendet `pct` auf dem Host.

```bash
VERSION=v1.28.1
curl -fsSL "https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/$VERSION/tools/update.sh" -o update.sh &&
bash update.sh 103 "$VERSION"
```

### Was beim Update passiert

Das Skript sucht die App in `apps`, `custom_apps` und `extra-apps`. Standardmäßig liegt Nextcloud unter `/var/www/nextcloud`. Bei einem anderen Pfad passe den letzten Befehl an, etwa `NCDIR=/srv/nextcloud bash update.sh --local "$VERSION"`.

Das Skript prüft das Paket, erhält die vorhandene Aufgabensammlung und sichert die bisherigen App-Dateien außerhalb des Nextcloud-Verzeichnisses. Anschließend führt es `occ upgrade` aus, aktiviert den Schachtrainer und prüft die Version. Lade nach der Erfolgsmeldung die Seite im Browser neu.

> **Bei einem Fehler** stellt das Skript die vorherigen Dateien nur vor dem Start von `occ upgrade` automatisch wieder her. Ab diesem Schritt können Datenbank und alte Dateien voneinander abweichen. Prüfe dann `occ app:list` und das Nextcloud-Protokoll. Die Dateisicherung enthält weder die Datenbank noch die Spielerfortschritte.

Für Tests akzeptiert das Skript als zweites Argument auch `main`, eine Commit-ID oder ein lokales Quellarchiv mit dem Stammordner `schachtrainer/`. Die Beispiele oben laden Skript und Quellcode vom selben Git-Tag.

### Partieanalyse einrichten

1. Installiere für die Hintergrundanalyse Stockfish auf dem Server, unter Debian oder Ubuntu mit `apt install stockfish`. Alternativ kann die Schachtrainer Engine die Berechnung übernehmen. Ohne Server-Engine rechnet der Browser bei geöffneter App.
2. Stelle für die serverseitige Auswertung unter **Verwaltung → Grundeinstellungen** die Hintergrundaufgaben auf **Cron** und richte den Cron-Aufruf auf dem Server ein.
3. Unter **Verwaltung → Schachtrainer** konfigurierst du Auswertung, Rechenzeit, Engine, KI-Trainer und Übersetzungen.

## Zwei Apps

| App | Was | Voraussetzung |
|---|---|---|
| **Schachtrainer** (`schachtrainer`, dieses Verzeichnis) | Training, Reise, Profil, Fernschach und Turnierleitung. Stockfish läuft im Browser oder auf dem Server. | jede Nextcloud 30–35, **kein Docker** |
| **Schachtrainer Engine** (`schachtrainer_engine`, Ordner `engine/`) | Menschlich spielende Gegner (Maia/lc0), Bots nach echten Spielern und zusätzliche Rechenleistung | AppAPI mit Docker-Deploy-Daemon – oder ein eigener Server mit Docker |

Die Engine ist optional. Auf derselben Nextcloud findet der Schachtrainer sie automatisch.
Sie lässt sich auch mit **anderen Nextclouds teilen** – z. B. mit Freunden ohne Docker:

1. Engine-Einstellung `ENGINE_REMOTE=1` setzen.
2. Im Engine-Container für jede Nextcloud einen eigenen Schlüssel erzeugen. Die folgenden Befehle zeigen die Verwaltung anhand einer Beispiel-ID.

   ```bash
   python3 engine_keys.py add "Name"
   python3 engine_keys.py list
   # Optional die Limits für Schlüssel 1 ändern oder den Schlüssel widerrufen
   # python3 engine_keys.py limit 1 --moves 5000 --builds 5
   # python3 engine_keys.py revoke 1
   ```

3. In der anderen Nextcloud unter *Verwaltung → Schachtrainer* die Adresse der Engine und den Schlüssel eintragen.

Die Engine löscht abgeholte Aufträge und räumt nicht abgeholte Ergebnisse nach 24 Stunden auf.
Jeder Schlüssel hat Tageslimits.

## Engine ohne Nextcloud (eigener Server, Login über OpenID Connect)

Der eigenständige Betrieb unterstützt die Anmeldung etwa über Authentik. Die Turnierleitung gehört zur Nextcloud-App. Führe die folgenden Befehle vom Stammverzeichnis des Repositorys aus.

```bash
cd engine
cp .env.example .env
openssl rand -hex 32          # → SECRET_KEY
nano .env                     # OIDC-Daten, PUBLIC_URL, optional ANTHROPIC_API_KEY, ENGINE_REMOTE=1
mkdir -p data && chown 1000:1000 data
docker compose up -d --build  # erster Build 10–20 Min. (lc0), braucht ca. 3 GB RAM
```

## Sprachen und Übersetzungen

Die App ist komplett übersetzt in **11 Sprachen**: Deutsch, Englisch, Französisch, Spanisch, Portugiesisch, Russisch,
Niederländisch, Italienisch, Polnisch, Chinesisch (vereinfacht) und Japanisch – inklusive Geschichte, Eröffnungs-Erklärungen
und Trainer-Sprüchen. Figurenkürzel folgen der jeweiligen Landesnotation; der KI-Trainer antwortet in der Sprache der Oberfläche.

Die Texte stehen in den Tabellen [`l10n/texts.csv`](l10n/texts.csv) (kurze Oberflächentexte) und
[`l10n/ui.csv`](l10n/ui.csv) (alle übrigen Texte, Quelltext Deutsch) – eine Zeile je Text, eine Spalte je Sprache.
Admins können Übersetzungen unter *Verwaltung → Schachtrainer → Übersetzungen*
direkt verbessern und per Knopf hier vorschlagen. Die Übersetzungen wurden mit KI-Hilfe erstellt – Korrekturen von
Muttersprachlern sind sehr willkommen.

*Fully translated into 11 languages. All texts live in [`l10n/texts.csv`](l10n/texts.csv) and [`l10n/ui.csv`](l10n/ui.csv) –
one row per text, one column per language. Corrections by native speakers are very welcome as issues or pull requests.*

## Entwicklung

Bearbeite die Oberfläche in [src/](src/) und die Übersetzungen in [l10n/](l10n/). Mit `python3 src/build.py` erzeugst du die Dateien für Nextcloud und `engine/app/static/` neu. Checke die Quellen und die erzeugten Dateien gemeinsam ein. Die [Anleitung zur Zusammenarbeit](docs/veroeffentlichung.md) enthält die Prüfbefehle für Pull Requests.

Der [Release-Workflow](.github/workflows/release.yml) startet bei einem Tag wie `v1.28.1`. Er prüft die Version, wählt mit `tools/make_puzzles.py` Aufgaben aus der Lichess-Datenbank aus und hängt `schachtrainer.tar.gz` an das GitHub-Release an. Der anschließende Engine-Job baut das Docker-Image `ghcr.io/mahatmaglueck/schachtrainer-engine` und das Engine-Archiv.

**GitHub und Nextcloud App Store sind getrennte Veröffentlichungen.** Für den Store müssen die App-IDs `schachtrainer` und `schachtrainer_engine` jeweils mit eigenem Zertifikat [registriert](https://docs.nextcloud.com/server/stable/developer_manual/app_publishing_maintenance/) sein. Der Workflow nutzt die GitHub-Secrets `APP_PRIVATE_KEY`, `ENGINE_PRIVATE_KEY` und `APPSTORE_TOKEN`, um Downloadlinks und Signaturen einzureichen. Scheitert die Einreichung der Haupt-App, überspringt GitHub den Engine-Job. Das bereits hochgeladene App-Archiv bleibt auf GitHub verfügbar.

## Fair Play und Datenschutz

Schachtrainer ist ein unabhängiges Open-Source-Projekt. Die Namen Lichess und Chess.com bezeichnen die jeweiligen Plattformen. Nutze die Analyse zur Vorbereitung und Nachbesprechung. Verzichte während laufender Partien gegen Menschen auf Engine-Hilfe.

- **Training und Partien.** Die Nextcloud-App speichert Partien, Auswertungen und Fortschritte in deiner Nextcloud. Der Browser speichert auch lokale Einstellungen und Trainingsstände.
- **Turniere.** Gastnamen und Turnierwertungen sind im Turnierraum sichtbar. Gäste erhalten kein Nextcloud-Konto. Teile Gast- und TV-Link nur mit den vorgesehenen Personen. Bei offener Anmeldung zeigt auch die TV-Ansicht den QR-Code.
- **Externe Schachplattformen.** Für den Import und die Anzeige öffentlicher Wertungen verwendet die App die Schnittstellen von Lichess und Chess.com. Zum Nachbilden eines Spielstils kann die Engine öffentliche Partien abrufen.
- **Optionale Dienste.** Eine externe Engine verarbeitet je nach Aufgabe Spielernamen und Zugfolgen. Beim KI-Trainer in Nextcloud verarbeitet der von der Administration eingerichtete KI-Dienst die Anfrage.

## Grafik und Lizenzen

- Schachtrainer steht unter der [AGPL-3.0-or-later](LICENSE).
- Der Figurensatz „cburnett“ stammt von Colin M. L. Burnett (GPL).
- [Stockfish 19](js/STOCKFISH-LICENSE.txt), lc0 und die Maia-Gewichte von CSSLab stehen unter der GPL-3.0.
- [chess.js](src/vendor/chess.js.LICENSE) verwendet die BSD-2-Clause-Lizenz, [Chessground 9.2.1](https://github.com/lichess-org/chessground) die GPL-3.0-or-later.
- [qrcode-generator 1.4.4](src/vendor/qrcode.js) von Kazuhiko Arase steht unter der MIT-Lizenz.
- Die Taktikaufgaben stammen aus der [Lichess-Puzzle-Datenbank](https://database.lichess.org/#puzzles) (CC0).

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
