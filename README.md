# Schachtrainer

Ein Schach-Trainingscenter für deine Nextcloud. Oberfläche auf Deutsch.
*A chess training center for Nextcloud (German user interface).*

* **Lernen:** Eröffnungs-Repertoire und Katalog mit 59 Varianten (Zug für Zug erklärt), Taktik-Aufgaben aus der
  freien Lichess-Puzzle-Datenbank, Grundendspiele gegen Stockfish.
* **Üben:** eigene Partien importieren (PGN, Lichess, Chess.com), mit Stockfish analysieren, eigene Fehler als Aufgaben lösen,
  sich auf einen bestimmten Gegner vorbereiten.
* **Spielen:** gegen Charaktere mit eigenem Stil und Sprüchen, gegen nachgebaute echte Spieler oder live auf Lichess/Chess.com.
* **KI-Trainer (optional):** über die KI der Nextcloud (Assistant); vorgeschlagene Züge prüft Stockfish.

![Lernen](screenshots/1-lernen.png)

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
| **Schachtrainer** (`schachtrainer`, dieses Verzeichnis) | die ganze Oberfläche; Daten in der Nextcloud-Datenbank, Stockfish läuft im Browser | jede Nextcloud 30–34, **kein Docker** |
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

## Datenschutz / externe Dienste
* Der Browser ruft Lichess (`lichess.org`) und Chess.com (`api.chess.com`) nur beim Import eigener Partien ab.
* Die Engine ruft Lichess und Chess.com nur beim Bot-Bau ab.
* KI: nur über den KI-Anbieter, den die Nextcloud-Administration eingerichtet hat.

## Lizenzen
* Schachtrainer: **AGPL-3.0-or-later** (`LICENSE`)
* Stockfish 19 – GPL-3.0 (`js/STOCKFISH-LICENSE.txt`), lc0 – GPL-3.0, Maia-Gewichte (CSSLab) – GPL-3.0,
  chess.js – BSD-2-Clause (`src/vendor/chess.js.LICENSE`)
* Taktik-Aufgaben: Lichess-Puzzle-Datenbank (CC0)
