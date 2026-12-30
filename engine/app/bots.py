"""Gegner-Bots: Spieler von Lichess/Chess.com nachbauen und menschenähnlich spielen lassen.

Bausteine
- Eröffnungsbaum aus den echten Partien des Spielers (Zughäufigkeit je Stellung)
- Fehlerprofil aus 25 mit Stockfish analysierten Partien (Ungenauigkeiten, Fehler, Patzer je Spielphase)
- Spielweise: Maia (menschliche Züge je Elo-Stufe, über lc0) + Stockfish für starke Gegner
Alles läuft lokal; ohne lc0/Stockfish fällt der Server auf das zurück, was da ist (Fail-safe).
"""
import asyncio
import json
import math
import os
import random
import re
import subprocess
import time
from collections import Counter, defaultdict

import chess
import httpx
import chess.engine
import chess.pgn
import io

LC0 = os.environ.get("LC0_PATH", "/usr/local/bin/lc0")
# Nicht „blas“: OpenBLAS sucht sich den Rechenweg nach dem gemeldeten Prozessor aus und greift in manchen virtuellen Maschinen daneben.
LC0_BACKEND = "eigen"
MAIA_DIR = os.environ.get("MAIA_DIR", "/opt/maia")
STOCKFISH = os.environ.get("STOCKFISH_PATH", "/usr/games/stockfish")
BOOK_PLIES = 24          # Eröffnungsbaum: die ersten 12 Züge
ANALYSE_GAMES = int(os.environ.get("BOT_ANALYSE_GAMES", "25"))
MAX_FETCH = int(os.environ.get("BOT_MAX_GAMES", "500"))
MIN_GAMES = 150          # aus dem letzten Jahr; reicht das nicht, gehen wir weiter zurück
ANALYSE_TIME = float(os.environ.get("BOT_ANALYSE_TIME", "0.08"))
MAIA_BANDS = [1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900]
# grobe Erfahrungswerte: Anteil Patzer je Zug bei menschlichen Spielern (Lichess-Niveau)
TYPICAL_BLUNDER = [(800, .09), (1100, .065), (1400, .048), (1700, .035), (2000, .024), (2300, .014), (2600, .008)]


def typical_blunder(elo):
    pts = TYPICAL_BLUNDER
    if elo <= pts[0][0]:
        return pts[0][1]
    for (e1, b1), (e2, b2) in zip(pts, pts[1:]):
        if elo <= e2:
            return b1 + (b2 - b1) * (elo - e1) / (e2 - e1)
    return pts[-1][1]


def win_pct(cp):
    return 50 + 50 * (2 / (1 + math.exp(-0.00368208 * cp)) - 1)


def score_cp(score, color):
    s = score.pov(color)
    if s.is_mate():
        m = s.mate()
        return 10000 - abs(m) * 10 if m > 0 else -10000 + abs(m) * 10
    return s.score()


def book_key(board):
    return board.epd()


# ---------------- lc0 / Maia ----------------
class Lc0:
    """Schlanker UCI-Wrapper, damit wir die Zugwahrscheinlichkeiten (Policy) von Maia lesen können."""

    def __init__(self):
        self.proc = None
        self.weights = None
        self.runs = None
        self.lock = asyncio.Lock()

    def available(self):
        """Nicht nur vorhanden: Ein Probezug muss gelingen. Sonst meldet die Engine Maia, und in Wahrheit springt still Stockfish ein."""
        if self.runs is None:
            self.runs = False
            w = os.path.join(MAIA_DIR, "maia-1500.pb.gz")
            if os.path.exists(LC0) and os.path.exists(w):
                try:
                    r = subprocess.run([LC0, "benchmark", f"--weights={w}", f"--backend={LC0_BACKEND}", "--threads=1", "--nodes=1", "--num-positions=1"],
                                       stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=30)
                    code, self.runs = r.returncode, r.returncode == 0 and b"bestmove" in r.stdout
                except (OSError, subprocess.TimeoutExpired) as e:
                    code = e
                if not self.runs:
                    print(f"WARNUNG: lc0 läuft auf diesem Server nicht ({code}), Maia ist aus und Stockfish springt ein", flush=True)
        return self.runs

    async def _send(self, cmd):
        self.proc.stdin.write((cmd + "\n").encode())
        await self.proc.stdin.drain()

    async def _read_until(self, prefix, timeout=20):
        lines = []
        while True:
            line = await asyncio.wait_for(self.proc.stdout.readline(), timeout)
            if not line:
                raise RuntimeError("lc0 beendet")
            s = line.decode(errors="replace").strip()
            lines.append(s)
            if s.startswith(prefix):
                return lines

    async def _start(self):
        self.proc = await asyncio.create_subprocess_exec(
            LC0, f"--backend={LC0_BACKEND}", "--threads=1", stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.DEVNULL)
        await self._send("uci")
        await self._read_until("uciok")
        await self._send("setoption name VerboseMoveStats value true")
        self.weights = None

    async def policy(self, band, moves_uci, fen=None):
        """Liefert [(uci, wahrscheinlichkeit)] für die Stellung nach den Zügen."""
        async with self.lock:
            if self.proc is None or self.proc.returncode is not None:
                await self._start()
            w = os.path.join(MAIA_DIR, f"maia-{band}.pb.gz")
            if self.weights != w:
                await self._send(f"setoption name WeightsFile value {w}")
                await self._send("isready")
                await self._read_until("readyok", 60)
                self.weights = w
            pos = f"position fen {fen}" if fen else "position startpos"
            if moves_uci:
                pos += " moves " + " ".join(moves_uci)
            await self._send(pos)
            await self._send("go nodes 1")
            lines = await self._read_until("bestmove", 30)
        out = []
        for s in lines:
            m = re.match(r"info string (\S+)\s.*\(P:\s*([\d.]+)%\)", s)
            if m and m.group(1) != "node":
                out.append((m.group(1), float(m.group(2)) / 100))
        if not out:
            best = lines[-1].split()[1]
            out = [(best, 1.0)]
        return out


LC0_ENGINE = Lc0()


class Stock:
    def __init__(self):
        self.eng = None
        self.lock = asyncio.Lock()

    def available(self):
        return os.path.exists(STOCKFISH)

    async def get(self):
        if self.eng is None:
            _, self.eng = await chess.engine.popen_uci(STOCKFISH)
            await self.eng.configure({"Threads": 1, "Hash": 64})
        return self.eng

    async def analyse(self, board, t=ANALYSE_TIME, multipv=1):
        async with self.lock:
            try:
                eng = await self.get()
                lim = chess.engine.Limit(time=t)
                return await (eng.analyse(board, lim, multipv=multipv) if multipv > 1 else eng.analyse(board, lim))
            except Exception:
                self.eng = None
                raise

    async def best(self, board, t=0.3, elo=None):
        async with self.lock:
            try:
                eng = await self.get()
                lim = elo is not None and elo < 3000
                opts = {"UCI_LimitStrength": bool(lim)}
                if lim:
                    opts["UCI_Elo"] = int(max(1320, min(3000, elo)))
                await eng.configure(opts)
                r = await eng.play(board, chess.engine.Limit(time=t))
                return r.move.uci() if r.move else None
            except Exception:
                self.eng = None
                raise


SF_PLAY = Stock()   # für Züge im Spiel
SF_JOB = Stock()    # für die Analyse beim Bot-Bau (getrennt, damit Spielen nicht wartet)


# ---------------- Partien holen ----------------
async def fetch_lichess(client, base, ua, name, progress):
    params = {"max": MAX_FETCH, "pgnInJson": "true", "opening": "true", "clocks": "false", "evals": "false",
              "perfType": "ultraBullet,bullet,blitz,rapid,classical"}
    r = await client.get(f"{base}/api/games/user/{name}", params=params,
                         headers={"Accept": "application/x-ndjson", "User-Agent": ua}, timeout=180)
    if r.status_code == 404:
        raise ValueError(f"Lichess-Spieler „{name}“ nicht gefunden")
    r.raise_for_status()
    out = []
    for line in r.text.splitlines():
        if not line.strip():
            continue
        g = json.loads(line)
        if g.get("variant", "standard") != "standard" or not g.get("pgn"):
            continue
        pw, pb = g["players"].get("white", {}), g["players"].get("black", {})
        wn, bn = (pw.get("user") or {}).get("name", ""), (pb.get("user") or {}).get("name", "")
        if wn.lower() == name.lower():
            color, rating, real = "w", pw.get("rating"), wn
        elif bn.lower() == name.lower():
            color, rating, real = "b", pb.get("rating"), bn
        else:
            continue
        out.append({"pgn": g["pgn"], "color": color, "rating": rating, "speed": g.get("speed"),
                    "ts": int(g.get("createdAt", 0) / 1000), "opening": (g.get("opening") or {}).get("name"), "name": real})
        if len(out) % 50 == 0:
            progress(min(15, 2 + len(out) // 40), f"{len(out)} Partien geladen …")
    return out


async def fetch_chesscom(client, base, ua, name, progress):
    h = {"User-Agent": ua}
    r = await client.get(f"{base}/pub/player/{name.lower()}/games/archives", headers=h, timeout=30)
    if r.status_code == 404:
        raise ValueError(f"Chess.com-Spieler „{name}“ nicht gefunden")
    r.raise_for_status()
    out, year_ago = [], time.time() - 365 * 86400
    for url in reversed(r.json().get("archives", [])):
        mr = await client.get(url, headers=h, timeout=60)
        if mr.status_code == 429:
            await asyncio.sleep(5)
            mr = await client.get(url, headers=h, timeout=60)
        mr.raise_for_status()
        for g in sorted(mr.json().get("games", []), key=lambda g: g.get("end_time", 0), reverse=True):
            if g.get("rules", "chess") != "chess" or not g.get("pgn"):
                continue
            w, b = g.get("white", {}), g.get("black", {})
            if (w.get("username") or "").lower() == name.lower():
                color, rating, real = "w", w.get("rating"), w.get("username")
            elif (b.get("username") or "").lower() == name.lower():
                color, rating, real = "b", b.get("rating"), b.get("username")
            else:
                continue
            op = None
            mo = re.search(r'\[ECOUrl "[^"]*/openings/([^"]+)"\]', g["pgn"])
            if mo:
                op = mo.group(1).replace("-", " ")
            out.append({"pgn": g["pgn"], "color": color, "rating": rating, "speed": g.get("time_class"),
                        "ts": g.get("end_time", 0), "opening": op, "name": real})
        progress(min(15, 2 + len(out) // 40), f"{len(out)} Partien geladen …")
        oldest = min((x["ts"] for x in out), default=time.time())
        if len(out) >= MAX_FETCH or (oldest < year_ago and len(out) >= MIN_GAMES):
            break
        await asyncio.sleep(0.3)  # höflich bleiben
    return out[:MAX_FETCH]


CHAMPION_ELO = 2700      # Wer Weltmeister war, bevor es Elo gab, hat keine Zahl. Alle bekommen dieselbe.


def given_games(raw, name):
    """Mitgeschickte Partien eines Weltmeisters, geprüft. None, wenn etwas nicht stimmt."""
    if not isinstance(raw, list) or not 10 <= len(raw) <= 200:
        return None
    out = []
    for g in raw:
        if not isinstance(g, dict) or g.get("color") not in ("w", "b") or not isinstance(g.get("pgn"), str) or len(g["pgn"]) > 8000:
            return None
        year = re.search(r'\[Date "(\d{4})', g["pgn"])
        out.append({"pgn": g["pgn"], "color": g["color"], "rating": CHAMPION_ELO, "speed": "classical", "ts": 0,
                    "year": int(year.group(1)) if year else None, "opening": None, "name": name})
    return out


def select_games(games):
    """Letztes Jahr; spielt jemand selten, gehen wir weiter zurück (mind. MIN_GAMES, wenn vorhanden)."""
    years = sorted({g["year"] for g in games if g.get("year")})
    if years:
        return games, str(years[0]) if len(years) == 1 else f"{years[0]}–{years[-1]}"
    games = sorted(games, key=lambda g: g["ts"], reverse=True)
    year_ago = time.time() - 365 * 86400
    recent = [g for g in games if g["ts"] >= year_ago]
    if len(recent) >= MIN_GAMES:
        return recent, "letztes Jahr"
    chosen = games[:max(MIN_GAMES, len(recent))]
    if not chosen:
        return [], ""
    span = time.strftime("%m/%Y", time.gmtime(chosen[-1]["ts"]))
    return chosen, f"seit {span}"


def parse(g):
    try:
        game = chess.pgn.read_game(io.StringIO(g["pgn"]))
    except Exception:
        return None
    if game is None or game.errors:
        return None
    if game.headers.get("SetUp") == "1" or game.headers.get("FEN"):
        return None
    return game


# ---------------- Profil bauen ----------------
def game_points(g):
    """Punkte des nachgebauten Spielers in dieser Partie (1, 0.5, 0) oder None."""
    game = parse(g)
    r = game.headers.get("Result", "*") if game else "*"
    if r == "1/2-1/2":
        return 0.5
    if r in ("1-0", "0-1"):
        return 1.0 if (r == "1-0") == (g["color"] == "w") else 0.0
    return None


def build_book(games):
    """me: seine Züge je Stellung (Anzahl); opp: Züge seiner Gegner [Anzahl, seine Punkte]."""
    me, opp = defaultdict(Counter), defaultdict(lambda: defaultdict(lambda: [0, 0.0]))
    for g in games:
        game = parse(g)
        if not game:
            continue
        pts = game_points(g)
        board = game.board()
        mine = chess.WHITE if g["color"] == "w" else chess.BLACK
        for i, mv in enumerate(game.mainline_moves()):
            if i >= BOOK_PLIES:
                break
            k = book_key(board)
            if board.turn == mine:
                me[k][mv.uci()] += 1
            elif pts is not None:
                e = opp[k][mv.uci()]
                e[0] += 1
                e[1] += pts
            board.push(mv)
    out_me = {k: dict(c.most_common(6)) for k, c in me.items()}
    out_opp = {}
    for k, d in opp.items():
        top = sorted(d.items(), key=lambda kv: -kv[1][0])[:6]
        out_opp[k] = {u: [v[0], round(v[1], 1)] for u, v in top}
    return {"me": out_me, "opp": out_opp}


CATALOG = []
try:
    with open(os.path.join(os.path.dirname(__file__), "catalog.json"), encoding="utf-8") as f:
        CATALOG = json.load(f)
except Exception:
    CATALOG = []


def catalog_name(game):
    """Eröffnung nach dem Katalog der App (deutsche Namen): längste übereinstimmende Zugfolge, mind. 4 Halbzüge."""
    ucis = [m.uci() for i, m in enumerate(game.mainline_moves()) if i < 24]
    best, blen = None, 3
    for l in CATALOG:
        n = 0
        for a, b in zip(l["u"], ucis):
            if a[:4] != b[:4]:
                break
            n += 1
        if n > blen:
            best, blen = l, n
    if not best:
        return None
    return best["n"] if best["g"] in ("1.e4", "1.d4") else f"{best['g']} – {best['n']}"


def opening_stats(games):
    w, b = Counter(), Counter()
    for g in games:
        game = parse(g)
        op = catalog_name(game) if game and CATALOG else None
        if not op:
            op = (g.get("opening") or "").split(":")[0].strip() or "Sonstige"
        (w if g["color"] == "w" else b)[op] += 1
    tw, tb = sum(w.values()) or 1, sum(b.values()) or 1
    return ([[k, round(v / tw * 100)] for k, v in w.most_common(4)],
            [[k, round(v / tb * 100)] for k, v in b.most_common(4)])


def rating_of(games):
    by = defaultdict(list)
    for g in games[:80]:
        if g.get("rating"):
            by[g.get("speed") or "?"].append(int(g["rating"]))
    if not by:
        return 1500, ""
    speed = max(by, key=lambda s: len(by[s]))
    vals = sorted(by[speed][:20])
    return vals[len(vals) // 2], speed


def phase_of(board, ply):
    if ply < 20:
        return "eroeffnung"
    minor_major = sum(len(board.pieces(t, c)) for t in (chess.KNIGHT, chess.BISHOP, chess.ROOK, chess.QUEEN)
                      for c in (chess.WHITE, chess.BLACK))
    return "endspiel" if minor_major <= 6 else "mittelspiel"


# ---------------- Endspieldatenbank ----------------
TB_URL = "https://tablebase.lichess.org/standard"
TB_VAL = {"win": 1, "syzygy-win": 1, "maybe-win": 1, "draw": 0, "cursed-win": 0, "blessed-loss": 0,
          "loss": -1, "syzygy-loss": -1, "maybe-loss": -1}
TB_LOCK = asyncio.Lock()
TB_PAUSE = 0.0


def tb_judge(answer, uci):
    """Urteil vor und nach dem Zug aus Sicht des Ziehenden (1 gewonnen, 0 remis, -1 verloren) und gleich gute Züge."""
    before = TB_VAL.get(answer.get("category"))
    moves = {m.get("uci"): -TB_VAL[m["category"]] for m in answer.get("moves") or [] if m.get("category") in TB_VAL}
    best = [u for u, v in moves.items() if v == before]
    return (before, moves[uci], best) if before is not None and uci in moves and best else None


async def tb_ask(client, board, uci):
    """Nur die Stellung senden, eine Anfrage nach der anderen. Nach einem Fehler eine Minute Pause."""
    global TB_PAUSE
    async with TB_LOCK:
        if client is None or len(board.piece_map()) > 7 or time.time() < TB_PAUSE:
            return None
        try:
            r = await client.get(TB_URL, params={"fen": board.fen().replace(" ", "_")})
            r.raise_for_status()
            return tb_judge(r.json(), uci)
        except Exception:
            TB_PAUSE = time.time() + 60
            return None


async def human_uci(moves, t=0.12):
    """Menschlichkeit einer Partie: je Seite [schwierige Stellungen, erste Wahl der Engine, Rückschläge möglich, geschlagen].
    Dieselbe Zählung wie Humanness::count in der Nextcloud-App."""
    b = chess.Board()
    out = {"w": [0, 0, 0, 0], "b": [0, 0, 0, 0]}
    try:
        line = [b.push_uci(m) for m in list(moves)]
    except ValueError:
        return None
    b = chess.Board()

    def chance(info):
        s = info["score"].relative
        if s.is_mate():
            return 1.0 if s.mate() > 0 else -1.0
        return 2 / (1 + math.exp(-0.00368208 * max(-2000, min(2000, s.score())))) - 1

    for i, m in enumerate(line[:86]):
        if i >= 16:
            infos = [x for x in await SF_JOB.analyse(b, t, 4) if x.get("pv")]
            if len(infos) >= 4 and abs(chance(infos[0])) <= 0.75 and chance(infos[0]) - chance(infos[1]) >= 0.02:
                best = infos[0]["pv"][0]
                k = 2 if best.to_square == line[i - 1].to_square else 0
                side = out["w" if i % 2 == 0 else "b"]
                side[k] += 1
                side[k + 1] += best == m
        b.push(m)
    return out


def strong_plies(moves, color, win, best):
    """Halbzüge, bei denen sich der Vergleich mit dem zweitbesten Zug lohnt (wie szKandidaten im Browser, strongPlies in Analyser.php).
    win: Gewinnchance je Stellung aus eigener Sicht, best: bester Zug je Stellung"""
    gain = []
    for i in range(10 if color == "w" else 11, len(moves), 2):
        if best[i] and best[i].uci() == moves[i] and moves[i][2:4] != moves[i - 1][2:4] and win[i] > -0.6 and win[i - 1] < 0.75:
            gain.append((win[i - 1] - win[i], i))
    return [i for _, i in sorted(gain)[:max(2, len(moves) // 6)]]


async def analyse_uci(moves, color, t=0.12, tb=False):
    """Eine Partie (UCI-Züge) aus Sicht von color auswerten: Fehler je Spielphase, Genauigkeit und jede Stellung für das Analysebrett (an)."""
    me = chess.WHITE if color == "w" else chess.BLACK
    moves = list(moves)[:300]
    if len(moves) < 4:
        return None
    try:
        chk = chess.Board()
        for m in moves:
            chk.push_uci(m)
    except ValueError:
        return None

    best, ways, depths, deep_at, exact = {}, {}, {}, set(), {}

    async def ev(b, limit=t):
        if b.is_checkmate():
            return ("mate0", None)
        if b.is_game_over():
            return ("cp", 0)
        info = await SF_JOB.analyse(b, limit)
        if info.get("pv"):
            best[b.fen()] = info["pv"][0]
            ways[b.fen()] = [m.uci() for m in info["pv"][:12]]
        depths[b.fen()] = info.get("depth") or 0
        s = info["score"].white()
        return ("mate", s.mate()) if s.is_mate() else ("cp", s.score())

    def wc(e, b):
        k, v = e
        if k == "mate0":
            return -1.0 if b.turn == chess.WHITE else 1.0
        if k == "mate":
            return 1.0 if v > 0 else -1.0
        c = max(-2000, min(2000, v or 0))
        return 2 / (1 + math.exp(-0.00368208 * c)) - 1

    def mate_for(e, c=color):
        k, v = e
        return k == "mate" and v not in (None, 0) and (v > 0 if c == "w" else v < 0)

    ph = {"o": [0, 0, 0, 0], "m": [0, 0, 0, 0], "e": [0, 0, 0, 0]}
    s = {"blun": 0, "mist": 0, "inacc": 0, "mmate": 0}
    mot = {"hang": 0, "mate": 0, "mated": 0, "other": 0}
    ex = []
    fens = [chess.Board().fen()]
    acc = []
    sg = 1 if color == "w" else -1
    opp = "b" if color == "w" else "w"
    board = chess.Board()
    boards, evs = [board.copy(stack=False)], [await ev(board)]
    for mv in moves:
        board.push_uci(mv)
        boards.append(board.copy(stack=False))
        evs.append(await ev(board))

    # Auffällige eigene Züge vor der Einordnung nachprüfen: Endspiele exakt, sonst mit mehr Rechenzeit.
    odd = []
    for i in range(0 if color == "w" else 1, len(moves), 2):
        d = sg * (wc(evs[i], boards[i]) - wc(evs[i + 1], boards[i + 1]))
        if d >= 0.1 or (mate_for(evs[i]) and not mate_for(evs[i + 1]) and evs[i + 1][0] != "mate0"):
            odd.append((-d, i))
    longer = min(1.0, 6 * t)
    deep = 8 if longer >= 2 * t else 0
    client = httpx.AsyncClient(timeout=6) if tb else None
    try:
        for _, i in sorted(odd)[:12]:
            a, b, here = evs[i], evs[i + 1], best.get(boards[i].fen())
            got = await tb_ask(client, boards[i], moves[i])
            if got:
                before, after, good = got
                # Ein kurzes Matt zu übersehen bleibt lehrreich, auch wenn die Stellung gewonnen bleibt.
                if not (mate_for(a) and (abs(a[1]) <= 3 or after < 1)):
                    evs[i] = ("cp", 1500 * before * sg)
                    exact[i] = before * sg
                    ways.pop(boards[i].fen(), None)
                    if here is None or here.uci() not in good:
                        best[boards[i].fen()] = chess.Move.from_uci(good[0])
                else:
                    deep_at.add(i)
                if b[0] != "mate0" and not (mate_for(b, opp) and after == -1):
                    evs[i + 1] = ("cp", 1500 * after * sg)
                    exact[i + 1] = after * sg
            elif deep > 0:
                deep -= 1
                deep_at.add(i)
                evs[i], evs[i + 1] = await ev(boards[i], longer), await ev(boards[i + 1], longer)
    finally:
        if client:
            await client.aclose()

    # Eigene beste Züge mit dem zweitbesten vergleichen, beide Werte aus derselben Rechnung (−1000 bis 1000, Sicht des Ziehenden).
    second = {0: []}
    for i in strong_plies(moves, color, [sg * wc(e, b) for e, b in zip(evs, boards)], [best.get(b.fen()) for b in boards]):
        two = await SF_JOB.analyse(boards[i], 2 * t, multipv=2)
        if len(two) == 2 and all(x.get("pv") for x in two) and two[0]["pv"][0].uci() == moves[i]:
            second[i] = []
            for x in two:
                v = x["score"].pov(me)
                second[i].append(round(1000 * wc(("mate", v.mate()) if v.is_mate() else ("cp", v.score()), boards[i])))

    def place(i):
        """Eine Stellung in der Form, die das Analysebrett liest (evalPos in 20-partie-import-engine.js)."""
        b, (kind, v) = boards[i], evs[i]
        if not any(b.legal_moves):
            cp = (-10000 if b.turn == chess.WHITE else 10000) if kind == "mate0" else 0
            return {"cp": cp, "mate": 0 if kind == "mate0" else None, "best": None, "pv": [], "depth": 0, "src": "Regel", "over": True}
        first, way, depth = best.get(b.fen()), ways.get(b.fen(), []), depths.get(b.fen(), 0)
        e = {"cp": v if kind == "cp" else None, "mate": v if kind == "mate" else None, "best": first.uci() if first else None}
        if i in exact:
            e["tb"] = exact[i]
            depth = max(20, depth)
            way = way or ([e["best"]] if first else [])
        if i in deep_at:
            e["deep"] = 1
        if i in second:
            e["zw"] = second[i]
        # Remis nach Regel, obwohl noch Züge möglich wären: Da rechnet niemand.
        return {**e, "pv": way, "depth": depth, "src": "Stockfish" if first else "Regel"}

    an = [place(i) for i in range(len(boards))]
    board = chess.Board()
    prev = evs[0]
    prev_w = wc(prev, board)
    for i, mv in enumerate(moves):
        mine = board.turn == me
        k = {"eroeffnung": "o", "mittelspiel": "m", "endspiel": "e"}[phase_of(board, i)]
        best_here = best.get(board.fen())
        took = board.is_capture(chess.Move.from_uci(mv))
        board.push_uci(mv)
        fens.append(board.fen())
        cur = evs[i + 1]
        cur_w = wc(cur, board)
        if mine:
            p = ph[k]
            p[3] += 1
            d = sg * (prev_w - cur_w)
            missed = mate_for(prev) and not mate_for(cur) and cur[0] != "mate0"
            typ = None
            if missed:
                typ = "mate"
            elif d >= 0.2:
                if mate_for(cur, opp):
                    typ = "mated"
                else:
                    bm = best.get(board.fen())
                    pc = board.piece_at(bm.to_square) if bm else None
                    typ = "other"
                    if not took and pc and pc.color == me and pc.piece_type not in (chess.PAWN, chess.KING):
                        after = board.copy(stack=False)
                        after.push(bm)
                        if not any(r.to_square == bm.to_square for r in after.legal_moves):
                            typ = "hang"
            if typ:
                mot[typ] += 1
                if i >= 1 and best_here is not None and best_here.uci() != mv and len(ex) < 12:
                    reply = best.get(board.fen())
                    way = ways.get(fens[i], [])
                    # Nur mit der ganzen Zugfolge gilt eine Lösung als nachgeprüft.
                    line = {"line": " ".join(way), **({"ok": 1} if i in deep_at else {})} if way and way[0] == best_here.uci() else {}
                    ex.append({**line, "t": typ, "ply": i, "fen": fens[i - 1], "pre": moves[i - 1], "best": best_here.uci(),
                               "mine": mv, "reply": reply.uci() if reply else None, "loss": round(max(0.0, d) * 50)})
            if missed:
                s["mmate"] += 1
                p[0] += 1
            elif d >= 0.3:
                s["blun"] += 1
                p[0] += 1
            elif d >= 0.2:
                s["mist"] += 1
                p[1] += 1
            elif d >= 0.1:
                s["inacc"] += 1
                p[2] += 1
            acc.append(max(0.0, min(100.0, 103.1668 * math.exp(-0.04354 * max(0.0, d) * 50) - 3.1669)))
        prev, prev_w = cur, cur_w
    s["ph"] = ph
    s["mot"] = mot
    s["ex"] = ex
    if acc:
        s["acc"] = round(sum(acc) / len(acc))
    s["src"] = "server"
    s["an"] = an
    return s


async def check_uci(moves, color, ex, t=0.7):
    """Gespeicherte Lösungen länger nachrechnen, mit denselben Grenzen wie Analyser::checkExamples der Nextcloud-App.
    Je Halbzug False (kein Fehler) oder der beste Zug mit seiner Fortsetzung."""
    sg = 1 if color == "w" else -1
    boards = [chess.Board()]
    try:
        for m in moves:
            b = boards[-1].copy(stack=False)
            b.push_uci(m)
            boards.append(b)
    except ValueError:
        return None

    async def ev(b):
        """Gewinnchance und Matt aus Sicht des Spielers, dazu der beste Weg."""
        if b.is_checkmate():
            return 1.0, True, []
        if b.is_game_over():
            return 0.0, False, []
        info = await SF_JOB.analyse(b, t)
        s = info["score"].white()
        pv = [m.uci() for m in info.get("pv", [])[:12]]
        if s.is_mate():
            return (1.0, True, pv) if s.mate() * sg > 0 else (-1.0, False, pv)
        return sg * (2 / (1 + math.exp(-0.00368208 * max(-2000, min(2000, s.score())))) - 1), False, pv

    def lost(a, b, limit):
        return a[0] - b[0] >= limit or (a[1] and not b[1])

    out = {}
    for e in ex:
        i, old = e["ply"], e["best"]
        if not 1 <= i < len(moves):
            continue
        a, m = await ev(boards[i]), await ev(boards[i + 1])
        if not a[2]:
            continue
        if not lost(a, m, 0.1):
            out[i] = False
            continue
        way = a[2]
        if way[0] != old:
            b = boards[i].copy(stack=False)
            try:
                b.push_uci(old)
            except ValueError:
                b = None
            after = await ev(b) if b else None
            # Die gespeicherte Lösung ist etwa gleich gut: Sie bleibt, mit ihrer eigenen Fortsetzung.
            if after and not lost(a, after, 0.08):
                way = [old, *after[2]][:12]
        out[i] = {"best": way[0], "line": " ".join(way)}
    return out


async def analyse_games(games, progress, base_pct=20, span_pct=75):
    """Fehlerquoten und Stil aus den letzten Partien (Stockfish)."""
    cnt = {p: Counter() for p in ("eroeffnung", "mittelspiel", "endspiel")}
    style = Counter()
    examples = []
    sel = [g for g in games if parse(g)][:ANALYSE_GAMES]
    for gi, g in enumerate(sel):
        game = parse(g)
        board = game.board()
        me = chess.WHITE if g["color"] == "w" else chess.BLACK
        moves = list(game.mainline_moves())
        if len(moves) < 16:
            continue
        prev = await SF_JOB.analyse(board)
        castled = False
        for i, mv in enumerate(moves):
            mine = board.turn == me
            ph = phase_of(board, i)
            if mine:
                style["moves"] += 1
                if board.is_capture(mv):
                    style["captures"] += 1
                if board.gives_check(mv):
                    style["checks"] += 1
                pc = board.piece_at(mv.from_square)
                if pc and pc.piece_type == chess.QUEEN and i < 16:
                    style["early_queen"] += 1
                if board.is_castling(mv) and not castled:
                    castled = True
                    style["castle_n"] += 1
                    style["castle_ply"] += i
                    if chess.square_file(mv.to_square) < 4:
                        style["castle_long"] += 1
                if pc and pc.piece_type == chess.PAWN and abs(chess.square_rank(mv.to_square) - (0 if me else 7)) >= 4:
                    style["pawn_push"] += 1
            best = prev.get("pv", [None])[0] if prev else None
            before = score_cp(prev["score"], board.turn) if prev else 0
            san = board.san(mv) if mine else None
            fen_before = board.fen() if mine else None
            board.push(mv)
            cur = await SF_JOB.analyse(board) if not board.is_game_over() else None
            if mine:
                after = -score_cp(cur["score"], board.turn) if cur else (10000 if board.is_checkmate() else 0)
                loss = max(0.0, win_pct(before) - win_pct(after))
                c = cnt[ph]
                c["n"] += 1
                c["cpl"] += min(1000, max(0, before - after))
                if best is not None and mv == best:
                    c["best"] += 1
                if loss >= 20 and cur and cur.get("pv") and not board.is_game_over():
                    examples.append({"ph": ph, "loss": round(loss), "fen": board.fen(), "before": fen_before, "san": san,
                                     "best": chess.Board(fen_before).san(best) if best is not None and best in chess.Board(fen_before).legal_moves else None,
                                     "refute": cur["pv"][0].uci(), "ply": i, "color": g["color"]})
                if loss >= 30:
                    c["blun"] += 1
                elif loss >= 20:
                    c["mist"] += 1
                elif loss >= 10:
                    c["inacc"] += 1
                if before >= 9000 and after < 9000:
                    c["mmate"] += 1
            prev = cur
        progress(base_pct + int(span_pct * (gi + 1) / len(sel)), f"Analysiere Partie {gi + 1} von {len(sel)} …")
    phases = {}
    tot = Counter()
    for ph, c in cnt.items():
        n = c["n"] or 1
        phases[ph] = {"n": c["n"], "inacc": round(c["inacc"] / n, 4), "mist": round(c["mist"] / n, 4),
                      "blun": round(c["blun"] / n, 4), "acpl": round(c["cpl"] / n), "best": round(c["best"] / n, 3)}
        tot.update(c)
    n = tot["n"] or 1
    m = style["moves"] or 1
    return {
        "analysed": len(sel), "moves": tot["n"],
        "mistakes": sorted(examples, key=lambda x: -x["loss"])[:15],
        "rates": {"inacc": round(tot["inacc"] / n, 4), "mist": round(tot["mist"] / n, 4), "blun": round(tot["blun"] / n, 4),
                  "mmate": tot["mmate"], "acpl": round(tot["cpl"] / n), "best": round(tot["best"] / n, 3)},
        "phases": phases,
        "style": {"captures": round(style["captures"] / m, 3), "checks": round(style["checks"] / m, 3),
                  "early_queen": round(style["early_queen"] / max(1, len(sel)), 2),
                  "castle_ply": round(style["castle_ply"] / style["castle_n"]) if style["castle_n"] else None,
                  "castle_long": round(style["castle_long"] / style["castle_n"], 2) if style["castle_n"] else None,
                  "pawn_push": round(style["pawn_push"] / m, 3)},
    }


def describe(p, norms=None):
    """Nur Abweichungen in derselben Tempo- und Wertungsgruppe ausgeben."""
    a = p["analysis"]
    if a["analysed"] < 20 or a["moves"] < 400 or not p.get("speed"):
        return []
    if norms is None:
        try:
            with open(os.path.join(os.path.dirname(__file__), "style-norms.json"), encoding="utf-8") as f:
                norms = json.load(f)["cells"]
        except (OSError, ValueError, KeyError):
            return []
    band = f"{p['speed']}/{p['elo'] // 200 * 200}"
    values = dict(a["style"])
    values.update({k: v["blun"] for k, v in a["phases"].items() if v["n"] >= 200})
    ranked = []
    for key, (n, mean, sd) in norms.get(band, {}).items():
        value = values.get(key)
        if value is None or n < 200 or sd <= 0:
            continue
        z = (value - mean) / sd
        if abs(z) >= 1:
            ranked.append(dict(key=key, z=round(z, 2), value=value, mean=mean, n=n, band=band))
    traits = []
    phase = False
    for t in sorted(ranked, key=lambda x: -abs(x["z"])):
        if t["key"] in a["phases"]:
            if phase:
                continue
            phase = True
        traits.append(t)
        if len(traits) == 3:
            break
    return traits


async def build_profile(games, progress):
    games, span = select_games(games)
    if len(games) < 10:
        raise ValueError("Zu wenige Partien gefunden (mindestens 10 normale Partien nötig).")
    progress(17, f"{len(games)} Partien ({span}) – baue Eröffnungsbaum …")
    book = build_book(games)
    ow, ob = opening_stats(games)
    elo, speed = rating_of(games)
    progress(20, "Analysiere die letzten Partien mit Stockfish …")
    if SF_JOB.available():
        an = await analyse_games([g for g in games if g.get("speed") == speed] or games, progress)
    else:
        an = {"analysed": 0, "moves": 0, "rates": {"inacc": 0, "mist": 0, "blun": typical_blunder(elo), "mmate": 0,
              "acpl": 0, "best": 0}, "phases": {}, "style": {"captures": .18, "checks": .05, "early_queen": 0,
              "castle_ply": None, "castle_long": None, "pawn_push": 0}}
    p = {"elo": elo, "speed": speed, "games": len(games), "span": span, "fav_w": ow, "fav_b": ob,
         "book_positions": len(book), "analysis": an, "name": games[0].get("name")}
    p["traits"] = describe(p)
    p["desc"] = ""
    return p, book


# ---------------- Zug wählen ----------------
def band_for(elo):
    return min(MAIA_BANDS, key=lambda b: abs(b - max(1100, min(1900, elo))))


def sample(pol, temp=1.0, exclude=None):
    items = [(u, p) for u, p in pol if u != exclude and p > 0]
    if not items:
        return None
    ws = [p ** (1 / temp) for _, p in items]
    s = sum(ws)
    x, acc = random.random() * s, 0
    for (u, _), w in zip(items, ws):
        acc += w
        if acc >= x:
            return u
    return items[-1][0]


def style_weight(board, uci, style):
    try:
        mv = chess.Move.from_uci(uci)
    except ValueError:
        return 1
    w = 1.0
    if style:
        if board.is_capture(mv):
            w *= max(.75, min(1.4, style.get("captures", .18) / .18))
        if board.gives_check(mv):
            w *= max(.75, min(1.4, style.get("checks", .05) / .05))
    return w


async def choose_move(fen, moves, elo, book=None, profile=None):
    """Zug für einen Gegner: Buch → Maia (+ Fehlerprofil) → Stockfish → Zufall (Fail-safe)."""
    if moves:
        board = chess.Board()
        for u in moves:
            board.push_uci(u)
        lfen, lmoves = None, list(moves)
    else:
        board = chess.Board(fen) if fen else chess.Board()
        lfen, lmoves = (fen if fen else None), []
    legal = [m.uci() for m in board.legal_moves]
    if not legal:
        return None, "ende", ""
    # 1) Eröffnungsbaum des echten Spielers
    if book:
        mbook = book.get("me", book) if isinstance(book.get("me"), dict) else book
        c = mbook.get(book_key(board))
        if c:
            tot = sum(c.values())
            ply = board.ply()
            if tot >= 2 or ply < 8:
                u = sample(list((k, v / tot) for k, v in c.items() if k in legal), 1.0)
                if u:
                    return u, "buch", f"{round(c[u] / tot * 100)} % seiner Partien"
    rates = (profile or {}).get("analysis", {}).get("rates", {}) if profile else {}
    style = (profile or {}).get("analysis", {}).get("style") if profile else None
    blun = rates.get("blun") if rates.get("blun") is not None and (profile or {}).get("analysis", {}).get("moves", 0) >= 200 else typical_blunder(elo)
    typ = typical_blunder(elo)
    # 2) sehr stark → meist Stockfish
    if elo >= 2000 and SF_PLAY.available():
        p_sf = min(.85, (elo - 1900) / 600)
        if random.random() < p_sf:
            u = await SF_PLAY.best(board, 0.15 + min(.6, (elo - 2000) / 1000))
            if u:
                return u, "stockfish", ""
    # 3) Maia: menschliche Züge auf seiner Stufe
    if LC0_ENGINE.available():
        try:
            pol = await LC0_ENGINE.policy(band_for(elo), lmoves, lfen)
            pol = [(u, p * style_weight(board, u, style)) for u, p in pol if u in legal]
            extra = max(0.0, blun - typ) + (max(0.0, typical_blunder(1100) - typ) if elo < 1100 else 0)
            extra += max(0.0, (1100 - elo) / 2000) if elo < 1100 else 0
            if random.random() < extra:
                u = sample(pol, 2.5, exclude=max(pol, key=lambda x: x[1])[0] if pol else None)
                if u:
                    return u, "menschlicher Fehler", ""
            if blun < typ and SF_PLAY.available() and random.random() < min(.5, (typ - blun) / typ):
                u = await SF_PLAY.best(board, .1)
                if u:
                    return u, "stockfish", ""
            u = sample(pol, 0.8 if elo >= 1500 else 1.0)
            if u:
                return u, "maia", ""
        except Exception as e:
            print(f"WARNUNG: Maia hat keinen Zug geliefert ({type(e).__name__}: {e}), Stockfish springt ein", flush=True)
    # 4) Ohne Maia: Stockfish mit Stärkebegrenzung + menschliche Ausrutscher; sonst Zufall
    if SF_PLAY.available():
        try:
            if random.random() < max(blun, typical_blunder(elo)) + (max(0.0, (1320 - elo) / 1500) if elo < 1320 else 0):
                return random.choice(legal), "menschlicher Fehler", ""
            u = await SF_PLAY.best(board, .1, elo)
            if u:
                return u, "stockfish", ""
        except Exception:
            pass
    return random.choice(legal), "zufall", ""


def engines_status():
    return {"maia": LC0_ENGINE.available(), "stockfish": SF_PLAY.available()}
