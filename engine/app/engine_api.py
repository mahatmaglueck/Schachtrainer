"""Schachtrainer Engine – Schnittstelle für andere Schachtrainer-Installationen.

Eine Frontend-App (z. B. auf einer Nextcloud ohne Docker) schickt hierher nur das, was gerechnet
werden soll: Zugfolgen für Gegner-Züge und Spielernamen für den Bot-Bau. Die Engine speichert
keine Partien dauerhaft: Ergebnisse eines Bot-Baus werden nach dem Abholen bzw. nach 24 h gelöscht.

Zugang nur mit Schlüssel (Kopfzeile "X-Engine-Key" oder "Authorization: Bearer …").
Schlüssel verwaltet der Betreiber mit:  python3 engine_keys.py add "Name"
Eingeschaltet wird die Schnittstelle mit ENGINE_REMOTE=1.
"""
import asyncio
import hashlib
import json
import os
import re
import secrets
import time
from datetime import date

import chess
import httpx
from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse

import bots as B
import gm as G

API_VERSION = 1
ENABLED = os.environ.get("ENGINE_REMOTE") == "1"
DEF_MOVES = int(os.environ.get("ENGINE_DAILY_MOVES", "3000"))
DEF_BUILDS = int(os.environ.get("ENGINE_DAILY_BUILDS", "3"))
RESULT_TTL = 24 * 3600
NAME_RE = re.compile(r"^[A-Za-z0-9_-]{2,30}$")
PRIVACY = ("Diese Engine erhält Spielernamen und Zugfolgen, um Gegner-Bots zu bauen und Züge zu berechnen. "
           "Partien werden nicht dauerhaft gespeichert; Bau-Ergebnisse werden nach dem Abholen bzw. nach 24 Stunden gelöscht.")

SCHEMA = """
CREATE TABLE IF NOT EXISTS engine_keys(id INTEGER PRIMARY KEY, name TEXT, hash TEXT UNIQUE, daily_moves INTEGER,
    daily_builds INTEGER, active INTEGER DEFAULT 1, created INTEGER, last_used INTEGER);
CREATE TABLE IF NOT EXISTS engine_usage(key_id INTEGER, day TEXT, moves INTEGER DEFAULT 0, builds INTEGER DEFAULT 0,
    PRIMARY KEY(key_id, day));
CREATE TABLE IF NOT EXISTS engine_jobs(id TEXT PRIMARY KEY, key_id INTEGER, site TEXT, name TEXT, status TEXT,
    progress INTEGER, msg TEXT, result TEXT, created INTEGER, updated INTEGER);
"""


def hash_key(k: str) -> str:
    return hashlib.sha256(k.encode()).hexdigest()


def new_key() -> str:
    return "ste_" + secrets.token_urlsafe(24)


def setup(app, db, log, cfg):
    """Hängt die Endpunkte /engine/v1/… an die App. cfg: LICHESS_URL, CHESSCOM_URL, UA, BOT_JOBS."""
    with db() as c:
        c.executescript(SCHEMA)

    def internal(request: Request):
        """Anfrage der Schachtrainer-App auf derselben Nextcloud (von AppAPI signiert) – ohne Schlüssel."""
        if not cfg.get("EXAPP") or not request.headers.get("authorization-app-api"):
            return None
        try:
            from nc_py_api import NextcloudApp
            user = NextcloudApp()._session.sign_check(request)  # noqa: SLF001 – gleiche Prüfung wie die AppAPI-Middleware
        except Exception:
            raise HTTPException(401, "AppAPI-Anmeldung ungültig")
        # Auch Aufrufe über den öffentlichen Proxy tragen eine AppAPI-Signatur – dann aber ohne Benutzer.
        # Ohne Schlüssel geht es nur für angemeldete Benutzer dieser Nextcloud.
        if not user:
            return None
        return {"id": 0, "name": "diese Nextcloud", "daily_moves": 10 ** 9, "daily_builds": int(os.environ.get("ENGINE_LOCAL_BUILDS", "50"))}

    def auth(request: Request):
        loc = internal(request)
        if loc:
            return loc
        if not ENABLED:
            raise HTTPException(404, "Engine-Schnittstelle ist ausgeschaltet")
        k = request.headers.get("x-engine-key") or ""
        a = request.headers.get("authorization") or ""
        if not k and a.lower().startswith("bearer "):
            k = a[7:].strip()
        if not k.startswith("ste_") or len(k) > 80:
            raise HTTPException(401, "Zugangsschlüssel fehlt oder ist ungültig")
        with db() as c:
            r = c.execute("SELECT * FROM engine_keys WHERE hash=? AND active=1", (hash_key(k),)).fetchone()
            if not r:
                raise HTTPException(401, "Zugangsschlüssel fehlt oder ist ungültig")
            c.execute("UPDATE engine_keys SET last_used=? WHERE id=?", (int(time.time()), r["id"]))
        return dict(r)

    def usage(kid):
        with db() as c:
            r = c.execute("SELECT moves,builds FROM engine_usage WHERE key_id=? AND day=?", (kid, date.today().isoformat())).fetchone()
        return {"moves": r["moves"] if r else 0, "builds": r["builds"] if r else 0}

    def count(key, field):
        """Zählt eine Nutzung; lehnt ab, wenn das Tageslimit erreicht ist."""
        lim = key["daily_moves"] if field == "moves" else key["daily_builds"]
        day = date.today().isoformat()
        with db() as c:
            c.execute("INSERT OR IGNORE INTO engine_usage(key_id,day) VALUES(?,?)", (key["id"], day))
            n = c.execute(f"SELECT {field} FROM engine_usage WHERE key_id=? AND day=?", (key["id"], day)).fetchone()[0]
            if n >= lim:
                raise HTTPException(429, f"Tageslimit erreicht ({lim} {'Züge' if field == 'moves' else 'Bot-Baus'})")
            c.execute(f"UPDATE engine_usage SET {field}={field}+1 WHERE key_id=? AND day=?", (key["id"], day))

    def cleanup():
        with db() as c:
            c.execute("DELETE FROM engine_jobs WHERE updated < ?", (int(time.time()) - RESULT_TTL,))
            c.execute("DELETE FROM engine_usage WHERE day < ?", (date.fromordinal(date.today().toordinal() - 40).isoformat(),))

    def job_update(jid, **kw):
        kw["updated"] = int(time.time())
        with db() as c:
            c.execute(f"UPDATE engine_jobs SET {','.join(k + '=?' for k in kw)} WHERE id=?", tuple(kw.values()) + (jid,))

    async def build_job(jid, key, site, name, given=None):
        def progress(p, m):
            job_update(jid, progress=int(p), msg=m)
        async with cfg["BOT_JOBS"]:
            job_update(jid, status="running", progress=1, msg="Lade Partien …")
            t0 = time.time()
            try:
                async with httpx.AsyncClient() as client:
                    if given:
                        games = given
                    elif site == "lichess":
                        games = await B.fetch_lichess(client, cfg["LICHESS_URL"], cfg["UA"], name, progress)
                    else:
                        games = await B.fetch_chesscom(client, cfg["CHESSCOM_URL"], cfg["UA"], name, progress)
                profile, book = await B.build_profile(games, progress)
                job_update(jid, status="ready", progress=100, msg="fertig",
                           result=json.dumps({"profile": profile, "book": book}, ensure_ascii=False))
                log("engine:" + str(key["id"]), "Engine", f"Bot {name} ({site}) für „{key['name']}“ · {time.time() - t0:.0f} s")
            except ValueError as e:
                job_update(jid, status="error", msg=str(e))
            except httpx.HTTPError as e:
                job_update(jid, status="error", msg=f"{'Lichess' if site == 'lichess' else 'Chess.com'} nicht erreichbar ({type(e).__name__})")
            except Exception as e:
                job_update(jid, status="error", msg=f"Fehler beim Bauen: {type(e).__name__}")

    G.setup(app, "/engine/v1", auth)

    @app.get("/engine/v1/info")
    async def e_info(request: Request):
        key = auth(request)
        cleanup()
        return {"api": API_VERSION, "engines": B.engines_status(), "client": key["name"],
                "limits": {"moves": key["daily_moves"], "builds": key["daily_builds"]},
                "today": usage(key["id"]), "privacy": PRIVACY}

    @app.post("/engine/v1/move")
    async def e_move(request: Request):
        """Zustandslos: Die Frontend-App schickt Zugfolge, Stärke und ggf. Profil/Buch des Bots mit."""
        key = auth(request)
        raw = await request.body()
        if len(raw) > 2_000_000:
            raise HTTPException(413, "Zu viele Daten")
        body = json.loads(raw)
        moves = body.get("moves") or []
        if not isinstance(moves, list) or len(moves) > 600 or not all(isinstance(m, str) and len(m) <= 5 for m in moves):
            raise HTTPException(400, "Züge ungültig")
        try:
            b = chess.Board()
            for m in moves:
                b.push_uci(m)
        except ValueError:
            raise HTTPException(400, "Unzulässiger Zug in der Folge")
        prof = body.get("profile") if isinstance(body.get("profile"), dict) else None
        book = body.get("book") if isinstance(body.get("book"), dict) else None
        try:
            elo = max(400, min(3000, int(body.get("elo") or (prof or {}).get("elo") or 1500)))
        except (TypeError, ValueError):
            raise HTTPException(400, "Elo ungültig")
        count(key, "moves")
        t0 = time.time()
        uci, src, note = await B.choose_move(None, moves, elo, book, prof)
        if uci is None:
            raise HTTPException(409, "Partie ist beendet")
        return {"uci": uci, "src": src, "note": note, "ms": int((time.time() - t0) * 1000)}

    @app.post("/engine/v1/analyse")
    async def e_analyse(request: Request):
        """Eine Partie auswerten (für die Hintergrund-Auswertung der Nextcloud-App ohne eigenes Stockfish)."""
        key = auth(request)
        body = await request.json()
        uci, color = body.get("uci") or "", body.get("color")
        if color not in ("w", "b") or not isinstance(uci, str) or len(uci) > 3000 or \
                not re.fullmatch(r"([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]?)*", uci):
            raise HTTPException(400, "Zugfolge ungültig")
        try:
            ms = max(50, min(1000, int(body.get("ms") or 120)))
        except (TypeError, ValueError):
            ms = 120
        count(key, "moves")
        res = await B.analyse_uci(uci.split(), color, ms / 1000, body.get("tb") is True)
        if res is None:
            raise HTTPException(422, "Partie nicht auswertbar")
        return res

    @app.post("/engine/v1/check")
    async def e_check(request: Request):
        """Gespeicherte Lösungen einer Partie länger nachrechnen (Hintergrundaufgabe der Nextcloud-App ohne eigenes Stockfish)."""
        key = auth(request)
        body = await request.json()
        uci, color, ex = body.get("uci") or "", body.get("color"), body.get("ex")
        if color not in ("w", "b") or not isinstance(uci, str) or len(uci) > 3000 or \
                not re.fullmatch(r"([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]?)*", uci):
            raise HTTPException(400, "Zugfolge ungültig")
        if not isinstance(ex, list) or len(ex) > 12 or not all(
                isinstance(e, dict) and type(e.get("ply")) is int and re.fullmatch(r"[a-h][1-8][a-h][1-8][qrbn]?", str(e.get("best"))) for e in ex):
            raise HTTPException(400, "Stellungen ungültig")
        try:
            ms = max(50, min(1000, int(body.get("ms") or 700)))
        except (TypeError, ValueError):
            ms = 700
        count(key, "moves")
        res = await B.check_uci(uci.split(), color, ex, ms / 1000)
        if res is None:
            raise HTTPException(422, "Partie nicht auswertbar")
        return {"ex": res}

    @app.post("/engine/v1/human")
    async def e_human(request: Request):
        """Menschlichkeit einer Partie zählen (für die leise Prüfung der Nextcloud-App ohne eigenes Stockfish)."""
        key = auth(request)
        body = await request.json()
        uci = body.get("uci") or ""
        if not isinstance(uci, str) or len(uci) > 3000 or \
                not re.fullmatch(r"([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]?)*", uci):
            raise HTTPException(400, "Zugfolge ungültig")
        try:
            ms = max(50, min(1000, int(body.get("ms") or 120)))
        except (TypeError, ValueError):
            ms = 120
        count(key, "moves")
        res = await B.human_uci(uci.split(), ms / 1000)
        if res is None:
            raise HTTPException(422, "Partie nicht auswertbar")
        return res

    @app.post("/engine/v1/build")
    async def e_build(request: Request):
        key = auth(request)
        body = await request.json()
        site, name = body.get("site"), (body.get("name") or "").strip()
        if site not in ("lichess", "chesscom", "wm"):
            raise HTTPException(400, "Plattform fehlt")
        if not NAME_RE.match(name):
            raise HTTPException(400, "Ungültiger Spielername")
        # Weltmeister: Die Nextcloud schickt die Partien mit, sie hat sie schon.
        given = B.given_games(body.get("games"), name) if site == "wm" else None
        if site == "wm" and not given:
            raise HTTPException(400, "Partien fehlen")
        cleanup()
        with db() as c:
            r = c.execute("SELECT id,status FROM engine_jobs WHERE key_id=? AND site=? AND lower(name)=lower(?) "
                          "AND status IN ('queued','running')", (key["id"], site, name)).fetchone()
            if r:
                return {"job": r["id"], "status": r["status"]}
            n = c.execute("SELECT COUNT(*) FROM engine_jobs WHERE key_id=? AND status IN ('queued','running')", (key["id"],)).fetchone()[0]
            if n >= 2:
                raise HTTPException(429, "Höchstens 2 Bot-Baus gleichzeitig")
        count(key, "builds")
        jid = secrets.token_urlsafe(12)
        with db() as c:
            c.execute("INSERT INTO engine_jobs VALUES(?,?,?,?,?,?,?,?,?,?)",
                      (jid, key["id"], site, name, "queued", 0, "Wartet …", None, int(time.time()), int(time.time())))
        asyncio.create_task(build_job(jid, key, site, name, given))
        return {"job": jid, "status": "queued"}

    @app.get("/engine/v1/build/{jid}")
    async def e_job(jid: str, request: Request, ack: int = 0):
        """Status abfragen. Ist der Bau fertig, kommt das Ergebnis mit; mit ?ack=1 wird es danach gelöscht."""
        key = auth(request)
        with db() as c:
            r = c.execute("SELECT * FROM engine_jobs WHERE id=? AND key_id=?", (jid, key["id"])).fetchone()
            if not r:
                raise HTTPException(404, "Auftrag nicht gefunden (abgelaufen?)")
            out = {"job": jid, "site": r["site"], "name": r["name"], "status": r["status"], "progress": r["progress"], "msg": r["msg"]}
            if r["status"] == "ready":
                out.update(json.loads(r["result"]))
                if ack:
                    c.execute("DELETE FROM engine_jobs WHERE id=?", (jid,))
            elif r["status"] == "error" and ack:
                c.execute("DELETE FROM engine_jobs WHERE id=?", (jid,))
        return out
