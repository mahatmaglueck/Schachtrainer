"""Wertung der Taktikaufgaben: in der Engine genauso abgestuft wie in lib/Service/Puzzles.php (tests/puzzles_test.php)."""
import os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.join(R, "engine", "app"))
import tactics as T

got = [T.score(True, False, "clean"), T.score(True, True, "clue"), T.score(True, True, "clue", True), T.score(True, True, "piece"),
       T.score(True, True, "retry", True), T.score(True, True), T.score(False, False, "shown")]
assert got == [1.0, 0.5, 0.25, 0.25, 0.25, 0.25, 0.0], got
php = open(os.path.join(R, "tests", "puzzles_test.php"), encoding="utf-8").read()
assert re.search(r"=== \[(.*?)\], 'Abstufung", php).group(1) == ", ".join(map(str, got)), "Engine und Nextcloud weichen ab"
print("PASS: Wertung in Engine und Nextcloud gleich abgestuft")
