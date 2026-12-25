#!/usr/bin/env python3
"""Wählt monatlich frische Rätsel aus der freien Lichess-Sammlung (CC0) und packt sie zum Nachladen, ohne dass es ein App-Update braucht.

  python3 tools/raetsel/paket.py <lichess_db_puzzle.csv.zst> <Zielordner> [--alt <Ordner mit dem letzten Paket>] [--stand JJJJ-MM]

Das Paket wächst nur: Was schon ausgeliefert ist, bleibt Zeile für Zeile stehen, NEU frische Aufgaben kommen dazu. Aufgaben, die schon in der App stecken
oder für den Praxistest reserviert sind, kommen nicht hinein. Danach prüft tools/raetsel/pruefen.cjs jede Aufgabe am Brett,
tools/geschichten/unterschreiben.sh unterschreibt verzeichnis.txt (.github/workflows/raetsel.yml).
"""
import argparse
import hashlib
import io
import json
import pathlib
import random
import re
import sys
import time

R = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(R / "engine/app"))
import tactics  # noqa: E402

ADRESSE = "https://github.com/mahatmaglueck/Schachtrainer/releases/download/raetsel"
NEU = 2000


def vergeben():
    """Kennungen, die es in der App schon gibt oder die reserviert sind."""
    ids = {r[0] for f in ("puzzles.json", "puzzles-lang.json") for r in json.loads((R / "data" / f).read_text(encoding="utf-8"))}
    php = (R / "lib/Service/Puzzles.php").read_text(encoding="utf-8")
    return ids | set(re.findall(r"'(\w{5})'", php.split("RESERVED = [")[1].split("];")[0]))


def altes(ordner):
    """Das zuletzt veröffentlichte Paket: Stand und Aufgaben. Stimmt etwas nicht, lieber abbrechen, als von vorn anzufangen."""
    p = json.loads(json.loads((ordner / "verzeichnis.json").read_text(encoding="utf-8"))["data"])["pack"]
    roh = (ordner / p["url"].rsplit("/", 1)[1]).read_bytes()
    if len(roh) != p["bytes"] or hashlib.sha256(roh).hexdigest() != p["sha256"]:
        sys.exit("Das letzte Paket ist beschädigt.")
    a, n, _ = p["index"]["raetsel.json"]
    return p["stand"], json.loads(roh[a:a + n])


def zeilen(pfad):
    if pfad.suffix != ".zst":
        yield from pfad.open(encoding="utf-8", newline="")
        return
    import zstandard
    with pfad.open("rb") as f, zstandard.ZstdDecompressor().stream_reader(f) as z:
        yield from io.TextIOWrapper(z, encoding="utf-8", newline="")


def waehle(pfad, weg, stand, neu=NEU):
    """Aus jedem Thema und jeder Stufe gleich viele. Derselbe Monat ergibt dieselbe Auswahl."""
    random.seed("raetsel " + stand)
    tactics.PER_BUCKET = max(1, neu // 40)
    # Das Komma nach der Kennung genügt, um Bekanntes zu überspringen.
    rows, n = tactics.sample_stream(z for z in zeilen(pfad) if z.split(",", 1)[0] not in weg)
    rows = [list(r) for r in sorted(rows) if r[4]]
    random.shuffle(rows)
    return sorted(rows[:neu]), n


def main(argv):
    p = argparse.ArgumentParser()
    p.add_argument("quelle", type=pathlib.Path)
    p.add_argument("ziel", type=pathlib.Path)
    p.add_argument("--alt", type=pathlib.Path)
    p.add_argument("--stand", default=time.strftime("%Y-%m", time.gmtime()))
    p.add_argument("--neu", type=int, default=NEU)
    a = p.parse_args(argv)
    if not re.fullmatch(r"\d{4}-\d{2}", a.stand):
        sys.exit("--stand als JJJJ-MM")
    vorher, bisher = altes(a.alt) if a.alt else ("", [])
    if vorher >= a.stand:
        sys.exit(f"Für {vorher} gibt es schon ein Paket.")
    neu, n = waehle(a.quelle, vergeben() | {r[0] for r in bisher}, a.stand, a.neu)
    if len(neu) < a.neu * .75:
        sys.exit(f"Nur {len(neu)} neue Aufgaben unter {n} gefunden. Hat Lichess den Aufbau der Datei geändert?")
    alle = bisher + neu
    roh = json.dumps(alle, separators=(",", ":")).encode()
    summe = hashlib.sha256(roh).hexdigest()
    a.ziel.mkdir(parents=True, exist_ok=True)
    name = f"raetsel-{summe[:12]}.bin"
    (a.ziel / name).write_bytes(roh)
    pack = {"url": f"{ADRESSE}/{name}", "bytes": len(roh), "sha256": summe, "index": {"raetsel.json": [0, len(roh), summe[:8]]}, "count": len(alle), "fresh": len(neu), "stand": a.stand}
    (a.ziel / "verzeichnis.txt").write_text(json.dumps({"serial": int(time.time()), "pack": pack}), encoding="utf-8")
    print(f"{a.stand}: {len(neu)} neue Rätsel, {len(alle)} im Paket, {len(roh) / 2**20:.1f} MiB")


if __name__ == "__main__":
    main(sys.argv[1:])
