"""Weltmeister als Gegner: Die Engine nimmt mitgeschickte Partien, prüft sie und baut daraus einen Bot. Aufruf: python3 tests/champions_test.py"""
import asyncio
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "engine", "app"))
import bots as B  # noqa: E402

with open(os.path.join(ROOT, "tests", "champions-fixture.json"), encoding="utf-8") as f:
    F = json.load(f)["games"]
RAW = [{"pgn": f'[Date "{1970 + i}.07.11"]\n[Result "1-0"]\n\n{g["san"]} 1-0', "color": g["side"]} for i, g in enumerate(F + F)]

for bad in (None, [], RAW[:9], RAW * 20, RAW[:12] + ["x"], RAW[:12] + [{"pgn": 1, "color": "w"}], RAW[:12] + [{"pgn": "e4", "color": "x"}],
            RAW[:12] + [{"pgn": "e4 " * 5000, "color": "w"}]):
    assert B.given_games(bad, "Fischer") is None, "Ungültiges abgelehnt"
given = B.given_games(RAW, "Fischer")
assert len(given) == 16 and {g["name"] for g in given} == {"Fischer"} and given[3]["year"] == 1973
kept, span = B.select_games(given)
assert len(kept) == 16 and span == "1970–1985", "Alte Partien fallen nicht heraus: " + span
B.SF_JOB.available = lambda: False
p, book = asyncio.run(B.build_profile(given, lambda *a: None))
assert p["name"] == "Fischer" and p["elo"] == B.CHAMPION_ELO and p["games"] == 16 and p["span"] == span and book, p
assert asyncio.run(asyncio.sleep(0, B.given_games([{**g, "pgn": g["pgn"].split("\n", 1)[1]} for g in RAW], "Tal")))[0]["year"] is None
print("PASS: Bot aus mitgeschickten Partien eines Weltmeisters")
