#!/usr/bin/env python3
"""Erzeugt data/puzzles-lang.json: Aufgaben mit genau 5 und genau 8 eigenen Zügen für „Trainieren → Taktik“.

Quelle: freie Lichess-Puzzle-Datenbank (CC0), https://database.lichess.org/#puzzles
Aufruf: zstd -dc lichess_db_puzzle.csv.zst | python3 tools/make_long_puzzles.py

Je Zugzahl und Wertungsstufe höchstens PER_BAND Stück, damit auch leichtere Aufgaben dabei sind.
Eigene Datei statt puzzles.json: tools/update.sh behält auf dem Server die alte puzzles.json.
Fester Startwert: Dieselbe Quelle ergibt dieselbe Auswahl.
"""
import csv
import json
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "engine", "app"))
import tactics  # noqa: E402

PER_BAND = 60
BANDS = [(400, 800), (800, 1000), (1000, 1200), (1200, 1400), (1400, 1600), (1600, 1800), (1800, 2000), (2000, 2200), (2200, 2500), (2500, 3500)]
# Halbzüge → (Beliebtheit, Zahl der Versuche). Lange Aufgaben sind selten, deshalb etwas weniger streng.
QUALITY = {10: (85, 300), 16: (75, 100)}


def select(stream, known):
    rnd = random.Random(20261223)
    seen, keep = {}, {}
    rows = csv.reader(stream)
    next(rows)
    for pid, fen, moves, rating, dev, pop, plays, themes, *_ in rows:
        n = moves.count(" ") + 1
        if n not in QUALITY or pid in known:
            continue
        rating = int(rating)
        if int(dev) > 95 or int(pop) < QUALITY[n][0] or int(plays) < QUALITY[n][1]:
            continue
        names = " ".join(t for t in themes.split() if t in tactics.THEMES)
        band = next((i for i, (a, b) in enumerate(BANDS) if a <= rating < b), None)
        if not names or band is None:
            continue
        key = (n, band)
        seen[key] = seen.get(key, 0) + 1
        bucket, item = keep.setdefault(key, []), [pid, fen, moves, rating, names]
        if len(bucket) < PER_BAND:
            bucket.append(item)
        else:
            j = rnd.randrange(seen[key])
            if j < PER_BAND:
                bucket[j] = item
    return sorted(r for b in keep.values() for r in b)


if __name__ == "__main__":
    data = os.path.join(ROOT, "data")
    with open(os.path.join(data, "puzzles.json")) as f:
        known = {r[0] for r in json.load(f)}
    out = select(sys.stdin, known)
    with open(os.path.join(data, "puzzles-lang.json"), "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print({n // 2: sum(r[2].count(" ") + 1 == n for r in out) for n in QUALITY}, "ausgewählt")
