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


# --- Übersetzungstabelle l10n/texts.csv: eine Zeile je Text, eine Spalte je Sprache ---
import csv
with open(os.path.join(ROOT, "l10n", "texts.csv"), encoding="utf-8") as f:
    rows = list(csv.reader(f))
LANGS = rows[0][1:]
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
L10N = json.dumps({"langs": LANGS, "t": TEXTS}, ensure_ascii=False, separators=(",", ":"))
wr("js/l10n-texts.js", "window.ST_L10N=" + L10N + ";\n")

# --- Wörterbuch l10n/ui.csv: deutscher Text → Übersetzung, je Sprache eine Datei ui-<lang>.json ---
import hashlib as _h
with open(os.path.join(ROOT, "l10n", "ui.csv"), encoding="utf-8") as f:
    urows = list(csv.reader(f))
ucols = urows[0]
UIV = _h.sha1(json.dumps(urows, ensure_ascii=False).encode()).hexdigest()[:10]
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
    js = json.dumps(d, ensure_ascii=False, separators=(",", ":"))
    wr(f"js/ui-{lang}.js", js)
    wr(f"engine/app/static/ui-{lang}.js", js)
tpl, data = rd("trainer.html"), rd("openings.json")
tpl = tpl.replace("__L10N__", L10N).replace("__UIV__", UIV)
tpl = tpl.replace("__CGCSS__", rd("vendor/chessground.css")).replace("__CGJS__", rd("vendor/chessground.js"))
tpl = tpl.replace("/*__HERO__*/", rd("hero.js"))
base = tpl.replace("__CHESSJS__", rd("vendor/chess.js")).replace("__ENGINE__", rd("engine.js")).replace("__DATA__", data)

# --- Server-Variante: Speichern, Import und KI über den eigenen Server ---
s = base.replace('<script id="lib">', "<script>" + rd("server_shim.js") + '</script>\n<script id="lib">', 1)
s = s.replace("gInit();\n", "gInit();\nif(window.__SERVER)srvInit();\n", 1)
s = s.replace("/* ---------- Bedienelemente ---------- */", rd("server_list.js") + "\n/* ---------- Bedienelemente ---------- */", 1)
s = s.replace("<title>Schach-Eröffnungstrainer</title>", "<title>Schachtrainer</title>")
assert "srvInit();" in s
wr("engine/app/static/index.html", s)

# --- Nextcloud-Variante: Skripte mit Nonce, Partien prüft der Browser, Sicherheitstoken bei jeder Anfrage ---
n = s.replace("location.href='login'", "window.top.location.reload()", 1)
n = n.replace("new Worker('stockfish-19-lite-single.js')", "new Worker(window.__NC&&__NC.sf||'stockfish-19-lite-single.js')", 1)
n = re.sub(r"<script(?=[\s>])", '<script nonce="__NONCE__"', n)
n = n.replace("<head>", '<head>\n<script nonce="__NONCE__">window.__NC=__NCCFG__;\n' + rd("nc_head.js") + "</script>", 1)
n = n.replace("</body>", '<script nonce="__NONCE__">' + rd("nc_shim.js") + "</script>\n</body>", 1)
assert n.count("__NONCE__") == 7 and "__NCCFG__" in n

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
hj = hashlib.sha1(app_js.encode()).hexdigest()[:10]
hc = hashlib.sha1(app_css.encode()).hexdigest()[:10]
wr("js/st-app.js", app_js)
wr("css/st-frame.css", app_css)
rest = n[head_end:]
st2 = rest.index('<script nonce="__NONCE__">\n"use strict";')
en2 = rest.index("</script>", st2) + len("</script>")
rest = rest[:st2] + f'<script nonce="__NONCE__" src="__STJS__?v={hj}"></script>' + rest[en2:]
head = head + f'<link rel="stylesheet" href="__STCSS__?v={hc}">\n'
n = head + rest
assert "__CHESSJS__" not in n and n.count("__NONCE__") == 6 and "__STJS__" in n and "__STCSS__" in n
wr("templates/frame.html", n)

for f in ("stockfish-19-lite-single.js", "stockfish-19-lite-single.wasm", "STOCKFISH-LICENSE.txt"):
    for dest in ("engine/app/static", "js"):
        shutil.copy(os.path.join(SRC, "stockfish", f), os.path.join(ROOT, dest, f))

cat = [{"n": l["name"], "g": x["label"], "u": l["uci"]} for x in json.loads(data) for l in x["lines"]]
wr("engine/app/catalog.json", json.dumps(cat, ensure_ascii=False))
print("gebaut")
