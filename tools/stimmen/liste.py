"""Liest die Sprechliste und die Liste der Aufnahmen. Genutzt von aufnehmen.py, src/build.py und tests/stimmen_test.py."""
import hashlib
import json
import pathlib
import re
import sys

HIER = pathlib.Path(__file__).resolve().parent
ROOT = HIER.parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import inhalte  # noqa: E402

AUDIO = ROOT / "audio" / "de"
FIGUREN = ROOT / "inhalte" / "figuren"


def lesen(pfad=None):
    """{Absatz: [(Figur, Text), …]}: erst die Geschichten (sprecher.txt in ihrem Ordner), dann die Trainersätze und die Sätze am Brett, dann die Geschichten zum Nachladen."""
    if pfad is None:
        return {**geschichten(False), **lesen(HIER / "trainer.txt"), **lesen(HIER / "brett.txt"), **nachladbar()}
    liste, teile = {}, None
    for nr, zeile in enumerate(pfad.read_text(encoding="utf-8").splitlines(), 1):
        zeile = zeile.strip()
        if not zeile or zeile.startswith(("#", "zeigt: ")):
            continue
        kopf = re.fullmatch(r"\[([a-z]+\d*-(?:\d+|out|lose|other|say|ton|(?:pr|cr|end)\d+|k[0-9a-f]{8}))\]", zeile)
        satz = re.fullmatch(r"([a-z]+): (.+)", zeile)
        if kopf and kopf[1] not in liste:
            teile = liste[kopf[1]] = []
        elif satz and teile is not None:
            teile.append((satz[1], satz[2]))
        else:
            raise SystemExit(f"{pfad.name}, Zeile {nr}: nicht lesbar oder doppelt: {zeile[:60]}")
    return liste


def geschichten(nachladen):
    """{Absatz: Teile} aus allen sprecher.txt unter inhalte/geschichten/"""
    return {k: t for g in inhalte.alle() if g.nachladen == nachladen and (g.ordner / "sprecher.txt").is_file() for k, t in lesen(g.ordner / "sprecher.txt").items()}


def nachladbar():
    """Absätze der Geschichten, die ohne App-Update erscheinen. Ihre Aufnahmen stecken in ihrem eigenen Paket."""
    return geschichten(True)


def figuren():
    """{Ordner: Inhalt von figur.json}"""
    return {p.parent.name: json.loads(p.read_text(encoding="utf-8")) for p in sorted(FIGUREN.glob("*/figur.json"))}


def besetzung():
    """Modell und Format aus stimmen.json, die Stimmen aus inhalte/figuren/<Name>/figur.json."""
    b = json.loads((HIER / "stimmen.json").read_text(encoding="utf-8"))
    return {**b, "stimmen": {n: f["stimme"]["voice_id"] for n, f in figuren().items() if f.get("stimme")}}


def proben():
    """{Ordner: Teile} für Figuren, deren Stimmprobe eigener Text ist. Sonst nennt „probe“ einen Absatz."""
    liste = lesen()
    return {n: [(n, f["stimme"]["probe"])] for n, f in figuren().items() if f.get("stimme") and f["stimme"]["probe"] not in liste}


def anfrage(teile, b, sprache="de"):
    """Inhalt der Anfrage an ElevenLabs. Derselbe Inhalt ergibt dieselbe Prüfsumme."""
    if teile[0][0] == "ton":  # Geräusch: „ton: 6 Beschreibung“ mit Länge in Sekunden
        dauer, text = teile[0][1].split(" ", 1)
        return {"model_id": b["modell_ton"], "text": text, "duration_seconds": int(dauer)}
    return {"model_id": b["modell"], "language_code": sprache,
            "inputs": [{"text": t, "voice_id": b["stimmen"][f]} for f, t in teile]}


def format_fuer(k, b):
    """Kurze Sätze am Brett brauchen weniger Platz als die Geschichte."""
    return b["format_brett" if "-k" in k else "format"]


def summe(teile, b, k=""):
    roh = json.dumps([anfrage(teile, b), format_fuer(k, b)], ensure_ascii=False, sort_keys=True)
    return hashlib.sha1(roh.encode()).hexdigest()[:10]


def aufgenommen():
    """{Absatz: Prüfsumme} für alle Aufnahmen, die noch zum heutigen Text und zur Stimme passen."""
    datei = AUDIO / "aufnahmen.json"
    alt = json.loads(datei.read_text(encoding="utf-8")) if datei.exists() else {}
    b = besetzung()
    return {k: summe(t, b, k) for k, t in lesen().items()
            if alt.get(k) == summe(t, b, k) and (AUDIO / f"{k}.mp3").is_file()}


def schreiben(stand):
    (AUDIO / "aufnahmen.json").write_text(json.dumps({k: stand[k] for k in lesen() if k in stand}, indent=1) + "\n", encoding="utf-8")


def bereinigen():
    """Veraltete Einträge streichen. Die App bietet nur an, was in aufnahmen.json steht."""
    datei, gut = AUDIO / "aufnahmen.json", aufgenommen()
    if datei.exists() and json.loads(datei.read_text(encoding="utf-8")) != gut:
        schreiben(gut)
