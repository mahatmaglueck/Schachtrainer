#!/usr/bin/env python3
"""Baut den Schachtrainer ohne Server nach geraet/www. Android, iOS, Windows, Mac und Steam packen alle diesen einen Ordner ein.

Grundlage sind die fertigen Dateien der Nextcloud-App (src/build.py). Neu ist nur geraet.js, das statt des Servers antwortet.
"""
import base64
import hashlib
import json
import re
import shutil
from pathlib import Path

R = Path(__file__).resolve().parent.parent
Z = R / "geraet" / "www"


def gesperrt() -> set[str]:
    """Prüfstellungen aus Puzzles.php. Sie dürfen auch hier nicht als Aufgabe auftauchen."""
    php = (R / "lib/Service/Puzzles.php").read_text(encoding="utf-8")
    ids = set(re.findall(r"'(\w{5})'", re.search(r"RESERVED = \[(.*?)\];", php, re.S)[1]))
    assert len(ids) == 36, f"{len(ids)} gesperrte Aufgaben statt 36"
    return ids


def seite() -> str:
    h = (R / "templates/frame.html").read_text(encoding="utf-8")
    h = h.replace("__STJS__", "js/st-app.js").replace("__STCSS__", "css/st-frame.css")
    h = re.sub(r"<!--STLANG:\w+-->", "", h)
    alt = "window.__NC=__NCCFG__;"
    assert h.count(alt) == 1
    h = h.replace(alt, "").replace(' nonce="__NONCE__"', "")
    assert "__N" not in re.sub(r"__NC(IMP)?\b", "", h), "Platzhalter übrig"
    # Skripte in der Seite laufen nur mit bekannter Prüfsumme, fremde gar nicht. Netz: nur die Schachseiten, die auch die Nextcloud-App nutzt.
    summen = [base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() for s in re.findall(r"<script(?![^>]*\ssrc=)[^>]*>(.*?)</script>", h, re.S)]
    netz = "https://lichess.org https://explorer.lichess.ovh https://tablebase.lichess.org https://api.chess.com"
    regel = "; ".join([
        "default-src 'self'",
        "script-src 'self' 'wasm-unsafe-eval' " + " ".join(f"'sha256-{x}'" for x in summen),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "worker-src 'self' blob:",
        f"connect-src 'self' {netz}",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
    ])
    kopf = f'<head>\n<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="{regel}">\n<script src="geraet.js"></script>'
    assert h.count("<head>") == 1
    return h.replace("<head>", kopf)


def bauen() -> None:
    shutil.rmtree(Z, ignore_errors=True)
    for ordner in ("js", "css", "data", "img"):
        (Z / ordner).mkdir(parents=True)
    (Z / "index.html").write_text(seite(), encoding="utf-8")
    shutil.copy(R / "geraet/geraet.js", Z)
    shutil.copy(R / "LICENSE", Z)
    for f in ["st-app.js", "stockfish-19-lite-single.js", "stockfish-19-lite-single.wasm", "STOCKFISH-LICENSE.txt", *(p.name for p in (R / "js").glob("lang-*.js"))]:
        shutil.copy(R / "js" / f, Z / "js")
    shutil.copy(R / "css/st-frame.css", Z / "css")
    shutil.copytree(R / "img/hero", Z / "img/hero", ignore=shutil.ignore_patterns("*.md"))
    weg = gesperrt()
    for f in ("puzzles.json", "puzzles-lang.json"):
        L = [x[:5] for x in json.loads((R / "data" / f).read_text(encoding="utf-8")) if x[0] not in weg]
        (Z / "data" / f).write_text(json.dumps(L, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    n = sum(p.stat().st_size for p in Z.rglob("*") if p.is_file())
    print(f"geraet/www: {n / 1e6:.1f} MB")


if __name__ == "__main__":
    bauen()
