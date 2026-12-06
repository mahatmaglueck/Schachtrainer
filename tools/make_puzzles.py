#!/usr/bin/env python3
"""Erzeugt data/puzzles.json für die Nextcloud-App: eine Auswahl guter Aufgaben aus der
freien Lichess-Puzzle-Datenbank (CC0) – je Thema und Stufe bis zu 150 Stück.

Aufruf:  python3 tools/make_puzzles.py lichess_db_puzzle.csv.zst
(Datei von https://database.lichess.org/#puzzles)
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "engine", "app"))
import tactics  # noqa: E402

rows, n = tactics.load_from_file(sys.argv[1], lambda p, m: print(m, flush=True))
rows.sort(key=lambda r: r[0])
os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
with open(os.path.join(ROOT, "data", "puzzles.json"), "w") as f:
    json.dump([list(r) for r in rows], f, separators=(",", ":"))
print(f"{len(rows)} Aufgaben aus {n} ausgewählt")
