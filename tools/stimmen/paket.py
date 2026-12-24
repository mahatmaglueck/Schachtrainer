#!/usr/bin/env python3
"""Packt alle Aufnahmen in eine Datei und schreibt dazu das Verzeichnis für die App.

  python3 tools/stimmen/paket.py <Ziel.bin> <Verzeichnis.json> <Adresse der Datei>

Die Datei ist nichts als die MP3-Dateien hintereinander. Das Verzeichnis sagt, wo jede beginnt, wie lang sie ist und zu welchem Text sie
gehört (Prüfsumme aus aufnahmen.json). Die App liest daraus einzelne Sätze, ohne etwas zu entpacken (lib/Service/Voices.php).
Läuft beim Release (tools/paket.sh). Nötig, weil der App Store höchstens 30 MiB je Paket annimmt.
"""
import hashlib
import json
import pathlib
import sys

import liste as L


def packen(ziel, adresse, ordner=None):
    ordner = ordner or L.AUDIO
    summen = json.loads((ordner / "aufnahmen.json").read_text(encoding="utf-8"))
    index, stelle, h = {}, 0, hashlib.sha256()
    with open(ziel, "wb") as f:
        for k in sorted(summen):
            ton = (ordner / f"{k}.mp3").read_bytes()
            index[k] = [stelle, len(ton), summen[k]]
            stelle += len(ton)
            h.update(ton)
            f.write(ton)
    return {"url": adresse, "bytes": stelle, "sha256": h.hexdigest(), "index": index}


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    d = packen(sys.argv[1], sys.argv[3])
    pathlib.Path(sys.argv[2]).write_text(json.dumps(d, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(d['index'])} Aufnahmen, {d['bytes'] / 2**20:.1f} MiB")
