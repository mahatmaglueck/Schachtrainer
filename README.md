# Schachtrainer für Nextcloud

**Spiele, wo du magst. Lerne hier.** Der Schachtrainer macht aus deinen eigenen Fehlern Übungen, erklärt sie in einfachen Worten und führt dich mit einem kurzen Tagesplan weiter. Dazu gibt es eine gezeichnete Abenteuerreise mit fünf Trainern, die mit dir sprechen.

**Kostenlos und [Open Source](LICENSE) · [11 Sprachen](#sprachen-und-übersetzungen) · Nextcloud 30–35 · deine Partien bleiben in deiner Nextcloud**

*Free chess training inside your Nextcloud: learn from your own games, follow an illustrated adventure with five speaking coaches (voices in 11 languages), or run a chess tournament where guests join by QR code.*

[Installation](#installation-und-updates) · [Nextcloud App Store](https://apps.nextcloud.com/apps/schachtrainer) · [Turniere](#turniere) · [Lernaufbau](docs/learning.md) · [Wiki](https://github.com/mahatmaglueck/Schachtrainer/wiki) · [Frage stellen](https://github.com/mahatmaglueck/Schachtrainer/discussions/categories/q-a) · [Änderungen](CHANGELOG.md) · [Releases](https://github.com/mahatmaglueck/Schachtrainer/releases)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/store-4-today-dark.jpg">
  <img src="screenshots/store-1-today.jpg" alt="Die Seite Heute: Begrüßung durch Oma Erna, das Training des Tages, eine Episode mit Kai, das Wochenziel und die nächste Geschichte der Reise, daneben jeweils, was man tun kann">
</picture>

## So fühlt es sich an

| Sag, woher du kommst | Versteh deinen Fehler | Lerne im Spiel |
| --- | --- | --- |
| ![Willkommensfenster mit Lichess, Chess.com, Duolingo oder woanders und Ich fange neu an](screenshots/handy-1-willkommen.jpg) | ![Partieanalyse: Dein Fehler 4… h6, jetzt kann der Gegner auf f7 schlagen, besser war 4… d5](screenshots/handy-2-analyse.jpg) | ![Minispiel Ernas Apfelkuchen: Der Turm soll alle Kuchenstücke auf dem kürzesten Weg holen](screenshots/handy-3-minispiel.jpg) |
| Von Lichess und Chess.com bringst du Partien und Wertung mit. Sonst zeigen sechs kurze Stellungen, was du kannst. | Dein Trainer nennt den Fehler, die Folge und den besseren Zug. Er spricht ihn auch aus. | 24 Minispiele, von Ernas Apfelkuchen bis Schaf und Wolf. |

## Lernen aus eigenen Partien

1. **Partien holen.** Verbinde Lichess oder Chess.com oder öffne eine PGN-Datei: **Profil → Partien**.
2. **Verstehen.** In der **Partieanalyse** zeigt Stockfish die wichtigen Momente, dein Trainer erklärt sie.
3. **Üben.** **Eigene Fehler** sammelt solche Stellungen nach Art, zum Beispiel „Figur ungedeckt stehen lassen“. Behoben ist ein Fehler, wenn du den besseren Zug allein findest, auch Tage später.
4. **Dranbleiben.** Wiederkehrende Fehler kommen in deinen Tagesplan. Dein Profil zeigt, was du geschafft hast.

![Partieanalyse am Rechner: links die Stellung nach 4… h6, rechts Fehler, Folge und besserer Zug](screenshots/6-deine-fehler.png)

## Ohne eigene Partien starten

**Heute** stellt dir ein kurzes Training zusammen, passend zu deiner Spielstärke. Unter **Trainieren** suchst du selbst aus:

- **Taktik** mit 2, 3, 5 oder 8 Zügen. Jeden Monat kommen frische Rätsel aus der freien Lichess-Sammlung dazu.
- **Eröffnungen**, 59 Varianten in kurzen Abschnitten, mit Wiederholung nach Tagen. Für vier davon führt ein Weg weiter bis ins Endspiel.
- **Endspiele**, Schritt für Schritt gelehrt, mit exaktem Urteil.
- **Bauernstrukturen und Grundsätze** für alles dazwischen.
- **Weltmeisterschaften seit 1886** zum Nachspielen.
- **Du spielst wie …** Welchem der 23 Weltmeister ähnelt dein Stil? Jeder hat eine eigene Seite mit seinen Partien. Zehn Legenden von Steinitz bis Fischer lassen sich als Gegner nachbauen (mit der Engine).

| Alle Übungen | Dein Profil |
| --- | --- |
| ![Alle Übungen: aus deinen Partien, Taktik, Eröffnung, Mittelspiel, Endspiel, Regeln und Denken](screenshots/store-2-openings.jpg) | ![Profil mit Elo, sieben Übungstagen in Folge, besiegten Gegnern und nächsten Übungen](screenshots/2-skill-netz.png) |

## Die Reise

Du ziehst vom Dorf Bauernhain bis zum Meister im Turm. Acht Kapitel, fünf Mentoren, Gegner mit Charakter. Dazu eine Saison mit **Gustavs Narrenkalender**, 24 Minispiele und ein Reisetagebuch zum Nachlesen. Neue Geschichten erscheinen ohne App-Update, „Heute“ sagt dir Bescheid. Wann welche erscheint, zeigt der [Geschichtenkalender](inhalte/geschichten/narrenkalender/kalender.md).

![Karte der Reise mit Hauptgeschichte und Saison](screenshots/store-3-journey.jpg)

„Vorlesen“ liest dir die Hauptgeschichte, die Saison, den Narrenkalender, den Prolog und die Einleitungen der Minispiele vor. Am Brett, beim Lernen und in der Partieanalyse sprechen Trainer und Gegner von Anfang an, in allen elf Sprachen der App. Auf Deutsch haben alle fünf Trainer eine Stimme, in den anderen Sprachen kommen sie nach und nach dazu. Abschalten kannst du das in deinen persönlichen Nextcloud-Einstellungen. Die Stimmen sind mit ElevenLabs erzeugt.

## Spielen

| Gegner mit Charakter | Gegen Lotte am Brett |
| --- | --- |
| ![Spielen: nächster Gegner aus der Reise und die Bots Lotte, Ben, Mira, Kai und Frostine](screenshots/5-gegner.png) | ![Partie gegen Lotte mit Sprechblase, Tipp und Trainer neben dem Brett](screenshots/4-spielen.png) |

- **Bots** aus der Reise, von 600 Elo an. Mit der optionalen [Schachtrainer Engine](#zwei-apps) spielst du auch gegen nachgebaute echte Spieler.
- **Freunde** aus deiner Nextcloud im Fernschach. Du wirst benachrichtigt, wenn du am Zug bist.
- **Live auf Lichess**, mit Uhr direkt in der Nextcloud. Solange die Partie läuft, sind alle Hilfen gesperrt.
- **Großmeisterpartien** nachspielen und an den wichtigen Stellen selbst ziehen (mit der Engine).

Auf Wunsch erklärt der KI-Trainer über Nextcloud Assistant eine Stellung. Stockfish prüft seine Zugvorschläge.

## Turniere

**In der App** spielen Konten derselben Nextcloud ein Turnier als Fernschach. Öffne **Spielen → Turnier**, suche die Namen, wähle Runden und Zeit je Runde und lade ein. Die App lost aus, legt die Partien an und führt die Tabelle. Mit einem Termin steht das Turnier bei allen Beteiligten im Kalender ihrer Nextcloud und beginnt an diesem Tag von selbst.

### Vor Ort

Für einen Schachabend reicht ein Nextcloud-Konto für die Turnierleitung. Gäste spielen am echten Brett und nehmen über ihr Handy teil.

1. Öffne **Spielen → Turnier**, wähle **Vor Ort** und **Turnier öffnen**. Mit einem Termin lädst du vorher ein. Wähle Paarungen nach ähnlicher Spielstärke, das Schweizer System oder „Jeder gegen jeden“.
2. Öffne die Anmeldung und zeige den **QR-Code**. Gäste wählen einen Namen und brauchen kein Nextcloud-Konto. Ein eigener TV-Link zeigt die Tabelle auf einem großen Bildschirm.
3. Lose die Runde aus. Pro Brett steht eine gemeinsame **Schachuhr** mit sechs Bedenkzeiten bereit. Für Blitzpartien empfiehlt sich ein gemeinsames Handy mit Verbindung zur Nextcloud.
4. Beide Spieler melden das Ergebnis. Die Leitung bestätigt es, auch bei Zeitablauf. Wer pausiert, kann ab der nächsten Auslosung aussetzen und später zurückkehren. Die laufende Runde, Punkte und Turnier-Elo bleiben erhalten.

Bis zu 64 Spieler und 64 Runden sind möglich. Die Turnier-Elo gilt nur für dieses Turnier. Öffne die Nextcloud über eine für die Handys erreichbare HTTPS-Adresse. Hinweise zu Gastlinks, Proxy und Uhr findest du im [Turnierleitfaden](docs/turnier.md).

## Installation und Updates

Die Haupt-App unterstützt **Nextcloud 30–35** und läuft ohne Docker. Informationen zur Store-Version findest du im [Nextcloud App Store](https://apps.nextcloud.com/apps/schachtrainer). Für die direkte Installation von GitHub brauchst du keinen Store-Eintrag.

**Sichere vor dem Update die Nextcloud einschließlich Datenbank.** Das [Update-Skript](tools/update.sh) setzt eine betriebsbereite Nextcloud mit PHP-CLI und dem Webserverkonto `www-data` voraus. Die folgenden Beispiele verwenden die feste [Version v1.95.6](https://github.com/mahatmaglueck/Schachtrainer/releases/tag/v1.95.6). Für ein neueres Release ändere `VERSION` auf dessen Tag. Wähle genau einen der beiden Wege.

### Direkt auf dem Nextcloud-Server oder im Container

Als root in einem Arbeitsordner außerhalb des Webverzeichnisses ausführen, zum Beispiel im Home-Verzeichnis von `root@next`. Hier brauchst du weder eine Container-ID noch `pct`.

```bash
VERSION=v1.95.6
curl -fsSL "https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/$VERSION/tools/update.sh" -o update.sh &&
bash update.sh --local "$VERSION"
```

### Alternativ auf dem Proxmox-Host

Ersetze `103` durch die ID deines Nextcloud-Containers. Dieser Aufruf verwendet `pct` auf dem Host.

```bash
VERSION=v1.95.6
curl -fsSL "https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/$VERSION/tools/update.sh" -o update.sh &&
bash update.sh 103 "$VERSION"
```

### Was beim Update passiert

Das Skript sucht die App in `apps`, `custom_apps` und `extra-apps`. Standardmäßig liegt Nextcloud unter `/var/www/nextcloud`. Bei einem anderen Pfad passe den letzten Befehl an, etwa `NCDIR=/srv/nextcloud bash update.sh --local "$VERSION"`.

Das Skript prüft das Paket, erhält die vorhandene Aufgabensammlung und sichert die bisherigen App-Dateien außerhalb des Nextcloud-Verzeichnisses. Anschließend führt es `occ upgrade` aus, aktiviert den Schachtrainer und prüft die Version. Lade nach der Erfolgsmeldung die Seite im Browser neu.

> **Bei einem Fehler** stellt das Skript die vorherigen Dateien nur vor dem Start von `occ upgrade` automatisch wieder her. Ab diesem Schritt können Datenbank und alte Dateien voneinander abweichen. Prüfe dann `occ app:list` und das Nextcloud-Protokoll. Die Dateisicherung enthält weder die Datenbank noch die Spielerfortschritte.

Für Tests akzeptiert das Skript als zweites Argument auch `main`, eine Commit-ID oder ein lokales Quellarchiv mit dem Stammordner `schachtrainer/`. Die Beispiele oben laden Skript und Quellcode vom selben Git-Tag.

### Geräte und Server

- **Handys und Browser**: iPhone und iPad ab iOS 15.4, sonst jeder aktuelle Browser. Eine Android- oder iOS-App brauchst du nicht.
- **Lädt die App lange?** Schalte am Webserver die Komprimierung für JavaScript, CSS und JSON ein (`gzip`). Das erste Öffnen braucht dann statt 2,6 MB nur 0,8 MB, im langsamen Mobilfunk 5 statt 14 Sekunden.
- **Ohne HTTPS** läuft fast alles. Nur die Anmeldung bei Lichess, das elektronische Brett und ein Display, das beim Vorlesen anbleibt, brauchen eine sichere Adresse. Das verlangen die Browser.

### Partieanalyse einrichten

1. Installiere für die Hintergrundanalyse Stockfish auf dem Server, unter Debian oder Ubuntu mit `apt install stockfish`. Alternativ kann die Schachtrainer Engine die Berechnung übernehmen. Ohne Server-Engine rechnet der Browser bei geöffneter App.
2. Stelle für die serverseitige Auswertung unter **Verwaltung → Grundeinstellungen** die Hintergrundaufgaben auf **Cron** und richte den Cron-Aufruf auf dem Server ein.
3. Unter **Verwaltung → Schachtrainer** konfigurierst du Auswertung, Rechenzeit, Engine, KI-Trainer und Übersetzungen.

## Zwei Apps

| App | Was | Voraussetzung |
|---|---|---|
| **Schachtrainer** (`schachtrainer`, dieses Verzeichnis) | Training, Reise, Profil, Fernschach und Turnierleitung. Stockfish läuft im Browser oder auf dem Server. | jede Nextcloud 30–35, **kein Docker** |
| **Schachtrainer Engine** (`schachtrainer_engine`, Ordner `engine/`) | Menschlich spielende Gegner (Maia/lc0), Bots nach echten Spielern und zusätzliche Rechenleistung | Docker und AppAPI mit HaRP ([Anleitung](docs/engine-nextcloud.md)), oder ein eigener Server mit Docker |

Die Engine ist optional. Auf derselben Nextcloud findet der Schachtrainer sie automatisch. [Schritt für Schritt einrichten](docs/engine-nextcloud.md)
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

Die App ist komplett übersetzt in **11 Sprachen**: Deutsch, Englisch, Französisch, Spanisch, Portugiesisch (Brasilien), Russisch,
Niederländisch, Italienisch, Polnisch, Chinesisch (vereinfacht) und Japanisch – inklusive Geschichte, Eröffnungs-Erklärungen
und Trainer-Sprüchen. Figurenkürzel folgen der jeweiligen Landesnotation; der KI-Trainer antwortet in der Sprache der Oberfläche.

Die Texte stehen in den Tabellen [`l10n/texts.csv`](l10n/texts.csv) (kurze Oberflächentexte) und
[`l10n/ui.csv`](l10n/ui.csv) (alle übrigen Texte, Quelltext Deutsch) – eine Zeile je Text, eine Spalte je Sprache.
Admins können Übersetzungen unter *Verwaltung → Schachtrainer → Übersetzungen*
direkt verbessern und per Knopf hier vorschlagen. Die Übersetzungen wurden mit KI-Hilfe erstellt – Korrekturen von
Muttersprachlern sind sehr willkommen.

*Fully translated into 11 languages. All texts live in [`l10n/texts.csv`](l10n/texts.csv) and [`l10n/ui.csv`](l10n/ui.csv) –
one row per text, one column per language. Corrections by native speakers are very welcome as issues or pull requests.*

## Hilfe und Fragen

1. **Nachlesen:** Das [Wiki](https://github.com/mahatmaglueck/Schachtrainer/wiki) erklärt Installation, Engine und Bedienung. Die [häufigen Fragen](https://github.com/mahatmaglueck/Schachtrainer/wiki/Häufige-Fragen) beantworten das meiste.
2. **Fragen:** Steht es dort nicht, frag unter [Fragen und Antworten](https://github.com/mahatmaglueck/Schachtrainer/discussions/categories/q-a).
3. **Melden:** Ist etwas kaputt, melde es als [Fehler](https://github.com/mahatmaglueck/Schachtrainer/issues).

## Wegweiser durch die Ordner

Jeder Ordner hat eine Übersicht mit Links nach oben, zu den Nachbarn und zu allem, was dazugehört. Klick dich einfach durch.

- **Ich möchte eine Geschichte schreiben:** [Storymaker](tools/storymaker.html) · [Anleitung](inhalte/ANLEITUNG.txt) · [Geschichten](inhalte/geschichten/README.md)
- **Ich suche eine Figur oder ihre Stimme:** [Figuren](inhalte/figuren/README.md) · [Stimmen](stimmen/README.md)
- **Ich möchte mitgestalten:** [Design-Baukasten](tools/baukasten.html) mit Bild, Code und fertigem Auftrag für die KI
- **Ich möchte übersetzen:** [l10n](l10n/README.md)
- **Ich möchte am Programm mitarbeiten:** [Hinweise](AGENTS.md) · [Designhandbuch](docs/design.md) · [Veröffentlichung](docs/veroeffentlichung.md)

<!-- Weg -->
| Ordner | Was |
|---|---|
| [appinfo/](appinfo/README.md) | Ausweis der App für Nextcloud |
| [css/](css/README.md) | ausgelieferte Stile |
| [data/](data/README.md) | geprüfte Aufgabendaten für Programme |
| [docs/](docs/README.md) | Regeln, Didaktik und Planung |
| [engine/](engine/README.md) | zweite App "Schachtrainer Engine" |
| [img/](img/README.md) | Bilder, die mit der App ausgeliefert werden |
| [inhalte/](inhalte/README.md) | Geschichten, Figuren und Lernkarten zum Selbstpflegen |
| [js/](js/README.md) | ausgelieferte Skripte |
| [l10n/](l10n/README.md) | alle Texte in 11 Sprachen |
| [lib/](lib/README.md) | Backend in PHP |
| [screenshots/](screenshots/README.md) | Bilder für App Store und README |
| [src/](src/README.md) | Quelle der Oberfläche |
| [stimmen/](stimmen/README.md) | alles Gesprochene, je Sprache |
| [templates/](templates/README.md) | Seiten, die Nextcloud ausliefert |
| [tests/](tests/README.md) | automatische Prüfungen |
| [tools/](tools/README.md) | Werkzeuge für Entwicklung und Betrieb |
| [.github/workflows/](.github/workflows/README.md) | Prüfung und Veröffentlichung |
<!-- /Weg -->

## Entwicklung

Bearbeite die Oberfläche in [src/](src/) und die Übersetzungen in [l10n/](l10n/). Mit `python3 src/build.py` erzeugst du die Dateien für Nextcloud und `engine/app/static/` neu. Checke die Quellen und die erzeugten Dateien gemeinsam ein. Die [Anleitung zur Zusammenarbeit](docs/veroeffentlichung.md) enthält die Prüfbefehle für Pull Requests.

Der [Release-Workflow](.github/workflows/release.yml) startet bei einem Tag wie `v1.73.0`. Er prüft die Version und hängt `schachtrainer.tar.gz` an das GitHub-Release an. Der anschließende Engine-Job baut das Docker-Image `ghcr.io/mahatmaglueck/schachtrainer-engine` und das Engine-Archiv.

**GitHub und Nextcloud App Store sind getrennte Veröffentlichungen.** Für den Store müssen die App-IDs `schachtrainer` und `schachtrainer_engine` jeweils mit eigenem Zertifikat [registriert](https://docs.nextcloud.com/server/stable/developer_manual/app_publishing_maintenance/) sein. Der Workflow nutzt die GitHub-Secrets `APP_PRIVATE_KEY`, `ENGINE_PRIVATE_KEY` und `APPSTORE_TOKEN`, um Downloadlinks und Signaturen einzureichen. Scheitert die Einreichung der Haupt-App, überspringt GitHub den Engine-Job. Das bereits hochgeladene App-Archiv bleibt auf GitHub verfügbar.

## Fair Play und Datenschutz

Schachtrainer ist ein unabhängiges Open-Source-Projekt und gehört nicht zu Lichess oder Chess.com. Die Namen bezeichnen nur die jeweiligen Plattformen. Nutze die Analyse zur Vorbereitung und Nachbesprechung. Verzichte während laufender Partien gegen Menschen auf Engine-Hilfe.

- **Training und Partien.** Die Nextcloud-App speichert Partien, Auswertungen und Fortschritte in deiner Nextcloud. Der Browser speichert auch lokale Einstellungen und Trainingsstände.
- **Menschlichkeit.** Der Server zählt in Partien leise mit, wie oft ein Zug genau der ersten Wahl der Engine entspricht. Gespeichert werden je Partie vier Zahlen. Das Ergebnis steht als Prozentzahl am Profilbild, für alle auf derselben Nextcloud sichtbar. Es kommt aus Partien gegen andere dort. Reichen die nicht, zählen alle deine Partien, auch gegen Bots und importierte. Es ist ein Hinweis, kein Beweis: Auch ehrliche Spieler liegen manchmal unter 100. Mehr in [docs/menschlichkeit.md](docs/menschlichkeit.md).
- **Du spielst wie …** Der Server zählt in deinen neuesten 100 Partien, wie du eröffnest, rochierst und welche Figuren du ziehst, und vergleicht das mit den Weltmeistern. Gespeichert werden nur der Name und die Nähe in Prozent. Andere sehen beides, wenn du deine Charakterseite freigegeben hast. Mehr in [docs/weltmeister.md](docs/weltmeister.md).
- **Rangliste.** Name, Punkte, Elo und Fortschritt sehen alle auf derselben Nextcloud, mit denen du teilen darfst. Unter **Einstellungen → Schachtrainer** schaltest du das aus, dann fehlst du auch in der Liste zum Tagesrätsel.
- **Turniere in der App.** Zu sehen sind sie nur für die Leitung, die Eingeladenen und alle, die mitspielen: Namen, Ergebnisse und die Turnierpartien. Der Termin erscheint in einem eigenen Kalender, den jede Person nur für sich liest.
- **Turniere vor Ort.** Gastnamen und Turnierwertungen sind im Turnierraum sichtbar. Gäste erhalten kein Nextcloud-Konto. Teile Gast- und TV-Link nur mit den vorgesehenen Personen. Bei offener Anmeldung zeigt auch die TV-Ansicht den QR-Code.
- **Externe Schachplattformen.** Für den Import und die Anzeige öffentlicher Wertungen verwendet die App die Schnittstellen von Lichess und Chess.com. Zum Nachbilden eines Spielstils kann die Engine öffentliche Partien abrufen.
- **Anmeldung bei Lichess (freiwillig).** Du meldest dich auf lichess.org an, der Schachtrainer sieht dein Passwort nie. Die Freigabe liegt verschlüsselt in deiner Nextcloud, damit du auf allen Geräten verbunden bist. Den Schlüssel dazu verwaltet der Server, die Administration könnte sie also technisch entschlüsseln. Dein Browser spricht direkt mit Lichess, die Engine erhält die Freigabe nie. Unter **Spielkonten** trennst du die Verbindung, dabei wird die Freigabe auch bei Lichess gelöscht.
- **Live-Partien auf Lichess.** Züge, Uhr, Remis und Aufgabe laufen direkt zwischen deinem Browser und Lichess. Solange die Partie läuft, sperrt die App Trainer, Tipps, Engine und alle anderen Bereiche, weil Lichess jede Hilfe verbietet. Das ersetzt nicht deine eigene Fairness: Andere Fenster und Geräte kann die App nicht sperren.
- **Endspieldatenbank.** Auffällige Züge mit höchstens sieben Figuren prüft die App über tablebase.lichess.org. Übertragen wird nur die Stellung. Die Administration kann das ausschalten.
- **Stimmen, neue Geschichten und Rätsel.** Der Server holt die Stimmen am Brett nach der Installation von github.com, und zwar nur in den Sprachen, die bei euch jemand benutzt. Einmal am Tag sieht er dort nach, ob es neue Geschichten oder Rätsel gibt. Frische Rätsel (deutlich unter 1 MB im Monat) kommen von selbst dazu. Aufnahmen zum Vorlesen und neue Geschichten lädt er erst, wenn die Administration sie unter **Verwaltung → Schachtrainer** antippt, denn danach haben sie alle. Beides gilt nur mit gültiger Unterschrift. Daten über die Nutzer werden dabei nicht übertragen, und ihre Browser sprechen nur mit der eigenen Nextcloud.
- **Optionale Dienste.** Eine externe Engine verarbeitet je nach Aufgabe Spielernamen und Zugfolgen. Beim KI-Trainer in Nextcloud verarbeitet der von der Administration eingerichtete KI-Dienst die Anfrage.

## Grafik und Lizenzen

- Schachtrainer steht unter der [AGPL-3.0-or-later](LICENSE).
- Die drei Figurensätze „Geschnitzt“, „Klar“ und „Bauernhain“ sind eigene Zeichnungen (`tools/figuren.py`) und stehen unter derselben Lizenz wie die App.
- Die Sprachaufnahmen (beim Release [stimmen](https://github.com/mahatmaglueck/Schachtrainer/releases/tag/stimmen) und die Aufnahmen in den Geschichten zum Nachladen) sind mit [ElevenLabs](https://elevenlabs.io) erzeugt. Für sie gilt die AGPL nicht: Du darfst sie zusammen mit dem Schachtrainer nutzen und weitergeben, aber nicht einzeln verwenden, um Stimmen nachzubauen oder KI-Modelle zu trainieren.
- [Stockfish 19](js/STOCKFISH-LICENSE.txt), lc0 und die Maia-Gewichte von CSSLab stehen unter der GPL-3.0.
- [chess.js](src/vendor/chess.js.LICENSE) verwendet die BSD-2-Clause-Lizenz, [Chessground 9.2.1](https://github.com/lichess-org/chessground) die GPL-3.0-or-later.
- [qrcode-generator 1.4.4](src/vendor/qrcode.js) von Kazuhiko Arase steht unter der MIT-Lizenz.
- Die Taktikaufgaben stammen aus der [Lichess-Puzzle-Datenbank](https://database.lichess.org/#puzzles) (CC0). Einmal im Monat kommen 2.000 frische dazu, ohne App-Update ([raetsel.yml](.github/workflows/raetsel.yml)).
- Die Großmeisterpartien stammen aus den [Turnierübertragungen von Lichess](https://database.lichess.org/#broadcasts) (CC BY-SA 4.0), die Spielerliste von der [FIDE](https://ratings.fide.com/).
- Die Partien der Weltmeisterschaften bietet [PGN Mentor](https://www.pgnmentor.com/files.html) kostenlos zum Herunterladen an. Eine Erlaubnis zum Weitergeben steht dort nicht. Deshalb liegen sie nicht in der App: Deine Nextcloud holt sie dort selbst, wenn die Administration es auslöst.
- Die Bilder der Weltmeister sind mit Google Gemini nach eigenen Vorgaben erzeugt ([prompts.md](inhalte/weltmeister/prompts.md)). Sie zeigen hölzerne Schachkönige, keine Fotos.
- Die Kartenreihen in „Heute“ und die Vorschaukarten im Profil sind vom [Drag-to-Scroll Carousel](https://codepen.io/editor/IreneMariyamPrince/pen/019f6480-1869-7182-a7e6-cd72ec683642) von **Irene Mariyam Prince** auf CodePen inspiriert. Danke! Übernommen haben wir die Idee, der Code ist eigener.
- Von welchen freien Schachprojekten wir lernen, steht unter [Vorbilder und Ideenspeicher](docs/vorbilder.md).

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
