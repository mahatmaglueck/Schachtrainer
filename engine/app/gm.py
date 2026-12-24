"""Großmeisterpartien: Spieler aus der FIDE-Liste, Partien aus den Turnierübertragungen von Lichess.

Quellen: https://ratings.fide.com (Spielerliste) und https://database.lichess.org/#broadcasts (CC BY-SA 4.0).
Gespeichert werden nur Partien, in denen beide Spieler eine FIDE-Nummer haben und mindestens einer Großmeister ist.
Antwortet die FIDE nicht, kommen die Großmeister aus den Titeln in den Partien. Land und Jahrgang folgen mit der Liste.
Laden läuft als eigener Prozess (python3 gm.py), damit Züge und Gegnerbau nicht warten. Ein Abbruch schadet nicht:
Fertige Monate sind vermerkt, der nächste Lauf macht dort weiter.
"""
import asyncio
import fcntl
import hashlib
import io
import json
import math
import os
import re
import sqlite3
import sys
import time
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
import zlib
from collections import Counter

FIDE_URL = os.environ.get("FIDE_URL", "https://ratings.fide.com/download/players_list_xml.zip")
LIST_URL = os.environ.get("BROADCAST_LIST_URL", "https://database.lichess.org/broadcast/list.txt")
GM_DB = os.environ.get("GM_DB", os.path.join(os.path.dirname(os.environ.get("DB_PATH", "/data/schach.db")) or ".", "gm.db"))
UA = "Schachtrainer-Engine (https://github.com/mahatmaglueck/Schachtrainer)"
WEEK = 7 * 86400
TITLE_MONTHS = 3  # So viele Partiedateien ersetzen die FIDE-Liste, wenn nur Spieler gefragt sind.
PAGE = 30
POS_PLIES = 24   # So weit reicht das Verzeichnis nach Stellung. Danach kommen kaum noch gleiche Stellungen vor.
POS_FULL = 70    # So weit wird nach Bauernstrukturen gesucht.
STRUCT_V = 2  # Bei neuen Strukturen erhöhen: Dann holt index_structures den Bestand einmal nach.
STRUCT_HELD = 10 # So viele Halbzüge muss eine Struktur stehen, damit sie die Partie prägt.
POS_LOSS = 80    # Verschlechtert ein Zug die Stellung um mehr Hundertstel Bauern, dient er nicht als Vorbild.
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
CREATE TABLE IF NOT EXISTS gm_pos(h INTEGER, mv TEXT, n INTEGER, gid TEXT, elo INTEGER, PRIMARY KEY(h, mv)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS gm_struct(k TEXT, side TEXT, gid TEXT, elo INTEGER, ply INTEGER, res TEXT, PRIMARY KEY(k, gid)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS gm_struct_elo ON gm_struct(k, elo);
"""
# Übertragungen von Online-Turnieren erkennt man nur am Namen.
ONLINE = re.compile(r"\bonline\b|titled (tuesday|arena|cup)|chess\.com|chess24|lichess|champions chess tour|speed chess|\b(chess ?)?960\b|"
                    r"freestyle|fischer.?random|\bblindfold\b", re.I)
TAG = re.compile(r'^\[(\w+) "(.*)"\]\s*$')
TOKEN = re.compile(r"\{([^}]*)\}|\d+\.(?:\.\.)?|\$\d+|(1-0|0-1|1/2-1/2|\*)|([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?|O-O(?:-O)?[+#]?)[!?]{0,2}|(\()|\S+")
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


def read_titles(stream):
    """Großmeister aus den Köpfen der Partien, falls die FIDE-Liste fehlt. Es zählt die Elo der neuesten Partie,
    eine Partie mit langer Bedenkzeit geht vor. Land und Jahrgang stehen dort nicht."""
    out, tags = {}, {}

    def flush():
        event = tags.get("BroadcastName", "") + " " + tags.get("Event", "")
        if ONLINE.search(event) or tags.get("Variant", "Standard") != "Standard":
            return
        rank = (speed_of(tags.get("TimeControl")) == "classical", tags.get("Date", ""))
        for side in ("White", "Black"):
            pid, name = num(tags.get(side + "FideId")), tags.get(side, "")
            if tags.get(side + "Title") == "GM" and pid and name and (pid not in out or rank >= out[pid][0]):
                out[pid] = (rank, (pid, name, fold(name), "", num(tags.get(side + "Elo")), 0, 0, 0, 0))
    for line in stream:
        m = TAG.match(line.rstrip("\n")) if line[:1] == "[" else None
        if m:
            tags[m[1]] = m[2].replace('\\"', '"').replace("\\\\", "\\")
        elif line.strip() and tags:
            flush()
            tags = {}
    return [r for _, r in out.values()]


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


def unpack(f):
    import zstandard
    return io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f), encoding="utf-8", errors="replace")


def load_titles(c, path):
    """Großmeister aus einer Partiedatei ergänzen. Bekannte bleiben, denn die neuesten Dateien kommen zuerst."""
    with open(path, "rb") as f:
        rows = read_titles(unpack(f))
    c.executemany("INSERT OR IGNORE INTO gm_players VALUES(?,?,?,?,?,?,?,?,?)", rows)
    c.commit()
    return {r[0] for r in rows}


def load_players(c, client, tmp):
    fetch(client, FIDE_URL, tmp)
    with zipfile.ZipFile(tmp) as z, z.open(next(n for n in z.namelist() if n.lower().endswith(".xml"))) as f:
        rows = read_players(f)
    if len(rows) < 1 or len(rows) < c.execute("SELECT COUNT(*) FROM gm_players").fetchone()[0] // 2:
        raise RuntimeError("Die FIDE-Liste ist unvollständig")
    c.executemany("INSERT OR REPLACE INTO gm_players VALUES(?,?,?,?,?,?,?,?,?)", rows)
    meta(c, players_at=int(time.time()), note="")


def load_month(c, path, month, gms):
    n, batch = 0, []
    sql = "INSERT OR REPLACE INTO gm_games VALUES(" + ",".join("?" * 17) + ")"
    with open(path, "rb") as f:
        for r in read_games(unpack(f), gms):
            batch.append(r)
            n += 1
            if len(batch) >= 500:
                c.executemany(sql, batch)
                batch = []
    c.executemany(sql, batch)
    c.execute("INSERT OR REPLACE INTO gm_months VALUES(?,?,?)", (month, n, int(time.time())))
    c.commit()
    return n


# ---------------- Verzeichnis nach Stellung ----------------
def pos_key(board):
    """Schlüssel einer Stellung, unabhängig von der Zugfolge dorthin. 64 Bit mit Vorzeichen, passend für SQLite."""
    return int.from_bytes(hashlib.blake2b(board.epd().encode(), digest_size=8).digest(), "big", signed=True)


def loss(evals, i):
    """Um wie viele Hundertstel Bauern der Halbzug i die Lage des Ziehenden verschlechtert hat. None ohne Bewertung."""
    a, b = (evals[i - 1] if i else 20), evals[i]
    if not isinstance(a, int) or not isinstance(b, int):
        return None
    return a - b if i % 2 == 0 else b - a


FILES = [0x0101010101010101 << f for f in range(8)]


def structure(white, black):
    """Bauernstruktur aus zwei Bitfeldern (a1 ist Bit 0). Ergebnis (Schlüssel, Seite) oder None.

    Dieselben Regeln wie bsFind in src/app/66b-bauern.js, gemeinsam geprüft mit tests/bauern-fixture.json.
    Die Seite ist die, der die Struktur gehört: der Isolani, die hängenden Bauern, der Minderheitsangriff, das starke Feld, der Raum.
    """
    flip = lambda b: int.from_bytes(b.to_bytes(8, "little"), "big")
    for side, own, foe in (("w", white, black), ("b", flip(black), flip(white))):
        at = lambda b, s: bool(b >> ((ord(s[0]) - 97) + 8 * (int(s[1]) - 1)) & 1)
        on = lambda b, f: bool(b & FILES[ord(f) - 97])
        if at(own, "e4") and at(own, "d5") and at(foe, "e5") and at(foe, "d6"):
            return "block", side
        if at(own, "e4") and not on(own, "d") and at(foe, "e5") and at(foe, "d6") and not on(foe, "c"):
            return "hole", side
        if at(own, "d4") and (at(own, "e3") or at(own, "e2")) and not on(own, "c") and at(foe, "d5") and (at(foe, "c6") or at(foe, "c7")) \
                and not on(foe, "e"):
            return "carls", side
        if at(own, "c4") and at(own, "d4") and not on(own, "b") and not on(own, "e") and not on(foe, "c") and not on(foe, "d"):
            return "hang", side
        if at(own, "d4") and not on(own, "c") and not on(own, "e") and not on(foe, "d") and (at(foe, "e6") or at(foe, "e7") or at(foe, "c6") or at(foe, "c7")):
            return "iso", side
    # Die übrigen erst danach, damit die ersten fünf bleiben, was sie waren. Der Igel steht der Maroczy-Zange gegenüber und ist genauer.
    at = lambda b, *q: all(b >> ((ord(s[0]) - 97) + 8 * (int(s[1]) - 1)) & 1 for s in q)
    on = lambda b, f: bool(b & FILES[ord(f) - 97])
    for side, own, foe in (("w", white, black), ("b", flip(black), flip(white))):
        if at(own, "a3", "b3", "d3", "e3") and not on(own, "c") and at(foe, "c5") and not on(foe, "d"):
            return "igel", side
    for side, own, foe in (("w", white, black), ("b", flip(black), flip(white))):
        if at(own, "c4", "e4") and not on(own, "d") and not on(foe, "c") and (at(foe, "d6") or at(foe, "d7")):
            return "maro", side
        if at(own, "d4", "e5") and at(foe, "d5", "e6"):
            return "chain", side
        if at(own, "d4", "e3", "f4") and at(foe, "d5"):
            return "wall", side
        if at(own, "d4") and not on(own, "e") and on(own, "c") and on(own, "b") and on(foe, "b") and at(foe, "c6", "e6") and not on(foe, "d"):
            return "caro", side
        if at(own, "d4", "c3") and not on(own, "e") and at(foe, "d5") and not on(foe, "e") and (at(foe, "c6") or at(foe, "c7")):
            return "symm", side
        if at(own, "e4", "d3", "c3") and at(foe, "e5", "d6"):
            return "ital", side
    return None


def held(marks):
    """Die am längsten durchgehend stehende Struktur: (Schlüssel, Seite, erster Halbzug) oder None."""
    best, i = None, 0
    while i < len(marks):
        j = i
        while j < len(marks) and marks[j] == marks[i]:
            j += 1
        if marks[i] and j - i >= STRUCT_HELD and (not best or j - i > best[1] - best[0]):
            best = (i, j)
        i = j
    return (*marks[best[0]], best[0] + 1) if best else None


def shape(d):
    """Die Struktur, die eine Partie prägte: (Schlüssel, Seite, erster Halbzug) oder None."""
    import chess
    board, marks = chess.Board(), []
    for san in d["san"].split()[:POS_FULL]:
        try:
            board.push(board.parse_san(san))
        except ValueError:
            break
        marks.append(structure(board.pawns & board.occupied_co[chess.WHITE], board.pawns & board.occupied_co[chess.BLACK]))
    return held(marks)


def index_structures(c, limit=None):
    """Holt neue Strukturen für Partien nach, die schon im Verzeichnis stehen. Einmal je STRUCT_V, danach nichts mehr.

    Liest nur klassische Partien zweier Großmeister und merkt sich nach jedem Stapel, wie weit es war.
    """
    get = lambda k: num((c.execute("SELECT v FROM gm_meta WHERE k=?", (k,)).fetchone() or {"v": 0})["v"])
    if get("struct_v") >= STRUCT_V:
        return 0
    at, end, seen = get("struct_at"), get("pos_at"), 0
    gms = {r["id"] for r in c.execute("SELECT id FROM gm_players")}
    while at < end and (limit is None or seen < limit):
        rows = c.execute("SELECT rowid AS i, id, white, black, we, be, result, data FROM gm_games WHERE rowid>? AND rowid<=? AND speed='classical' ORDER BY rowid LIMIT 500",
                         (at, end)).fetchall()
        for r in rows:
            seen += 1
            if r["white"] in gms and r["black"] in gms:
                s = shape(json.loads(zlib.decompress(r["data"])))
                c.execute("DELETE FROM gm_struct WHERE gid=?", (r["id"],))
                if s:
                    c.execute("INSERT INTO gm_struct VALUES(?,?,?,?,?,?)", (s[0], s[1], r["id"], num(r["we"]) + num(r["be"]), s[2], r["result"]))
        at = rows[-1]["i"] if rows else end
        meta(c, struct_at=at)
        c.commit()
    if at >= end:
        meta(c, struct_v=STRUCT_V)
        c.commit()
    return seen


def index_positions(c, limit=None):
    """Trägt neue Partien ins Verzeichnis ein. Nur Züge von Großmeistern, ohne Blitz und ohne grobe Fehler.

    Merkt sich nach jedem Stapel, wie weit es war. Ein Abbruch schadet deshalb nicht, und ein älterer Bestand holt auf.
    """
    import chess
    gms = {r["id"] for r in c.execute("SELECT id FROM gm_players")}
    at, seen = num((c.execute("SELECT v FROM gm_meta WHERE k='pos_at'").fetchone() or {"v": 0})["v"]), 0
    while limit is None or seen < limit:
        rows = c.execute("SELECT rowid AS i, id, white, black, we, be, speed, result, data FROM gm_games WHERE rowid>? ORDER BY rowid LIMIT 1000",
                         (at,)).fetchall()
        if not rows:
            break
        found, shapes = {}, []
        for r in rows:
            at, seen = r["i"], seen + 1
            if r["speed"] == "blitz":
                continue
            d = json.loads(zlib.decompress(r["data"]))
            evals, board, elo, marks = d.get("evals"), chess.Board(), num(r["we"]) + num(r["be"]), []
            for i, san in enumerate(d["san"].split()[:POS_FULL]):
                try:
                    move = board.parse_san(san)
                except ValueError:
                    break
                if i < POS_PLIES and r["white" if i % 2 == 0 else "black"] in gms and not (evals and (loss(evals, i) or 0) > POS_LOSS):
                    k = (pos_key(board), move.uci())
                    n, gid, best = found.get(k, (0, "", -1))
                    found[k] = (n + 1, r["id"], elo) if elo > best else (n + 1, gid, best)
                board.push(move)
                pawns = board.pawns
                marks.append(structure(pawns & board.occupied_co[chess.WHITE], pawns & board.occupied_co[chess.BLACK]))
            # Vorbilder: klassische Partien, in denen beide Großmeister sind
            shape = held(marks) if r["speed"] == "classical" and r["white"] in gms and r["black"] in gms else None
            if shape:
                shapes.append((shape[0], shape[1], r["id"], elo, shape[2], r["result"]))
        c.executemany("INSERT OR REPLACE INTO gm_struct VALUES(?,?,?,?,?,?)", shapes)
        c.executemany("INSERT INTO gm_pos VALUES(?,?,?,?,?) ON CONFLICT(h, mv) DO UPDATE SET n=n+excluded.n, "
                      "gid=CASE WHEN excluded.elo>elo THEN excluded.gid ELSE gid END, elo=MAX(elo, excluded.elo)",
                      [(h, mv, n, gid, elo) for (h, mv), (n, gid, elo) in found.items()])
        meta(c, pos_at=at)
        c.commit()
    if limit is None:
        index_structures(c)
    return seen


def line(moves):
    """Vergleicht eine Zugfolge mit den Partien der Großmeister. Je Halbzug: wie viele Großmeister hier zogen, der eigene
    Zug und der häufigste, dazu je eine Partie als Beleg. Endet an der ersten Stellung, die kein Großmeister kennt."""
    import chess
    board, out = chess.Board(), []
    with db() as c:
        for uci in moves[:POS_PLIES]:
            try:
                move = chess.Move.from_uci(uci)
            except ValueError:
                break
            if move not in board.legal_moves:
                break
            rows = c.execute("SELECT mv, n, gid FROM gm_pos WHERE h=? ORDER BY n DESC, elo DESC, mv", (pos_key(board),)).fetchall()
            if not rows:
                break
            own = next((r for r in rows if r["mv"] == uci), None)
            out.append({"n": sum(r["n"] for r in rows), "own": own["n"] if own else 0, "top": rows[0]["mv"], "topn": rows[0]["n"],
                        "san": board.san(chess.Move.from_uci(rows[0]["mv"])), "gid": rows[0]["gid"], "owngid": own["gid"] if own else ""})
            board.push(move)
        ids = {x[k] for x in out for k in ("gid", "owngid") if x[k]}
        rows = c.execute(f"SELECT * FROM gm_games WHERE id IN ({','.join('?' * len(ids))})", list(ids)).fetchall() if ids else []
        gms = {r["id"] for r in c.execute(f"SELECT id FROM gm_players WHERE id IN ({','.join('?' * (2 * len(rows)))})",
                                          [r[k] for r in rows for k in ("white", "black")])} if rows else set()
        ready = c.execute("SELECT 1 FROM gm_pos LIMIT 1").fetchone() is not None
    return {"ready": ready, "plies": out, "games": {r["id"]: {**row(r), "gm": [r["white"] in gms, r["black"] in gms]} for r in rows}, "source": SOURCE}


def struct(k):
    """Bilanz einer Bauernstruktur und je zwei starke Partien, in denen die eine und die andere Seite gewann."""
    with db() as c:
        win = "(res='1-0' AND side='w' OR res='0-1' AND side='b')"
        n = c.execute(f"SELECT COUNT(*) AS n, SUM({win}) AS w, SUM(res='1/2-1/2') AS d FROM gm_struct WHERE k=?", (k,)).fetchone()
        out = {"n": n["n"], "won": n["w"] or 0, "drawn": n["d"] or 0, "games": [], "source": SOURCE}
        for won, sql in ((True, win), (False, f"NOT {win} AND res!='1/2-1/2'")):
            for s in c.execute(f"SELECT * FROM gm_struct WHERE k=? AND {sql} ORDER BY elo DESC, gid LIMIT 2", (k,)).fetchall():
                g = c.execute("SELECT * FROM gm_games WHERE id=?", (s["gid"],)).fetchone()
                if g:
                    out["games"].append({**row(g), "own": won, "side": s["side"], "ply": s["ply"]})
    return out


def pos_behind():
    """Gibt es Partien, die noch nicht im Verzeichnis stehen? Nach einem Update der App ist das der ganze Bestand."""
    with db() as c:
        at = c.execute("SELECT v FROM gm_meta WHERE k='pos_at'").fetchone()
        v = c.execute("SELECT v FROM gm_meta WHERE k='struct_v'").fetchone()
        if at and num(v["v"] if v else 0) < STRUCT_V:
            return True
        return (c.execute("SELECT MAX(rowid) FROM gm_games").fetchone()[0] or 0) > num(at["v"] if at else 0)


def lock():
    """Nur ein Ladevorgang zur gleichen Zeit, auch wenn jemand gm.py im Container von Hand startet."""
    f = open(GM_DB + ".lock", "w")
    try:
        fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        f.close()
        return None
    return f


def update(players_only=False):
    """players_only: nur die Spielerliste der FIDE, etwa 43 MB. Ohne FIDE reichen dafür die neuesten Partiedateien."""
    import httpx
    held = lock()
    if not held:
        return
    c, tmp = db(), GM_DB + ".part"
    meta(c, error="", progress=0, msg="FIDE-Liste wird geladen …")
    try:
        with httpx.Client(headers={"User-Agent": UA}, timeout=httpx.Timeout(120, connect=20), follow_redirects=True) as client:
            last = c.execute("SELECT v FROM gm_meta WHERE k='players_at'").fetchone()
            if not last or time.time() - float(last["v"]) > 25 * 86400:
                try:
                    load_players(c, client, tmp)
                except Exception as e:  # Eine fremde Liste darf die Partien nicht aufhalten. Der nächste Lauf fragt wieder.
                    print(f"FIDE-Liste nicht geladen: {type(e).__name__}: {e}", file=sys.stderr)
                    meta(c, note="alt" if last else "titel")
            # Bis die Liste einmal da war, nennt jede Datei ihre Großmeister selbst.
            own = not c.execute("SELECT 1 FROM gm_meta WHERE k='players_at'").fetchone()
            if players_only and not own:
                meta(c, progress=100, msg="fertig")
                return
            gms = {r["id"] for r in c.execute("SELECT id FROM gm_players")}
            files = {m[1]: m[0] for m in re.finditer(r"https://\S+?_(\d{4}-\d{2})\.pgn\.zst", client.get(LIST_URL).raise_for_status().text)}
            if not files:
                raise RuntimeError("Keine Partiedateien gefunden")
            done = {r["month"] for r in c.execute("SELECT month FROM gm_months")}
            # Neueste zuerst, damit aktuelle Partien schnell bereitstehen.
            todo = sorted(set(files) - done, reverse=True)
            if players_only:
                for month in sorted(files, reverse=True)[:TITLE_MONTHS]:
                    meta(c, msg=f"Großmeister aus Partien {month} …")
                    fetch(client, files[month], tmp)
                    load_titles(c, tmp)
                meta(c, progress=100, msg="fertig")
                return
            for i, month in enumerate(todo):
                meta(c, progress=round((len(files) - len(todo) + i) / len(files) * 100), msg=f"Turnierpartien {month} …")
                fetch(client, files[month], tmp)
                if own:
                    gms |= load_titles(c, tmp)
                load_month(c, tmp, month, gms)
                index_positions(c)
            meta(c, msg="Stellungen werden geordnet …")
            index_positions(c)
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


async def start(players_only=False):
    """Startet das Laden, falls es nicht schon läuft."""
    global PROC
    if not running():
        PROC = await asyncio.create_subprocess_exec(sys.executable, os.path.abspath(__file__), *(["players"] if players_only else []))
        asyncio.create_task(PROC.wait())
    return status()


async def start_index():
    """Ordnet einen vorhandenen Bestand nach Stellung, ohne etwas zu laden."""
    global PROC
    PROC = await asyncio.create_subprocess_exec(sys.executable, os.path.abspath(__file__), "index")
    asyncio.create_task(PROC.wait())


def status():
    with db() as c:
        m = {r["k"]: r["v"] for r in c.execute("SELECT * FROM gm_meta")}
        n = lambda t: c.execute("SELECT COUNT(*) FROM " + t).fetchone()[0]
        return {"players": n("gm_players"), "games": n("gm_games"), "months": n("gm_months"), "running": running(),
                "progress": num(m.get("progress")), "msg": m.get("msg", "") if running() or m.get("error") else "",
                "error": m.get("error", ""), "note": m.get("note", ""), "checked": num(m.get("checked")), "source": SOURCE}


async def refresh():
    """Einmal je Woche nach neuen Monaten sehen. Den ersten Lauf startet nur die Administration."""
    s = status()
    if s["months"] and not s["running"] and time.time() - s["checked"] > WEEK:
        await start()


def person(r):
    return {"id": r["id"], "name": r["name"], "fed": r["fed"], "elo": r["std"], "rapid": r["rapid"], "blitz": r["blitz"],
            "born": r["born"], "inactive": bool(r["inactive"])}


LETTERS = str.maketrans({"ß": "ss", "ł": "l", "ø": "o", "đ": "d", "ð": "d", "þ": "th", "æ": "ae", "œ": "oe", "ı": "i", "’": "", "'": ""})
# Namen kommen je nach Sprache anders an: Kortschnoi/Korchnoi, Nepomnjaschtschi/Nepomniachtchi, Blübaum/Bluebaum.
SOUNDS = [(r"schtsch|shch|chtch|tsch|tch|ch", "C"), (r"sch|sh|zh", "S"), (r"dsch|dzh|dj", "J"), ("ae", "a"), ("oe", "o"), ("ue", "u"), ("ph", "f"),
          ("ck|c|q", "k"), ("kh|h", ""), ("tz|ts", "z"), ("x", "ks"), ("w", "v"), ("[jy]", "i"), (r"(.)\1+", r"\1")]


def words(s):
    return [w for w in re.split(r"[\s,.\-]+", fold((s or "").lower().translate(LETTERS))) if w]


def sound(w):
    for a, b in SOUNDS:
        w = re.sub(a, b, w)
    return w


def distance(a, b, limit):
    """Tippfehler zählen: fehlende, zusätzliche, falsche und vertauschte Buchstaben. Bricht über limit ab."""
    if abs(len(a) - len(b)) > limit:
        return limit + 1
    before, row = [], list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        before, last, row = row, before, [i]
        for k, y in enumerate(b, 1):
            v = min(before[k] + 1, row[k - 1] + 1, before[k - 1] + (x != y))
            if i > 1 and k > 1 and x == b[k - 2] and a[i - 2] == y:
                v = min(v, last[k - 2] + 1)
            row.append(v)
        if min(row) > limit:
            return limit + 1
    return row[-1]


def match(word, name, heard):
    """Wie gut passt ein Suchwort zu einem Namen? 4 Wortanfang, 3 mitten im Wort, 2 klingt gleich, 1 Tippfehler, 0 gar nicht."""
    if any(n.startswith(word) for n in name):
        return 4
    if len(word) > 1 and any(word in n for n in name):
        return 3
    s = sound(word)
    if len(s) > 2 and any(n.startswith(s) for n in heard):
        return 2
    limit = 0 if len(word) < 5 else 1 if len(word) < 9 else 2
    return 1 if limit and any(distance(s, n, limit) <= limit for n in heard) else 0


def directory(q="", fed="", offset=0, ids=None):
    """Alle Großmeister nach Elo, auf Wunsch nach Namen und Land gefiltert. Tippfehler zählen nur, wenn nichts besser passt."""
    with db() as c:
        rows = c.execute("SELECT * FROM gm_players ORDER BY std DESC, name").fetchall()
        ready = bool(rows)
        if ids is not None:
            rows = [r for r in rows if r["id"] in ids]
        feds = Counter(r["fed"] for r in rows if r["fed"])
        asked = words(q)[:5]
        if asked:
            hits = []
            for r in rows:
                name = words(r["name"])
                heard = [sound(n) for n in name]
                score = 4
                for w in asked:
                    score = min(score, match(w, name, heard))
                    if not score:
                        break
                if score:
                    hits.append((score, r))
            if any(s > 1 for s, _ in hits):
                hits = [x for x in hits if x[0] > 1]
            rows = [r for _, r in sorted(hits, key=lambda x: -x[0])]
        elif q.strip():
            rows = []
        if fed:
            rows = [r for r in rows if r["fed"] == fed]
        offset = max(0, offset)
        count = "SELECT (SELECT COUNT(*) FROM gm_games WHERE white=?)+(SELECT COUNT(*) FROM gm_games WHERE black=?)"
        return {"players": [{**person(r), "games": c.execute(count, (r["id"], r["id"])).fetchone()[0]} for r in rows[offset:offset + PAGE]],
                "total": len(rows), "more": len(rows) > offset + PAGE, "ready": ready, "feds": sorted(feds.items(), key=lambda x: (-x[1], x[0]))}


def chance(e):
    """Gewinnaussicht aus Sicht von Weiß, -1 bis 1. Dieselbe Formel wie in der Oberfläche."""
    if isinstance(e, str):
        return -1.0 if e.startswith("#-") else 1.0
    return 2 / (1 + math.exp(-0.00368208 * max(-1000, min(1000, e)))) - 1


def ending(board):
    """Art des Endspiels beim Eintritt, sonst leer. Dieselbe Grenze wie prEndKind in der Oberfläche."""
    n = {k: len(board.pieces(k, True)) + len(board.pieces(k, False)) for k in (2, 3, 4, 5)}
    q, r, m = n[5], n[4], n[2] + n[3]
    if q * 9 + r * 5 + m * 3 > 20:
        return ""
    return "pawn" if not (q or r or m) else "queen" if not (r or m) else "rook" if not (q or m) else "minor" if not (q or r) else "mixed"


def profile(pid, sample=60):
    """Angaben für das Profil: Bilanz, Eröffnungen, dazu Fehler und Endspiele aus den neuesten Partien."""
    import chess
    with db() as c:
        p = c.execute("SELECT * FROM gm_players WHERE id=?", (pid,)).fetchone()
        if not p:
            return None
        out = {"player": person(p), "record": [0, 0, 0], "open": {}, "ends": {}, "moves": 0, "blunders": 0, "mistakes": 0, "rated": 0, "source": SOURCE}
        for side, col, win in (("w", "white", "1-0"), ("b", "black", "0-1")):
            for r in c.execute(f"SELECT result, COUNT(*) n FROM gm_games WHERE {col}=? GROUP BY result", (pid,)):
                out["record"][0 if r["result"] == win else 1 if r["result"] == "1/2-1/2" else 2] += r["n"]
            names = Counter()
            for r in c.execute(f"SELECT opening, COUNT(*) n FROM gm_games WHERE {col}=? AND opening<>'' GROUP BY opening", (pid,)):
                names[r["opening"].split(":")[0]] += r["n"]
            out["open"][side] = names.most_common(3)
        rows = c.execute("SELECT white, evals, data, date FROM (SELECT * FROM gm_games WHERE white=? UNION ALL SELECT * FROM gm_games WHERE black=?) "
                         "ORDER BY date DESC, id LIMIT ?", (pid, pid, sample)).fetchall()
    ends = Counter()
    for r in rows:
        d = json.loads(zlib.decompress(r["data"]))
        board, white = chess.Board(), r["white"] == pid
        for san in d["san"].split():
            try:
                board.push_san(san)
            except ValueError:
                break
            kind = ending(board)
            if kind:
                ends[kind] += 1
                break
        if d.get("evals"):
            out["rated"] += 1
            ev = [20, *d["evals"]]
            for i in range(0 if white else 1, len(ev) - 1, 2):
                if ev[i] is None or ev[i + 1] is None:
                    continue
                loss = (chance(ev[i]) - chance(ev[i + 1])) * (1 if white else -1)
                out["moves"] += 1
                out["blunders"] += loss >= 0.3
                out["mistakes"] += 0.2 <= loss < 0.3
    out["ends"] = dict(ends.most_common())
    return out


def row(r):
    return {"id": r["id"], "white": r["wn"], "black": r["bn"], "white_id": r["white"], "black_id": r["black"], "white_elo": r["we"],
            "black_elo": r["be"], "result": r["result"], "date": r["date"], "event": r["event"], "eco": r["eco"], "opening": r["opening"],
            "speed": r["speed"], "plies": r["plies"], "url": r["url"], "evals": bool(r["evals"])}


ERRORS = {}


def errors(r, white):
    """Fehler und Patzer des Großmeisters in einer Partie. None ohne Bewertungen. Partien ändern sich nicht, deshalb der Zwischenspeicher."""
    if not r["evals"]:
        return None
    key = (r["id"], white)
    if key not in ERRORS:
        if len(ERRORS) > 50000:
            ERRORS.clear()
        ev = [20, *json.loads(zlib.decompress(r["data"]))["evals"]]
        ERRORS[key] = sum((chance(ev[i]) - chance(ev[i + 1])) * (1 if white else -1) >= 0.2
                          for i in range(0 if white else 1, len(ev) - 1, 2) if ev[i] is not None and ev[i + 1] is not None)
    return ERRORS[key]


def games(pid, offset=0, q="", result="", side="", opening="", year="", speed="", sort="date", up=False):
    """Partien eines Großmeisters wie in einem Dateifenster: filtern, suchen und nach einer Spalte sortieren."""
    with db() as c:
        p = c.execute("SELECT * FROM gm_players WHERE id=?", (pid,)).fetchone()
        if not p:
            return None
        # Zwei Abfragen statt OR, damit beide Indizes greifen.
        rows = c.execute("SELECT * FROM gm_games WHERE white=? UNION ALL SELECT * FROM gm_games WHERE black=? ORDER BY date DESC, id", (pid, pid)).fetchall()
    family = lambda r: r["opening"].split(":")[0]
    mine = lambda r: "w" if r["white"] == pid else "b"
    score = lambda r: "d" if r["result"] == "1/2-1/2" else "w" if (r["result"] == "1-0") == (mine(r) == "w") else "l"
    asked = words(q)[:5]

    def found(r):
        white = mine(r) == "w"
        name = words(r["bn"] if white else r["wn"])
        heard, place = [sound(n) for n in name], words(r["event"])
        return all(match(w, name, heard) or any(n.startswith(w) for n in place) for w in asked)

    hits = [r for r in rows if (not result or score(r) == result) and (not side or mine(r) == side) and (not opening or family(r) == opening)
            and (not year or r["date"][:4] == year) and (not speed or r["speed"] == speed) and (not asked or found(r))]
    key = {"opp": lambda r: fold(r["bn"] if mine(r) == "w" else r["wn"]), "elo": lambda r: r["be"] if mine(r) == "w" else r["we"],
           "result": lambda r: "ldw".index(score(r)), "opening": lambda r: fold(r["opening"]), "errors": lambda r: errors(r, mine(r) == "w")}.get(sort)
    if key:
        # Ohne Angabe immer ans Ende. Bei Gleichstand bleibt die neueste Partie vorn.
        gap = lambda v: v is None or v == "" or (sort == "elo" and not v)
        known = [(key(r), r) for r in hits]
        hits = [r for _, r in sorted((x for x in known if not gap(x[0])), key=lambda x: x[0], reverse=not up)] + [r for v, r in known if gap(v)]
    elif up:
        hits = sorted(hits, key=lambda r: r["date"])
    offset = max(0, offset)
    page = hits[offset:offset + PAGE]
    count = lambda f: Counter(x for x in map(f, rows) if x)
    return {"player": person(p), "games": [{**row(r), "errors": errors(r, mine(r) == "w")} for r in page], "more": len(hits) > offset + PAGE,
            "total": len(hits), "all": len(rows), "source": SOURCE,
            "choices": {"opening": count(family).most_common(60), "year": sorted(count(lambda r: r["date"][:4].strip("0")).items(), reverse=True),
                        "speed": count(lambda r: r["speed"]).most_common()}}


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
        async def gm_update(request: Request, players: int = 0):
            auth(request)
            return await start(bool(players))

    @app.get(prefix + "/gm")
    async def gm_search(request: Request, q: str = "", fed: str = "", offset: int = 0, ids: str = ""):
        auth(request)
        await refresh()
        return await asyncio.to_thread(directory, q[:60], fed[:3], offset, {num(x) for x in ids.split(",")[:300]} if ids else None)

    @app.get(prefix + "/gm/line")
    async def gm_line(request: Request, moves: str = ""):
        auth(request)
        if not running() and await asyncio.to_thread(pos_behind):
            await start_index()
        return await asyncio.to_thread(line, moves.split(",") if moves else [])

    @app.get(prefix + "/gm/struct/{k}")
    async def gm_struct(k: str, request: Request):
        auth(request)
        return await asyncio.to_thread(struct, k[:8])

    @app.get(prefix + "/gm/game/{gid}")
    async def gm_game(gid: str, request: Request):
        auth(request)
        return found(await asyncio.to_thread(game, gid))

    @app.get(prefix + "/gm/{pid}/games")
    async def gm_games(pid: int, request: Request, offset: int = 0, q: str = "", result: str = "", side: str = "", opening: str = "",
                       year: str = "", speed: str = "", sort: str = "date", up: int = 0):
        auth(request)
        return found(await asyncio.to_thread(games, pid, offset, q[:60], result, side, opening, year, speed, sort, bool(up)))

    @app.get(prefix + "/gm/{pid}/profile")
    async def gm_profile(pid: int, request: Request):
        auth(request)
        return found(await asyncio.to_thread(profile, pid))

    @app.get(prefix + "/gm/{pid}/pgn")
    async def gm_pgn(pid: int, request: Request):
        auth(request)
        return found(await asyncio.to_thread(export, pid))


if __name__ == "__main__":
    if "index" in sys.argv[1:]:
        held = lock()
        if held:
            with db() as c:
                index_positions(c)
    else:
        update("players" in sys.argv[1:])
