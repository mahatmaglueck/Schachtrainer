#!/usr/bin/env python3
"""Liest die Geschichten aus inhalte/geschichten/ und prüft sie. Aufbau und Erklärung: inhalte/ANLEITUNG.txt

  python3 tools/inhalte.py            prüft alles und nennt jeden Mangel mit Datei und Grund
  python3 tools/inhalte.py markttag   prüft nur diese Geschichte

src/build.py holt sich hier die Daten für die App, tools/geschichten/paket.py die Geschichten, die ohne App-Update erscheinen.
"""
import datetime
import functools
import json
import pathlib
import re
import sys

R = pathlib.Path(__file__).resolve().parent.parent
ORT = R / "inhalte" / "geschichten"
SPRACHEN = ["de", "en", "es", "fr", "pt", "zh", "ru", "nl", "it", "pl", "ja"]
ARTEN = ["prolog", "hauptgeschichte", "saison", "narrenkalender", "minispiele"]

# Überschrift in der Textdatei → Feld im Programm. Bei * sind mehrere Absätze erlaubt, sie ergeben eine Liste.
KOPF = {"TITEL": "t", "AKT": "act", "ORT": "place"}
ABSCHNITT = {"TITEL": "t", "GESCHICHTE": "story*", "AUFTRAG": "say", "KNOPF": "goT", "HINWEIS": "hint", "REGEL": "cf", "DANACH": "out",
             "DANACH BEI NIEDERLAGE": "outLose", "DANACH OHNE SIEG": "outOther", "BELOHNUNG": "reward",
             "GEGNER AM ANFANG": "start*", "GEGNER GEWINNT": "win*", "GEGNER VERLIERT": "lose*"}
MINISPIEL = {"TITEL": "t", "ORT": "place", "GEGNER ZUR BEGRÜSSUNG": "line", "EINLEITUNG": "story*", "AUFTRAG": "task", "REGEL": "r", "TIPP": "tip",
             "WEITERE TIPPS": "tips*", "LERNZIEL": "learn"}
AUFGABEN = {"Duell": "duel", "Lesen": "read", "Rätsel": "tac", "Eröffnung": "line", "Endspiel": "end", "Eigene Fehler": "own"}
WOHIN = {"tac": "taktik", "line": "open", "end": "endspiel", "own": "mist"}
ZIELE = {"gewinnen": "win", "spielen": "play", "antreten": "face"}
BEDINGUNGEN = {"mindestens schlagen": "caps", "höchstens schlagen": "ncaps", "Rochade bis Zug": "castle", "König bleibt bis Zug": "kingRest",
               "Figuren draußen bis Zug": "out", "Bauern umwandeln": "promo", "mindestens Züge": "minMoves", "höchstens Züge": "maxMoves"}
STAERKEN = {"Sicherheit": "safe", "Taktik": "tac", "Endspiel": "end", "Mittelspiel": "mid", "Eröffnung": "open"}
TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]
TRENNER = re.compile(r"-*\s*ABSCHNITT (\d+)\s*-*")


TRAINER = ("gustav", "erna", "theo", "fridolin", "irina")
MAX_BILD = 400 * 1024


class Mangel(Exception):
    """Etwas stimmt nicht. Der Text nennt Datei, Stelle und was zu tun ist."""


def zeilen(pfad):
    if not pfad.is_file():
        raise Mangel(f"{pfad.relative_to(R)} fehlt.")
    text = pfad.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    return [z.rstrip() for z in text.split("\n") if not z.startswith("#")]


def text_lesen(pfad, felder_kopf, felder):
    """Textdatei → (Kopf, [Abschnitt …]). Jede Überschrift steht allein in ihrer Zeile, Absätze trennt eine Leerzeile."""
    kopf, teile, ziel, feld = {}, [], None, None
    ziel, erlaubt = kopf, felder_kopf
    for nr, z in enumerate(zeilen(pfad), 1):
        m = TRENNER.fullmatch(z.strip())
        if m:
            if int(m[1]) != len(teile) + 1:
                raise Mangel(f"{pfad.relative_to(R)}: ABSCHNITT {m[1]} steht an der Stelle von ABSCHNITT {len(teile) + 1}.")
            ziel, erlaubt, feld = {}, felder, None
            teile.append(ziel)
        elif z.strip() in erlaubt:
            feld = z.strip()
            if feld in ziel:
                raise Mangel(f"{pfad.relative_to(R)}: „{feld}“ steht doppelt im selben Abschnitt.")
            ziel[feld] = [[]]
        elif not z.strip():
            if feld and ziel[feld][-1]:
                ziel[feld].append([])
        elif feld is None:
            raise Mangel(f"{pfad.relative_to(R)}: Vor „{z.strip()[:50]}“ fehlt eine Überschrift. Möglich sind: {', '.join(erlaubt)}.")
        else:
            ziel[feld][-1].append(z.strip())
    fuge = "" if pfad.stem[-2:] in ("zh", "ja") else " "

    def fertig(d, namen):
        aus = {}
        for k, absaetze in d.items():
            a = [fuge.join(x) for x in absaetze if x]
            if not a:
                raise Mangel(f"{pfad.relative_to(R)}: Unter „{k}“ steht nichts.")
            if not namen[k].endswith("*") and len(a) > 1:
                raise Mangel(f"{pfad.relative_to(R)}: „{k}“ darf nur einen Absatz haben, es sind {len(a)}.")
            aus[namen[k].rstrip("*")] = a if namen[k].endswith("*") else a[0]
        return aus
    return fertig(kopf, felder_kopf), [fertig(t, felder) for t in teile]


def angaben_lesen(pfad):
    """angaben.txt → (Kopf, [Abschnitt …]), je Zeile „NAME: Wert“."""
    kopf, teile = {}, []
    ziel = kopf
    for z in zeilen(pfad):
        z = z.strip()
        m = TRENNER.fullmatch(z)
        if m:
            ziel = {}
            teile.append(ziel)
        elif z:
            n, d, w = z.partition(":")
            if not d or not w.strip():
                raise Mangel(f"{pfad.relative_to(R)}: „{z[:60]}“ muss so aussehen: NAME: Wert")
            if n.strip() in ziel:
                raise Mangel(f"{pfad.relative_to(R)}: „{n.strip()}“ steht doppelt.")
            ziel[n.strip()] = w.strip()
    return kopf, teile


def beginn(wert, wo):
    """„13. Januar“ → [1, 13], „2. Freitag im Februar“ → [2, 5, 2] (Monat, Wochentag, der wievielte)."""
    m = re.fullmatch(r"(\d{1,2})\. (\w+)", wert)
    if m and m[2] in MONATE:
        monat, tag = MONATE.index(m[2]) + 1, int(m[1])
        try:
            datetime.date(2028, monat, tag)
        except ValueError:
            raise Mangel(f"{wo}: Den {wert} gibt es nicht.") from None
        return [monat, tag]
    m = re.fullmatch(r"([1-4])\. (\w+) im (\w+)", wert)
    if m and m[2] in TAGE and m[3] in MONATE:
        return [MONATE.index(m[3]) + 1, (TAGE.index(m[2]) + 1) % 7, int(m[1])]
    raise Mangel(f"{wo}: BEGINN „{wert}“ verstehe ich nicht. Richtig ist zum Beispiel „13. Januar“ oder „2. Freitag im Februar“.")


def zahl(wert, wo, name):
    if not re.fullmatch(r"\d{1,3}", wert):
        raise Mangel(f"{wo}: Bei {name} fehlt eine Zahl, dort steht „{wert}“.")
    return int(wert)


def paare(wert, namen, wo, feld):
    """„mindestens schlagen 4, Rochade bis Zug 10“ → {caps: 4, castle: 10}"""
    aus = {}
    for teil in wert.split(","):
        m = re.fullmatch(r"(.+?) (\d+)", teil.strip())
        if not m or m[1] not in namen:
            raise Mangel(f"{wo}: {feld} „{teil.strip()}“ kenne ich nicht. Möglich sind: {', '.join(n + ' 4' for n in namen)}.")
        aus[namen[m[1]]] = int(m[2])
    return aus


@functools.cache
def bekannt():
    """Was es in der App gibt, je Art {Kennung: Name}. Quelle ist immer das Programm oder der Ordner der Figur."""
    def lies(p):
        return (R / p).read_text(encoding="utf-8")
    figuren = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((R / "inhalte/figuren").glob("*/figur.json"))]
    themen = lies("lib/Service/Puzzles.php").split("const THEMES = [")[1].split("];")[0]
    return {
        "GEGNER": {**{f["id"]: f["name"] for f in figuren if f.get("elo")}, "schatten": "Schatten"},
        "LEHRER": {f["id"]: f["name"] for f in figuren if f["id"] in TRAINER},
        "THEMEN": dict(re.findall(r"'([A-Za-z0-9]+)' => '([^']+)'", themen)),
        "ENDSPIEL": dict(re.findall(r"\{\s*id: '([a-z0-9]+)',[^{}]*?\bt: '([^']+)'", lies("src/app/13-endspiele.js"))),
        "FARBEN": {f: f for f in re.findall(r"^ +([a-z]+\d+[a-z0-9]*): ?'#", lies("src/app/00-art.js"), re.M)},
    }


def nachsehen(feld, wert, wo):
    """Name oder Kennung → Kennung. „Oma Erna“ und „erna“ meinen dasselbe."""
    tafel, w = bekannt()[feld], wert.strip()
    for k, name in tafel.items():
        if w.lower() in (k.lower(), name.lower()):
            return k
    raise Mangel(f"{wo}: Bei {feld} kenne ich „{w}“ nicht. Möglich sind: {', '.join(tafel.values())}.")


def aufgabe(a, wo):
    art = a.pop("AUFGABE", None)
    if art not in AUFGABEN:
        raise Mangel(f"{wo}: AUFGABE {'fehlt' if art is None else f'„{art}“ kenne ich nicht'}. Möglich sind: {', '.join(AUFGABEN)}.")
    k = AUFGABEN[art]
    if k == "read":
        t = {"type": "read"}
    elif k == "duel":
        ziel = a.pop("ZIEL", "gewinnen")
        if "GEGNER" not in a:
            raise Mangel(f"{wo}: Beim Duell fehlt der GEGNER.")
        if ziel not in ZIELE:
            raise Mangel(f"{wo}: ZIEL „{ziel}“ kenne ich nicht. Möglich sind: {', '.join(ZIELE)}.")
        t = {"type": "duel", "bot": nachsehen("GEGNER", a.pop("GEGNER"), wo), "need": ZIELE[ziel]}
        if "BEDENKZEIT" in a:
            z = a.pop("BEDENKZEIT")
            t["tc"] = "off" if z == "ohne Uhr" else z
        if "BEDINGUNG" in a:
            t["cond"] = paare(a.pop("BEDINGUNG"), BEDINGUNGEN, wo, "BEDINGUNG")
        if "VORHER STARK IN" in a:
            t["req"] = paare(a.pop("VORHER STARK IN"), STAERKEN, wo, "VORHER STARK IN")
    else:
        t = {"type": "count", "m": k, "n": zahl(a.pop("ANZAHL", "1"), wo, "ANZAHL"), "go": WOHIN[k]}
        if k == "tac":
            if "THEMEN" not in a:
                raise Mangel(f"{wo}: Bei Rätseln fehlen die THEMEN, zum Beispiel „Gabel“.")
            t["th"] = [nachsehen("THEMEN", x, wo) for x in a.pop("THEMEN").split(",")]
        if k == "line":
            t["rep"] = zahl(a.pop("WIEDERHOLUNGEN", "0"), wo, "WIEDERHOLUNGEN")
        if k == "end":
            if "ENDSPIEL" not in a:
                raise Mangel(f"{wo}: Welches ENDSPIEL? Zum Beispiel „Dame gegen König“.")
            t["eg"] = nachsehen("ENDSPIEL", a.pop("ENDSPIEL"), wo)
    # Seltene Schalter des Programms, zum Beispiel „mode=learn, count=3“
    for x in filter(None, (y.strip() for y in a.pop("SCHALTER", "").split(","))):
        n, d, w = x.partition("=")
        t[n] = int(w) if w.isdigit() else w
    return t


class Geschichte:
    """Ein Ordner unter inhalte/geschichten/<art>/. texte: {Sprache: (Kopf, Abschnitte)}"""

    def __init__(self, ordner):
        self.ordner, self.art = ordner, ordner.parent.name if ordner.name != "prolog" else "prolog"
        self.wo = str((ordner / "angaben.txt").relative_to(R))
        kopf, teile = angaben_lesen(ordner / "angaben.txt")
        self.id = kopf.pop("KENNUNG", None)
        if not self.id or not re.fullmatch(r"[a-z]{3,12}", self.id):
            raise Mangel(f"{self.wo}: Die KENNUNG fehlt oder ist ungültig. Erlaubt sind 3 bis 12 kleine Buchstaben ohne Umlaute.")
        self.kopf, self.teile = kopf, teile
        self.nachladen = kopf.pop("ERSCHEINT", "mit der App") == "ohne App-Update"
        self.mini = self.art == "minispiele"
        self.texte = {}
        for l in SPRACHEN:
            p = ordner / f"text-{l}.txt"
            if not p.is_file():
                continue
            k, t = text_lesen(p, MINISPIEL if self.mini else KOPF, ABSCHNITT)
            if len(t) != len(teile):
                raise Mangel(f"{p.relative_to(R)}: hat {len(t)} Abschnitte, in angaben.txt sind es {len(teile)}.")
            self.texte[l] = (k, t)
        if "de" not in self.texte:
            raise Mangel(f"{ordner.relative_to(R)}: Der deutsche Text (text-de.txt) fehlt.")
        self.vergleichen()
        for i, a in enumerate(teile):
            a.setdefault("KENNUNG", f"{self.id}{i + 1}")
        self.fertig = None

    def vergleichen(self):
        """Jede Übersetzung hat dieselben Überschriften, dieselbe Zahl Absätze und dieselben Platzhalter wie der deutsche Text."""
        dk, dt = self.texte["de"]
        for l, (k, t) in self.texte.items():
            for i, (a, b) in enumerate(zip([dk, *dt], [k, *t])):
                wo = f"{(self.ordner / f'text-{l}.txt').relative_to(R)}, {'Abschnitt ' + str(i) if i else 'Anfang'}"
                namen = {v.rstrip("*"): n for n, v in (ABSCHNITT if i else MINISPIEL if self.mini else KOPF).items()}
                for f in a.keys() - b.keys():
                    raise Mangel(f"{wo}: „{namen[f]}“ fehlt.")
                for f in b.keys() - a.keys():
                    raise Mangel(f"{wo}: „{namen[f]}“ gibt es im deutschen Text nicht.")
                for f in a:
                    x, y = (v if isinstance(v, list) else [v] for v in (a[f], b[f]))
                    if len(x) != len(y):
                        raise Mangel(f"{wo}: „{namen[f]}“ hat {len(y)} Absätze, im deutschen Text sind es {len(x)}.")
                    for p, q in zip(x, y):
                        if set(re.findall(r"\{\w+\}", p)) != set(re.findall(r"\{\w+\}", q)):
                            raise Mangel(f"{wo}: Die Platzhalter wie {{n}} passen nicht zum deutschen Text: „{q[:60]}“")

    def fehlende_sprachen(self):
        return [l for l in SPRACHEN if l not in self.texte]

    def bilder(self):
        """{Name in der App: Datei}. bild-1.jpg gehört zum ersten Abschnitt."""
        aus = {}
        for p in sorted(self.ordner.glob("*.jpg")):
            m = re.fullmatch(r"bild-(\d)", p.stem)
            if not m and not (self.nachladen and p.stem.startswith("p-")):
                raise Mangel(f"{p.relative_to(R)}: Bilder heißen bild-1.jpg, bild-2.jpg und so weiter.")
            if m and int(m[1]) > max(1, len(self.teile)):
                raise Mangel(f"{p.relative_to(R)}: Einen Abschnitt {m[1]} gibt es nicht.")
            if p.read_bytes()[:3] != b"\xff\xd8\xff":
                raise Mangel(f"{p.relative_to(R)}: Das ist kein JPG-Bild. Bitte als JPG speichern, umbenennen genügt nicht.")
            if p.stat().st_size > MAX_BILD:
                raise Mangel(f"{p.relative_to(R)}: Das Bild ist mit {p.stat().st_size // 1024} KB zu groß. Erlaubt sind {MAX_BILD // 1024} KB, am besten 1000 × 667 Pixel.")
            aus[p.stem if not m else "prolog" if self.art == "prolog" else self.teile[int(m[1]) - 1]["KENNUNG"]] = p
        return aus

    def hinweise(self):
        """Was noch fehlt, aber niemanden aufhält"""
        aus = []
        if self.fehlende_sprachen():
            aus.append("Es fehlen noch die Übersetzungen: " + ", ".join(self.fehlende_sprachen()) + ". Dort steht bis dahin der englische oder deutsche Text.")
        if not self.mini and self.art != "prolog":
            if self.teile[0]["KENNUNG"] not in self.bilder():
                aus.append("Es fehlt bild-1.jpg. Bis dahin zeigt die App nur Farben und Zeichen.")
            if not (self.ordner / "sprecher.txt").is_file():
                aus.append("Es fehlt sprecher.txt. Bis dahin gibt es hier kein „Vorlesen“.")
        return aus

    def saetze(self):
        """[[deutsch, englisch, …] in der Reihenfolge von SPRACHEN] für das Wörterbuch der App"""
        def flach(l):
            k, t = self.texte[l]
            return [x for d in (k, *t) for f in sorted(d) for x in (d[f] if isinstance(d[f], list) else [d[f]])]
        alle = {l: flach(l) for l in self.texte}
        return [[alle[l][i] if l in alle else "" for l in SPRACHEN] for i in range(len(alle["de"]))]

    def beide(self, i, felder=None):
        """Deutsch und Englisch eines Abschnitts (0 = Anfang) als feld und feld_en, so wie das Programm es liest"""
        de, en = ((self.texte.get(l) or self.texte["de"]) for l in ("de", "en"))
        a, b = ([x[0], *x[1]][i] for x in (de, en))
        return {n: v for f in a if felder is None or f in felder for n, v in ((f, a[f]), (f + "_en", b[f]))}

    def kapitel(self):
        """Das Kapitel für die App, mit Gegnersprüchen und Ort."""
        kopf, wo = dict(self.kopf), self.wo
        c = {"id": self.id, **self.beide(0, ("t", "act")), "ico": kopf.pop("ZEICHEN", "")}
        if not c["ico"]:
            raise Mangel(f"{wo}: Das ZEICHEN fehlt, zum Beispiel 🧩.")
        c["g"] = [x.strip() for x in kopf.pop("FARBEN", "").split(",")]
        if len(c["g"]) != 2:
            raise Mangel(f"{wo}: Bei FARBEN stehen zwei Farbnamen, durch Komma getrennt.")
        if not set(c["g"]) <= bekannt()["FARBEN"].keys():
            raise Mangel(f"{wo}: Diese FARBEN kenne ich nicht: {', '.join(c['g'])}. Passende Paare stehen in inhalte/ANLEITUNG.txt.")
        if re.search(r"\w", c["ico"]) or len(c["ico"]) > 6:
            raise Mangel(f"{wo}: Das ZEICHEN ist ein einzelnes Emoji, dort steht „{c['ico']}“.")
        if "BEGINN" in kopf:
            c["d"] = beginn(kopf.pop("BEGINN"), wo)
        elif self.art == "narrenkalender":
            raise Mangel(f"{wo}: Der BEGINN fehlt, zum Beispiel „13. Januar“.")
        if "TAGE" in kopf:
            c["days"] = zahl(kopf.pop("TAGE"), wo, "TAGE")
        if "NEUE FIGUR" in kopf:
            c["big"] = kopf.pop("NEUE FIGUR") == "ja"
        if "ENDGEGNER" in kopf:
            c["boss"] = None if kopf["ENDGEGNER"] == "keiner" else nachsehen("GEGNER", kopf["ENDGEGNER"], wo)
            del kopf["ENDGEGNER"]
        if kopf:
            raise Mangel(f"{wo}: „{next(iter(kopf))}“ kenne ich nicht.")
        steps, sprueche = [], {}
        for i, roh in enumerate(self.teile, 1):
            a, w = dict(roh), f"{wo}, Abschnitt {i}"
            s = {"k": a.pop("KENNUNG"), "m": nachsehen("LEHRER", a.pop("LEHRER", "gustav"), w)}
            s.update(self.beide(i, ("t", "story", "out", "outLose", "outOther", "reward")))
            t = aufgabe(a, w)
            if self.art == "narrenkalender" and i == len(self.teile) and t["type"] != "duel":
                raise Mangel(f"{w}: Der letzte Abschnitt muss ein Duell sein, dafür gibt es den Sticker.")
            x = self.beide(i, ("say", "goT", "hint", "cf"))
            if t["type"] == "read":
                x = {k.replace("goT", "btn"): v for k, v in x.items()}
            s["task"] = {**t, **x}
            if "STICKER" in a:
                s["badge"] = a.pop("STICKER")
            if self.art == "narrenkalender" and t["type"] == "duel":
                s["nar"] = self.id
            if a:
                raise Mangel(f"{w}: „{next(iter(a))}“ kenne ich hier nicht.")
            if t.get("cond") and "cf" not in x:
                raise Mangel(f"{(self.ordner / 'text-de.txt').relative_to(R)}, Abschnitt {i}: Zur BEDINGUNG in angaben.txt gehört eine REGEL, die sie erklärt.")
            for f in ("t", "story"):
                if f not in s:
                    raise Mangel(f"{(self.ordner / 'text-de.txt').relative_to(R)}, Abschnitt {i}: „{'TITEL' if f == 't' else 'GESCHICHTE'}“ fehlt.")
            steps.append(s)
            r = self.beide(i, ("start", "win", "lose"))
            if r:
                sprueche[s["k"]] = r
        c["steps"] = steps
        ort = self.beide(0, ("place",))
        return c, sprueche, [ort["place"], ort["place_en"]] if ort else None


    def paket(self):
        """Inhalt von geschichte.json, so wie der Server ihn annimmt (lib/Service/StoryFormat.php)."""
        c, _, _ = self.kapitel()
        if len(c["d"]) != 2:
            raise Mangel(f"{self.wo}: Ohne App-Update geht nur ein festes Datum, zum Beispiel „13. Januar“.")

        def je(i, feld):
            return {l: [x[0], *x[1]][i].get(feld) for l, x in self.texte.items()}
        aus = {"id": self.id, "date": "{:02d}-{:02d}".format(*c["d"]), "days": c.get("days", 7), "icon": c["ico"], "colors": c["g"], "title": je(0, "t"), "steps": []}
        for i, s in enumerate(c["steps"], 1):
            de, t = self.texte["de"][1][i - 1], s["task"]
            x = {"mentor": s["m"], "title": je(i, "t"), "story": je(i, "story")}
            x.update({ziel: je(i, f) for f, ziel in (("say", "say"), ("goT", "button"), ("cf", "rule"), ("out", "out"), ("outLose", "outLose"), ("outOther", "outOther")) if f in de})
            if t["type"] == "duel":
                x["task"] = {"type": "duel", "bot": t["bot"], "need": t["need"], **({"cond": t["cond"]} if "cond" in t else {})}
                talk = {f: {l: v[0] for l, v in je(i, f).items()} for f in ("start", "win", "lose") if f in de}
                if talk:
                    x["talk"] = talk
            elif t.get("m") in ("tac", "line", "end"):
                art = {"tac": ("tactics", {"themes": t.get("th")}), "line": ("opening", {}), "end": ("ending", {"ending": t.get("eg")})}[t["m"]]
                x["task"] = {"type": art[0], "n": t["n"], **art[1]}
            else:
                raise Mangel(f"{self.wo}, Abschnitt {i}: Ohne App-Update gehen nur Duell, Rätsel, Eröffnung und Endspiel.")
            aus["steps"].append(x)
        if (self.ordner / "figur.json").is_file():
            aus["figure"] = json.loads((self.ordner / "figur.json").read_text(encoding="utf-8"))
        return aus


def im_jahr(g):
    """Zum Sortieren: [Monat, Tag] oder [Monat, Wochentag, der wievielte]"""
    m, d, *n = g.kapitel()[0]["d"]
    return m, 7 * (n[0] - 1) + 1 if n else d


def alle(art=None):
    """Alle Geschichten in der Reihenfolge ihrer Ordner, der Narrenkalender nach Datum. Ordner, die mit _ beginnen, sind Vorlagen."""
    aus = []
    for a in ARTEN if art is None else [art]:
        d = ORT / a
        neu = [Geschichte(o) for o in ([d] if a == "prolog" else sorted(p for p in d.iterdir() if p.is_dir() and p.name[0] != "_"))]
        aus += sorted(neu, key=im_jahr) if a == "narrenkalender" else neu
    ids = {}
    for g in aus:
        for k in [g.id, *(t["KENNUNG"] for t in g.teile)]:
            # Minispiele haben eigene Kennungen, im Programm liegen sie getrennt.
            if ids.setdefault((g.mini, k), g) is not g:
                raise Mangel(f"{g.wo}: Die Kennung „{k}“ hat schon {ids[g.mini, k].ordner.relative_to(R)}.")
    return aus


def fuer_app(geschichten):
    """(GESCHICHTEN für das Programm, Zeilen für texts.csv, Zeilen für das Wörterbuch). Was ohne App-Update erscheint, bleibt draußen."""
    app = {"hauptgeschichte": [], "saison": [], "narrenkalender": [], "prolog": [], "minispiele": {}, "sprueche": {}, "orte": {}}
    zeilen_, saetze, minis = [], [], {g.id: g for g in geschichten if g.mini}
    for g in geschichten:
        if g.nachladen:
            continue
        if g.mini and "TEXTE" in g.kopf:
            # Diese Texte ruft das Programm über Schlüssel ab, zum Beispiel na.kuchen.tip.
            quelle = minis[g.kopf["EINLEITUNG WIE"]] if "EINLEITUNG WIE" in g.kopf else g
            for f in ("t", "line", "r", "tip", "story"):
                von = quelle if f == "story" else g
                if f in von.texte["de"][0]:
                    w = {l: von.texte[l][0][f] for l in von.texte}
                    zeilen_.append([f"{g.kopf['TEXTE']}.{g.id}.{f}"] + [(w[l][0] if f == "story" else w[l]) if l in w else "" for l in SPRACHEN])
            continue
        saetze += g.saetze()
        if g.mini:
            en = (g.texte.get("en") or g.texte["de"])[0]
            app["minispiele"][g.id] = {f: [list(p) for p in zip(v, en[f])] if isinstance(v, list) else [v, en[f]] for f, v in g.texte["de"][0].items()}
        elif g.art == "prolog":
            app["prolog"] = [{"k": a["KENNUNG"], **g.beide(i)} for i, a in enumerate(g.teile, 1)]
        else:
            c, sprueche, ort = g.kapitel()
            app[g.art].append(c)
            app["sprueche"].update(sprueche)
            if ort:
                app["orte"][g.id] = ort
    # Der Narrenkalender läuft durchs Jahr. Ein beweglicher Tag zählt ungefähr.
    app["narrenkalender"].sort(key=lambda c: (c["d"][0], c["d"][1] if len(c["d"]) == 2 else c["d"][2] * 7 - 3))
    return app, zeilen_, saetze


def main(namen):
    schlecht = 0
    for a in ARTEN:
        for o in [ORT / a] if a == "prolog" else sorted(p for p in (ORT / a).iterdir() if p.is_dir() and p.name[0] != "_"):
            if namen and o.name not in namen:
                continue
            try:
                g = Geschichte(o)
                g.bilder()
                if a not in ("prolog", "minispiele"):
                    g.kapitel()
                print("\n    ".join([f"✓ {a}/{o.name}", *g.hinweise()]))
            except Mangel as e:
                schlecht += 1
                print(f"✗ {e}")
    sys.exit(1 if schlecht else 0)


if __name__ == "__main__":
    main(sys.argv[1:])
