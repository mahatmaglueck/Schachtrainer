"""Baut tools/storymaker.html aus vorlage.html: setzt ein, was es in der App gibt. Aufgerufen von src/build.py."""
import base64
import json
import pathlib
import re
import sys

R = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(R / "tools"))
import inhalte as I  # noqa: E402

GITHUB = "mahatmaglueck/Schachtrainer"


def daten(alle):
    figuren = {p.parent.name: json.loads(p.read_text(encoding="utf-8")) for p in sorted((R / "inhalte/figuren").glob("*/figur.json"))}
    da = I.bekannt()

    def eine(kennung, name):
        o = next((o for o, f in figuren.items() if f["id"] == kennung), "")
        bild = R / "inhalte/figuren" / o / "portrait.jpg"
        f = figuren.get(o, {})
        return {"id": kennung, "n": name, "o": o, "elo": f.get("elo", 0), "bild": "data:image/jpeg;base64," + base64.b64encode(bild.read_bytes()).decode() if o else ""}
    farben = dict(re.findall(r"^ +([a-z]+\d+[a-z0-9]*): ?'(#[0-9a-f]+)'", (R / "src/app/00-art.js").read_text(encoding="utf-8"), re.M))
    paare = sorted({tuple(g.kapitel()[0]["g"]) for g in alle if not g.mini and g.art != "prolog"})
    # Genau die Wörter, die in den Textdateien als Überschrift gelten
    koepfe = sorted({*I.KOPF, *I.ABSCHNITT})
    zeichen = (I.R / "src/app/01b-icons.js").read_text(encoding="utf-8")
    vorlagen = (I.ORT / "bilder/saison-prompts.md").read_text(encoding="utf-8")
    return {
        "repo": f"https://github.com/{GITHUB}", "roh": f"https://raw.githubusercontent.com/{GITHUB}/main",
        "monate": I.MONATE, "tage": I.TAGE, "bedingungen": list(I.BEDINGUNGEN), "koepfe": koepfe,
        "themen": list(da["THEMEN"].values()), "endspiele": list(da["ENDSPIEL"].values()),
        "lehrer": [eine(k, da["LEHRER"][k]) for k in I.TRAINER],
        "gegner": sorted((eine(k, n) for k, n in da["GEGNER"].items()), key=lambda g: g["elo"] or 9999),
        "sprecher": sorted(({"o": o, "n": f["name"], "k": f.get("bild_ki", ""), "b": f["stimme"]["beschreibung"]} for o, f in figuren.items() if f.get("stimme")), key=lambda s: (s["o"] != "erzaehler", s["n"])),
        "farben": [[a, b, farben[a], farben[b]] for a, b in paare],
        "kennungen": sorted({g.id for g in alle}), "ordner": sorted(g.ordner.name for g in alle if g.art == "narrenkalender"),
        # Der Stil ohne die Aufzählung der Figuren, die beschreibt jede figur.json selbst (bild_ki)
        "stil": re.search(r"## Stil[^\n]*\n+(.+)", vorlagen)[1].split(" Keep every character")[0],
        "ic": {n: re.search(rf"^  {n}: '(.*)',$", zeichen, re.M)[1] for n in ("book", "sound", "check", "x", "plus", "lock", "chevron", "warn")} | {"hoch": '<path d="m6 15 6-6 6 6"/>'},
        "held": {**eine("held", "Du"), "k": figuren["held"]["bild_ki"]},
    }


def bauen(alle):
    t = json.dumps(daten(alle), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    vorlage = (pathlib.Path(__file__).parent / "vorlage.html").read_text(encoding="utf-8")
    assert vorlage.count("/*__DATEN__*/") == 1
    # Dieselben Grundwerte wie in der App: Farben, Schrift, Abstände, Rundungen, hell und dunkel
    app = (I.R / "src/trainer.html").read_text(encoding="utf-8")
    hell = re.search(r":root\{.*?color-scheme:light\}", app, re.S)[0]
    dunkel = re.search(r"@media \(prefers-color-scheme:dark\)\{:root:not\(\.th-light\)\{[^}]*\}\}", app)[0]
    assert vorlage.count("/*__APP__*/") == 1
    vorlage = vorlage.replace("/*__APP__*/", hell + "\n" + dunkel)
    return vorlage.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n<!-- Erzeugt von src/build.py aus tools/storymaker/vorlage.html. Dort ändern. -->\n").replace("/*__DATEN__*/", t)
