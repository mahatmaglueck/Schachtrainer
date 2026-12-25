"""Wer sagt was, und was davon ist aufgenommen? Genutzt von aufnehmen.py, proben.py, src/build.py, tools/geschichten/paket.py und tests/stimmen_test.py.

stimmen/<Sprache>/reise/   Vorlesen: Reise, Saison, Narrenkalender, Prolog und Einleitungen der Minispiele
stimmen/<Sprache>/brett/   Trainer und Gegner am Brett
Darin steht jeweils texte.txt (wer sagt was) und aufnahmen.json (was es gibt und wo es liegt). Die Aufnahmen selbst liegen beim Release „stimmen“,
je Ordner eine Datei: nichts als die MP3-Dateien hintereinander. aufnahmen.json sagt, wo jede beginnt, wie lang sie ist und zu welchem Text sie
gehört (Prüfsumme). Die App liest daraus einzelne Sätze, ohne etwas zu entpacken (lib/Service/Voices.php).
"""
import hashlib
import json
import pathlib
import re
import sys

HIER = pathlib.Path(__file__).resolve().parent
ROOT = HIER.parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import inhalte  # noqa: E402

STIMMEN = ROOT / "stimmen"
FIGUREN = ROOT / "inhalte" / "figuren"
SPRACHEN = ("de", "en", "es", "fr", "it", "ja", "nl", "pl", "pt", "ru", "zh")
TEILE = ("reise", "brett")
ADRESSE = "https://github.com/mahatmaglueck/Schachtrainer/releases/download/stimmen"


def teil(k):
    """Sätze am Brett heißen <Figur>-k…, feste Sätze der Trainer <Figur>-pr1, -cr1 oder -end1."""
    return "brett" if re.search(r"-(k[0-9a-f]{8}|(pr|cr|end)\d+)$", k) else "reise"


def lesen(pfad):
    """{Absatz: [(Figur, Text), …]} aus einer Datei"""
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


def geschichten(nachladen=(False, True)):
    """{Absatz: Teile} auf Deutsch, aus allen sprecher.txt unter inhalte/geschichten/. Zuletzt, was ohne App-Update erscheint."""
    return {k: t for n in nachladen for g in inhalte.alle() if g.nachladen == n and (g.ordner / "sprecher.txt").is_file() for k, t in lesen(g.ordner / "sprecher.txt").items()}


def texte(sprache="de"):
    """Alles, was in dieser Sprache gesprochen wird: erst die Reise, dann das Brett. Deutsch kommt aus den Geschichten selbst."""
    d = STIMMEN / sprache
    if sprache == "de":
        return {**geschichten(), **lesen(d / "brett" / "trainer.txt"), **lesen(d / "brett" / "texte.txt")}
    return {**lesen(d / "reise" / "texte.txt"), **lesen(d / "brett" / "texte.txt")}


NACHLADEN = "# Ab hier: Geschichten, die ohne App-Update erscheinen. Es gibt sie nur auf Deutsch zu hören."


def abschrift():
    """stimmen/de/reise/texte.txt: alle sprecher.txt der Geschichten hintereinander, damit jede Sprache gleich aussieht."""
    out = ["# Sprechliste de. Erzeugt von src/build.py aus den sprecher.txt unter inhalte/geschichten/. Dort ändern."]
    for n in (False, True):
        out += ["", NACHLADEN] if n else []
        for k, t in geschichten([n]).items():
            out += ["", f"[{k}]", *(f"{f}: {x}" for f, x in t)]
    return "\n".join(out) + "\n"


def figuren():
    """{Ordner: Inhalt von figur.json}"""
    return {p.parent.name: json.loads(p.read_text(encoding="utf-8")) for p in sorted(FIGUREN.glob("*/figur.json"))}


def besetzung():
    """Modell und Format aus stimmen.json, die Stimmen aus inhalte/figuren/<Name>/figur.json."""
    b = json.loads((HIER / "stimmen.json").read_text(encoding="utf-8"))
    return {**b, "stimmen": {n: f["stimme"]["voice_id"] for n, f in figuren().items() if f.get("stimme")}}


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


def summe(k, teile, b, sprache="de"):
    roh = json.dumps([anfrage(teile, b, sprache), format_fuer(k, b)], ensure_ascii=False, sort_keys=True)
    return hashlib.sha1(roh.encode()).hexdigest()[:10]


def verzeichnis(sprache, name):
    return STIMMEN / sprache / name / "aufnahmen.json"


def pakete(sprache):
    """{reise: {url, bytes, sha256, index}, brett: …}, soweit es sie gibt"""
    return {n: json.loads(p.read_text(encoding="utf-8")) for n in TEILE if (p := verzeichnis(sprache, n)).is_file()}


def schreiben(sprache, name, paket):
    """Je Aufnahme eine Zeile: [Anfang, Länge, Prüfsumme des Textes]"""
    zeilen = ",\n".join(f"  {json.dumps(k)}: {json.dumps(e)}" for k, e in paket["index"].items())
    p = verzeichnis(sprache, name)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(f' {{"url": {json.dumps(paket["url"])},\n "bytes": {paket["bytes"]},\n "sha256": "{paket["sha256"]}",\n "index": {{\n{zeilen}\n }}}}\n'[1:], encoding="utf-8")


def packen(sprache, ton, ordner):
    """{Absatz: (Aufnahme, Prüfsumme)} in eine Datei je Teil. Der Name trägt die Prüfsumme: Eine ältere App findet so weiter ihre Datei."""
    for name in TEILE:
        index, roh = {}, bytearray()
        for k in sorted(k for k in ton if teil(k) == name):
            index[k] = [len(roh), len(ton[k][0]), ton[k][1]]
            roh += ton[k][0]
        if index:
            h = hashlib.sha256(roh).hexdigest()
            datei = f"stimmen-{sprache}-{name}-{h[:12]}.bin"
            (pathlib.Path(ordner) / datei).write_bytes(roh)
            schreiben(sprache, name, {"url": f"{ADRESSE}/{datei}", "bytes": len(roh), "sha256": h, "index": index})


def aufnahmen(sprache, ordner, nur=TEILE):
    """{Absatz: (Aufnahme, Prüfsumme)} aus den Dateien in ordner. Fehlt eine oder ist sie beschädigt, lieber abbrechen als neu bezahlen."""
    out = {}
    for name, p in pakete(sprache).items():
        if name not in nur:
            continue
        datei = pathlib.Path(ordner) / p["url"].rsplit("/", 1)[1]
        if not datei.is_file():
            sys.exit(f"Es fehlt {datei}. Holen: bash tools/stimmen/holen.sh {sprache} {ordner}")
        roh = datei.read_bytes()
        if len(roh) != p["bytes"] or hashlib.sha256(roh).hexdigest() != p["sha256"]:
            sys.exit("Beschädigt: " + p["url"])
        out.update({k: (roh[a:a + n], h) for k, (a, n, h) in p["index"].items()})
    return out


def aufgenommen(sprache="de", liste=None):
    """{Absatz: Prüfsumme} für alle Aufnahmen, die noch zum heutigen Text und zur Stimme passen."""
    liste, b = texte(sprache) if liste is None else liste, besetzung()
    return {k: h for p in pakete(sprache).values() for k, (_, _, h) in p["index"].items() if k in liste and summe(k, liste[k], b, sprache) == h}


def bereinigen():
    """Veraltete Einträge streichen. Die App bietet nur an, was in aufnahmen.json steht."""
    for sprache in SPRACHEN:
        gut = aufgenommen(sprache)
        for name, p in pakete(sprache).items():
            index = {k: e for k, e in p["index"].items() if k in gut}
            if index != p["index"]:
                schreiben(sprache, name, {**p, "index": index})
