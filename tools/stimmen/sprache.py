#!/usr/bin/env python3
"""Stimmen in anderen Sprachen: aufnehmen, was fehlt, und packen.

  python3 tools/stimmen/sprache.py en                              zeigt nur, was fehlt und wie viele Zeichen das sind
  python3 tools/stimmen/sprache.py en --los --ordner build          nimmt es auf und packt es
  python3 tools/stimmen/sprache.py en --nur erna,gegner,reise       nur diese Stimmen (gegner = alle am Brett, die keine Trainer sind)
  python3 tools/stimmen/sprache.py en --los --max 5000              höchstens so viele Zeichen

Die Texte stehen in tools/stimmen/sprachen/en.txt (erzeugt von tests/sprachliste.cjs). Die Aufnahmen liegen nicht im Repo, sondern beim
Release „stimmen“: zwei Dateien je Sprache, aufgebaut wie die deutschen (paket.py). Ihr Verzeichnis ist data/stimmen-en.json. Es kommt mit der App,
deshalb passen Text und Aufnahme immer zusammen. Im Ordner müssen die bisherigen Dateien liegen, sie werden übernommen und nicht neu bezahlt.
Der Schlüssel kommt aus ELEVENLABS_API_KEY. Jede Anfrage kostet Guthaben: nichts doppelt, beim ersten Fehler Schluss, Bezahltes wird immer gepackt.
"""
import argparse
import collections
import concurrent.futures as cf
import hashlib
import json
import os
import pathlib
import sys
import threading
import time
import urllib.error

import aufnehmen as A
import liste as L
from paket import teil

ADRESSE = "https://github.com/mahatmaglueck/Schachtrainer/releases/download/stimmen"
SPRACHEN = L.HIER / "sprachen"
TRAINER = ("erna", "gustav", "theo", "fridolin", "irina")
ZUGLEICH = 5


def verzeichnis(sprache):
    return L.ROOT / "data" / f"stimmen-{sprache}.json"


def lesen(sprache):
    """{Absatz: Teile}. Die Geschichten zuerst, dann das Brett."""
    return L.lesen(SPRACHEN / f"{sprache}.txt")


def gruppe(k):
    """Wer spricht? Am Brett der Trainer oder „gegner“, sonst „reise“. Lob und Kritik (erna-pr1) gehören zum Trainer."""
    wer = k.split("-")[0]
    return wer if wer in TRAINER else "gegner" if teil(k) == "brett" else "reise"


def summe(k, teile, b, sprache):
    roh = json.dumps([L.anfrage(teile, b, sprache), L.format_fuer(k, b)], ensure_ascii=False, sort_keys=True)
    return hashlib.sha1(roh.encode()).hexdigest()[:10]


def vorhanden(sprache, ordner):
    """{Absatz: (Aufnahme, Prüfsumme)} aus den bisherigen Paketen. Fehlt eine Datei oder ist sie beschädigt, lieber abbrechen als neu bezahlen."""
    v, out = verzeichnis(sprache), {}
    for p in (json.loads(v.read_text(encoding="utf-8")) if v.exists() else {}).values():
        roh = (ordner / p["url"].rsplit("/", 1)[1]).read_bytes()
        if len(roh) != p["bytes"] or hashlib.sha256(roh).hexdigest() != p["sha256"]:
            sys.exit("Beschädigt: " + p["url"])
        out.update({k: (roh[a:a + n], h) for k, (a, n, h) in p["index"].items()})
    return out


def packen(sprache, ton, ordner):
    alles = {}
    for name in ("brett", "geschichten"):
        index, roh = {}, bytearray()
        for k in sorted(k for k in ton if teil(k) == name):
            index[k] = [len(roh), len(ton[k][0]), ton[k][1]]
            roh += ton[k][0]
        if index:
            h = hashlib.sha256(roh).hexdigest()
            datei = f"stimmen-{sprache}-{name}-{h[:12]}.bin"
            (ordner / datei).write_bytes(roh)
            alles[name] = {"url": f"{ADRESSE}/{datei}", "bytes": len(roh), "sha256": h, "index": index}
    if alles:
        verzeichnis(sprache).write_text(json.dumps(alles, separators=(",", ":")) + "\n", encoding="utf-8")
    return alles


def holen(k, teile, b, sprache, key, hole):
    """Eine Aufnahme. Nur wenn ElevenLabs „zu viele auf einmal“ meldet (429), wird gewartet: Das kostet nichts."""
    for versuch in range(6):
        try:
            ton = hole(L.anfrage(teile, b, sprache), L.format_fuer(k, b), key)
            break
        except urllib.error.HTTPError as e:
            if e.code != 429 or versuch == 5:
                raise RuntimeError(f"{k}: ElevenLabs meldet {e.code}: {e.read(300).decode('utf-8', 'replace')}") from None
            time.sleep(4 * (versuch + 1))
    if len(ton) < 1000 or not (ton[:3] == b"ID3" or ton[0] == 0xFF):
        raise RuntimeError(f"{k}: Antwort ist keine MP3-Datei.")
    return ton


def main(argv=None, hole=A.hole):
    p = argparse.ArgumentParser(description="Stimmen einer Sprache")
    p.add_argument("sprache", choices=sorted(x.stem for x in SPRACHEN.glob("*.txt")))
    p.add_argument("--los", action="store_true")
    p.add_argument("--nur", default="", help="Stimmen, durch Komma getrennt")
    p.add_argument("--max", type=int, default=0, help="höchstens so viele Zeichen")
    p.add_argument("--ordner", type=pathlib.Path, default=pathlib.Path("build"))
    a = p.parse_args(argv)
    liste, b, nur = lesen(a.sprache), L.besetzung(), set(filter(None, a.nur.split(",")))
    if nur - {*TRAINER, "gegner", "reise"}:
        sys.exit("Unbekannte Stimme: " + ", ".join(sorted(nur - {*TRAINER, "gegner", "reise"})))
    soll = {k: summe(k, t, b, a.sprache) for k, t in liste.items()}
    v = verzeichnis(a.sprache)
    stand = {k: e[2] for x in (json.loads(v.read_text(encoding="utf-8")) if v.exists() else {}).values() for k, e in x["index"].items()}
    offen, zeichen = [], collections.Counter()
    for k, t in liste.items():
        n = sum(len(x) for _, x in t)
        if stand.get(k) == soll[k] or nur and gruppe(k) not in nur or a.max and sum(zeichen.values()) + n > a.max:
            continue
        offen.append(k)
        zeichen[gruppe(k)] += n
    print(f"{a.sprache}: {len(offen)} offen, {sum(zeichen.values())} Zeichen {dict(zeichen)}, vorhanden {sum(stand.get(k) == soll[k] for k in liste)} von {len(liste)}", flush=True)
    if not a.los:
        return
    a.ordner.mkdir(parents=True, exist_ok=True)
    # Nur was zum heutigen Text passt, bleibt im Paket.
    ton = {k: x for k, x in vorhanden(a.sprache, a.ordner).items() if soll.get(k) == x[1]}
    key, fehler, halt = os.environ.get("ELEVENLABS_API_KEY", "").strip(), [], threading.Event()
    if offen and not key:
        sys.exit("ELEVENLABS_API_KEY fehlt.")

    def eine(k):
        if halt.is_set():
            return
        try:
            ton[k] = (holen(k, liste[k], b, a.sprache, key, hole), soll[k])
        except (RuntimeError, OSError) as e:
            halt.set()
            fehler.append(str(e))
    with cf.ThreadPoolExecutor(ZUGLEICH) as pool:
        for i, _ in enumerate(pool.map(eine, offen), 1):
            if i % 200 == 0:
                print(i, "von", len(offen), flush=True)
    for name, x in packen(a.sprache, ton, a.ordner).items():
        print(f"{a.sprache} {name}: {len(x['index'])} Aufnahmen, {x['bytes'] / 2**20:.1f} MiB")
    if fehler:
        sys.exit("\n".join(fehler))


if __name__ == "__main__":
    main()
