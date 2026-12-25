#!/usr/bin/env python3
"""Prüft neue Geschichten und packt sie zum Nachladen, ohne dass es ein App-Update braucht.

  python3 tools/geschichten/paket.py                 prüft alles unter geschichten/
  python3 tools/geschichten/paket.py <Zielordner>    prüft und packt: je Geschichte eine .bin, dazu verzeichnis.txt

verzeichnis.txt wird danach unterschrieben und als verzeichnis.json veröffentlicht (.github/workflows/geschichten.yml).
Aufbau einer Geschichte: geschichten/README.md. Was der Server annimmt, steht in lib/Service/StoryFormat.php, hier wird strenger geprüft:
Gibt es Gegner, Aufgabenthemen und Endspiele wirklich, sind alle Sprachen da, passt die Aufnahme zum Text?
"""
import hashlib
import json
import pathlib
import re
import sys
import time

R = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(R / "tools/stimmen"))
import liste as L  # noqa: E402

ADRESSE = "https://github.com/mahatmaglueck/Schachtrainer/releases/download/geschichten"
SPRACHEN = ["de", "en", "es", "fr", "pt", "zh", "ru", "nl", "it", "pl", "ja"]
MAX_BILD, MAX_PAKET = 400 * 1024, 8 * 1024 * 1024


class Fehler(Exception):
    pass


def lies(name):
    return (R / name).read_text(encoding="utf-8")


def stufe():
    return int(re.search(r"const LEVEL = (\d+);", lies("lib/Service/StoryFormat.php"))[1])


def bekannt():
    """Was die App schon kennt: Gegner, Themen, Endspiele, Farben und vergebene Kennungen."""
    kalender = lies("src/app/35-held-narrenkalender.js")
    figuren = lies("src/app/05-modi-spielen.js") + kalender.split("];")[0]
    return {
        "bots": set(re.findall(r"\{\s*id: ?'([a-z]+)',\s*e: ?'", figuren)),
        "themes": set(re.findall(r"'([A-Za-z0-9]+)' => '", lies("lib/Service/Puzzles.php").split("const THEMES = [")[1].split("];")[0])),
        "endings": set(re.findall(r"\{\s*id: ?'([a-z0-9]+)',\s*(?:min|max):", lies("src/app/13-endspiele.js"))),
        "colors": set(re.findall(r"^ +([a-z]+\d+[a-z0-9]*): ?'#", lies("src/app/00-art.js"), re.M)),
        "ids": set(re.findall(r"\{\s*id: ?'([a-z]+)',(?!\s*e:)", kalender)),
        "steps": set(re.findall(r"N_\(\s*'([a-z]+\d)'", kalender)) | set(re.findall(r'"k":"([a-z]+\d+)"', lies("src/app/30-held-basis.js"))),
    }


def glatt(t):
    # Wie in tests/stimmen_test.py: Nach ! und ? fällt das Komma vor „sagt er“ beim Sprechen weg.
    return re.sub(r"([!?]),", r"\1", re.sub(r"[\s„“]|\[[a-z ,]+\]", "", t))


def absaetze(s):
    """Absatz → deutscher Text, so wie ihn die App vorliest."""
    out = {}
    for nr, x in enumerate(s["steps"], 1):
        k = f"{s['id']}{nr}"
        out.update({f"{k}-{i}": p for i, p in enumerate(x["story"]["de"], 1)})
        for ende, feld in (("out", "out"), ("lose", "outLose"), ("other", "outOther"), ("say", "say")):
            if feld in x:
                out[f"{k}-{ende}"] = x[feld]["de"]
    return out


def texte(v, pfad=""):
    """Jeder übersetzte Text mit seinem Ort."""
    if isinstance(v, dict) and "de" in v:
        yield pfad, v
    elif isinstance(v, (dict, list)):
        for k, x in (v.items() if isinstance(v, dict) else enumerate(v, 1)):
            yield from texte(x, f"{pfad}/{k}")


def pruefen(ordner, sprachen=SPRACHEN):
    """Eine Geschichte lesen und prüfen. Gibt ihren Inhalt und die Namen ihrer Bilder zurück."""
    ordner = pathlib.Path(ordner)
    b, maengel = bekannt(), []
    s = json.loads((ordner / "geschichte.json").read_text(encoding="utf-8"))

    def soll(ok, was):
        if not ok:
            maengel.append(was)

    soll(s.get("id") == ordner.name and re.fullmatch(r"[a-z]{3,10}", s["id"]), "id: 3 bis 10 kleine Buchstaben, gleich dem Ordner")
    soll(s["id"] not in b["ids"], "id: gibt es schon in der App")
    try:
        time.strptime("2023-" + s["date"], "%Y-%m-%d")
    except ValueError:
        maengel.append("date: MM-TT, nicht der 29. Februar")
    soll(3 <= s["days"] <= 31, "days: 3 bis 31")
    soll(len(s["colors"]) == 2 and set(s["colors"]) <= b["colors"], "colors: zwei Namen aus src/app/00-art.js")
    for ort, t in texte(s):
        fehlt = [x for x in sprachen if not t.get(x)]
        soll(not fehlt, f"{ort}: es fehlt {', '.join(fehlt)}")
        alle = [z for v in t.values() for z in (v if isinstance(v, list) else [v])]
        soll(all(z.strip() and len(z) <= 1500 and not re.search(r'[<>"\\\x00-\x1f]', z) for z in alle), f"{ort}: leer, zu lang oder mit < > \" \\")
        soll(len({len(v) for v in t.values() if isinstance(v, list)}) <= 1, f"{ort}: gleich viele Absätze in jeder Sprache")
    f = s.get("figure")
    if f:
        soll(f["id"] not in b["bots"], "figure: Kennung ist vergeben")
        b["bots"].add(f["id"])
    soll(2 <= len(s["steps"]) <= 4, "steps: 2 bis 4 Abschnitte")
    for nr, x in enumerate(s["steps"], 1):
        t, wo = x["task"], f"Abschnitt {nr}"
        soll(f"{s['id']}{nr}" not in b["steps"], f"{wo}: Kennung {s['id']}{nr} gibt es schon")
        soll((t["type"] == "duel") == (nr == len(s["steps"])), f"{wo}: genau der letzte Abschnitt ist ein Duell")
        if t["type"] == "duel":
            soll(t["bot"] in b["bots"], f"{wo}: Gegner {t['bot']} gibt es nicht")
            soll(bool(t.get("cond")) == ("rule" in x), f"{wo}: rule nennt die Bedingung aus cond")
            soll(t["need"] != "face" or "outLose" in x, f"{wo}: outLose fehlt")
        else:
            soll("button" in x, f"{wo}: button fehlt")
        soll(t["type"] != "tactics" or set(t["themes"]) <= b["themes"], f"{wo}: unbekanntes Thema")
        soll(t["type"] != "ending" or t["ending"] in b["endings"], f"{wo}: unbekanntes Endspiel")
    bilder = [f"{s['id']}{nr}.jpg" for nr in range(1, len(s["steps"]) + 1)] + ([f"p-{f['id']}.jpg"] if f else [])
    for p in bilder:
        ist = (ordner / p).read_bytes() if (ordner / p).is_file() else b""
        soll(ist[:3] == b"\xff\xd8\xff" and len(ist) <= MAX_BILD, f"{p}: fehlt, ist kein JPEG oder größer als {MAX_BILD // 1024} KB")
    if (ordner / "sprechliste.txt").is_file():
        ist, will = L.lesen(ordner / "sprechliste.txt"), absaetze(s)
        soll(list(ist) == list(will), "sprechliste.txt: jeder Absatz einmal, in der Reihenfolge der Geschichte")
        for k in set(ist) & set(will):
            if "{n}" not in will[k]:
                soll(glatt("".join(t for _, t in ist[k])) == glatt(will[k]), f"sprechliste.txt, {k}: anderer Text als in der App")
    if maengel:
        raise Fehler(f"{ordner.name}:\n  " + "\n  ".join(maengel))
    return s, bilder


def packen(ordner, ziel, adresse=ADRESSE, sprachen=SPRACHEN):
    """Eine Geschichte in eine Datei. Rückgabe: ihr Eintrag im Verzeichnis."""
    ordner = pathlib.Path(ordner)
    s, bilder = pruefen(ordner, sprachen)
    teile = {"geschichte.json": json.dumps(s, ensure_ascii=False, separators=(",", ":")).encode()}
    teile.update({p: (ordner / p).read_bytes() for p in bilder})
    if (ordner / "sprechliste.txt").is_file():
        da = L.aufgenommen()
        fehlt = [k for k in L.lesen(ordner / "sprechliste.txt") if k not in da]
        if fehlt:
            raise Fehler(f"{s['id']}: Aufnahme fehlt oder ist veraltet: {', '.join(fehlt)}")
        teile.update({f"{k}.mp3": (L.AUDIO / f"{k}.mp3").read_bytes() for k in L.lesen(ordner / "sprechliste.txt")})
    alles, index = b"", {}
    for name, inhalt in teile.items():
        index[name] = [len(alles), len(inhalt), hashlib.sha256(inhalt).hexdigest()[:10]]
        alles += inhalt
    if len(alles) > MAX_PAKET:
        raise Fehler(f"{s['id']}: {len(alles) / 2**20:.1f} MiB, erlaubt sind {MAX_PAKET // 2**20}")
    summe = hashlib.sha256(alles).hexdigest()
    # Der Name trägt die Prüfsumme: Ein älteres Verzeichnis findet so weiter seine Datei.
    datei = f"{s['id']}-{summe[:12]}.bin"
    (pathlib.Path(ziel) / datei).write_bytes(alles)
    return {"id": s["id"], "title": s["title"]["de"], "date": s["date"], "needs": stufe(), "url": f"{adresse}/{datei}", "bytes": len(alles), "sha256": summe, "index": index}


def main(argv):
    ordner = sorted(p.parent for p in (R / "geschichten").glob("*/geschichte.json"))
    if not argv:
        for o in ordner:
            pruefen(o)
        print(f"Geschichten zum Nachladen: {len(ordner)}, alle in Ordnung")
        return
    ziel = pathlib.Path(argv[0])
    ziel.mkdir(parents=True, exist_ok=True)
    eintraege = [packen(o, ziel) for o in ordner]
    (ziel / "verzeichnis.txt").write_text(json.dumps({"serial": int(time.time()), "stories": eintraege}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for e in eintraege:
        print(f"{e['id']}: {e['bytes'] / 2**20:.1f} MiB, {'mit' if any(n.endswith('.mp3') for n in e['index']) else 'ohne'} Aufnahmen")


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except Fehler as e:
        sys.exit(str(e))
