#!/usr/bin/env python3
"""Stimmen mit ElevenLabs aufnehmen: was in einer Sprache noch fehlt, und packen. Deutsch (de) geht genauso wie jede andere Sprache.

  python3 tools/stimmen/aufnehmen.py de                              zeigt nur, was fehlt und wie viele Zeichen das sind
  python3 tools/stimmen/aufnehmen.py de --los                        nimmt alles auf, was fehlt
  python3 tools/stimmen/aufnehmen.py de --los --was dorf1 nz1-2      nur diese Szenen oder Absätze
  python3 tools/stimmen/aufnehmen.py de --los --neu --was dorf1-4    diesen Absatz noch einmal
  python3 tools/stimmen/aufnehmen.py en --nur erna,gegner,reise      nur diese Stimmen (gegner = alle am Brett, die keine Trainer sind)
  python3 tools/stimmen/aufnehmen.py en --los --max 5000             höchstens so viele Zeichen

Was gesprochen wird und wo die Aufnahmen liegen: liste.py. Im Ordner (--ordner, sonst build) müssen die bisherigen Dateien dieser Sprache liegen
(tools/stimmen/holen.sh), sie werden übernommen und nicht neu bezahlt. Ebenso Aufnahmen, die eine Geschichte im Ordner „ton“ mitbringt (Storymaker). Neue Dateien gehören danach zum Release „stimmen“ (Workflow „Aufnahme“).
Zu jeder Figur gehört eine Stimmprobe (inhalte/figuren/<Name>/stimmprobe.mp3). Fehlt sie, zählt sie auf Deutsch als Absatz „probe-<Name>“.
Der Schlüssel kommt aus ELEVENLABS_API_KEY und gehört nie ins Repo. Jede Anfrage kostet Guthaben: nichts doppelt, beim ersten Fehler Schluss,
Bezahltes wird immer gepackt.
"""
import argparse
import collections
import concurrent.futures as cf
import json
import os
import pathlib
import sys
import threading
import time
import urllib.error
import urllib.request

import liste as L

URL = "https://api.elevenlabs.io/v1/text-to-dialogue?output_format="
URL_TON = "https://api.elevenlabs.io/v1/sound-generation?output_format="
TRAINER = ("erna", "gustav", "theo", "fridolin", "irina")
ZUGLEICH = 5


def hole(koerper, form, key):
    r = urllib.request.Request((URL if "inputs" in koerper else URL_TON) + form, json.dumps(koerper).encode(), {"xi-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=300) as a:
        return a.read()


def gruppe(k):
    """Wer spricht? Am Brett der Trainer oder „gegner“, sonst „reise“. Lob und Kritik (erna-pr1) gehören zum Trainer."""
    wer = k.split("-")[0]
    return wer if wer in TRAINER else "gegner" if L.teil(k) == "brett" else "reise"


def probe(name):
    return L.FIGUREN / name / "stimmprobe.mp3"


def proben(liste):
    """Stimmproben mit eigenem Text: {probe-<Name>: Teile}. Sonst nennt „probe“ einen Absatz der Liste."""
    return {f"probe-{n}": [(n, f["stimme"]["probe"])] for n, f in L.figuren().items() if f.get("stimme") and f["stimme"]["probe"] not in liste}


def glatt(teile):
    return [[f, "".join(c for c in t.lower() if c.isalnum())] for f, t in teile]


def mitgebracht(liste):
    """Aufnahmen aus dem Storymaker: {Absatz: Datei} aus inhalte/geschichten/…/ton/. Nur wenn Sprecher und Wortlaut noch stimmen."""
    out = {}
    for p in sorted((L.FIGUREN.parent / "geschichten").glob("**/ton/texte.json")):
        for k, teile in json.loads(p.read_text(encoding="utf-8")).items():
            if k in liste and glatt(teile) == glatt(liste[k]) and (p.parent / f"{k}.mp3").is_file():
                out[k] = p.parent / f"{k}.mp3"
    return out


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
        except OSError as e:
            raise RuntimeError(f"{k}: keine Antwort ({e}). Vor einem neuen Versuch im ElevenLabs-Verlauf nachsehen.") from None
    if len(ton) < 1000 or not (ton[:3] == b"ID3" or ton[0] == 0xFF):
        raise RuntimeError(f"{k}: Antwort ist keine MP3-Datei.")
    return ton


def main(argv=None, hole=hole):
    p = argparse.ArgumentParser(description="Stimmen einer Sprache aufnehmen")
    p.add_argument("sprache", choices=L.SPRACHEN)
    p.add_argument("--los", action="store_true", help="wirklich aufnehmen, kostet Guthaben")
    p.add_argument("--was", nargs="*", default=[], help="Szenen (dorf1) oder Absätze (dorf1-4), leer oder „alles“ = alles")
    p.add_argument("--neu", action="store_true", help="auch vorhandene Aufnahmen ersetzen, nur mit --was")
    p.add_argument("--nur", default="", help="Stimmen, durch Komma getrennt")
    p.add_argument("--max", type=int, default=0, help="höchstens so viele Zeichen")
    p.add_argument("--ordner", type=pathlib.Path, default=pathlib.Path("build"))
    a = p.parse_args(argv)
    was, nur = [w for w in a.was if w != "alles"], set(filter(None, a.nur.split(",")))
    if nur - {*TRAINER, "gegner", "reise"}:
        sys.exit("Unbekannte Stimme: " + ", ".join(sorted(nur - {*TRAINER, "gegner", "reise"})))
    if a.neu and not was:
        sys.exit("--neu nur mit Szene oder Absatz, sonst würde alles noch einmal bezahlt.")
    liste, b = L.texte(a.sprache), L.besetzung()
    eigene = proben(liste) if a.sprache == "de" else {}
    alle, da = {**liste, **eigene}, L.aufgenommen(a.sprache, liste)
    vorhanden = set(da) | {k for k in eigene if probe(k[6:]).is_file()}
    fremd = [w for w in was if not any(w in (k, k.split("-")[0]) for k in alle)]
    if fremd:
        sys.exit("Nicht in der Sprechliste: " + ", ".join(fremd))
    mit = mitgebracht(liste) if a.sprache == "de" and not a.neu else {}
    offen, zeichen = [], collections.Counter()
    for k, t in alle.items():
        n = 0 if k in mit else sum(len(x) for _, x in t)
        if k in vorhanden and not a.neu or was and not {k, k.split("-")[0]} & set(was) or nur and gruppe(k) not in nur or a.max and sum(zeichen.values()) + n > a.max:
            continue
        offen.append(k)
        zeichen[gruppe(k)] += n
    for k in offen[:60]:
        print(f"{k:16} {', '.join(dict.fromkeys(f for f, _ in alle[k]))}")
    if len(offen) > 60:
        print("… und", len(offen) - 60, "weitere")
    print(f"{a.sprache}: {len(offen)} offen, {sum(zeichen.values())} Zeichen {dict(zeichen)}, vorhanden {len(vorhanden)} von {len(alle)}" + (f", aus dem Storymaker {len(set(offen) & set(mit))}" if set(offen) & set(mit) else ""), flush=True)
    if not a.los or not offen:
        return
    key, fehler, halt = os.environ.get("ELEVENLABS_API_KEY", "").strip(), [], threading.Event()
    if not key and set(offen) - set(mit):
        sys.exit("ELEVENLABS_API_KEY fehlt.")
    a.ordner.mkdir(parents=True, exist_ok=True)
    # Nur was zum heutigen Text passt, bleibt im Paket.
    ton = {k: x for k, x in L.aufnahmen(a.sprache, a.ordner).items() if da.get(k) == x[1]}

    def eine(k):
        if halt.is_set():
            return
        try:
            neu = mit[k].read_bytes() if k in mit else holen(k, alle[k], b, a.sprache, key, hole)
        except RuntimeError as e:
            halt.set()
            fehler.append(str(e))
            return
        if k in eigene:
            probe(k[6:]).write_bytes(neu)
        else:
            ton[k] = (neu, L.summe(k, alle[k], b, a.sprache))
    with cf.ThreadPoolExecutor(ZUGLEICH) as pool:
        for i, _ in enumerate(pool.map(eine, offen), 1):
            if i % 200 == 0:
                print(i, "von", len(offen), flush=True)
    if any(k in ton for k in offen):
        L.packen(a.sprache, ton, a.ordner)
    if a.sprache == "de":  # Ist die Stimmprobe ein Absatz der Reise, klingt sie wie dort.
        for n, f in L.figuren().items():
            k = (f.get("stimme") or {}).get("probe")
            if k in offen and k in ton:
                probe(n).write_bytes(ton[k][0])
    for name, x in L.pakete(a.sprache).items():
        print(f"{a.sprache} {name}: {len(x['index'])} Aufnahmen, {x['bytes'] / 2**20:.1f} MiB")
    if fehler:
        sys.exit("\n".join(fehler))


if __name__ == "__main__":
    main()
