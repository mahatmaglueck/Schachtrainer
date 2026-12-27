"""Schachtrainer – selbst gehosteter Server.

Aufgaben:
- Login über Authentik (OpenID Connect)
- Partien speichern (SQLite), je Benutzer getrennt
- Import von Lichess und Chess.com (öffentliche Schnittstellen)
- Vermittlung zum Claude-API mit Tageslimit und Protokoll der Token-Kosten
- Ausliefern der Trainer-Seite und der Stockfish-Dateien
"""
import json
import os
import re
import sqlite3
import time
from contextlib import contextmanager
from datetime import date

import io

import asyncio
import random

import chess
import chess.pgn

import bots as B
import tactics as T
import engine_api as E
import gm as G
import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.sessions import SessionMiddleware

# ---------------- Einstellungen ----------------
# Nextcloud-ExApp-Modus: AppAPI setzt APP_ID und APP_SECRET; dann übernimmt Nextcloud die Anmeldung
EXAPP = bool(os.environ.get("APP_ID") and os.environ.get("APP_SECRET"))
DB_PATH = (os.path.join(os.environ.get("APP_PERSISTENT_STORAGE", "/data"), "schach.db") if EXAPP
           else os.environ.get("DB_PATH", "/data/schach.db"))
# KI-Anbieter: "claude" (eigener API-Schlüssel), "nextcloud" (KI der Nextcloud, nur ExApp) oder "aus"
AI_PROVIDER = os.environ.get("AI_PROVIDER", "nextcloud" if EXAPP else "claude").lower()
STATIC = os.path.join(os.path.dirname(__file__), "static")
SECRET_KEY = os.environ.get("SECRET_KEY", "")
DEV_NO_AUTH = os.environ.get("DEV_NO_AUTH") == "1"
OIDC_URL = os.environ.get("OIDC_DISCOVERY_URL", "")
OIDC_ID = os.environ.get("OIDC_CLIENT_ID", "")
OIDC_SECRET = os.environ.get("OIDC_CLIENT_SECRET", "")
PUBLIC_URL = os.environ.get("PUBLIC_URL", "http://localhost:8000").rstrip("/")
ANTHROPIC_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
CLAUDE_MODEL = os.environ.get("CLAUDE_MODEL", "claude-sonnet-5-5")
CLAUDE_DAILY_LIMIT = int(os.environ.get("CLAUDE_DAILY_LIMIT", "100"))
CLAUDE_MAX_TOKENS = int(os.environ.get("CLAUDE_MAX_TOKENS", "600"))
CONTACT = os.environ.get("CONTACT", "admin@example.org")
LICHESS_URL = os.environ.get("LICHESS_URL", "https://lichess.org")
CHESSCOM_URL = os.environ.get("CHESSCOM_URL", "https://api.chess.com")
ANTHROPIC_URL = os.environ.get("ANTHROPIC_URL", "https://api.anthropic.com")
MAX_GAMES = int(os.environ.get("MAX_GAMES", "5000"))
UA = f"Schachtrainer (selbst gehostet; Kontakt: {CONTACT})"

if not SECRET_KEY:
    if DEV_NO_AUTH or EXAPP:
        SECRET_KEY = "dev-only"
    else:
        raise SystemExit("SECRET_KEY fehlt (siehe .env.example)")

app = FastAPI(title="Schachtrainer", docs_url=None, redoc_url=None)
if EXAPP:
    from nc_py_api import NextcloudApp
    from nc_py_api.ex_app import AppAPIAuthMiddleware, set_handlers

    def enabled_handler(enabled: bool, nc: NextcloudApp) -> str:
        """Die Engine hat keine eigene Oberfläche – sie rechnet für die App „Schachtrainer“."""
        return ""

    set_handlers(app, enabled_handler)
    app.add_middleware(AppAPIAuthMiddleware, disable_for=["engine/v1/*"])  # eigene Schlüssel-Prüfung
app.add_middleware(SessionMiddleware, secret_key=SECRET_KEY, same_site="lax",
                   https_only=PUBLIC_URL.startswith("https"), max_age=60 * 60 * 24 * 14)

oauth = None
if not DEV_NO_AUTH and not EXAPP:
    from authlib.integrations.starlette_client import OAuth
    oauth = OAuth()
    oauth.register("authentik", server_metadata_url=OIDC_URL, client_id=OIDC_ID,
                   client_secret=OIDC_SECRET,
                   client_kwargs={"scope": "openid profile email", "code_challenge_method": "S256",
                                  "token_endpoint_auth_method": os.environ.get("OIDC_AUTH_METHOD", "client_secret_post")})


# ---------------- Datenbank ----------------
@contextmanager
def db():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    try:
        yield con
        con.commit()
    finally:
        con.close()


def init_db():
    os.makedirs(os.path.dirname(DB_PATH) or ".", exist_ok=True)
    with db() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT, lichess TEXT, chesscom TEXT, created INTEGER);
        CREATE TABLE IF NOT EXISTS games(
          id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, source TEXT, ext_id TEXT,
          pgn TEXT NOT NULL, white TEXT, black TEXT, white_elo TEXT, black_elo TEXT, result TEXT,
          played_at INTEGER, time_control TEXT, opening TEXT, my_color TEXT,
          analysis TEXT, comments TEXT, puzzles TEXT, summary TEXT, thumb TEXT, created INTEGER,
          UNIQUE(user_id, ext_id));
        CREATE INDEX IF NOT EXISTS games_user ON games(user_id, played_at DESC);
        CREATE TABLE IF NOT EXISTS imports(user_id TEXT, source TEXT, last_ts INTEGER, PRIMARY KEY(user_id, source));
        CREATE TABLE IF NOT EXISTS usage(user_id TEXT, day TEXT, requests INTEGER, in_tokens INTEGER, out_tokens INTEGER,
          PRIMARY KEY(user_id, day));
        CREATE TABLE IF NOT EXISTS log(ts INTEGER, user_id TEXT, kind TEXT, text TEXT);
        CREATE TABLE IF NOT EXISTS bots(
          id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, site TEXT, name TEXT, status TEXT,
          progress INTEGER, msg TEXT, profile TEXT, book TEXT, created INTEGER, updated INTEGER,
          UNIQUE(user_id, site, name));
        CREATE TABLE IF NOT EXISTS user_chars(user_id TEXT PRIMARY KEY, data TEXT);
        CREATE TABLE IF NOT EXISTS puzzles(id TEXT PRIMARY KEY, fen TEXT, moves TEXT, rating INTEGER, themes TEXT);
        CREATE INDEX IF NOT EXISTS puzzles_rating ON puzzles(rating);
        CREATE TABLE IF NOT EXISTS puzzle_res(user_id TEXT, pid TEXT, ok INTEGER, help INTEGER, ts INTEGER, PRIMARY KEY(user_id, pid));
        CREATE TABLE IF NOT EXISTS tac(user_id TEXT PRIMARY KEY, rating REAL, n INTEGER);
        """)
        # Jobs, die beim Neustart liefen, sind abgebrochen
        c.execute("UPDATE bots SET status='error', msg='Unterbrochen (Server-Neustart) – bitte neu bauen' WHERE status IN ('queued','running')")


init_db()


def log(uid, kind, text):
    with db() as c:
        c.execute("INSERT INTO log VALUES(?,?,?,?)", (int(time.time()), uid, kind, text[:500]))
        c.execute("DELETE FROM log WHERE ts < ?", (int(time.time()) - 60 * 60 * 24 * 30,))


# ---------------- Login ----------------
def current_user(request: Request):
    if EXAPP:
        name = request.scope.get("username") or ""
        if not name:
            raise HTTPException(401, "nicht angemeldet")
        uid = "nc:" + name
        with db() as c:
            c.execute("INSERT INTO users(id,name,created) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name",
                      (uid, name, int(time.time())))
        return {"id": uid, "name": name}
    if DEV_NO_AUTH:
        uid, name = "dev", "Entwickler"
        with db() as c:
            c.execute("INSERT OR IGNORE INTO users(id,name,created) VALUES(?,?,?)", (uid, name, int(time.time())))
        return {"id": uid, "name": name}
    u = request.session.get("user")
    if not u:
        raise HTTPException(401, "nicht angemeldet")
    return u


@app.get("/login")
async def login(request: Request):
    if DEV_NO_AUTH:
        return RedirectResponse("/")
    return await oauth.authentik.authorize_redirect(request, PUBLIC_URL + "/auth/callback")


@app.get("/auth/callback")
async def auth_callback(request: Request):
    token = await oauth.authentik.authorize_access_token(request)
    info = token.get("userinfo") or {}
    uid = info.get("sub")
    if not uid:
        raise HTTPException(400, "Kein Benutzer von Authentik erhalten")
    name = info.get("preferred_username") or info.get("name") or "Spieler"
    with db() as c:
        c.execute("INSERT INTO users(id,name,created) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name",
                  (uid, name, int(time.time())))
    request.session["user"] = {"id": uid, "name": name}
    log(uid, "Login", "angemeldet")
    return RedirectResponse("/")


@app.get("/logout")
async def logout(request: Request):
    request.session.clear()
    return RedirectResponse("/")


# ---------------- Seite ----------------
@app.get("/")
async def index(request: Request):
    if EXAPP:
        return JSONResponse({"app": "Schachtrainer Engine", "api": "/engine/v1/info"})
    if not DEV_NO_AUTH and not EXAPP and not request.session.get("user"):
        return RedirectResponse("/login")
    return FileResponse(os.path.join(STATIC, "index.html"), headers={"Cache-Control": "no-cache"})


app.mount("/static", StaticFiles(directory=STATIC), name="static")


@app.get("/stockfish-19-lite-single.js")
async def sf_js():
    return FileResponse(os.path.join(STATIC, "stockfish-19-lite-single.js"), media_type="text/javascript")


@app.get("/stockfish-19-lite-single.wasm")
async def sf_wasm():
    return FileResponse(os.path.join(STATIC, "stockfish-19-lite-single.wasm"), media_type="application/wasm")


@app.get("/healthz")
async def health():
    return {"ok": True}


# ---------------- Konto ----------------
NAME_RE = re.compile(r"^[A-Za-z0-9_-]{2,30}$")


@app.get("/api/me")
async def me(request: Request):
    u = current_user(request)
    with db() as c:
        r = c.execute("SELECT name,lichess,chesscom FROM users WHERE id=?", (u["id"],)).fetchone()
        n = c.execute("SELECT COUNT(*) FROM games WHERE user_id=?", (u["id"],)).fetchone()[0]
        us = c.execute("SELECT requests,in_tokens,out_tokens FROM usage WHERE user_id=? AND day=?",
                       (u["id"], date.today().isoformat())).fetchone()
    return {"user": {"name": r["name"] if r else u["name"], "lichess": r["lichess"] if r else None,
                     "chesscom": r["chesscom"] if r else None},
            "games": n, "claude": {"enabled": ai_enabled(), "provider": AI_PROVIDER, "limit": CLAUDE_DAILY_LIMIT,
                                   "used": us["requests"] if us else 0,
                                   "tokens_in": us["in_tokens"] if us else 0, "tokens_out": us["out_tokens"] if us else 0}}


@app.put("/api/settings")
async def settings(request: Request):
    u = current_user(request)
    body = await request.json()
    vals = {}
    for k in ("lichess", "chesscom"):
        v = (body.get(k) or "").strip()
        if v and not NAME_RE.match(v):
            raise HTTPException(400, f"Ungültiger Benutzername für {k}")
        vals[k] = v or None
    with db() as c:
        c.execute("UPDATE users SET lichess=?, chesscom=? WHERE id=?", (vals["lichess"], vals["chesscom"], u["id"]))
    log(u["id"], "Konto", f"Benutzernamen gespeichert (Lichess: {vals['lichess'] or '–'}, Chess.com: {vals['chesscom'] or '–'})")
    return {"ok": True}


# ---------------- Partien ----------------
TAG_RE = re.compile(r'\[(\w+)\s+"([^"]*)"\]')


def pgn_tags(pgn):
    return {m.group(1): m.group(2) for m in TAG_RE.finditer(pgn)}


def my_color_for(uid, white, black):
    with db() as c:
        r = c.execute("SELECT lichess,chesscom,name FROM users WHERE id=?", (uid,)).fetchone()
    names = {(r[k] or "").lower() for k in ("lichess", "chesscom", "name") if r and r[k]}
    names.discard("")
    if white and white.lower() in names:
        return "w"
    if black and black.lower() in names:
        return "b"
    return None


def store_game(uid, source, ext_id, pgn, meta=None, my_color=None):
    if len(pgn) > 60000:
        raise HTTPException(400, "PGN zu lang")
    t = pgn_tags(pgn)
    meta = meta or {}
    # Feste Regel: nur regelkonforme Partien speichern; dabei Endstellung als Vorschaubild merken
    try:
        g = chess.pgn.read_game(io.StringIO(pgn))
        if g is None or g.errors or not list(g.mainline_moves()):
            raise ValueError("keine gültigen Züge")
        thumb = g.end().board().fen()
    except Exception:
        raise HTTPException(400, "Das PGN enthält keine gültige Partie.")
    white = meta.get("white") or t.get("White")
    black = meta.get("black") or t.get("Black")
    played = meta.get("played_at")
    if not played:
        d = (t.get("UTCDate") or t.get("Date") or "").replace(".", "-")
        try:
            played = int(time.mktime(time.strptime(d[:10], "%Y-%m-%d")))
        except ValueError:
            played = int(time.time())
    row = dict(user_id=uid, source=source, ext_id=ext_id, pgn=pgn, white=white, black=black,
               white_elo=meta.get("white_elo") or t.get("WhiteElo"), black_elo=meta.get("black_elo") or t.get("BlackElo"),
               result=meta.get("result") or t.get("Result"), played_at=played,
               time_control=meta.get("time_control") or t.get("TimeControl"),
               opening=meta.get("opening") or t.get("Opening"), thumb=thumb,
               my_color=my_color or my_color_for(uid, white, black), created=int(time.time()))
    with db() as c:
        n = c.execute("SELECT COUNT(*) FROM games WHERE user_id=?", (uid,)).fetchone()[0]
        if n >= MAX_GAMES:
            raise HTTPException(409, f"Speicher voll ({MAX_GAMES} Partien). Bitte alte Partien löschen.")
        cols = ",".join(row)
        cur = c.execute(f"INSERT OR IGNORE INTO games({cols}) VALUES({','.join('?' * len(row))})", tuple(row.values()))
        if cur.rowcount == 0:
            gid = c.execute("SELECT id FROM games WHERE user_id=? AND ext_id=?", (uid, ext_id)).fetchone()[0]
            return gid, False
        return cur.lastrowid, True


LIST_COLS = "id,source,white,black,white_elo,black_elo,result,played_at,time_control,opening,my_color,summary,thumb"


@app.get("/api/games")
async def list_games(request: Request, offset: int = 0, limit: int = 30, source: str = ""):
    u = current_user(request)
    limit = max(1, min(limit, 100))
    q, args = f"SELECT {LIST_COLS} FROM games WHERE user_id=?", [u["id"]]
    if source in ("lichess", "chesscom", "pgn", "trainer"):
        q += " AND source=?"
        args.append(source)
    with db() as c:
        total = c.execute(q.replace(LIST_COLS, "COUNT(*)"), args).fetchone()[0]
        rows = c.execute(q + " ORDER BY played_at DESC, id DESC LIMIT ? OFFSET ?", args + [limit, offset]).fetchall()
    out = []
    for r in rows:
        d = dict(r)
        d["summary"] = json.loads(d["summary"]) if d["summary"] else None
        out.append(d)
    return {"total": total, "games": out}


@app.post("/api/games")
async def add_game(request: Request):
    u = current_user(request)
    body = await request.json()
    pgn = (body.get("pgn") or "").strip()
    if not pgn:
        raise HTTPException(400, "PGN fehlt")
    source = body.get("source") if body.get("source") in ("pgn", "trainer") else "pgn"
    my = body.get("my_color") if body.get("my_color") in ("w", "b") else None
    import hashlib
    ext = "h:" + hashlib.sha1(re.sub(r"\s+", " ", pgn).encode()).hexdigest()[:20]
    gid, new = store_game(u["id"], source, ext, pgn, my_color=my)
    log(u["id"], "Partie", f"{'gespeichert' if new else 'war schon vorhanden'} ({source})")
    return {"id": gid, "new": new}


@app.post("/api/games/bulk")
async def add_games_bulk(request: Request):
    """Mehrere Partien aus einer PGN-Datei. Ungültige, leere und zu kurze Partien werden übersprungen."""
    u = current_user(request)
    raw = await request.body()
    if len(raw) > 5_000_000:
        raise HTTPException(413, "Datei zu groß (max. 5 MB)")
    text = (json.loads(raw).get("pgn") or "")
    import hashlib
    f = io.StringIO(text)
    new = dup = skipped = 0
    for _ in range(1000):
        try:
            g = chess.pgn.read_game(f)
        except Exception:
            skipped += 1
            continue
        if g is None:
            break
        moves = list(g.mainline_moves())
        if g.errors or len(moves) < 4:
            skipped += 1
            continue
        pgn = str(g)
        ext = "h:" + hashlib.sha1(" ".join(m.uci() for m in moves).encode() + (g.headers.get("White", "") + g.headers.get("Black", "") + g.headers.get("Date", "")).encode()).hexdigest()[:20]
        try:
            _, isnew = store_game(u["id"], "pgn", ext, pgn)
        except HTTPException as e:
            if e.status_code == 409:
                raise
            skipped += 1
            continue
        if isnew:
            new += 1
        else:
            dup += 1
    log(u["id"], "Import", f"Datei: {new} neu, {dup} doppelt, {skipped} übersprungen")
    return {"new": new, "dup": dup, "skipped": skipped}


@app.get("/api/games/{gid}")
async def get_game(gid: int, request: Request):
    u = current_user(request)
    with db() as c:
        r = c.execute("SELECT * FROM games WHERE id=? AND user_id=?", (gid, u["id"])).fetchone()
    if not r:
        raise HTTPException(404, "Partie nicht gefunden")
    d = dict(r)
    for k in ("analysis", "comments", "puzzles", "summary"):
        d[k] = json.loads(d[k]) if d[k] else None
    return d


@app.put("/api/games/{gid}")
async def save_game(gid: int, request: Request):
    u = current_user(request)
    raw = await request.body()
    if len(raw) > 2_000_000:
        raise HTTPException(413, "Daten zu groß")
    body = json.loads(raw)
    sets, args = [], []
    for k in ("analysis", "comments", "puzzles", "summary"):
        if k in body:
            sets.append(f"{k}=?")
            args.append(json.dumps(body[k], ensure_ascii=False))
    if body.get("my_color") in ("w", "b"):
        sets.append("my_color=?")
        args.append(body["my_color"])
    if isinstance(body.get("thumb"), str) and len(body["thumb"]) < 120:
        sets.append("thumb=?")
        args.append(body["thumb"])
    if not sets:
        return {"ok": True}
    with db() as c:
        cur = c.execute(f"UPDATE games SET {','.join(sets)} WHERE id=? AND user_id=?", args + [gid, u["id"]])
    if cur.rowcount == 0:
        raise HTTPException(404, "Partie nicht gefunden")
    return {"ok": True}


@app.delete("/api/games/{gid}")
async def delete_game(gid: int, request: Request):
    u = current_user(request)
    with db() as c:
        c.execute("DELETE FROM games WHERE id=? AND user_id=?", (gid, u["id"]))
    log(u["id"], "Partie", f"gelöscht (#{gid})")
    return {"ok": True}


@app.get("/api/export.pgn")
async def export_pgn(request: Request):
    u = current_user(request)
    with db() as c:
        rows = c.execute("SELECT pgn FROM games WHERE user_id=? ORDER BY played_at", (u["id"],)).fetchall()
    from fastapi.responses import PlainTextResponse
    return PlainTextResponse("\n\n".join(r[0].strip() for r in rows) + "\n",
                             headers={"Content-Disposition": "attachment; filename=meine-partien.pgn"})


# ---------------- Import ----------------
def last_ts(uid, src):
    with db() as c:
        r = c.execute("SELECT last_ts FROM imports WHERE user_id=? AND source=?", (uid, src)).fetchone()
    return r[0] if r else 0


def set_last_ts(uid, src, ts):
    with db() as c:
        c.execute("INSERT INTO imports VALUES(?,?,?) ON CONFLICT(user_id,source) DO UPDATE SET last_ts=excluded.last_ts",
                  (uid, src, ts))


RESULT = {"white": "1-0", "black": "0-1"}


async def import_lichess(uid, name, client):
    since = last_ts(uid, "lichess")
    params = {"max": 200, "pgnInJson": "true", "opening": "true", "clocks": "false", "evals": "false", "sort": "dateAsc"}
    if since:
        params["since"] = since + 1
    else:
        params.pop("sort")  # erster Import: die neuesten 200
    r = await client.get(f"{LICHESS_URL}/api/games/user/{name}", params=params,
                         headers={"Accept": "application/x-ndjson", "User-Agent": UA}, timeout=60)
    if r.status_code == 404:
        raise HTTPException(404, f"Lichess-Benutzer „{name}“ nicht gefunden")
    r.raise_for_status()
    new, newest = 0, since
    for line in r.text.splitlines():
        if not line.strip():
            continue
        g = json.loads(line)
        if g.get("variant", "standard") not in ("standard", "fromPosition") or not g.get("pgn"):
            continue
        pw, pb = g["players"].get("white", {}), g["players"].get("black", {})
        meta = {"white": (pw.get("user") or {}).get("name") or "Computer", "black": (pb.get("user") or {}).get("name") or "Computer",
                "white_elo": str(pw.get("rating") or ""), "black_elo": str(pb.get("rating") or ""),
                "result": RESULT.get(g.get("winner"), "1/2-1/2" if g.get("status") in ("draw", "stalemate") else "*"),
                "played_at": int(g.get("createdAt", 0) / 1000), "time_control": g.get("speed"),
                "opening": (g.get("opening") or {}).get("name")}
        try:
            _, isnew = store_game(uid, "lichess", "li:" + g["id"], g["pgn"], meta)
        except HTTPException as e:
            if e.status_code == 409:
                raise
            continue
        new += isnew
        newest = max(newest, int(g.get("lastMoveAt", g.get("createdAt", 0))))
    if newest:
        set_last_ts(uid, "lichess", newest)
    return new


async def import_chesscom(uid, name, client):
    since = last_ts(uid, "chesscom")
    h = {"User-Agent": UA}
    r = await client.get(f"{CHESSCOM_URL}/pub/player/{name.lower()}/games/archives", headers=h, timeout=30)
    if r.status_code == 404:
        raise HTTPException(404, f"Chess.com-Benutzer „{name}“ nicht gefunden")
    r.raise_for_status()
    months = list(reversed(r.json().get("archives", [])))  # neueste zuerst
    new, newest, seen = 0, since, 0
    for url in months:
        if since:
            y, m = map(int, url.rstrip("/").split("/")[-2:])
            if (y, m) < tuple(time.gmtime(since)[:2]):
                break
        mr = await client.get(url, headers=h, timeout=30)
        mr.raise_for_status()
        games = sorted(mr.json().get("games", []), key=lambda g: g.get("end_time", 0), reverse=True)
        for g in games:
            if g.get("rules", "chess") != "chess" or not g.get("pgn"):
                continue
            if since and g.get("end_time", 0) <= since:
                continue
            w, b = g.get("white", {}), g.get("black", {})
            res = "1-0" if w.get("result") == "win" else "0-1" if b.get("result") == "win" else "1/2-1/2"
            op = None
            mo = re.search(r'\[ECOUrl "[^"]*/openings/([^"]+)"\]', g["pgn"])
            if mo:
                op = mo.group(1).replace("-", " ")
            meta = {"white": w.get("username"), "black": b.get("username"), "white_elo": str(w.get("rating") or ""),
                    "black_elo": str(b.get("rating") or ""), "result": res, "played_at": g.get("end_time"),
                    "time_control": g.get("time_class"), "opening": op}
            try:
                _, isnew = store_game(uid, "chesscom", "cc:" + g.get("url", g.get("uuid", "")), g["pgn"], meta)
            except HTTPException as e:
                if e.status_code == 409:
                    raise
                continue
            new += isnew
            seen += 1
            newest = max(newest, g.get("end_time", 0))
        if not since and seen >= 200:
            break
    if newest:
        set_last_ts(uid, "chesscom", newest)
    return new


@app.post("/api/import")
async def do_import(request: Request):
    u = current_user(request)
    with db() as c:
        r = c.execute("SELECT lichess,chesscom FROM users WHERE id=?", (u["id"],)).fetchone()
    if not r or not (r["lichess"] or r["chesscom"]):
        raise HTTPException(400, "Bitte zuerst Lichess- oder Chess.com-Namen eintragen.")
    res, errors = {}, {}
    async with httpx.AsyncClient(follow_redirects=True) as client:
        for src, fn, name in (("lichess", import_lichess, r["lichess"]), ("chesscom", import_chesscom, r["chesscom"])):
            if not name:
                continue
            t0 = time.time()
            try:
                res[src] = await fn(u["id"], name, client)
                log(u["id"], "Import", f"{src}: {res[src]} neue Partien in {time.time() - t0:.1f} s")
            except HTTPException as e:
                errors[src] = e.detail
            except Exception as e:  # Netz, Zeitüberschreitung, Geoblocking …
                errors[src] = f"nicht erreichbar ({type(e).__name__})"
                log(u["id"], "Import", f"{src}: Fehler {type(e).__name__}: {e}")
    return {"new": res, "errors": errors}


@app.get("/api/log")
async def get_log(request: Request):
    u = current_user(request)
    with db() as c:
        rows = c.execute("SELECT ts,kind,text FROM log WHERE user_id=? ORDER BY ts DESC LIMIT 100", (u["id"],)).fetchall()
    return [dict(r) for r in rows]


# ---------------- Claude ----------------
@app.post("/api/claude")
async def claude(request: Request):
    u = current_user(request)
    if AI_PROVIDER == "nextcloud" and EXAPP:
        return await nextcloud_ai(request, u)
    if AI_PROVIDER == "aus" or not ANTHROPIC_KEY:
        return JSONResponse({"code": "not_granted", "message": "Keine KI eingerichtet"}, 503)
    raw = await request.body()
    if len(raw) > 60000:
        return JSONResponse({"code": "too_large", "message": "Anfrage zu groß"}, 413)
    body = json.loads(raw)
    msgs = body.get("messages")
    if not isinstance(msgs, list) or not 1 <= len(msgs) <= 30:
        return JSONResponse({"code": "bad_request", "message": "messages fehlt"}, 400)
    tools = body.get("tools") or []
    if len(tools) > 3:
        return JSONResponse({"code": "bad_request", "message": "zu viele Tools"}, 400)
    day = date.today().isoformat()
    with db() as c:
        r = c.execute("SELECT requests FROM usage WHERE user_id=? AND day=?", (u["id"], day)).fetchone()
    if r and r[0] >= CLAUDE_DAILY_LIMIT:
        return JSONResponse({"code": "rate_limited", "message": f"Tageslimit von {CLAUDE_DAILY_LIMIT} Anfragen erreicht"}, 429)
    payload = {"model": CLAUDE_MODEL, "max_tokens": min(int(body.get("max_tokens") or CLAUDE_MAX_TOKENS), CLAUDE_MAX_TOKENS),
               "messages": msgs}
    if tools:
        payload["tools"] = [{"name": t["name"], "description": t.get("description", "")[:1000],
                             "input_schema": t.get("input_schema") or {"type": "object"}} for t in tools]
    if isinstance(body.get("system"), str):
        payload["system"] = body["system"][:4000]
    t0 = time.time()
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(f"{ANTHROPIC_URL}/v1/messages", json=payload, timeout=60,
                                     headers={"x-api-key": ANTHROPIC_KEY, "anthropic-version": "2023-06-01"})
    except Exception as e:
        log(u["id"], "Claude", f"nicht erreichbar: {type(e).__name__}")
        return JSONResponse({"code": "unavailable", "message": "Claude nicht erreichbar"}, 502)
    data = resp.json()
    if resp.status_code != 200:
        log(u["id"], "Claude", f"Fehler {resp.status_code}: {str(data)[:200]}")
        code = "rate_limited" if resp.status_code == 429 else "unavailable"
        return JSONResponse({"code": code, "message": "Claude-Fehler"}, 502)
    us = data.get("usage", {})
    with db() as c:
        c.execute("""INSERT INTO usage VALUES(?,?,1,?,?) ON CONFLICT(user_id,day) DO UPDATE SET
                     requests=requests+1, in_tokens=in_tokens+excluded.in_tokens, out_tokens=out_tokens+excluded.out_tokens""",
                  (u["id"], day, us.get("input_tokens", 0), us.get("output_tokens", 0)))
    log(u["id"], "Claude", f"{time.time() - t0:.1f} s · {us.get('input_tokens', 0)} Token rein · {us.get('output_tokens', 0)} Token raus")
    return {"content": data.get("content", []), "stop_reason": data.get("stop_reason"), "usage": us,
            "model": data.get("model")}


# ---------------- Gegner-Bots ----------------
BOT_JOBS = asyncio.Semaphore(1)  # ein Bot-Bau gleichzeitig (CPU schonen)
BOT_CACHE = {}
NAME_RE = re.compile(r"^[A-Za-z0-9_-]{2,30}$")
BOT_LIST_COLS = "id,site,name,status,progress,msg,profile,created,updated"


def bot_update(bid, **kw):
    kw["updated"] = int(time.time())
    with db() as c:
        c.execute(f"UPDATE bots SET {','.join(k + '=?' for k in kw)} WHERE id=?", tuple(kw.values()) + (bid,))


async def bot_job(bid, uid, site, name):
    def progress(p, m):
        bot_update(bid, progress=int(p), msg=m)
    async with BOT_JOBS:
        bot_update(bid, status="running", progress=1, msg="Lade Partien …")
        t0 = time.time()
        try:
            async with httpx.AsyncClient() as client:
                if site == "lichess":
                    games = await B.fetch_lichess(client, LICHESS_URL, UA, name, progress)
                else:
                    games = await B.fetch_chesscom(client, CHESSCOM_URL, UA, name, progress)
            profile, book = await B.build_profile(games, progress)
            bot_update(bid, status="ready", progress=100, msg="fertig", profile=json.dumps(profile, ensure_ascii=False),
                       book=json.dumps(book))
            BOT_CACHE.pop(bid, None)
            log(uid, "Bot", f"{name} ({site}) gebaut · {profile['games']} Partien · {profile['analysis']['analysed']} analysiert · {time.time() - t0:.0f} s")
        except ValueError as e:
            bot_update(bid, status="error", msg=str(e))
        except httpx.HTTPError as e:
            bot_update(bid, status="error", msg=f"{'Lichess' if site == 'lichess' else 'Chess.com'} nicht erreichbar ({type(e).__name__})")
        except Exception as e:  # Fail-closed: Fehler sichtbar machen, nichts halb Fertiges speichern
            bot_update(bid, status="error", msg=f"Fehler beim Bauen: {type(e).__name__}")
            log(uid, "Bot", f"{name}: Fehler {type(e).__name__}: {str(e)[:200]}")


def bot_row(r):
    d = dict(r)
    d["profile"] = json.loads(d["profile"]) if d["profile"] else None
    return d


@app.get("/api/bots")
async def list_bots(request: Request):
    u = current_user(request)
    with db() as c:
        rows = c.execute(f"SELECT {BOT_LIST_COLS} FROM bots WHERE user_id=? ORDER BY created DESC", (u["id"],)).fetchall()
    return {"bots": [bot_row(r) for r in rows], "engines": B.engines_status()}


@app.post("/api/bots")
async def create_bot(request: Request):
    u = current_user(request)
    body = await request.json()
    site, name = body.get("site"), (body.get("name") or "").strip()
    if site not in ("lichess", "chesscom"):
        raise HTTPException(400, "Plattform fehlt")
    if not NAME_RE.match(name):
        raise HTTPException(400, "Ungültiger Spielername")
    with db() as c:
        n = c.execute("SELECT COUNT(*) FROM bots WHERE user_id=?", (u["id"],)).fetchone()[0]
        r = c.execute("SELECT id,status FROM bots WHERE user_id=? AND site=? AND lower(name)=lower(?)", (u["id"], site, name)).fetchone()
        if r and r["status"] in ("queued", "running"):
            return {"id": r["id"], "status": r["status"]}
        if not r and n >= 30:
            raise HTTPException(409, "Höchstens 30 Bots – bitte erst einen löschen.")
        if r:
            bid = r["id"]
            c.execute("UPDATE bots SET status='queued',progress=0,msg='Wartet …',updated=? WHERE id=?", (int(time.time()), bid))
        else:
            bid = c.execute("INSERT INTO bots(user_id,site,name,status,progress,msg,created,updated) VALUES(?,?,?,?,?,?,?,?)",
                            (u["id"], site, name, "queued", 0, "Wartet …", int(time.time()), int(time.time()))).lastrowid
    asyncio.create_task(bot_job(bid, u["id"], site, name))
    log(u["id"], "Bot", f"Bau gestartet: {name} ({site})")
    return {"id": bid, "status": "queued"}


@app.delete("/api/bots/{bid}")
async def delete_bot(bid: int, request: Request):
    u = current_user(request)
    with db() as c:
        c.execute("DELETE FROM bots WHERE id=? AND user_id=? AND status NOT IN ('queued','running')", (bid, u["id"]))
    BOT_CACHE.pop(bid, None)
    return {"ok": True}


def load_bot(uid, bid):
    if bid in BOT_CACHE and BOT_CACHE[bid][0] == uid:
        return BOT_CACHE[bid][1], BOT_CACHE[bid][2]
    with db() as c:
        r = c.execute("SELECT profile,book FROM bots WHERE id=? AND user_id=? AND status='ready'", (bid, uid)).fetchone()
    if not r:
        raise HTTPException(404, "Bot nicht gefunden")
    prof, book = json.loads(r["profile"]), json.loads(r["book"] or "{}")
    if len(BOT_CACHE) > 20:
        BOT_CACHE.clear()
    BOT_CACHE[bid] = (uid, prof, book)
    return prof, book


@app.get("/api/bots/{bid}/prep")
async def bot_prep(bid: int, request: Request):
    u = current_user(request)
    prof, book = load_bot(u["id"], bid)
    if "me" not in book:  # älteres Format: nur seine Züge
        book = {"me": book, "opp": {}}
    return {"profile": prof, "book": book}


# Eigene/bearbeitete Charaktere (Name, Elo, Sprüche …) je Benutzer
@app.get("/api/chars")
async def get_chars(request: Request):
    u = current_user(request)
    with db() as c:
        r = c.execute("SELECT data FROM user_chars WHERE user_id=?", (u["id"],)).fetchone()
    return json.loads(r["data"]) if r else {}


@app.put("/api/chars")
async def put_chars(request: Request):
    u = current_user(request)
    raw = await request.body()
    if len(raw) > 300_000:
        raise HTTPException(413, "Zu viele Daten")
    data = json.loads(raw)
    if not isinstance(data, dict) or len(data) > 80:
        raise HTTPException(400, "Ungültige Daten")
    with db() as c:
        c.execute("INSERT INTO user_chars VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data",
                  (u["id"], json.dumps(data, ensure_ascii=False)))
    return {"ok": True}


@app.post("/api/play/move")
async def play_move(request: Request):
    u = current_user(request)
    body = await request.json()
    moves = body.get("moves") or []
    if not isinstance(moves, list) or len(moves) > 600 or not all(isinstance(m, str) and len(m) <= 5 for m in moves):
        raise HTTPException(400, "Züge ungültig")
    try:
        b = chess.Board()
        for m in moves:
            b.push_uci(m)
    except ValueError:
        raise HTTPException(400, "Unzulässiger Zug in der Folge")
    prof, book = None, None
    if body.get("bot"):
        prof, book = load_bot(u["id"], int(body["bot"]))
        elo = int(body.get("elo") or prof.get("elo") or 1500)
        elo = max(400, min(3000, elo))
    else:
        elo = max(400, min(3000, int(body.get("elo") or 1500)))
    t0 = time.time()
    uci, src, note = await B.choose_move(None, moves, elo, book, prof)
    if uci is None:
        raise HTTPException(409, "Partie ist beendet")
    return {"uci": uci, "src": src, "note": note, "ms": int((time.time() - t0) * 1000)}


G.setup(app, "/api", current_user)
E.setup(app, db, log, {"LICHESS_URL": LICHESS_URL, "CHESSCOM_URL": CHESSCOM_URL, "UA": UA, "BOT_JOBS": BOT_JOBS, "EXAPP": EXAPP})


@app.get("/api/engines")
async def engines(request: Request):
    current_user(request)
    return B.engines_status()


# ---------------- Taktik (Lichess-Puzzles) ----------------
TAC_JOB = {"running": False, "progress": 0, "msg": "", "error": None}


async def tactics_job():
    TAC_JOB.update(running=True, progress=0, msg="Lade Puzzle-Datenbank von Lichess …", error=None)
    tmp = os.path.join(os.path.dirname(DB_PATH) or ".", "puzzles.csv.zst.part")
    try:
        async with httpx.AsyncClient(follow_redirects=True) as client:
            async with client.stream("GET", T.PUZZLE_URL, headers={"User-Agent": UA}, timeout=None) as r:
                r.raise_for_status()
                total = int(r.headers.get("content-length") or 0)
                got = 0
                with open(tmp, "wb") as f:
                    async for chunk in r.aiter_bytes(1 << 20):
                        f.write(chunk)
                        got += len(chunk)
                        if total:
                            TAC_JOB.update(progress=int(got / total * 50), msg=f"Lade … {got >> 20} von {total >> 20} MB")
        def prog(p, m):
            TAC_JOB.update(progress=50 + p // 2, msg=m)
        rows, n = await asyncio.to_thread(T.load_from_file, tmp, prog)
        with db() as c:
            c.execute("DELETE FROM puzzles")
            c.executemany("INSERT OR REPLACE INTO puzzles VALUES(?,?,?,?,?)", rows)
        TAC_JOB.update(progress=100, msg=f"{len(rows)} Aufgaben bereit (aus {n // 1000}k ausgewählt)")
    except Exception as e:
        TAC_JOB.update(error=f"{type(e).__name__}: {str(e)[:150]}", msg="Laden fehlgeschlagen")
    finally:
        TAC_JOB["running"] = False
        try:
            os.remove(tmp)
        except OSError:
            pass


def tac_rating(uid):
    with db() as c:
        r = c.execute("SELECT rating,n FROM tac WHERE user_id=?", (uid,)).fetchone()
    return (r["rating"], r["n"]) if r else (1200.0, 0)


@app.get("/api/tactics/status")
async def tactics_status(request: Request):
    u = current_user(request)
    with db() as c:
        cnt = c.execute("SELECT COUNT(*) FROM puzzles").fetchone()[0]
        res = c.execute("SELECT COUNT(*), SUM(ok AND NOT help), SUM(ok AND help) FROM puzzle_res WHERE user_id=?", (u["id"],)).fetchone()
    rating, n = tac_rating(u["id"])
    return {"count": cnt, "job": TAC_JOB, "themes": T.THEMES, "levels": list(T.LEVELS),
            "me": {"rating": round(rating), "n": res[0] or 0, "ok": res[1] or 0, "help": res[2] or 0}}


@app.post("/api/tactics/load")
async def tactics_load(request: Request):
    u = current_user(request)
    if not TAC_JOB["running"]:
        asyncio.create_task(tactics_job())
        log(u["id"], "Taktik", "Puzzle-Datenbank wird geladen")
    return {"ok": True}


@app.get("/api/tactics/next")
async def tactics_next(request: Request, theme: str = "", level: str = "auto", moves: int = 0):
    u = current_user(request)
    if moves and moves not in T.LENGTHS:
        raise HTTPException(400, "Unbekannte Zugzahl")
    rating, _ = tac_rating(u["id"])
    if level in T.LEVELS:
        lo, hi = T.LEVELS[level]
    else:
        lo, hi = rating - 150, rating + 150
    q = "SELECT p.* FROM puzzles p LEFT JOIN puzzle_res r ON r.pid=p.id AND r.user_id=? WHERE r.pid IS NULL AND p.rating BETWEEN ? AND ?"
    args = [u["id"], lo, hi]
    if moves:  # genau so viele eigene Züge
        q += " AND LENGTH(p.moves)-LENGTH(REPLACE(p.moves,' ',''))=?"
        args.append(2 * moves - 1)
    if theme:
        if theme not in T.THEMES:
            raise HTTPException(400, "Unbekanntes Thema")
        q += " AND (' '||p.themes||' ') LIKE ?"
        args.append(f"% {theme} %")
    with db() as c:
        r = c.execute(q + " ORDER BY RANDOM() LIMIT 1", args).fetchone()
        if not r and level not in T.LEVELS:  # Spanne erweitern
            args[1], args[2] = lo - 400, hi + 400
            r = c.execute(q + " ORDER BY RANDOM() LIMIT 1", args).fetchone()
        if not r and moves:  # seltene Zugzahl: die nächste an der eigenen Wertung
            args[1], args[2] = 0, 4000
            r = c.execute(q + " ORDER BY ABS(p.rating-?) LIMIT 1", args + [rating]).fetchone()
    if not r:
        raise HTTPException(404, "Keine passende Aufgabe mehr – anderes Thema oder andere Stufe wählen.")
    d = dict(r)
    d["themes_de"] = [T.THEMES[t] for t in d["themes"].split() if t in T.THEMES]
    return d


@app.post("/api/tactics/result")
async def tactics_result(request: Request):
    u = current_user(request)
    body = await request.json()
    pid, ok, helped = str(body.get("id", ""))[:12], bool(body.get("ok")), bool(body.get("help"))
    with db() as c:
        r = c.execute("SELECT rating FROM puzzles WHERE id=?", (pid,)).fetchone()
        if not r:
            raise HTTPException(404, "Aufgabe unbekannt")
        if c.execute("SELECT 1 FROM puzzle_res WHERE user_id=? AND pid=?", (u["id"], pid)).fetchone():
            rating, n = tac_rating(u["id"])
            return {"rating": round(rating), "delta": 0}
        rating, n = tac_rating(u["id"])
        score = T.score(ok, helped, body.get("outcome"), bool(body.get("miss")))
        exp = 1 / (1 + 10 ** ((r["rating"] - rating) / 400))
        k = 40 if n < 30 else 20
        new = max(400.0, rating + k * (score - exp))
        c.execute("INSERT INTO puzzle_res VALUES(?,?,?,?,?)", (u["id"], pid, int(ok), int(helped), int(time.time())))
        c.execute("INSERT INTO tac VALUES(?,?,1) ON CONFLICT(user_id) DO UPDATE SET rating=excluded.rating, n=n+1", (u["id"], new))
    return {"rating": round(new), "delta": round(new - rating)}


# ---------------- KI über Nextcloud (TaskProcessing) ----------------
def ai_enabled():
    if AI_PROVIDER == "nextcloud":
        return EXAPP
    return AI_PROVIDER == "claude" and bool(ANTHROPIC_KEY)


def _flatten(msgs, system):
    """Anthropic-Nachrichten → ein Text-Prompt (die Nextcloud-KI hat keine Werkzeuge; Stockfish-Daten stehen im Kontext)."""
    parts = [system] if system else []
    for m in msgs:
        c = m.get("content")
        if isinstance(c, list):
            txt = []
            for b in c:
                if b.get("type") == "text":
                    txt.append(b.get("text", ""))
                elif b.get("type") == "tool_result":
                    v = b.get("content")
                    txt.append("Engine-Ergebnis: " + (v if isinstance(v, str) else json.dumps(v, ensure_ascii=False))[:1500])
            c = "\n".join(txt)
        parts.append(("Schüler: " if m.get("role") == "user" else "Trainer: ") + str(c)[:6000])
    parts.append("Trainer:")
    return "\n\n".join(parts)


# Sprachen der App, wie AILN in src/app/01-sprachen.js
AI_LANGS = {"en": "Englisch", "es": "Spanisch", "fr": "Französisch", "pt": "Portugiesisch (Brasilien)", "zh": "Chinesisch", "ru": "Russisch",
            "nl": "Niederländisch", "it": "Italienisch", "pl": "Polnisch", "ja": "Japanisch"}


async def nextcloud_ai(request: Request, u):
    from nc_py_api import AsyncNextcloudApp
    body = json.loads(await request.body())
    msgs = body.get("messages") or []
    if not isinstance(msgs, list) or not 1 <= len(msgs) <= 30:
        return JSONResponse({"code": "bad_request", "message": "messages fehlt"}, 400)
    prompt = _flatten(msgs, body.get("system") if isinstance(body.get("system"), str) else "")
    prompt = f"Antworte auf {AI_LANGS.get(str(body.get('lang')), 'Deutsch')}, kurz und ohne Züge zu erfinden. Nenne nur Züge, die im Kontext stehen.\n\n" + prompt[-12000:]
    t0 = time.time()
    try:
        nc = AsyncNextcloudApp()
        await nc.set_user(u["name"])
        r = await nc.ocs("POST", "/ocs/v2.php/taskprocessing/schedule",
                         json={"type": "core:text2text", "appId": os.environ.get("APP_ID", "schachtrainer"),
                               "input": {"input": prompt}, "customId": "schachtrainer"})
        tid = r["task"]["id"]
        for _ in range(120):  # bis zu 2 Minuten
            await asyncio.sleep(1)
            t = (await nc.ocs("GET", f"/ocs/v2.php/taskprocessing/task/{tid}"))["task"]
            st = t.get("status")
            if st == "STATUS_SUCCESSFUL":
                out = (t.get("output") or {}).get("output", "")
                log(u["id"], "KI", f"Nextcloud-KI · {time.time() - t0:.1f} s")
                return {"content": [{"type": "text", "text": out}], "stop_reason": "end_turn", "usage": {}, "model": "nextcloud"}
            if st in ("STATUS_FAILED", "STATUS_CANCELLED"):
                break
    except Exception as e:
        log(u["id"], "KI", f"Nextcloud-KI Fehler: {type(e).__name__}: {str(e)[:150]}")
    return JSONResponse({"code": "unavailable", "message": "Nextcloud-KI nicht verfügbar (ist ein KI-Anbieter eingerichtet?)"}, 502)
