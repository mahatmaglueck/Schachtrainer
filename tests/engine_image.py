#!/usr/bin/env python3
"""Prüft das fertige Docker-Image der Engine so, wie es Nextcloud-Nutzer bekommen. Braucht Docker und qemu-user.

  python3 tests/engine_image.py <Image>

Bis 1.86.0 wurde nur nachgesehen, ob lc0 da ist. Auf vielen Servern stürzte es trotzdem ab, und statt Maia spielte unbemerkt Stockfish.
"""
import base64
import contextlib
import hashlib
import io
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import threading
import time
import urllib.error
import urllib.request

IMAGE = sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)
R = pathlib.Path(__file__).resolve().parent.parent
DOCKERFILE = (R / "engine/app/Dockerfile").read_text(encoding="utf-8")
APP = {"APP_ID": "schachtrainer_engine", "APP_SECRET": "test-geheim", "APP_VERSION": "1.0.0", "AA_VERSION": "35.0.0",
       "APP_HOST": "0.0.0.0", "NEXTCLOUD_URL": "http://127.0.0.1:9", "APP_PERSISTENT_STORAGE": "/tmp"}


def lauf(*args, **kw):
    return subprocess.run(args, check=True, capture_output=True, text=True, **kw).stdout.strip()


@contextlib.contextmanager
def container(env, *optionen):
    c = lauf("docker", "run", "-d", *optionen, *(x for k, v in env.items() for x in ("-e", f"{k}={v}")), IMAGE)
    try:
        yield c
    except BaseException:
        print(subprocess.run(["docker", "logs", "--tail", "40", c], capture_output=True, text=True), file=sys.stderr)
        raise
    finally:
        subprocess.run(["docker", "rm", "-f", c], capture_output=True)


def frage(port, pfad, daten=None, nutzer="mia"):
    """Wie AppAPI: signierte Anfrage im Namen eines Benutzers dieser Nextcloud."""
    kopf = {"EX-APP-ID": APP["APP_ID"], "EX-APP-VERSION": APP["APP_VERSION"], "Content-Type": "application/json",
            "AUTHORIZATION-APP-API": base64.b64encode(f"{nutzer}:{APP['APP_SECRET']}".encode()).decode()}
    r = urllib.request.Request(f"http://127.0.0.1:{port}{pfad}", json.dumps(daten).encode() if daten else None, kopf)
    try:
        with urllib.request.urlopen(r, timeout=60) as a:
            return a.status, json.loads(a.read())
    except urllib.error.HTTPError as e:
        return e.code, {}


def warte(was, sekunden=60):
    ende = time.time() + sekunden
    while True:
        try:
            if was():
                return
        except OSError:
            pass
        assert time.time() < ende, "Zeit abgelaufen"
        time.sleep(1)


def rechnet(port, c):
    warte(lambda: frage(port, "/heartbeat")[0] == 200)
    code, info = frage(port, "/engine/v1/info")
    assert code == 200 and info["engines"] == {"maia": True, "stockfish": True}, (code, info)
    zuege = [frage(port, "/engine/v1/move", {"moves": ["e2e4", "e7e5", "g1f3"], "elo": elo})[1] for elo in (1100, 1500, 1900)]
    assert [z.get("src") for z in zuege] == ["maia"] * 3, zuege
    # Eine ganze Partie: Jeder Zug kommt von Maia, dann wertet dieselbe Engine sie aus.
    partie = []
    while len(partie) < 60:
        code, z = frage(port, "/engine/v1/move", {"moves": partie, "elo": 1500 if len(partie) % 2 else 1300})
        if code == 409:
            break
        assert code == 200 and z["src"] == "maia", (len(partie), code, z)
        partie.append(z["uci"])
    code, a = frage(port, "/engine/v1/analyse", {"uci": " ".join(partie), "color": "w", "ms": 50})
    assert code == 200 and 0 < a["acc"] <= 100, (code, a)
    assert frage(port, "/engine/v1/info", nutzer="")[0] == 404, "Ohne Benutzer und ohne Schlüssel bleibt sie zu"
    lauf("docker", "exec", c, "python", "health.py")


def rechne(prozessor, rechenweg):
    """lc0 rechnet einen Zug auf einem simulierten Prozessor. Rückgabe: der Zug oder None, dazu die Ausgabe."""
    # Ältere Ubuntus nennen das statisch gebundene Programm qemu-x86_64-static. Es muss ohne die Bibliotheken des Images laufen.
    qemu = shutil.which("qemu-x86_64-static") or shutil.which("qemu-x86_64") or sys.exit("qemu-user fehlt")
    # --init: Als erster Prozess im Container überhört qemu sonst den eigenen Absturz und bleibt hängen.
    p = subprocess.Popen(["docker", "run", "--rm", "-i", "--init", "-v", f"{qemu}:/qemu:ro", "--entrypoint", "/qemu", IMAGE,
                          "-cpu", prozessor, "/usr/local/bin/lc0", f"--backend={rechenweg}", "--threads=1"],
                         stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    uhr = threading.Timer(120, p.kill)
    uhr.start()
    p.stdin.write("uci\nsetoption name WeightsFile value /opt/maia/maia-1500.pb.gz\nposition startpos moves e2e4\ngo nodes 1\n")
    zeilen, zug = [], None
    for z in p.stdout:
        zeilen.append(z.strip())
        if zug := re.match(r"bestmove ([a-h][1-8][a-h][1-8])", z):
            break
    uhr.cancel()
    p.kill()
    return zug and zug[1], "\n".join(zeilen[-6:])


def prozessoren():
    """Vom einfachsten 64-Bit-Prozessor (kvm64 ist der Standard vieler älterer virtueller Maschinen) bis zu einem mit AVX2."""
    weg = re.search(r'^LC0_BACKEND = "(\w+)"', (R / "engine/app/bots.py").read_text(encoding="utf-8"), re.M)[1]
    for prozessor in ("qemu64", "kvm64", "Nehalem", "Haswell"):
        zug, ausgabe = rechne(prozessor, weg)
        print(f"Prozessor {prozessor}: {zug or 'STÜRZT AB'}", flush=True)
        assert zug, ausgabe


def frps(ordner):
    """Gegenstelle des Tunnels in derselben Version wie im Image."""
    v, summe = (re.search(rf"ARG {k}=(\S+)", DOCKERFILE)[1] for k in ("FRP_VERSION", "FRP_AMD64_SHA256"))
    with urllib.request.urlopen(f"https://github.com/fatedier/frp/releases/download/v{v}/frp_{v}_linux_amd64.tar.gz", timeout=60) as a:
        roh = a.read()
    assert hashlib.sha256(roh).hexdigest() == summe
    ziel = pathlib.Path(ordner) / "frps"
    with tarfile.open(fileobj=io.BytesIO(roh)) as t:
        ziel.write_bytes(t.extractfile(f"frp_{v}_linux_amd64/frps").read())
    ziel.chmod(0o755)
    (ziel.parent / "frps.toml").write_text('bindAddr = "0.0.0.0"\nbindPort = 8782\n')
    return subprocess.Popen([ziel, "-c", ziel.parent / "frps.toml"], stdout=subprocess.DEVNULL)


prozessoren()
with container({**APP, "APP_PORT": "23000"}, "-p", "23000:23000") as c:
    rechnet(23000, c)
print("Als Nextcloud-App, direkt: Maia spielt")
with container({**APP, "APP_PORT": "23002", "LC0_PATH": "/bin/false"}, "-p", "23002:23002") as c:
    warte(lambda: frage(23002, "/heartbeat")[0] == 200)
    assert frage(23002, "/engine/v1/info")[1]["engines"] == {"maia": False, "stockfish": True}, "Läuft lc0 nicht, darf die Engine Maia nicht melden"
    assert "lc0 läuft auf diesem Server nicht" in lauf("docker", "logs", c)
print("Ohne lauffähiges lc0: Die Engine sagt es")
with tempfile.TemporaryDirectory() as d:
    s = frps(d)
    try:
        with container({**APP, "APP_PORT": "23001", "HP_SHARED_KEY": "schluessel", "HP_FRP_ADDRESS": "harp.test", "HP_FRP_PORT": "8782"},
                       "--add-host", "harp.test:host-gateway") as c:
            rechnet(23001, c)
    finally:
        s.kill()
print("Als Nextcloud-App, durch den Tunnel von HaRP: Maia spielt")
with container({"DEV_NO_AUTH": "1", "DB_PATH": "/tmp/schach.db"}) as c:
    warte(lambda: subprocess.run(["docker", "exec", c, "python", "health.py"], capture_output=True).returncode == 0)
print("Eigenständig: läuft")
