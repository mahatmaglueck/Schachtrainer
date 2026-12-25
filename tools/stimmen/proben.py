#!/usr/bin/env python3
"""Hörproben aus dem Paket einer Sprache: python3 tools/stimmen/proben.py en build hoerprobe

Je Stimme ein paar Sätze hintereinander, dazu eine Textdatei mit dem Wortlaut. So lässt sich eine Sprache anhören oder mit einer
Texterkennung vergleichen, ohne Tausende Dateien zu laden. Die Proben gehören auf den Zweig der Aufnahme, nicht nach main.
"""
import json
import pathlib
import random
import re
import sys

import aufnehmen as A
import liste as L

JE = 14


def main(sprache, ordner, ziel):
    ziel = pathlib.Path(ziel)
    ziel.mkdir(exist_ok=True)
    liste, ton = L.texte(sprache), L.aufnahmen(sprache, ordner)
    gruppen = {}
    for k in sorted(k for k in ton if k in liste):
        gruppen.setdefault(A.gruppe(k), []).append(k)
    for g, ks in gruppen.items():
        # Brett und Geschichten haben verschiedene Formate, deshalb nie mischen. Gleiche Auswahl bei gleichem Bestand.
        art = [k for k in ks if ("-k" in k) == (g != "reise")]
        zug = [k for k in art if len(liste[k]) == 1 and len(liste[k][0][1]) < 14][:4]
        wahl = zug + random.Random(g).sample([k for k in art if k not in zug], min(JE, len(art) - len(zug)))
        (ziel / f"{sprache}-{g}.mp3").write_bytes(b"".join(ton[k][0] for k in wahl))
        (ziel / f"{sprache}-{g}.json").write_text(json.dumps([[k, " ".join(re.sub(r"\[[a-z ,]+\] ?", "", t) for _, t in liste[k])] for k in wahl], ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:4])
