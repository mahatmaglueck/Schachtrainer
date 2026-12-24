#!/usr/bin/env python3
"""Packt die Aufnahmen in zwei Dateien und schreibt dazu das Verzeichnis für die App.

  python3 tools/stimmen/paket.py <Zielordner> <Verzeichnis.json> <Adresse des Ordners beim Release>

stimmen-brett.bin        Trainer und Gegner am Brett. Holt der Server nach der Installation von selbst.
stimmen-geschichten.bin  Reise, Saison, Prolog und Einleitungen der Minispiele. Lädt man in den persönlichen Einstellungen.
Jede Datei ist nichts als die MP3-Dateien hintereinander. Das Verzeichnis sagt, wo jede beginnt, wie lang sie ist und zu welchem Text sie
gehört (Prüfsumme aus aufnahmen.json). Die App liest daraus einzelne Sätze, ohne etwas zu entpacken (lib/Service/Voices.php).
Läuft beim Release (tools/paket.sh). Nötig, weil der App Store höchstens 30 MiB je Paket annimmt.
"""
import hashlib
import json
import pathlib
import re
import sys

import liste as L


def teil(k):
    """Sätze am Brett heißen <Figur>-k…, feste Sätze der Trainer <Figur>-pr1, -cr1 oder -end1."""
    return "brett" if re.search(r"-(k[0-9a-f]{8}|(pr|cr|end)\d+)$", k) else "geschichten"


def packen(ziel, adresse, ordner=None):
    ordner, ziel = ordner or L.AUDIO, pathlib.Path(ziel)
    eigene = L.nachladbar()  # stecken in ihrem eigenen Paket: tools/geschichten/paket.py
    summen = {k: h for k, h in json.loads((ordner / "aufnahmen.json").read_text(encoding="utf-8")).items() if k not in eigene}
    alles = {}
    for name in ("brett", "geschichten"):
        index, stelle, h = {}, 0, hashlib.sha256()
        with open(ziel / f"stimmen-{name}.bin", "wb") as f:
            for k in sorted(x for x in summen if teil(x) == name):
                ton = (ordner / f"{k}.mp3").read_bytes()
                index[k] = [stelle, len(ton), summen[k]]
                stelle += len(ton)
                h.update(ton)
                f.write(ton)
        alles[name] = {"url": f"{adresse}/stimmen-{name}.bin", "bytes": stelle, "sha256": h.hexdigest(), "index": index}
    return alles


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    d = packen(sys.argv[1], sys.argv[3])
    pathlib.Path(sys.argv[2]).write_text(json.dumps(d, separators=(",", ":")) + "\n", encoding="utf-8")
    for name, x in d.items():
        print(f"{name}: {len(x['index'])} Aufnahmen, {x['bytes'] / 2**20:.1f} MiB")
