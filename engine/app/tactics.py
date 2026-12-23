"""Taktik-Aufgaben aus der freien Lichess-Puzzle-Datenbank (CC0).

Der Server lädt die Datenbank einmal (ca. 250 MB, gepackt) und behält nur eine Stichprobe guter Aufgaben:
je Thema und Schwierigkeitsstufe bis zu PER_BUCKET Stück. Das spart Platz und reicht für sehr viele Trainingstage.
"""
import csv
import io
import os
import random
import time

PUZZLE_URL = os.environ.get("PUZZLE_URL", "https://database.lichess.org/lichess_db_puzzle.csv.zst")
PER_BUCKET = int(os.environ.get("PUZZLE_PER_BUCKET", "150"))
# Themen (Lichess-Schlüssel → deutscher Name)
THEMES = {
    "fork": "Gabel", "pin": "Fesselung", "skewer": "Spieß", "discoveredAttack": "Abzugsangriff",
    "mateIn1": "Matt in 1", "mateIn2": "Matt in 2", "mateIn3": "Matt in 3", "backRankMate": "Grundreihenmatt",
    "sacrifice": "Opfer", "hangingPiece": "Hängende Figur", "trappedPiece": "Gefangene Figur",
    "deflection": "Ablenkung", "attraction": "Hinlenkung", "doubleCheck": "Doppelschach",
    "endgame": "Endspiel", "opening": "Eröffnung", "promotion": "Umwandlung", "defensiveMove": "Verteidigung",
}
LENGTHS = (2, 3, 5, 8)
LEVELS = {"leicht": (400, 1200), "mittel": (1200, 1700), "stark": (1700, 2200), "profi": (2200, 3500)}


def score(ok, helped, outcome=None, miss=False):
    """Wie viel eine Aufgabe zählt. Gleich in lib/Service/Puzzles.php."""
    if not ok:
        return 0.0
    return 1.0 if not helped else 0.5 if outcome == "clue" and not miss else 0.25


def level_of(r):
    for k, (a, b) in LEVELS.items():
        if a <= r < b:
            return k
    return "profi"


def sample_stream(text_stream, progress=None, total_bytes=0, raw=None):
    """Reservoir-Stichprobe je (Thema, Stufe). Gibt Liste von Zeilen-Dicts zurück."""
    buckets = {}
    seen = {}
    rd = csv.reader(text_stream)
    header = None
    n = 0
    t0 = time.time()
    for row in rd:
        if header is None and row and row[0] == "PuzzleId":
            header = row
            continue
        if len(row) < 8:
            continue
        n += 1
        try:
            pid, fen, moves, rating, dev, pop, plays, themes = row[:8]
            rating, dev, pop, plays = int(rating), int(dev), int(pop), int(plays)
        except ValueError:
            continue
        if pop < 85 or plays < 300 or dev > 90:
            continue
        lv = level_of(rating)
        ths = themes.split()
        # Lange Aufgaben sind selten. Eigene Töpfe, damit „5 Züge“ und „8 Züge“ etwas zu bieten haben.
        length = moves.count(" ") // 2 + 1
        extra = [f"len{length}"] if length in (5, 8) and any(t in THEMES for t in ths) else []
        for th in ths + extra:
            if th not in THEMES and th not in extra:
                continue
            key = (th, lv)
            cnt = seen.get(key, 0) + 1
            seen[key] = cnt
            b = buckets.setdefault(key, [])
            item = (pid, fen, moves, rating, " ".join(t for t in ths if t in THEMES))
            if len(b) < PER_BUCKET:
                b.append(item)
            else:
                j = random.randrange(cnt)
                if j < PER_BUCKET:
                    b[j] = item
        if progress and n % 200000 == 0:
            done = raw.tell() if raw is not None and hasattr(raw, "tell") else 0
            pct = int(done / total_bytes * 95) if total_bytes else min(95, n // 60000)
            progress(pct, f"{n // 1000}k Aufgaben gelesen …")
    out = {}
    for b in buckets.values():
        for it in b:
            out[it[0]] = it
    return list(out.values()), n


def load_from_file(path, progress=None):
    import zstandard
    size = os.path.getsize(path)
    with open(path, "rb") as fh:
        dctx = zstandard.ZstdDecompressor()
        with dctx.stream_reader(fh) as reader:
            text = io.TextIOWrapper(reader, encoding="utf-8", newline="")
            return sample_stream(text, progress, size, fh)
