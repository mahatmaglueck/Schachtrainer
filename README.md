# Schachtrainer

Ein Schach-Trainingscenter zum Selbsthosten – und als Nextcloud-App (ExApp). Oberfläche auf Deutsch.

* **Lernen:** Eröffnungs-Repertoire und Katalog mit 59 Varianten (Zug für Zug erklärt), Taktik-Aufgaben aus der
  freien Lichess-Puzzle-Datenbank, Grundendspiele gegen Stockfish.
* **Üben:** eigene Partien importieren (PGN, Lichess, Chess.com), mit Stockfish analysieren, eigene Fehler als Aufgaben lösen.
  Gegner von Lichess/Chess.com nachbauen und sich auf sie vorbereiten.
* **Spielen:** gegen Charaktere mit eigenem Stil und Sprüchen, gegen nachgebaute Spieler (Maia/lc0) oder live auf Lichess/Chess.com.
* **KI-Trainer (optional):** Nextcloud-KI (Assistant) oder eigener Claude-Schlüssel; Züge werden mit Stockfish geprüft.

![Lernen](screenshots/1-lernen.png)

## Als Nextcloud-App
Voraussetzung: AppAPI mit Docker-Deploy-Daemon. Installation über den Nextcloud App Store (sobald freigegeben) oder manuell:
```
sudo -u www-data php occ app_api:app:register schachtrainer <daemon> --info-xml appinfo/info.xml --wait-finish
```
Einstellungen beim Installieren: `AI_PROVIDER` (`nextcloud` | `claude` | `aus`), `ANTHROPIC_API_KEY`, `CONTACT`.

## Selbst gehostet (Docker Compose, Login über OpenID Connect, z. B. Authentik)
```bash
cp .env.example .env
openssl rand -hex 32          # → SECRET_KEY
nano .env                     # OIDC-Daten, PUBLIC_URL, optional ANTHROPIC_API_KEY
mkdir -p data && chown 1000:1000 data
docker compose up -d --build  # erster Build ca. 10–20 Min. (lc0)
```
Danach hinter einen Reverse-Proxy mit HTTPS stellen (Port 8000). Redirect-URI im OIDC-Provider: `https://DEINE-DOMAIN/auth/callback`.

Ausgehende Verbindungen: `lichess.org`, `database.lichess.org`, `api.chess.com` (nur bei Import, Bot-Bau, Taktik-Download),
`api.anthropic.com` (nur mit Claude-Schlüssel); beim Bauen `github.com`, `deb.debian.org`, `pypi.org`.

## Lizenzen
* Schachtrainer: **AGPL-3.0-or-later** (`LICENSE`)
* Stockfish 19 – GPL-3.0 (`app/static/STOCKFISH-LICENSE.txt`), lc0 – GPL-3.0, Maia-Gewichte (CSSLab) – GPL-3.0, chess.js – BSD-2-Clause
* Taktik-Aufgaben: Lichess-Puzzle-Datenbank (CC0)
