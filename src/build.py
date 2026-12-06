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


tpl, data = rd("trainer.html"), rd("openings.json")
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
assert n.count("__NONCE__") == 6 and "__NCCFG__" in n
wr("templates/frame.html", n)

for f in ("stockfish-19-lite-single.js", "stockfish-19-lite-single.wasm", "STOCKFISH-LICENSE.txt"):
    for dest in ("engine/app/static", "js"):
        shutil.copy(os.path.join(SRC, "stockfish", f), os.path.join(ROOT, dest, f))

cat = [{"n": l["name"], "g": x["label"], "u": l["uci"]} for x in json.loads(data) for l in x["lines"]]
wr("engine/app/catalog.json", json.dumps(cat, ensure_ascii=False))
print("gebaut")
