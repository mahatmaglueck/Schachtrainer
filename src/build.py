#!/usr/bin/env python3
"""Baut die Trainer-Oberfläche aus den Quellen in src/:

- engine/app/static/index.html   – selbst gehosteter Server (Docker)
- templates/frame.html           – Nextcloud-App „Schachtrainer“
- engine/app/catalog.json        – Eröffnungsnamen für den Bot-Bau
- Stockfish (WASM) an beide Stellen

Aufruf:  python3 src/build.py
"""
import json
import os
import re
import shutil

SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SRC)


def rd(name):
    with open(os.path.join(SRC, name), encoding="utf-8") as f:
        return f.read()


def wr(path, text):
    path = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def ersetze(text, alt, neu):
    """Genau eine Stelle ersetzen. Passt keine oder mehr als eine, bricht der Bau ab, statt still das Falsche zu bauen."""
    if text.count(alt) != 1:
        raise SystemExit(f"{text.count(alt)} statt 1 Stelle zum Ersetzen: {alt!r}")
    return text.replace(alt, neu)


# --- Geschichten: inhalte/geschichten/, je Ordner eine (tools/inhalte.py prüft und liest sie) ---
import sys
sys.path.insert(0, os.path.join(ROOT, "tools"))
import inhalte
try:
    ALLE = inhalte.alle()
    GESCHICHTEN, MINITEXTE, SAETZE = inhalte.fuer_app(ALLE)
    SZENENBILDER = {n: p for g in ALLE if not g.nachladen for n, p in g.bilder().items()}
except inhalte.Mangel as e:
    raise SystemExit(f"Geschichten: {e}")

# --- Übersetzungstabelle l10n/texts.csv: eine Zeile je Text, eine Spalte je Sprache ---
import csv
import glob
with open(os.path.join(ROOT, "l10n", "texts.csv"), encoding="utf-8") as f:
    rows = list(csv.reader(f))
LANGS = rows[0][1:]
assert LANGS == inhalte.SPRACHEN
rows += MINITEXTE
TEXTS = {}
ph = re.compile(r"\{(\w+)\}")
for r in rows[1:]:
    if not r or not r[0].strip():
        continue
    k = r[0].strip()
    assert k not in TEXTS, "doppelter Schlüssel " + k
    ref = set(ph.findall(r[1]))
    for lang, txt in zip(LANGS, r[1:]):
        if txt and set(ph.findall(txt)) != ref:
            raise SystemExit(f"Platzhalter passen nicht: {k} ({lang})")
    TEXTS[k] = {lang: txt for lang, txt in zip(LANGS, r[1:]) if txt}
# Turnierseite erst beim Öffnen laden. Im Trainer selbst bleiben Titel, Unterzeile und die gemeinsame Speichern-Beschriftung.
TOUR = {k[5:]: v for k, v in TEXTS.items() if k.startswith("tour.")}
for key in ("own.white", "own.black", "mt.draw", "ng.time"):
    TOUR[key] = TEXTS[key]
TEXTS = {k:v for k,v in TEXTS.items() if not k.startswith("tour.") or k in ("tour.title","tour.subtitle","tour.save","tour.back","tour.start","tour.yourPlace","tour.place","tour.rr")}
# Fehlt ein Text der Turnierseite in der App, stünde dort nur sein Kürzel.
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "app", "*.js"))):
    for k in re.findall(r"\bT\('(tour\.[\w.]+)'", open(f, encoding="utf-8").read()):
        if k not in TEXTS:
            raise SystemExit(f"Text {k} fehlt in der App ({os.path.basename(f)})")
L10N = json.dumps({"langs": LANGS, "t": TEXTS}, ensure_ascii=False, separators=(",", ":"))
wr("js/l10n-texts.js", "window.ST_L10N=" + L10N + ";\n")

# --- Wörterbuch l10n/ui.csv: deutscher Text → Übersetzung ---
# Je Sprache eine Datei lang-<lang>.js (JSON) mit den Texten aus texts.csv und dem Wörterbuch:
# Der Browser lädt nur die eigene Sprache; Deutsch steckt direkt im Programm.
import hashlib as _h
with open(os.path.join(ROOT, "l10n", "ui.csv"), encoding="utf-8") as f:
    urows = list(csv.reader(f))
ucols = urows[0]
# Die Tabelle gilt vor den Geschichten, wenn beide denselben Text kennen.
urows[1:1] = [[s[inhalte.SPRACHEN.index(l)] for l in ucols] for s in SAETZE]
UIV = _h.sha1(json.dumps([rows, urows], ensure_ascii=False).encode()).hexdigest()[:10]
for old in os.listdir(os.path.join(ROOT, "js")):
    if re.fullmatch(r"(ui|lang)-[a-z_]+\.js", old):
        os.remove(os.path.join(ROOT, "js", old))
        p2 = os.path.join(ROOT, "engine/app/static", old)
        if os.path.exists(p2):
            os.remove(p2)
for lang in LANGS:
    if lang == "de":
        continue
    d = {}
    for r in urows[1:]:
        row = dict(zip(ucols, r))
        v = row.get(lang) or row.get("en")
        if v and v != row["de"]:
            d[row["de"]] = v
    # englische Texte, die das Programm direkt auswählt (L2, _en-Felder), ebenfalls übersetzen
    if lang != "en":
        for r in urows[1:]:
            row = dict(zip(ucols, r))
            e, v = row.get("en"), row.get(lang)
            if e and v and e != row["de"] and e not in d and e != v:
                d[e] = v
    t = {k: (v.get(lang) or v.get("en")) for k, v in TEXTS.items() if (v.get(lang) or v.get("en")) and (v.get(lang) or v.get("en")) != v.get("de")}
    js = "window.ST_LANGD=" + json.dumps({"lang": lang, "t": t, "ui": d}, ensure_ascii=False, separators=(",", ":")) + ";\n"
    wr(f"js/lang-{lang}.js", js)
    wr(f"engine/app/static/lang-{lang}.js", js)
L10N = json.dumps({"langs": LANGS, "names": {l: TEXTS["lang.name"].get(l, l) for l in LANGS},
                   "de": {k: v["de"] for k, v in TEXTS.items() if v.get("de")}}, ensure_ascii=False, separators=(",", ":"))
tpl, data = rd("trainer.html").replace("/*__REISE__*/", rd("reise.css")), rd("openings.json")
# Programmcode liegt nach Funktionen getrennt in src/app/ (Reihenfolge = Dateiname)
APP = sorted(f for f in os.listdir(os.path.join(SRC, "app")) if f.endswith(".js"))
# Zweiter Teil: Was „Heute“ nie anfasst, lädt der Browser erst danach (src/app/00-nachladen.js). Vorher darf keine Datei des ersten
# Teils etwas daraus benutzen, auch nicht beim Abgleich von Spielständen. Das prüft tests/nachladen-browser.cjs.
# Alle Bausteine teilen sich einen Namensraum. Ein zweites „function gleicherName“ ersetzt das erste ohne jede Meldung.
_namen = {}
for f in APP:
    for n in re.findall(r"^(?:(?:async )?function\*? ?|(?:const|let|class) )([\w$]+)", rd("app/" + f), re.M):
        if n in _namen:
            raise SystemExit(f"{n} gibt es zweimal: in {_namen[n]} und in {f}")
        _namen[n] = f
SPAET = [f + ".js" for f in """08-ueben-gegner 13a-endspiel-tabelle 10-taktik 10b-unterricht 10c-loesungsweg 10d-rechentiefe 10e-zugliste 10f-blass 11b-partiewerkzeuge 11c-teilen 14b-spielersuche 15-schatten 15b-botwerkzeuge 15c-botlive 17c-pruefen
21b-momente 21c-rueckfrage 17d-mitrechnen 21d-starkezuege 21e-lob 58b-ursache 58c-ursachentraining 58d-index 58g-namen 58e-uebungen 58f-indexieren 18b-meine-partien 33f-lernweg 38-held-trainerseite 42-kartenwelt 43b-nebenabenteuer 43e-trainerreihe 43f-minipruefen 44-gegnertraining 46-vorgabe 46b-schach960
48c-partieende 48d-vorbild 55-nachbesprechung 57-inhalte 60-transfer 61-unterricht 62-zeitendspiel
64-grossmeister 64b-partiefragen 65-profil 65c-geschafft 65d-dozenten 65e-partie-aufgeben 65f-partie-besprechen 65g-gemeinsam 65h-turnier 65i-klassenrunde 65j-analyseblatt 65k-analyseseite 65l-drucken 66g-bauernplan 66e-weltmeister 66f-champions 67-ki-erklaerung 71e-brettfehler 71f-sprechverlauf 71g-seitenkreise 71i-teilen 73-zuzweit 73b-zuzweitlernen 73c-zuzweitfern 73d-gegner 73e-auftraege-daten 73f-geheimauftrag 73g-gleichesbrett 73h-modi 71j-brettuebung 71k-stimme 73i-erklaeren 73j-fallen-daten 73j-fallen 73k-zweitrainer 73l-team 73m-meister 73n-ausspielen 73o-minizuzweit""".split()]
for f in SPAET:
    if f not in APP:
        raise SystemExit(f"SPAET nennt {f}, die Datei gibt es nicht")
LOS = "99-los.js"
# Deutsche Texte, die nur der zweite Teil kennt, kommen auch erst mit ihm. Was eine Datei des ersten Teils nennt, bleibt vorn.
_vorn = "".join(rd("app/" + f) for f in APP if f not in SPAET) + rd("trainer.html")
SPAETE_TEXTE = {k: v["de"] for k, v in TEXTS.items() if k.startswith(("cup.", "gl.", "zz.", "mz.", "zw.", "ga.", "zf.", "mo.", "em.", "gg.", "pf.", "uw.", "ut.", "ix.", "lt.", "fa.", "zc.", "kl.", "ms.", "da.", "tn.", "goal.", "acht.", "nm.", "vl.a", "tipp.", "rt.", "fin.", "own.ok.", "own.alt.", "pa.", "mp.", "ap.", "ana.", "lk.", "rf.", "sz.", "lb.", "lz.", "bp.", "neun.", "dr.", "end.", "bs.l4", "bs.sd", "bs.si", "bs.sr", "bs.sf", "bs.sn")) and f"'{k}'" not in _vorn}
learning = rd("learning.js")
wr("js/learning.js", learning)
with open(os.path.join(ROOT, "data", "skills.json"), encoding="utf-8") as f:
    learning += "\nconst LP_SKILLS=" + json.dumps(json.load(f), separators=(",", ":")) + ";\n"
with open(os.path.join(ROOT, "data", "learning-deck.json"), encoding="utf-8") as f:
    deck = json.load(f)
# „Heute“ plant mit Kennung, Stärke und Art der Karten. Stellung, Züge und Antworten kommen mit dem zweiten Teil.
learning += ("const LP_DECK=" + json.dumps({k: [[r[0], "", "", r[3]] + ([1] if len(r) > 4 and r[4] else []) for r in v] for k, v in deck.items()},
                                         separators=(",", ":")) + ";\n")
# Zugtiefe je Karte und Stufen je Thema (tools/zugtiefe.cjs). Danach plant schon „Heute“.
with open(os.path.join(ROOT, "data", "zugtiefe.json"), encoding="utf-8") as f:
    ZT = json.load(f)
learning += "const LP_LEITER=" + json.dumps(ZT["leiter"], separators=(",", ":")) + ",LP_TIEFEN=" + json.dumps(ZT["tiefe"], separators=(",", ":")) + ";\n"
KARTEN = json.dumps({k: [{str(i): x for i, x in enumerate(r) if i in (1, 2, 4, 5)} for r in v] for k, v in deck.items()}, separators=(",", ":"))
# Bauernstruktur je Aufgabe (tools/stellungsindex.cjs). Von der Taktik braucht der Browser nur die Anzahl, die Kennungen kennt der Server.
# Strukturen ohne geprüften Plan (IX_WEITERE in 58d-index.js) haben keine Texte und bleiben hier draußen.
with open(os.path.join(ROOT, "data", "stellungsindex.json"), encoding="utf-8") as f:
    IX = json.load(f)
IX_AUFGABEN = json.dumps({"lp": {k: v for k, v in IX["lp"].items() if "bs." + k in TEXTS}, "tac": {k: len(v) for k, v in IX["tac"].items() if "bs." + k in TEXTS}}, separators=(",", ":"))
# Weitere Stellungen je Grundsatz, gesucht und nachgerechnet mit tools/grundsaetze.cjs
with open(os.path.join(ROOT, "data", "grundsaetze.json"), encoding="utf-8") as f:
    REGELN = json.dumps(json.load(f), separators=(",", ":"))
# Strategiekarten: nur fachlich freigegebene Zeilen, sonst bleibt die Liste leer
with open(os.path.join(ROOT, "inhalte/lernkarten", "lernkarten_master.csv"), encoding="utf-8") as f:
    cards = {r["card_id"]: r for r in csv.DictReader(f)}
with open(os.path.join(ROOT, "inhalte/lernkarten", "freigabe.txt"), encoding="utf-8") as f:
    approved = [x.split("#")[0].strip() for x in f]
strategy = []
for cid in filter(None, approved):
    if cid not in cards:
        raise SystemExit("inhalte/lernkarten/freigabe.txt: unbekannte Karte " + cid)
    r = cards[cid]
    strategy.append({**{k: v for k, v in r.items() if v}, "expected_moves": r["expected_moves"], "min_elo": int(r["min_elo"]),
                     "max_elo": int(r["max_elo"]), "is_counterexample": r["is_counterexample"] == "true"})
learning += "const GESCHICHTEN=" + json.dumps(GESCHICHTEN, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + ";\n"
learning += "const STRATEGY_CARDS=" + json.dumps(strategy, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + ";\n"
# Vorlesen: Aufnahmen abmelden, die nicht mehr zu Text oder Stimme passen (kein Teil des gebauten Codes)
sys.path.insert(0, os.path.join(ROOT, "tools", "stimmen"))
from liste import abschrift, bereinigen
wr("stimmen/de/reise/texte.txt", abschrift())
bereinigen()

# Figuren und Szenenbilder: Originale liegen in inhalte/, die App liest img/hero/
from liste import figuren
for ordner, f in figuren().items():
    d = os.path.join(ROOT, "inhalte/figuren", ordner)
    bilder = sorted(os.path.basename(p) for p in glob.glob(os.path.join(d, "*.jpg")))
    bilder.sort(key=lambda b: b != "portrait.jpg")
    for b in bilder:
        shutil.copyfile(os.path.join(d, b), os.path.join(ROOT, "img/hero", f"p-{f['id']}" + ("" if b == "portrait.jpg" else "-" + b[:-4]) + ".jpg"))
# Storymaker: eine Seite zum Schreiben neuer Geschichten. Gegner, Themen, Farben und Porträts kommen von hier, damit sie zur App passen.
from storymaker import storymaker
wr("tools/storymaker.html", storymaker.bauen(ALLE))
for name, p in SZENENBILDER.items():
    shutil.copyfile(p, os.path.join(ROOT, "img/hero", name + ".jpg"))
for p in glob.glob(os.path.join(ROOT, "inhalte/geschichten/bilder", "*.jpg")):
    shutil.copyfile(p, os.path.join(ROOT, "img/hero", os.path.basename(p)))
# Weltmeister: Was es noch nicht gibt, ersetzt die App durch den Helden der Geschichte.
BILD_WM = sorted(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(ROOT, "inhalte/weltmeister", "*.jpg")))
for n in BILD_WM:
    shutil.copyfile(os.path.join(ROOT, "inhalte/weltmeister", n + ".jpg"), os.path.join(ROOT, "img/hero", "wm-" + n + ".jpg"))
# Vorschaubilder (tools/vorschau.cjs): nur solche, die zum heutigen Stand des großen Bilds gehören
import hashlib as _s
klein = json.load(open(os.path.join(ROOT, "img/hero/klein/quellen.json"), encoding="utf-8"))
def _stand(n):
    return _s.sha1(open(os.path.join(ROOT, "img/hero", n + ".jpg"), "rb").read()).hexdigest()[:12]
KLEIN = sorted(n for n, sha in klein.items() if all(os.path.exists(os.path.join(ROOT, "img/hero", d, n + ".jpg")) for d in ("", "klein")) and _stand(n) == sha)
fehlt = sorted({os.path.basename(p)[:-4] for p in glob.glob(os.path.join(ROOT, "img/hero", "*.jpg"))} - set(KLEIN))
if fehlt:
    print("Ohne Vorschau, die App nimmt das große Bild (node tools/vorschau.cjs):", ", ".join(fehlt))
learning += "const BILD_KLEIN=" + json.dumps(KLEIN, separators=(",", ":")) + ";\n"
learning += "const BILD_WM=" + json.dumps(BILD_WM, separators=(",", ":")) + ";\n"
L10N_VORN = json.dumps({**json.loads(L10N), "de": {k: v for k, v in json.loads(L10N)["de"].items() if k not in SPAETE_TEXTE}}, ensure_ascii=False, separators=(",", ":"))
MEHR_AN, MEHR_AB = "\n/*<mehr>*/\n", "\n/*</mehr>*/\n"
tpl = tpl.replace("/*__APP__*/", '"use strict";\n' + learning + "\n" + "".join(rd("app/" + f) for f in APP if f not in SPAET and f != LOS)
                  + MEHR_AN + "Object.assign(L10N.de," + json.dumps(SPAETE_TEXTE, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + ");\nconst IX_AUFGABEN=" + IX_AUFGABEN + ";\n" + "".join(rd("app/" + f) for f in SPAET) + "mehrDa(" + KARTEN + "," + REGELN + ");\n" + MEHR_AB + rd("app/" + LOS))
tpl = tpl.replace("__L10N__", L10N_VORN).replace("__UIV__", UIV)
# Chessground bringt einen fremden Figurensatz mit. Die App zeigt nur ihre eigenen Figuren.
def chessground_css():
    css = rd("vendor/chessground.css")
    return css[:css.index("/** Embedded SVGs for all chess pieces */")]
tpl = tpl.replace("/*__FIGUREN__*/", rd("figuren.css"))
# Dieselben Figuren für die Vorschau in den persönlichen Einstellungen, ohne etwas an der Nextcloud-Seite selbst zu setzen
wr("css/look.css", rd("figuren.css").replace(":root,[data-pieces=geschnitzt]", "[data-pieces=geschnitzt]"))
tpl = tpl.replace("__CGCSS__", chessground_css()).replace("__CGJS__", rd("vendor/chessground.js"))
# Meldungen zu Erklärungen nennen die Version. Sie kommt aus info.xml, damit sie nie veraltet.
version = re.search(r"<version>([^<]+)</version>", open(os.path.join(ROOT, "appinfo", "info.xml"), encoding="utf-8").read()).group(1)
assert tpl.count("__APPVERSION__") == 2
tpl = tpl.replace("__APPVERSION__", version)
base = tpl.replace("__CHESSJS__", rd("vendor/chess.js")).replace("__ENGINE__", rd("engine.js")).replace("__DATA__", data)

# --- Server-Variante: Speichern, Import und KI über den eigenen Server ---
s = ersetze(base, '<script id="lib">', "<script>" + rd("server_shim.js") + '</script>\n<script id="lib">')
s = ersetze(s, "\ngInit();\n", "\ngInit();\nif(window.__SERVER)srvInit();\n")
s = ersetze(s, "/* ---------- Bedienelemente ---------- */", rd("server_list.js") + "\n/* ---------- Bedienelemente ---------- */")
wr("engine/app/static/index.html", s)

# --- Nextcloud-Variante: Skripte mit Nonce, Partien prüft der Browser, Sicherheitstoken bei jeder Anfrage ---
n = ersetze(s, "location.href='login'", "window.top.location.reload()")
n = ersetze(n, "new Worker('stockfish-19-lite-single.js')", "new Worker(window.__NC&&__NC.sf||'stockfish-19-lite-single.js')")
# Nur die eigenständige Variante braucht ein Einstellungsmenü im Profil.
n = re.sub(r' <button type="button" id="zmenub".*?</button>\n', '', n)
n = re.sub(r"<script(?=[\s>])", '<script nonce="__NONCE__"', n)
# Nach der Zeichenkodierung: Sie muss in den ersten 1024 Zeichen der Seite stehen.
n = n.replace('<head><meta charset="utf-8">', '<head><meta charset="utf-8">\n<script nonce="__NONCE__">window.__NC=__NCCFG__;\n' + rd("nc_head.js") + "</script>", 1)
n = n.replace("</body>", '<script nonce="__NONCE__">' + rd("nc_shim.js") + "</script>\n</body>", 1)
assert n.count("__NONCE__") == 9 and "__NCCFG__" in n

# Großes Hauptskript und Stile als eigene Dateien: Der Browser speichert sie zwischen (?v=Prüfsumme),
# die Rahmenseite selbst bleibt klein. Bibliothek und Engine bleiben eingebettet (Quelle für den Web-Worker).
import hashlib
cg = '<script nonce="__NONCE__">' + rd("vendor/chessground.js") + "</script>"
assert n.count(cg) == 1
n = n.replace(cg + "\n", "", 1) if (cg + "\n") in n else n.replace(cg, "", 1)
st = n.index('<script nonce="__NONCE__">\n"use strict";')
en = n.index("</script>", st)
app_js = rd("vendor/chessground.js") + "\n;\n" + n[st + len('<script nonce="__NONCE__">'):en]
css = []
def _cut(m):
    if 'id="iosbarcss"' in m.group(0):
        return m.group(0)
    css.append(m.group(1))
    return ""
head_end = n.index("</head>")
head = re.sub(r"<style(?:\s[^>]*)?>(.*?)</style>", _cut, n[:head_end], flags=re.S)
app_css = "\n".join(css)
# Kommentare und Einrückungen braucht der Browser nicht, das spart ein Siebtel der Ladezeit
from knapp import knapp
app_js, app_mehr = app_js[:app_js.index(MEHR_AN)] + app_js[app_js.index(MEHR_AB) + len(MEHR_AB):], app_js[app_js.index(MEHR_AN) + len(MEHR_AN):app_js.index(MEHR_AB)]
bau = hashlib.sha1((app_js + app_mehr).encode()).hexdigest()[:10]
app_js, app_mehr = knapp(app_js.replace("__BAU__", bau)), knapp(f'"use strict";\nmehrPasst("{bau}");\n' + app_mehr)
hm = hashlib.sha1(app_mehr.encode()).hexdigest()[:10]
wr("js/st-mehr.js", app_mehr)
hj = hashlib.sha1(app_js.encode()).hexdigest()[:10]
hc = hashlib.sha1(app_css.encode()).hexdigest()[:10]
wr("js/st-app.js", app_js)
wr("css/st-frame.css", app_css)
rest = n[head_end:]
st2 = rest.index('<script nonce="__NONCE__">\n"use strict";')
en2 = rest.index("</script>", st2) + len("</script>")
rest = rest[:st2] + f'<!--STLANG:{UIV}-->\n<script nonce="__NONCE__" src="__STJS__?v={hj}" data-mehr="{hm}"></script>' + rest[en2:]
head = head + f'<link rel="stylesheet" href="__STCSS__?v={hc}">\n'
n = head + rest
assert "__CHESSJS__" not in n and n.count("__NONCE__") == 8 and "__STJS__" in n and "__STCSS__" in n
wr("templates/frame.html", n)

for f in ("stockfish-19-lite-single.js", "stockfish-19-lite-single.wasm", "STOCKFISH-LICENSE.txt"):
    for dest in ("engine/app/static", "js"):
        shutil.copy(os.path.join(SRC, "stockfish", f), os.path.join(ROOT, dest, f))

cat = [{"n": l["name"], "g": x["label"], "u": l["uci"]} for x in json.loads(data) for l in x["lines"]]
wr("engine/app/catalog.json", json.dumps(cat, ensure_ascii=False))
# Übersichten: jeder Ordner mit Links nach oben, zu seinen Nachbarn und zu allem Verwandten
import netz
netz.Netz(ALLE).bauen()
print("gebaut")

# 1.77.0: Smart Picker „Schachpartie“ (Talk) – eigene kleine Datei mit ihren Texten aus texts.csv
PICK = {k: v for k, v in TEXTS.items() if k.startswith("pick.")}
wr("js/st-reference.js", rd("reference/picker.js").replace("/*TEXTS*/", json.dumps(PICK, ensure_ascii=False, separators=(",", ":"))))

# Nextcloud-Turnier in eigener Seite mit denselben Grundwerten und Icons
theme = tpl[tpl.index(':root{\n /* Farben'):tpl.index('*{box-sizing:border-box}')]
tour = rd('turnier/index.html').replace('/*THEME*/',theme).replace('/*CSS*/',rd('turnier/style.css'))
tour = tour.replace('/*QR*/',rd('vendor/qrcode.js')).replace('/*ICONS*/',rd('app/01b-icons.js'))
tour = tour.replace('/*LANGS*/',json.dumps(TOUR,ensure_ascii=False,separators=(',',':')))
tour = tour.replace('/*LOGIC*/',rd('turnier/pairing.js')+rd('turnier/app.js')+rd('turnier/clock.js'))
wr('templates/turnier.html',tour)

# Zuschaueransicht ohne App-Sitzungsdaten, Stockfish oder privaten Chat.
theme = rd("trainer.html")
theme = theme[theme.index(":root{"):theme.index(".hide{display:none!important}")]
watch_words = {k:v for k,v in TEXTS.items() if k in ("mt.theirturn","rn.share","rn.unavailable","mx.start","mx.live","mx.delay","mx.prev","mx.next")}
wr("templates/watch.html",rd("watch.html").replace("/*THEME*/",theme).replace("/*CHESS*/",rd("vendor/chess.js")).replace("/*WORDS*/",json.dumps(watch_words,ensure_ascii=False).replace("<",r"\u003c")))

# Dateiansicht mit dem Chessground-Brett und den Koordinaten der Analyse.
trainer = rd('trainer.html')
board_css = chessground_css() + rd('figuren.css') + trainer[trainer.index('.board.cgb{'):trainer.index('\n',trainer.index(':is(#board,#zboard,#hjpboard,.glB>.board).cgb coords.files{'))]
pgn_words = {k:(TOUR['back'] if k=='tour.back' else TEXTS[k]) for k in ('rn.unavailable','rn.draft','rn.fail','rn.saved','rn.delete','mx.notes','mx.start','mx.prev','mx.next','mx.conflict','tour.save','tour.back','pick.cancel')}
viewer = rd('pgn.html').replace('/*THEME*/',theme).replace('/*BOARD*/',board_css)
viewer = viewer.replace('/*CHESS*/',rd('vendor/chess.js') + '\n;\n' + rd('vendor/chessground.js')).replace('/*WORDS*/',json.dumps(pgn_words,ensure_ascii=False).replace('<',r'\u003c'))
viewer = viewer.replace('/*READER*/',rd('pgn-reader.js')).replace('/*APP*/',rd('pgn-view.js'))
wr('templates/pgn.html',viewer)
wr('js/st-pgn.js',rd('pgn-action.js'))
