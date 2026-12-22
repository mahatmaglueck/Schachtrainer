"""Großmeisterpartien: Spieler aus der FIDE-Liste, Partien aus den Turnierübertragungen von Lichess.

Quellen: https://ratings.fide.com (Spielerliste) und https://database.lichess.org/#broadcasts (CC BY-SA 4.0).
Gespeichert werden nur Partien, in denen beide Spieler eine FIDE-Nummer haben und mindestens einer Großmeister ist.
Laden läuft als eigener Prozess (python3 gm.py), damit Züge und Gegnerbau nicht warten. Ein Abbruch schadet nicht:
Fertige Monate sind vermerkt, der nächste Lauf macht dort weiter.
"""
import asyncio
import fcntl
import io
import json
import os
import re
import sqlite3
import sys
import time
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
import zlib

FIDE_URL = os.environ.get("FIDE_URL", "https://ratings.fide.com/download/players_list_xml.zip")
LIST_URL = os.environ.get("BROADCAST_LIST_URL", "https://database.lichess.org/broadcast/list.txt")
GM_DB = os.environ.get("GM_DB", os.path.join(os.path.dirname(os.environ.get("DB_PATH", "/data/schach.db")) or ".", "gm.db"))
UA = "Schachtrainer-Engine (https://github.com/mahatmaglueck/Schachtrainer)"
WEEK = 7 * 86400
PAGE = 30
SOURCE = {"players": "FIDE", "games": "Lichess Broadcasts", "license": "CC BY-SA 4.0",
          "url": "https://database.lichess.org/#broadcasts"}

SCHEMA = """
CREATE TABLE IF NOT EXISTS gm_players(id INTEGER PRIMARY KEY, name TEXT, fold TEXT, fed TEXT, std INTEGER, rapid INTEGER,
    blitz INTEGER, born INTEGER, inactive INTEGER);
CREATE TABLE IF NOT EXISTS gm_games(id TEXT PRIMARY KEY, white INTEGER, black INTEGER, wn TEXT, bn TEXT, we INTEGER, be INTEGER,
    result TEXT, date TEXT, event TEXT, eco TEXT, opening TEXT, speed TEXT, plies INTEGER, url TEXT, evals INTEGER, data BLOB);
CREATE INDEX IF NOT EXISTS gm_white ON gm_games(white, date);
CREATE INDEX IF NOT EXISTS gm_black ON gm_games(black, date);
CREATE TABLE IF NOT EXISTS gm_months(month TEXT PRIMARY KEY, games INTEGER, at INTEGER);
CREATE TABLE IF NOT EXISTS gm_meta(k TEXT PRIMARY KEY, v TEXT);
"""
# Übertragungen von Online-Turnieren erkennt man nur am Namen.
ONLINE = re.compile(r"\bonline\b|titled (tuesday|arena|cup)|chess\.com|chess24|lichess|champions chess tour|speed chess|\b(chess ?)?960\b|"
                    r"freestyle|fischer.?random|\bblindfold\b", re.I)
TAG = re.compile(r'^\[(\w+) "(.*)"\]\s*$')
TOKEN = re.compile(r"\{([^}]*)\}|\d+\.(?:\.\.)?|\$\d+|(1-0|0-1|1/2-1/2|\*)|([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?|O-O(?:-O)?[+#]?)|(\()|\S+")
EVAL = re.compile(r"\[%eval (#?-?\d+(?:\.\d+)?)")


def db():
    c = sqlite3.connect(GM_DB, timeout=30)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA journal_mode=WAL")
    c.executescript(SCHEMA)
    return c


def fold(s):
    return "".join(x for x in unicodedata.normalize("NFD", s or "") if not unicodedata.combining(x)).lower()


def num(s):
    try:
        return int(s)
    except (TypeError, ValueError):
        return 0


# ---------------- Einlesen ----------------
def read_players(fileobj):
    """Nur Spieler mit dem Titel GM. Die Liste hat über eine Million Einträge, deshalb schrittweise lesen."""
    out, root = [], None
    for ev, el in ET.iterparse(fileobj, events=("start", "end")):
        if root is None:
            root = el
        if ev != "end" or el.tag != "player":
            continue
        t = {x.tag: (x.text or "").strip() for x in el}
        if t.get("title") == "GM" and num(t.get("fideid")):
            out.append((num(t["fideid"]), t.get("name", ""), fold(t.get("name")), t.get("country", ""), num(t.get("rating")),
                        num(t.get("rapid_rating")), num(t.get("blitz_rating")), num(t.get("birthday")), int("i" in t.get("flag", ""))))
        root.clear()
    return out


def speed_of(tc):
    """Bedenkzeit steht bei Übertragungen frei formuliert: „5400+30“, „90 min + 30 sec“, „15'+10''“."""
    tc = (tc or "").strip()
    m = re.match(r"^(\d+)\+(\d+)$", tc)
    if m:
        a, b = int(m[1]), int(m[2])
        minutes = (a * 60 if a < 180 else a) / 60 + b * 40 / 60
    else:
        m = re.search(r"\d+", tc)
        if not m:
            return ""
        minutes = int(m[0]) * (60 if re.match(r"^\d+\s*(h|std|hour)", tc, re.I) else 1)
    return "blitz" if minutes <= 10 else "rapid" if minutes <= 60 else "classical"


def movetext(text):
    """Züge und Bewertungen aus dem Zugtext. Varianten und Kommentare entfallen. None bei Unlesbarem."""
    if "(" in text and re.search(r"\((?![^{]*\})", text):
        # Varianten außerhalb von Kommentaren entfernen
        out, depth, comment = [], 0, False
        for ch in text:
            if ch == "{":
                comment = True
            if not comment and ch == "(":
                depth += 1
            if not depth:
                out.append(ch)
            if not comment and ch == ")" and depth:
                depth -= 1
            if ch == "}":
                comment = False
        text = "".join(out)
    san, evals = [], []
    for m in TOKEN.finditer(text):
        if m[3]:
            san.append(m[3])
            evals.append(None)
        elif m[1] is not None and san:
            e = EVAL.search(m[1])
            if e:
                evals[-1] = e[1] if e[1][0] == "#" else round(float(e[1]) * 100)
        elif m[4] or not (m[1] is not None or m[2] or m[0][0] in "0123456789$"):
            return None
    return san, evals


def record(t, text, gms):
    """Datensatz für eine Partie oder None, wenn sie nicht hineingehört."""
    w, b = num(t.get("WhiteFideId")), num(t.get("BlackFideId"))
    if not w or not b or (w not in gms and b not in gms):
        return None
    if t.get("Variant", "Standard") != "Standard" or "FEN" in t or t.get("Result") not in ("1-0", "0-1", "1/2-1/2"):
        return None
    event = t.get("BroadcastName") or t.get("StudyName") or t.get("Event") or ""
    if ONLINE.search(event + " " + t.get("Event", "")):
        return None
    url = t.get("GameURL") or t.get("Site") or ""
    gid = url.rstrip("/").split("/")[-1]
    parsed = movetext(text)
    if not re.match(r"^[A-Za-z0-9]{8}$", gid) or not parsed or len(parsed[0]) < 20:
        return None
    san, evals = parsed
    # Bewertungen nur, wenn sie fast vollständig sind. Nach einem Matt fehlt die letzte.
    full = sum(e is not None for e in evals) >= len(san) - 2
    data = zlib.compress(json.dumps({"san": " ".join(san), **({"evals": evals} if full else {})}, separators=(",", ":")).encode())
    clean = lambda k: "" if t.get(k, "?") in ("?", "-") else t[k]
    return (gid, w, b, t.get("White", "?"), t.get("Black", "?"), num(t.get("WhiteElo")), num(t.get("BlackElo")), t["Result"],
            (t.get("Date") or t.get("UTCDate") or "").replace("?", "0"), event[:200], clean("ECO"), clean("Opening"),
            speed_of(t.get("TimeControl")), len(san), url if url.startswith("https://") else "", int(full), data)


def read_games(stream, gms):
    """Partien aus einem PGN-Strom. Zugtext nur anfassen, wenn die Köpfe passen."""
    tags, text = {}, []
    def flush():
        return record(tags, " ".join(text), gms) if text and tags else None
    for line in stream:
        line = line.rstrip("\n")
        m = TAG.match(line) if line[:1] == "[" else None
        if m:
            if text:
                r = flush()
                if r:
                    yield r
                tags, text = {}, []
            tags[m[1]] = m[2].replace('\\"', '"').replace("\\\\", "\\")
        elif line.strip():
            text.append(line)
    r = flush()
    if r:
        yield r


# ---------------- Laden (eigener Prozess) ----------------
def meta(c, **kw):
    c.executemany("INSERT OR REPLACE INTO gm_meta VALUES(?,?)", [(k, str(v)) for k, v in kw.items()])
    c.commit()


def fetch(client, url, path):
    """Eine Datei nach der anderen. Bei HTTP 429 eine Minute warten."""
    for attempt in range(4):
        with client.stream("GET", url) as r:
            if r.status_code == 429:
                time.sleep(60)
                continue
            r.raise_for_status()
            with open(path, "wb") as f:
                for chunk in r.iter_bytes(1 << 20):
                    f.write(chunk)
            return
    raise RuntimeError("Zu viele Anfragen, bitte später erneut laden")


def load_month(c, path, month, gms):
    import zstandard
    n, batch = 0, []
    sql = "INSERT OR REPLACE INTO gm_games VALUES(" + ",".join("?" * 17) + ")"
    with open(path, "rb") as f:
        for r in read_games(io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f), encoding="utf-8", errors="replace"), gms):
            batch.append(r)
            n += 1
            if len(batch) >= 500:
                c.executemany(sql, batch)
                batch = []
    c.executemany(sql, batch)
    c.execute("INSERT OR REPLACE INTO gm_months VALUES(?,?,?)", (month, n, int(time.time())))
    c.commit()
    return n


def lock():
    """Nur ein Ladevorgang zur gleichen Zeit, auch wenn jemand gm.py im Container von Hand startet."""
    f = open(GM_DB + ".lock", "w")
    try:
        fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        f.close()
        return None
    return f


def update():
    import httpx
    held = lock()
    if not held:
        return
    c, tmp = db(), GM_DB + ".part"
    meta(c, error="", progress=0, msg="FIDE-Liste wird geladen …")
    try:
        with httpx.Client(headers={"User-Agent": UA}, timeout=120, follow_redirects=True) as client:
            last = c.execute("SELECT v FROM gm_meta WHERE k='players_at'").fetchone()
            if not last or time.time() - float(last["v"]) > 25 * 86400:
                fetch(client, FIDE_URL, tmp)
                with zipfile.ZipFile(tmp) as z, z.open(next(n for n in z.namelist() if n.lower().endswith(".xml"))) as f:
                    rows = read_players(f)
                if len(rows) < 1 or len(rows) < c.execute("SELECT COUNT(*) FROM gm_players").fetchone()[0] // 2:
                    raise RuntimeError("Die FIDE-Liste ist unvollständig")
                c.executemany("INSERT OR REPLACE INTO gm_players VALUES(?,?,?,?,?,?,?,?,?)", rows)
                meta(c, players_at=int(time.time()))
            gms = {r["id"] for r in c.execute("SELECT id FROM gm_players")}
            files = {m[1]: m[0] for m in re.finditer(r"https://\S+?_(\d{4}-\d{2})\.pgn\.zst", client.get(LIST_URL).raise_for_status().text)}
            if not files:
                raise RuntimeError("Keine Partiedateien gefunden")
            done = {r["month"] for r in c.execute("SELECT month FROM gm_months")}
            # Neueste zuerst, damit aktuelle Partien schnell bereitstehen.
            todo = sorted(set(files) - done, reverse=True)
            for i, month in enumerate(todo):
                meta(c, progress=round((len(files) - len(todo) + i) / len(files) * 100), msg=f"Turnierpartien {month} …")
                fetch(client, files[month], tmp)
                load_month(c, tmp, month, gms)
        meta(c, progress=100, msg="fertig", checked=int(time.time()))
    except Exception as e:  # Fehler sichtbar machen, fertige Monate bleiben nutzbar
        meta(c, error=f"{type(e).__name__}: {str(e)[:200]}", msg="Laden unterbrochen", checked=int(time.time()))
        raise
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
        held.close()


# ---------------- Abfragen ----------------
PROC = None


def running():
    if PROC is not None and PROC.returncode is None:
        return True
    f = lock()
    if f:
        f.close()
    return not f


async def start():
    """Startet das Laden, falls es nicht schon läuft."""
    global PROC
    if not running():
        PROC = await asyncio.create_subprocess_exec(sys.executable, os.path.abspath(__file__))
        asyncio.create_task(PROC.wait())
    return status()


def status():
    with db() as c:
        m = {r["k"]: r["v"] for r in c.execute("SELECT * FROM gm_meta")}
        n = lambda t: c.execute("SELECT COUNT(*) FROM " + t).fetchone()[0]
        return {"players": n("gm_players"), "games": n("gm_games"), "months": n("gm_months"), "running": running(),
                "progress": num(m.get("progress")), "msg": m.get("msg", "") if running() or m.get("error") else "",
                "error": m.get("error", ""), "checked": num(m.get("checked")), "source": SOURCE}


async def refresh():
    """Einmal je Woche nach neuen Monaten sehen. Den ersten Lauf startet nur die Administration."""
    s = status()
    if s["months"] and not s["running"] and time.time() - s["checked"] > WEEK:
        await start()


def person(r):
    return {"id": r["id"], "name": r["name"], "fed": r["fed"], "elo": r["std"], "rapid": r["rapid"], "blitz": r["blitz"],
            "born": r["born"], "inactive": bool(r["inactive"])}


def search(q, limit=20):
    words = [w for w in re.split(r"[\s,]+", fold(q)) if w][:5]
    if not words:
        return []
    like = ["%" + w.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%" for w in words]
    with db() as c:
        rows = c.execute("SELECT * FROM gm_players WHERE " + " AND ".join(["fold LIKE ? ESCAPE '\\'"] * len(like)) +
                         " ORDER BY std DESC, name LIMIT ?", (*like, limit)).fetchall()
        return [{**person(r), "games": c.execute("SELECT (SELECT COUNT(*) FROM gm_games WHERE white=?)+(SELECT COUNT(*) FROM gm_games WHERE black=?)",
                                                 (r["id"], r["id"])).fetchone()[0]} for r in rows]


def row(r):
    return {"id": r["id"], "white": r["wn"], "black": r["bn"], "white_id": r["white"], "black_id": r["black"], "white_elo": r["we"],
            "black_elo": r["be"], "result": r["result"], "date": r["date"], "event": r["event"], "eco": r["eco"], "opening": r["opening"],
            "speed": r["speed"], "plies": r["plies"], "url": r["url"], "evals": bool(r["evals"])}


def games(pid, offset=0, wins=False):
    # Zwei Abfragen statt OR, damit beide Indizes greifen.
    w, b = (" AND result='1-0'", " AND result='0-1'") if wins else ("", "")
    cols = "id,white,black,wn,bn,we,be,result,date,event,eco,opening,speed,plies,url,evals"
    with db() as c:
        p = c.execute("SELECT * FROM gm_players WHERE id=?", (pid,)).fetchone()
        if not p:
            return None
        rows = c.execute(f"SELECT {cols} FROM gm_games WHERE white=?{w} UNION ALL SELECT {cols} FROM gm_games WHERE black=?{b} "
                         "ORDER BY date DESC, id LIMIT ? OFFSET ?", (pid, pid, PAGE + 1, max(0, offset))).fetchall()
    return {"player": person(p), "games": [row(r) for r in rows[:PAGE]], "more": len(rows) > PAGE, "source": SOURCE}


def pgn(r, san):
    tags = [("Event", r["event"] or "?"), ("Site", r["url"] or "?"), ("Date", r["date"].replace("00", "??") if r["date"].endswith("00") else r["date"]),
            ("White", r["wn"]), ("Black", r["bn"]), ("Result", r["result"]), ("WhiteElo", r["we"]), ("BlackElo", r["be"]),
            ("WhiteFideId", r["white"]), ("BlackFideId", r["black"]), ("ECO", r["eco"]), ("Opening", r["opening"]),
            ("Source", "Lichess Broadcasts, CC BY-SA 4.0")]
    head = "\n".join('[%s "%s"]' % (k, str(v).replace("\\", "\\\\").replace('"', '\\"')) for k, v in tags if v)
    body = " ".join((f"{i // 2 + 1}. " if i % 2 == 0 else "") + m for i, m in enumerate(san))
    return f"{head}\n\n{body} {r['result']}\n"


def game(gid):
    with db() as c:
        r = c.execute("SELECT * FROM gm_games WHERE id=?", (gid,)).fetchone()
    if not r:
        return None
    d = json.loads(zlib.decompress(r["data"]))
    return {**row(r), "san": d["san"].split(), "eval": d.get("evals"), "pgn": pgn(r, d["san"].split()), "source": SOURCE}


def export(pid):
    """Alle Partien eines Großmeisters als eine PGN-Datei, neueste zuerst."""
    with db() as c:
        p = c.execute("SELECT * FROM gm_players WHERE id=?", (pid,)).fetchone()
        if not p:
            return None
        rows = c.execute("SELECT * FROM gm_games WHERE white=? OR black=? ORDER BY date DESC, id LIMIT 6000", (pid, pid)).fetchall()
    return {"player": person(p), "count": len(rows),
            "pgn": "\n".join(pgn(r, json.loads(zlib.decompress(r["data"]))["san"].split()) for r in rows)}


def setup(app, prefix, auth):
    """Dieselben Endpunkte für andere Nextclouds (Schlüssel) und für die eigenständige Variante (Anmeldung)."""
    from fastapi import HTTPException, Request

    def found(x):
        if x is None:
            raise HTTPException(404, "Nicht gefunden")
        return x

    @app.get(prefix + "/gm/status")
    async def gm_status(request: Request):
        auth(request)
        return await asyncio.to_thread(status)

    # Eigenständige Variante ohne Administration: python3 gm.py im Container.
    if prefix != "/api":
        @app.post(prefix + "/gm/update")
        async def gm_update(request: Request):
            auth(request)
            return await start()

    @app.get(prefix + "/gm")
    async def gm_search(request: Request, q: str = ""):
        auth(request)
        await refresh()
        return {"players": await asyncio.to_thread(search, q[:60]), "ready": status()["players"] > 0}

    @app.get(prefix + "/gm/game/{gid}")
    async def gm_game(gid: str, request: Request):
        auth(request)
        return found(await asyncio.to_thread(game, gid))

    @app.get(prefix + "/gm/{pid}/games")
    async def gm_games(pid: int, request: Request, offset: int = 0, wins: int = 0):
        auth(request)
        return found(await asyncio.to_thread(games, pid, offset, bool(wins)))

    @app.get(prefix + "/gm/{pid}/pgn")
    async def gm_pgn(pid: int, request: Request):
        auth(request)
        return found(await asyncio.to_thread(export, pid))


if __name__ == "__main__":
    update()
