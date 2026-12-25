#!/usr/bin/env python3
"""Rätsel zum Nachladen: auswählen, ergänzen, unterschreiben. Ohne Netz, mit einer nachgestellten Lichess-Sammlung.

  python3 tests/raetsel_test.py                    Test
  python3 tests/raetsel_test.py --muster <Ordner>  zwei unterschriebene Monatspakete (für tests/puzzle_pack.php)
"""
import csv
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest

R = pathlib.Path(__file__).resolve().parent.parent
sys.path[:0] = [str(R / "tools/raetsel"), str(R / "tests")]
import paket  # noqa: E402
from geschichten_test import schluessel  # noqa: E402

APP = [r for f in ("puzzles.json", "puzzles-lang.json") for r in json.loads((R / "data" / f).read_text(encoding="utf-8"))]


def sammlung(pfad, aendern=lambda i, zeile: zeile):
    """Echte Aufgaben mit neuen Kennungen. Jede zehnte behält ihre und steckt damit schon in der App."""
    with open(pfad, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow("PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags".split(","))
        for i, r in enumerate(APP):
            w.writerow(aendern(i, [r[0] if i % 10 == 0 else f"Z{i:05d}", r[1], r[2], r[3], 80, 95, 900, r[4] + " short", "", ""]))
    return pfad


def monat(quelle, ziel, key, pub, stand, alt=None):
    paket.main([str(quelle), str(ziel), "--stand", stand, *(["--alt", str(alt)] if alt else [])])
    subprocess.run(["bash", R / "tools/geschichten/unterschreiben.sh", ziel, key, pub], check=True, capture_output=True)
    p = json.loads((ziel / "verzeichnis.txt").read_text())["pack"]
    return p, json.loads((ziel / p["url"].rsplit("/", 1)[1]).read_bytes())


def pruefen(ziel):
    return subprocess.run(["node", R / "tools/raetsel/pruefen.cjs", ziel], capture_output=True, text=True)


def muster(ziel):
    ziel = pathlib.Path(ziel)
    ziel.mkdir(parents=True)
    key, pub = schluessel(ziel)
    q = sammlung(ziel / "sammlung.csv")
    monat(q, ziel / "a", key, pub, "2026-12")
    monat(q, ziel / "b", key, pub, "2027-01", ziel / "a")


class Raetsel(unittest.TestCase):
    def test_monate(self):
        with tempfile.TemporaryDirectory() as t:
            t = pathlib.Path(t)
            key, pub = schluessel(t)
            q = sammlung(t / "s.csv")
            a, alt = monat(q, t / "a", key, pub, "2026-12")
            b, neu = monat(q, t / "b", key, pub, "2027-01", t / "a")
            self.assertEqual((a["count"], a["fresh"], b["count"], b["fresh"]), (2000, 2000, 4000, 2000))
            self.assertEqual(neu[:2000], alt, "Ausgeliefertes bleibt Zeile für Zeile")
            ids = [r[0] for r in neu]
            self.assertEqual(len(set(ids)), 4000)
            self.assertFalse(set(ids) & paket.vergeben(), "nichts, was schon in der App steckt")
            self.assertEqual(len(paket.vergeben() - {r[0] for r in APP} | paket.vergeben()), len(paket.vergeben()))
            self.assertFalse(any("short" in r[4] for r in neu), "nur Themen, die die App kennt")
            self.assertEqual(pruefen(t / "b").returncode, 0, pruefen(t / "b").stderr)
            self.assertEqual(monat(q, t / "c", key, pub, "2026-12")[0]["sha256"], a["sha256"], "derselbe Monat, dieselbe Auswahl")
            with self.assertRaises(SystemExit):
                monat(q, t / "d", key, pub, "2027-01", t / "b")
            # Beschädigtes altes Paket: abbrechen, nicht von vorn beginnen
            f = t / "a" / a["url"].rsplit("/", 1)[1]
            f.write_bytes(f.read_bytes()[:-1])
            with self.assertRaises(SystemExit):
                monat(q, t / "e", key, pub, "2027-01", t / "a")

    def test_schlechte_sammlung(self):
        with tempfile.TemporaryDirectory() as t:
            t = pathlib.Path(t)
            # Wenig gespielt oder unbeliebt: kommt nicht hinein, und dann reicht es nicht
            with self.assertRaises(SystemExit):
                paket.main([str(sammlung(t / "s.csv", lambda i, z: z[:6] + [5] + z[7:])), str(t / "x"), "--stand", "2026-12"])
            # Ein unerlaubter Zug und ein falsches Matt fallen am Brett auf
            for n, falsch in enumerate((lambda z: [*z[:2], "a1a8 " + z[2].split(" ", 1)[1], *z[3:]], lambda z: [*z[:7], "mateIn1 " + z[7], *z[8:]])):
                paket.main([str(sammlung(t / f"{n}.csv", lambda i, z: falsch(z) if "mateIn" not in z[7] else z)), str(t / str(n)), "--stand", "2026-12"])
                r = pruefen(t / str(n))
                self.assertEqual(r.returncode, 1)
                self.assertRegex(r.stderr, "unerlaubter Zug|kein Matt")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--muster"]:
        muster(sys.argv[2])
    else:
        unittest.main()
