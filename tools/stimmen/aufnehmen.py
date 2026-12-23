#!/usr/bin/env python3
"""Nimmt die Sprechliste mit ElevenLabs auf: je Absatz eine Datei audio/de/<Absatz>.mp3.

  python3 tools/stimmen/aufnehmen.py                  zeigt nur, was fehlt und was es kostet
  python3 tools/stimmen/aufnehmen.py --los dorf1      nimmt die fehlenden Absätze von dorf1 auf
  python3 tools/stimmen/aufnehmen.py --los            nimmt alles auf, was fehlt
  python3 tools/stimmen/aufnehmen.py --los --neu dorf1-4   nimmt diesen Absatz noch einmal auf

Der Schlüssel kommt aus der Umgebungsvariable ELEVENLABS_API_KEY und gehört nie ins Repo.
Jede Anfrage kostet Guthaben. Deshalb: nichts doppelt, kein zweiter Versuch, beim ersten Fehler Schluss.
Danach python3 src/build.py ausführen, sonst kennt die App die neuen Dateien nicht.
"""
import argparse
import json
import os
import sys
import urllib.error
import urllib.request

import liste as L

URL = "https://api.elevenlabs.io/v1/text-to-dialogue?output_format="


def hole(koerper, form, key):
    r = urllib.request.Request(URL + form, json.dumps(koerper).encode(), {"xi-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=300) as a:
        return a.read()


def main(argv=None, hole=hole):
    p = argparse.ArgumentParser(description="Sprechliste aufnehmen")
    p.add_argument("was", nargs="*", help="Szenen (dorf1) oder Absätze (dorf1-4), leer = alles")
    p.add_argument("--los", action="store_true", help="wirklich aufnehmen, kostet Guthaben")
    p.add_argument("--neu", action="store_true", help="auch vorhandene Aufnahmen ersetzen")
    a = p.parse_args(argv)
    alle, b, da = L.lesen(), L.besetzung(), L.aufgenommen()
    fremd = [w for w in a.was if not any(w in (k, k.split("-")[0]) for k in alle)]
    if fremd:
        sys.exit("Nicht in der Sprechliste: " + ", ".join(fremd))
    if a.neu and not a.was:
        sys.exit("--neu nur mit Szene oder Absatz, sonst würde alles noch einmal bezahlt.")
    offen = [k for k in alle if (not a.was or k in a.was or k.split("-")[0] in a.was) and (a.neu or k not in da)]
    zeichen = {k: sum(len(t) for _, t in alle[k]) for k in offen}
    for k in offen:
        print(f"{k:12} {zeichen[k]:5} Zeichen  {', '.join(dict.fromkeys(f for f, _ in alle[k]))}")
    print(f"{len(offen)} Absätze, {sum(zeichen.values())} Zeichen, vorhanden: {len(da)} von {len(alle)}")
    if not a.los or not offen:
        return
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not key:
        sys.exit("ELEVENLABS_API_KEY fehlt.")
    L.AUDIO.mkdir(parents=True, exist_ok=True)
    datei = L.AUDIO / "aufnahmen.json"
    stand = json.loads(datei.read_text(encoding="utf-8")) if datei.exists() else {}
    for k in offen:
        try:
            ton = hole(L.anfrage(alle[k], b), b["format"], key)
        except urllib.error.HTTPError as e:
            sys.exit(f"{k}: ElevenLabs meldet {e.code}: {e.read(400).decode('utf-8', 'replace')}")
        except OSError as e:
            sys.exit(f"{k}: keine Antwort ({e}). Vor einem neuen Versuch im ElevenLabs-Verlauf nachsehen.")
        if len(ton) < 1000 or not (ton[:3] == b"ID3" or ton[0] == 0xFF):
            sys.exit(f"{k}: Antwort ist keine MP3-Datei.")
        (L.AUDIO / f"{k}.mp3").write_bytes(ton)
        stand[k] = L.summe(alle[k], b)
        # Nach jedem Absatz sichern: Bezahltes geht bei einem Abbruch nicht verloren.
        datei.write_text(json.dumps({x: stand[x] for x in alle if x in stand}, indent=1) + "\n", encoding="utf-8")
        print("fertig:", k, flush=True)


if __name__ == "__main__":
    main()
