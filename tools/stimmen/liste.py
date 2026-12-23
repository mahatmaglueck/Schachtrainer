"""Liest die Sprechliste und die Liste der Aufnahmen. Genutzt von aufnehmen.py, src/build.py und tests/stimmen_test.py."""
import hashlib
import json
import pathlib
import re

HIER = pathlib.Path(__file__).resolve().parent
ROOT = HIER.parent.parent
AUDIO = ROOT / "audio" / "de"
FIGUREN = ROOT / "figuren"


def lesen(pfad=HIER / "sprechliste.txt"):
    """{Absatz: [(Figur, Text), …]} in der Reihenfolge der Geschichte."""
    liste, teile = {}, None
    for nr, zeile in enumerate(pfad.read_text(encoding="utf-8").splitlines(), 1):
        zeile = zeile.strip()
        if not zeile or zeile.startswith("#"):
            continue
        kopf = re.fullmatch(r"\[([a-z]+\d*-(?:\d+|out|lose|other|say|(?:pr|cr|end)\d+))\]", zeile)
        satz = re.fullmatch(r"([a-z]+): (.+)", zeile)
        if kopf and kopf[1] not in liste:
            teile = liste[kopf[1]] = []
        elif satz and teile is not None:
            teile.append((satz[1], satz[2]))
        else:
            raise SystemExit(f"{pfad.name}, Zeile {nr}: nicht lesbar oder doppelt: {zeile[:60]}")
    return liste


def figuren():
    """{Ordner: Inhalt von figur.json}"""
    return {p.parent.name: json.loads(p.read_text(encoding="utf-8")) for p in sorted(FIGUREN.glob("*/figur.json"))}


def besetzung():
    """Modell und Format aus stimmen.json, die Stimmen aus figuren/<Name>/figur.json."""
    b = json.loads((HIER / "stimmen.json").read_text(encoding="utf-8"))
    return {**b, "stimmen": {n: f["stimme"]["voice_id"] for n, f in figuren().items() if f.get("stimme")}}


def proben():
    """{Ordner: Teile} für Figuren, deren Stimmprobe eigener Text ist. Sonst nennt „probe“ einen Absatz."""
    liste = lesen()
    return {n: [(n, f["stimme"]["probe"])] for n, f in figuren().items() if f.get("stimme") and f["stimme"]["probe"] not in liste}


def anfrage(teile, b):
    """Inhalt der Anfrage an ElevenLabs. Derselbe Inhalt ergibt dieselbe Prüfsumme."""
    return {"model_id": b["modell"], "language_code": "de",
            "inputs": [{"text": t, "voice_id": b["stimmen"][f]} for f, t in teile]}


def summe(teile, b):
    roh = json.dumps([anfrage(teile, b), b["format"]], ensure_ascii=False, sort_keys=True)
    return hashlib.sha1(roh.encode()).hexdigest()[:10]


def aufgenommen():
    """{Absatz: Prüfsumme} für alle Aufnahmen, die noch zum heutigen Text und zur Stimme passen."""
    datei = AUDIO / "aufnahmen.json"
    alt = json.loads(datei.read_text(encoding="utf-8")) if datei.exists() else {}
    b = besetzung()
    return {k: summe(t, b) for k, t in lesen().items()
            if alt.get(k) == summe(t, b) and (AUDIO / f"{k}.mp3").is_file()}


def schreiben(stand):
    (AUDIO / "aufnahmen.json").write_text(json.dumps({k: stand[k] for k in lesen() if k in stand}, indent=1) + "\n", encoding="utf-8")


def bereinigen():
    """Veraltete Einträge streichen. Die App bietet nur an, was in aufnahmen.json steht."""
    datei, gut = AUDIO / "aufnahmen.json", aufgenommen()
    if datei.exists() and json.loads(datei.read_text(encoding="utf-8")) != gut:
        schreiben(gut)
