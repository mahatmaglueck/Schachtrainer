#!/usr/bin/env python3
"""Verknüpft alle Ordner miteinander, wie die Zettel in einem Zettelkasten: Jeder hat eine README.md, die GitHub beim Öffnen des Ordners zeigt.

Inhalte und Stimmen: Die ganze Seite entsteht hier. Eine Geschichte nennt ihre Figuren, Texte und Aufnahmen, die Figur nennt ihre Geschichten,
die Sprache nennt beide. So führt von jedem Zettel ein Weg zu allem, was dazugehört, und wieder zurück.
Alle anderen Ordner: Text von Hand, hier kommt nur der Weg nach oben und zu den Unterordnern dazu, zwischen den Zeichen <!-- Weg --> und <!-- /Weg -->.

Läuft mit src/build.py. tests/netz_test.py folgt jedem Link und prüft, dass kein Ordner fehlt.
"""
import collections
import os
import pathlib
import re
import subprocess
import sys

R = pathlib.Path(__file__).resolve().parent.parent
sys.path[:0] = [str(R / "tools"), str(R / "tools/stimmen")]
import inhalte as I  # noqa: E402
import kalender as K  # noqa: E402
import liste as L  # noqa: E402

GITHUB = "https://github.com/mahatmaglueck/Schachtrainer"
STIMMEN = f"{GITHUB}/releases/tag/stimmen"
ERZEUGT = "<!-- Erzeugt von tools/netz.py beim Bauen (src/build.py). Nicht von Hand ändern. -->"
AUF, ZU = "<!-- Weg -->", "<!-- /Weg -->"
SPRACHEN = {"de": "Deutsch", "en": "Englisch", "es": "Spanisch", "fr": "Französisch", "it": "Italienisch", "ja": "Japanisch", "nl": "Niederländisch", "pl": "Polnisch", "pt": "Portugiesisch", "ru": "Russisch", "zh": "Chinesisch"}
ARTEN = {"prolog": ("Prolog", "Der Anfang, bevor die Reise beginnt"), "hauptgeschichte": ("Hauptgeschichte", "Die Reise in acht Kapiteln"), "saison": ("Saison", "Besondere Kapitel für eine Jahreszeit"),
         "narrenkalender": ("Narrenkalender", "Verrückte Feiertage, einer je Ordner"), "minispiele": ("Minispiele", "Einleitung, Regeln und Tipps der 24 Minispiele")}
TEILE = {"reise": "Vorlesen", "brett": "Am Brett"}
NAMEN = {"": "Schachtrainer", "inhalte": "Inhalte", "inhalte/geschichten": "Geschichten", "inhalte/figuren": "Figuren", "inhalte/lernkarten": "Lernkarten", "inhalte/grundstock": "Grundstock", "inhalte/weltmeister": "Weltmeister", "stimmen": "Stimmen",
         **{f"inhalte/geschichten/{k}": v[0] for k, v in ARTEN.items()}, **{f"stimmen/{k}": v for k, v in SPRACHEN.items()}}


KURZ = {"inhalte": "Geschichten, Figuren und Lernkarten zum Selbstpflegen", "stimmen": "alles Gesprochene, je Sprache"}
# GitHub zeigt eine README in .github statt der richtigen. Vorlagen für Fragen und Fehler liest GitHub selbst. Ordner, die ein Test gerade
# anlegt, beginnen mit _ und zählen nicht.
OHNE = re.compile(r"\.github(/(?!workflows).*)?$|.*/_(?!vorlage)[^/]*$")


def ordner():
    """Alle Ordner mit Dateien, die zum Projekt gehören, samt ihren Eltern. Was git nicht kennt (node_modules, build), zählt nicht."""
    dateien = subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "-z"], cwd=R, capture_output=True, text=True, check=True).stdout.split("\0")
    alle = set()
    for d in {os.path.dirname(f) for f in dateien if f and (R / f).exists()}:
        while d:
            alle.add(d)
            d = os.path.dirname(d)
    return sorted(d for d in alle if not OHNE.match(d))


def link(von, nach, text=None):
    """Link von einer README in „von“ zu einem Ordner oder einer Datei, beide vom Projekt aus gesehen"""
    ziel, _, marke = str(nach).partition("#")
    p = R / ziel
    rel = os.path.relpath(p / "README.md" if p.is_dir() else p, R / von).replace(os.sep, "/")
    return f"[{text or p.name}]({rel.replace(' ', '%20')}{'#' + marke if marke else ''})"


def weg(d):
    """Schachtrainer › Inhalte › Geschichten › …"""
    teile, x = [], os.path.dirname(d)
    while True:
        if OHNE.match(x):
            x = ""
        teile.append(link(d, x or ".", NAMEN.get(x, os.path.basename(x))))
        if not x:
            break
        x = os.path.dirname(x)
    return " › ".join(reversed(teile))


def schreiben(d, zeilen):
    p = R / d / "README.md"
    text = "\n".join(zeilen).rstrip() + "\n"
    if not p.is_file() or p.read_text(encoding="utf-8") != text:
        p.write_text(text, encoding="utf-8")


def relativ(p):
    return str(p.relative_to(R)).replace(os.sep, "/")


class Netz:
    def __init__(self, alle=None):
        self.geschichten = alle or I.alle()
        self.figuren = L.figuren()
        self.nach_id = {f["id"]: o for o, f in self.figuren.items() if f.get("id")}
        self.texte = {s: L.texte(s) for s in L.SPRACHEN}
        self.da = {s: {k for p in L.pakete(s).values() for k in p["index"]} for s in L.SPRACHEN}
        self.saetze = {g.id if not g.mini else "mini-" + g.id: list(L.lesen(g.ordner / "sprecher.txt")) if (g.ordner / "sprecher.txt").is_file() else [] for g in self.geschichten}
        self.kommt_vor = collections.defaultdict(dict)
        for g in self.geschichten:
            for o, rolle in self.besetzung(g):
                self.kommt_vor[o].setdefault(relativ(g.ordner), []).append(rolle)

    def titel(self, g):
        return "Der Brief" if g.art == "prolog" and "t" not in g.texte["de"][0] else g.texte["de"][0].get("t", g.id).replace("{n}", "…")

    def schluessel(self, g):
        return "mini-" + g.id if g.mini else g.id

    def besetzung(self, g):
        """[(Ordner der Figur, Rolle)], jede Rolle einmal"""
        aus = []
        if not g.mini and g.art != "prolog":
            for s in g.kapitel()[0]["steps"]:
                aus.append((self.nach_id.get(s["m"]), "Lehrer"))
                if s["task"]["type"] == "duel":
                    aus.append((self.nach_id.get(s["task"]["bot"]), "Gegner"))
        if (g.ordner / "sprecher.txt").is_file():
            aus += [(w, "spricht") for t in L.lesen(g.ordner / "sprecher.txt").values() for w, _ in t if w in self.figuren]
        return [x for x in dict.fromkeys(aus) if x[0]]

    def stand(self, g, sprache):
        """(aufgenommen, vorgesehen) für das Vorlesen einer Geschichte"""
        # Geräusche (…-ton) sind keine Stimmen
        soll = [k for k in self.saetze[self.schluessel(g)] if k in self.texte[sprache] and not k.endswith("-ton")]
        return sum(k in self.da[sprache] for k in soll), len(soll)

    def figur(self, von, o):
        return link(von, f"inhalte/figuren/{o}", self.figuren[o]["name"])

    # ---------- Geschichten ----------
    def geschichte(self, g, davor, danach):
        d, de = relativ(g.ordner), g.texte["de"]
        z = [ERZEUGT, "", weg(d), "", f"# {self.titel(g)}", ""]
        bilder = sorted(p.name for p in g.ordner.glob("*.jpg"))
        if bilder:
            z += [f'<img src="{b}" width="{420 if len(bilder) == 1 else 260}" alt="Bild zu Abschnitt {b[5:-4]}">' for b in bilder] + [""]
        kopf = [f"Kennung `{g.id}`"]
        if g.kopf.get("BEGINN"):
            kopf.insert(0, f"Beginnt am {g.kopf['BEGINN']}")
        kopf.append({"minispiele": "in der App unter Reise → Minispiele", "prolog": "in der App beim ersten Start", "hauptgeschichte": "in der App unter Reise → Hauptgeschichte"}.get(g.art, "in der App unter Reise → Saison"))
        z += [" · ".join(kopf) + (". Erscheint ohne App-Update." if g.nachladen else "."), ""]
        if g.mini:
            z += [f"> {x}" for x in [de[0].get("task") or de[0].get("r", "")] if x] + [""]
        elif g.art == "prolog":
            z += ["## Szenen", "", *(f"{i}. {s.get('t', 'Szene')}" for i, s in enumerate(de[1], 1)), ""]
        else:
            z += ["## Abschnitte", "", "| Nr. | Titel | Lehrer | Aufgabe |", "|---|---|---|---|"]
            for i, (s, a) in enumerate(zip(g.kapitel()[0]["steps"], g.teile), 1):
                was = a["AUFGABE"]
                if was == "Duell":
                    o = self.nach_id.get(s["task"]["bot"])
                    was = "Duell gegen " + (self.figur(d, o) if o else a["GEGNER"])
                elif a.get("THEMEN") or a.get("ENDSPIEL"):
                    was += ": " + (a.get("THEMEN") or a["ENDSPIEL"])
                z.append(f"| {i} | {s['t']} | {self.figur(d, self.nach_id[s['m']])} | {was} |")
            z.append("")
        rollen = collections.OrderedDict()
        for o, r in self.besetzung(g):
            rollen.setdefault(o, []).append(r)
        if rollen:
            z += ["## Wer kommt vor?", "", " · ".join(self.figur(d, o) for o in rollen), ""]
        z += ["## Dateien in diesem Ordner", "", f"- {link(d, d + '/angaben.txt')}: Datum, Gegner und Aufgaben" if not g.mini else f"- {link(d, d + '/angaben.txt')}: Angaben für das Programm",
              "- Text: " + " · ".join(link(d, f"{d}/text-{s}.txt", SPRACHEN[s]) for s in SPRACHEN if s in g.texte)]
        sprecher = (g.ordner / "sprecher.txt").is_file()
        if sprecher:
            z.append(f"- {link(d, d + '/sprecher.txt')}: wer sagt was")
        weitere = [p.name for p in sorted(g.ordner.glob("*.md")) if p.name != "README.md"]
        z += [f"- {link(d, d + '/' + n)}" for n in weitere] + ["", "## Stimmen", ""]
        if sprecher:
            z += ["Die Aufnahmen liegen nicht hier, sondern gesammelt je Sprache:", "", "| Sprache | aufgenommen | Übersicht | Texte |", "|---|---|---|---|"]
            for s in ["de"] if g.nachladen else SPRACHEN:
                n, von = self.stand(g, s)
                z.append(f"| {SPRACHEN[s]} | {n} von {von} | {link(d, f'stimmen/{s}#{self.schluessel(g)}', 'Stimmen ' + SPRACHEN[s])} | {link(d, f'stimmen/{s}/reise/texte.txt', 'Sprechliste')} |")
            z += ["", f"Zum Herunterladen: [Release „stimmen“]({STIMMEN}). Neu aufnehmen: [Aufnahme auf GitHub]({GITHUB}/actions/workflows/aufnahme.yml).", ""]
        else:
            z += ["Für diese Texte gibt es keine eigene Sprecherliste. Was Trainer und Gegner am Brett sagen, steht bei den " + link(d, "stimmen/de/brett", "Stimmen am Brett") + ".", ""]
        nachbar = [f"← {link(d, relativ(davor.ordner), self.titel(davor))}"] if davor else []
        nachbar += [f"{link(d, relativ(danach.ordner), self.titel(danach))} →"] if danach else []
        z += ["## Weiter", "", " · ".join([*nachbar, link(d, "inhalte/ANLEITUNG.txt", "Anleitung"), link(d, "docs/story-bibel.md", "Story-Bibel")])]
        schreiben(d, z)

    def arten(self):
        z = [ERZEUGT, "", weg("inhalte/geschichten"), "", "# Geschichten", "", "Jede Geschichte ist ein Ordner mit Angaben, Texten in elf Sprachen, Bildern und der Liste, wer was sagt.", "", "| Bereich | Was | Geschichten |", "|---|---|---|"]
        for a, (name, was) in ARTEN.items():
            G = [g for g in self.geschichten if g.art == a]
            z.append(f"| {link('inhalte/geschichten', f'inhalte/geschichten/{a}', name)} | {was} | {len(G)} |")
            for i, g in enumerate(G):
                self.geschichte(g, G[i - 1] if i else None, G[i + 1] if i + 1 < len(G) else None)
            if a != "prolog":
                d = f"inhalte/geschichten/{a}"
                y = [ERZEUGT, "", weg(d), "", f"# {name}", "", was + ".", "", "| Geschichte | " + ("Beginnt" if a == "narrenkalender" else "Figuren") + " | Deutsch gesprochen |", "|---|---|---|"]
                for g in G:
                    n, von = self.stand(g, "de")
                    mitte = g.kopf.get("BEGINN", "") if a == "narrenkalender" else " · ".join(self.figur(d, o) for o in dict.fromkeys(o for o, _ in self.besetzung(g)) if o != "erzaehler")
                    y.append(f"| {link(d, relativ(g.ordner), self.titel(g))} | {mitte} | {f'{n} von {von}' if von else '–'} |")
                if a == "narrenkalender":
                    K.bauen(G, [ERZEUGT, "", weg(d) + " › " + link(d, d, "Narrenkalender"), ""])
                    y[6:6] = [f"**Wann erscheint welche Geschichte?** {link(d, d + '/kalender.md', f'Geschichtenkalender {K.jahr()}')}", ""]
                    y += ["", f"**Neues Blatt anlegen:** mit dem {link(d, 'tools/storymaker.html', 'Storymaker')} oder von Hand mit dem Ordner {link(d, d + '/_vorlage', '_vorlage')}. Alles Weitere steht in der {link(d, 'inhalte/ANLEITUNG.txt', 'Anleitung')}."]
                schreiben(d, y)
        z += ["", f"{link('inhalte/geschichten', 'inhalte/geschichten/bilder', 'Bilder')}: Karte, Figurenblatt und Vorlagen für die Bild-KI", "",
              f"**Siehe auch:** {link('inhalte/geschichten', 'inhalte/figuren', 'Figuren')} · {link('inhalte/geschichten', 'stimmen', 'Stimmen')} · {link('inhalte/geschichten', 'inhalte/ANLEITUNG.txt', 'Anleitung')} · {link('inhalte/geschichten', 'docs/story-bibel.md', 'Story-Bibel')}"]
        schreiben("inhalte/geschichten", z)
        d = "inhalte/geschichten/bilder"
        schreiben(d, [ERZEUGT, "", weg(d), "", "# Bilder", "", "Bilder, die zu keiner einzelnen Geschichte gehören.", "", *(f"- {link(d, relativ(p))}" for p in sorted((R / d).iterdir()) if p.name != "README.md"), "",
                      f"Das Bild einer Szene liegt immer bei seiner {link(d, 'inhalte/geschichten', 'Geschichte')}, die Porträts bei den {link(d, 'inhalte/figuren', 'Figuren')}."])
        d = "inhalte/geschichten/narrenkalender/_vorlage"
        schreiben(d, [ERZEUGT, "", weg(d), "", "# Vorlage für ein neues Kalenderblatt", "", "Ordner kopieren, umbenennen, ausfüllen. Ordner, die mit _ beginnen, sieht die App nicht.", "",
                      *(f"- {link(d, relativ(p))}" for p in sorted((R / d).glob("*.txt"))), "", f"Bequemer geht es mit dem {link(d, 'tools/storymaker.html', 'Storymaker')}. Jeder Schritt steht in der {link(d, 'inhalte/ANLEITUNG.txt', 'Anleitung')}."])

    # ---------- Figuren ----------
    def figur_seite(self, o, f):
        """Der Steckbrief, mit allen Geschichten der Figur und ihren Aufnahmen"""
        d = f"inhalte/figuren/{o}"
        bilder = sorted((p.name for p in (R / d).glob("*.jpg")), key=lambda b: (b != "portrait.jpg", b))
        z = [ERZEUGT.replace("Nicht von Hand ändern.", "Ändern in figur.json."), "", weg(d), "", f"# {f['name']}", "", f["aussehen"], ""]
        z += [f"**Elo:** {f['elo']}", ""] if f.get("elo") else []
        z += [f"**In der App:** {f['spiel']}", ""] if f.get("spiel") else []
        if bilder:
            z += ["## Bilder", "", "| " + " | ".join(b[:-4] for b in bilder) + " |", "|" + "---|" * len(bilder), "| " + " | ".join(f'<img src="{b}" width="140" alt="">' for b in bilder) + " |", ""]
        z += ["## Kommt vor in", ""]
        orte = self.kommt_vor.get(o, {})
        nach = {relativ(g.ordner): g for g in self.geschichten}
        for a, (name, _) in ARTEN.items():
            L_ = [f"{link(d, p, self.titel(nach[p]))}" + (f" ({', '.join(r for r in rollen if r != 'spricht')})" if set(rollen) - {"spricht"} else "") for p, rollen in orte.items() if nach[p].art == a]
            z += [f"- **{name}:** " + " · ".join(L_)] if L_ else []
        z += [] if orte else ["Bisher in keiner Geschichte."]
        z += ["", "## Stimme", ""]
        s = f.get("stimme")
        if s:
            brett = {x: sum(k.split("-")[0] == o and L.teil(k) == "brett" for k in self.da[x]) for x in SPRACHEN}
            z += [f"{link(d, d + '/stimmprobe.mp3', 'Stimmprobe anhören')}", ""]
            if any(brett.values()):
                z += ["Aufnahmen am Brett: " + " · ".join(f"{link(d, f'stimmen/{x}#{o}', SPRACHEN[x])} {n}" for x, n in brett.items() if n), ""]
            z += [f"- ElevenLabs-Kennung: `{s['voice_id']}`", "- Neu bauen: ElevenLabs → Stimmenerstellung, mit dieser Beschreibung:", "", f"> {s['beschreibung']}", ""]
        else:
            z += ["Keine eigene.", ""]
        O = list(self.figuren)
        i = O.index(o)
        z += ["## Weiter", "", " · ".join([*([f"← {self.figur(d, O[i - 1])}"] if i else []), *([f"{self.figur(d, O[i + 1])} →"] if i + 1 < len(O) else []), link(d, d + "/figur.json", "figur.json"), link(d, "docs/story-bibel.md", "Story-Bibel")])]
        schreiben(d, z)

    def figuren_tafel(self):
        d = "inhalte/figuren"
        return ["| Figur | Elo | Geschichten |", "|---|---|---|", *(f"| {self.figur(d, o)} | {f.get('elo', '')} | {len(self.kommt_vor.get(o, {}))} |" for o, f in self.figuren.items())]

    # ---------- Stimmen ----------
    def stimmen(self):
        z = [ERZEUGT, "", weg("stimmen"), "", "# Stimmen", "", "Alles Gesprochene, ein Ordner je Sprache, jeder gleich aufgebaut. **Stimmen** sind gesprochene Sätze. Töne ohne Worte, etwa beim Ziehen, macht die App selbst.", "",
             "| Sprache | Vorlesen | Am Brett |", "|---|---|---|"]
        for s, name in SPRACHEN.items():
            P = L.pakete(s)
            zahl = {t: len(P[t]["index"]) if t in P else 0 for t in TEILE}
            soll = collections.Counter(L.teil(k) for k in self.texte[s] if not k.endswith("-ton"))
            z.append(f"| {link('stimmen', 'stimmen/' + s, name)} | {zahl['reise']} von {soll['reise']} | {zahl['brett']} von {soll['brett']} |")
            d = f"stimmen/{s}"
            y = [ERZEUGT, "", weg(d), "", f"# Stimmen: {name}", "", "| Teil | Aufgenommen | Texte | Verzeichnis | Herunterladen |", "|---|---|---|---|---|"]
            for t, was in TEILE.items():
                datei = f"[{P[t]['bytes'] / 2**20:.0f} MB]({P[t]['url']})" if t in P else "–"
                y.append(f"| {link(d, f'{d}/{t}', was)} | {zahl[t]} von {soll[t]} | {link(d, f'{d}/{t}/texte.txt')} | {link(d, f'{d}/{t}/aufnahmen.json') if t in P else '–'} | {datei} |")
                x = [ERZEUGT, "", weg(f"{d}/{t}"), "", f"# {name}: {was}", "", {"reise": "Vorlesen: Geschichten, Prolog und Einleitungen der Minispiele.", "brett": "Was Trainer und Gegner am Brett und beim Lernen sagen."}[t], "",
                     f"- {link(f'{d}/{t}', f'{d}/{t}/texte.txt')}: wer sagt was", *([f"- {link(f'{d}/{t}', f'{d}/{t}/aufnahmen.json')}: was aufgenommen ist und wo es in der Datei liegt"] if t in P else []),
                     *([f"- {link(f'{d}/{t}', f'{d}/{t}/trainer.txt')}: Lob, Kritik und Schlusswort der Trainer, von Hand gepflegt"] if (R / d / t / "trainer.txt").is_file() else []),
                     *([f"- [Alle Aufnahmen herunterladen]({P[t]['url']}): eine Datei, die MP3 hintereinander"] if t in P else []), "", "## Was darf ich ändern?", "",
                     {("de", "reise"): f"Hier nichts. Die Texte stehen in der `sprecher.txt` bei jeder {link(f'{d}/{t}', 'inhalte/geschichten', 'Geschichte')}, diese Liste ist eine Abschrift.",
                      ("de", "brett"): "`trainer.txt` von Hand. `texte.txt` erneuert `node tests/brettsaetze.cjs --schreiben`."}.get((s, t), f"Hier nichts. `node tests/sprachliste.cjs {s}` erneuert die Liste aus den Übersetzungen."),
                     "", f"**Siehe auch:** {link(f'{d}/{t}', f'{d}/' + ('brett' if t == 'reise' else 'reise'), TEILE['brett' if t == 'reise' else 'reise'])} · {link(f'{d}/{t}', 'inhalte/figuren', 'Figuren')} · {link(f'{d}/{t}', 'tools/stimmen', 'Werkzeuge zum Aufnehmen')}"]
                schreiben(f"{d}/{t}", x)
            y += ["", "## Vorlesen, nach Geschichte", "", "| Geschichte | Bereich | Aufgenommen |", "|---|---|---|"]
            for g in self.geschichten:
                n, von = self.stand(g, s)
                if von:
                    y.append(f'| <a id="{self.schluessel(g)}"></a>{link(d, relativ(g.ordner), self.titel(g))} | {ARTEN[g.art][0]} | {n} von {von} |')
            y += ["", "## Am Brett, nach Figur", "", "| Figur | Aufgenommen |", "|---|---|"]
            soll = collections.Counter(k.split("-")[0] for k in self.texte[s] if L.teil(k) == "brett")
            ist = collections.Counter(k.split("-")[0] for k in self.da[s] if L.teil(k) == "brett")
            y += [f'| <a id="{o}"></a>{self.figur(d, o)} | {ist[o]} von {n} |' for o, n in sorted(soll.items()) if o in self.figuren]
            schreiben(d, y)
        z += ["", f"Die Aufnahmen selbst liegen beim [Release „stimmen“]({STIMMEN}), je Sprache zwei Dateien. So bleibt das Projekt klein. Dieses Release nie löschen, sonst schweigen die Trainer auf allen Servern.", "",
              f"**Neu aufnehmen:** [Aufnahme auf GitHub]({GITHUB}/actions/workflows/aufnahme.yml), kostet Guthaben bei ElevenLabs. Die Werkzeuge dazu: {link('stimmen', 'tools/stimmen', 'tools/stimmen')}.", "",
              f"**Siehe auch:** {link('stimmen', 'inhalte/geschichten', 'Geschichten')} · {link('stimmen', 'inhalte/figuren', 'Figuren')} · [Stimmen im Wiki]({GITHUB}/wiki/Stimmen-und-Geschichten)"]
        schreiben("stimmen", z)

    def bauen(self):
        self.arten()
        for o, f in self.figuren.items():
            self.figur_seite(o, f)
        self.stimmen()
        d = "inhalte"
        schreiben(d, [ERZEUGT, "", weg(d), "", "# Inhalte", "", "Alles, was sich ohne Programmieren pflegen lässt.", "", "| Ordner | Was |", "|---|---|",
                      f"| {link(d, 'inhalte/geschichten', 'Geschichten')} | {len(self.geschichten)} Geschichten und Minispiele |", f"| {link(d, 'inhalte/figuren', 'Figuren')} | {len(self.figuren)} Figuren mit Bildern und Stimme |",
                      f"| {link(d, 'inhalte/lernkarten', 'Lernkarten')} | Strategiekarten |", f"| {link(d, 'inhalte/grundstock', 'Grundstock')} | Verzeichnis aller Stellungen, die bleiben |", f"| {link(d, 'inhalte/weltmeister', 'Weltmeister')} | Ein Bild je Weltmeister |", f"| {link(d, 'stimmen', 'Stimmen')} | Was gesprochen wird, je Sprache (liegt daneben) |", "",
                      f"**Etwas Neues anlegen:** {link(d, 'tools/storymaker.html', 'Storymaker')} · {link(d, 'inhalte/ANLEITUNG.txt', 'Anleitung')}", "", f"**Siehe auch:** {link(d, 'docs/story-bibel.md', 'Story-Bibel')} · [Wiki]({GITHUB}/wiki)"])
        einbauen(self.figuren_tafel())


def kurz(d):
    """Ein Satz zu einem Ordner: was in seiner Überschrift nach dem Punkt steht"""
    if d in KURZ:
        return KURZ[d]
    p = R / d / "README.md"
    m = re.search(r"^# (.+)$", p.read_text(encoding="utf-8"), re.M) if p.is_file() else None
    return m[1].split(" · ", 1)[-1] if m else ""


def einbauen(tafel):
    """In die Übersichten von Hand den Weg nach oben und zu den Unterordnern setzen"""
    alle = ordner()
    for d in ["", *alle]:
        p = R / d / "README.md"
        if not p.is_file():
            continue
        t = p.read_text(encoding="utf-8")
        if ERZEUGT[:30] in t:
            continue
        kinder = [k for k in alle if os.path.dirname(k) == d]
        z = [AUF, *([weg(d), ""] if d else [])]
        if d == "inhalte/figuren":
            z += tafel
        elif kinder:
            z += ["| Ordner | Was |", "|---|---|", *(f"| {link(d or '.', k, os.path.basename(k) + '/')} | {kurz(k)} |" for k in kinder)]
        if not d:
            z.append(f"| {link('.', '.github/workflows', '.github/workflows/')} | {kurz('.github/workflows')} |")
        block = "\n".join([*z, ZU]).replace(f"\n\n{ZU}", f"\n{ZU}")
        if AUF in t:
            t = re.sub(re.escape(AUF) + r".*?" + re.escape(ZU), lambda _: block, t, count=1, flags=re.S)
        elif d:
            t = re.sub(r"^(# .+\n)", lambda m: m[1] + "\n" + block + "\n", t, count=1, flags=re.M)
        else:
            raise SystemExit(f"README.md: Die Zeichen {AUF} und {ZU} fehlen.")
        if t != p.read_text(encoding="utf-8"):
            p.write_text(t, encoding="utf-8")


if __name__ == "__main__":
    Netz().bauen()
    print("Netz erneuert:", len(ordner()), "Ordner")
