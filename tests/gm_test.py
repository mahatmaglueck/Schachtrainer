"""Großmeisterpartien der Engine: FIDE-Liste, Filter, Fortsetzen nach Abbruch, Abfragen. Aufruf: python3 tests/gm_test.py"""
import io
import json
import os
import re
import sys
import tempfile
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tmp = tempfile.mkdtemp()
os.environ["GM_DB"] = os.path.join(tmp, "gm.db")
sys.path.insert(0, os.path.join(ROOT, "engine", "app"))
import gm  # noqa: E402

XML = """<?xml version="1.0"?><playerslist>
<player><fideid>1503014</fideid><name>Carlsen, Magnus</name><country>NOR</country><title>GM</title><rating>2840</rating><birthday>1990</birthday><flag></flag></player>
<player><fideid>4650</fideid><name>Hübner, Robert</name><country>GER</country><title>GM</title><rating>2500</rating><flag>i</flag></player>
<player><fideid>77</fideid><name>Amateur, Anna</name><country>GER</country><title></title><w_title>WGM</w_title><rating>1900</rating></player>
</playerslist>"""
MOVES = "1. e4 { [%eval 0.2] [%clk 1:30:00] } 1... e5 { [%eval 0.25] } 2. Nf3 { [%eval 0.3] } (2. f4 { (Gambit) } exf4) 2... Nc6 { [%eval 0.2] } 3. Bb5 $1 { [%eval 0.3] } 3... a6 { [%eval 0.3] } 4. Ba4 { [%eval 0.2] } 4... Nf6 { [%eval 0.2] } 5. O-O { [%eval 0.1] } 5... Be7 { [%eval 0.2] } 6. Re1 { [%eval 0.2] } 6... b5 { [%eval 0.2] } 7. Bb3 { [%eval 0.1] } 7... d6 { [%eval 0.2] } 8. c3 { [%eval 0.2] } 8... O-O { [%eval 0.2] } 9. h3 { [%eval 0.2] } 9... Nb8 { [%eval -1.31] } 10. d4 { [%eval #3] } 10... Nbd7 { [%eval #-2] } 1-0"


def g(gid, w=1503014, b=77, **kw):
    t = {"Event": "Round 1", "GameURL": "https://lichess.org/broadcast/x/round-1/abcdefgh/" + gid, "Date": "2026.03.01", "White": "Carlsen, Magnus",
         "Black": 'Anna "A" Amateur', "Result": "1-0", "WhiteFideId": w, "BlackFideId": b, "Variant": "Standard", "ECO": "C95", "Opening": "Ruy Lopez",
         "TimeControl": "5400+30", "BroadcastName": "Testturnier 2026", **kw}
    moves = t.pop("moves", MOVES)
    esc = lambda v: str(v).replace("\\", "\\\\").replace('"', '\\"')
    return "".join(f'[{k} "{esc(v)}"]\n' for k, v in t.items() if v is not None) + f"\n{moves}\n\n\n"


NEW = g("game0001") + g("game0002", w=77, b=1503014, Result="1/2-1/2", Date="2026.04.02") + "".join([
    g("nofide01", b=None), g("noGM0001", w=88, b=77), g("online01", BroadcastName="Titled Tuesday August"), g("chess960", Variant="Chess960"),
    g("open0001", Result="*"), g("short001", moves="1. e4 e5 1-0"), g("broken01", moves=MOVES.replace("Bb5", "Zz9"))])
OLD = g("game0003", w=4650, b=1503014, Result="0-1", Date="2020.??.??", moves=re.sub(r"\{[^}]*\}|\(.*?exf4\)", "", MOVES).replace("1-0", "0-1"))


class Reply:
    def __init__(self, data, code=200):
        self.data, self.status_code, self.text = data, code, data.decode("utf-8", "ignore")

    def raise_for_status(self):
        if self.status_code >= 400:
            raise RuntimeError("HTTP " + str(self.status_code))
        return self

    def iter_bytes(self, n):
        yield self.data

    def __enter__(self):
        return self

    def __exit__(self, *a):
        pass


def offline(web, pack, base, calls):
    """Die FIDE antwortet nicht: Großmeister aus den Partien, später ergänzt die Liste Land und Jahrgang."""
    home, fide = gm.GM_DB, web[gm.FIDE_URL]
    gm.GM_DB = os.path.join(tmp, "offline.db")
    april, januar = web[base + "2026-04.pgn.zst"], web[base + "2020-01.pgn.zst"]
    web[gm.FIDE_URL] = None
    # Der Titel steht nur im neueren Monat. Der ältere kennt den Spieler trotzdem.
    new = (g("game0001", WhiteTitle="GM", WhiteElo="2839", BlackTitle="WGM") + g("blitz001", WhiteTitle="GM", WhiteElo="2700", TimeControl="180+2", Date="2026.04.09") +
           g("online01", w=99, White="Netz, Nina", WhiteTitle="GM", BroadcastName="Titled Tuesday August"))
    web[base + "2026-04.pgn.zst"], web[base + "2020-01.pgn.zst"] = pack(new.encode()), pack(OLD.encode())
    # Nur die Spielerliste: Spieler ohne Partien, damit später kein ungewollter Wochenlauf startet
    gm.update(True)
    s = gm.status()
    assert (s["players"], s["games"], s["months"], s["error"], s["note"]) == (1, 0, 0, "", "titel"), s
    calls.clear()
    gm.update()
    s = gm.status()
    assert calls[0] == gm.FIDE_URL and s["games"] == 3 and s["months"] == 2 and not s["error"] and s["note"] == "titel", s
    d = gm.directory("carlsen")
    assert d["ready"] and d["feds"] == [] and d["players"][0]["elo"] == 2839 and d["players"][0]["games"] == 3, d
    assert gm.directory("amateur")["players"] == gm.directory("netz")["players"] == []
    # Eine kaputte Antwort hält die Partien ebenso wenig auf
    web[gm.FIDE_URL] = b"<html>Wartung</html>"
    gm.update()
    assert gm.status()["error"] == "" and gm.status()["players"] == 1
    web[gm.FIDE_URL] = fide
    gm.update()
    s = gm.status()
    assert s["players"] == 2 and s["note"] == "" and gm.directory("carlsen")["players"][0]["fed"] == "NOR", s
    # Eine vorhandene Liste bleibt, wenn die Auffrischung scheitert
    with gm.db() as c:
        c.execute("UPDATE gm_meta SET v='1' WHERE k='players_at'")
    web[gm.FIDE_URL] = None
    gm.update()
    s = gm.status()
    assert s["players"] == 2 and s["error"] == "" and s["note"] == "alt", s
    web.update({gm.FIDE_URL: fide, base + "2026-04.pgn.zst": april, base + "2020-01.pgn.zst": januar})
    gm.GM_DB = home


def main():
    import httpx
    import zstandard
    z = io.BytesIO()
    with zipfile.ZipFile(z, "w") as f:
        f.writestr("players_list_xml_foa.xml", XML)
    pack = zstandard.ZstdCompressor().compress
    base = "https://database.lichess.org/broadcast/lichess_db_broadcast_"
    web = {gm.FIDE_URL: z.getvalue(), gm.LIST_URL: (base + "2026-04.pgn.zst\n" + base + "2020-01.pgn.zst\n").encode(),
           base + "2026-04.pgn.zst": pack(NEW.encode()), base + "2020-01.pgn.zst": None}
    calls = []

    class Client:
        def __init__(self, **kw):
            assert "Schachtrainer" in kw["headers"]["User-Agent"]

        def get(self, u):
            calls.append(u)
            return Reply(web[u])

        def stream(self, m, u):
            calls.append(u)
            return Reply(web[u] or b"", 200 if web[u] else 500)

        def __enter__(self):
            return self

        def __exit__(self, *a):
            pass

    httpx.Client = Client
    # Der ältere Monat scheitert: Fehler sichtbar, der neuere bleibt nutzbar
    try:
        gm.update()
        raise AssertionError("Fehler verschluckt")
    except RuntimeError:
        pass
    s = gm.status()
    assert s["players"] == 2 and s["games"] == 2 and s["months"] == 1 and "HTTP 500" in s["error"], s
    # Fortsetzen lädt nur den fehlenden Monat
    web[base + "2020-01.pgn.zst"] = pack(OLD.encode())
    calls.clear()
    gm.update()
    assert calls == [gm.LIST_URL, base + "2020-01.pgn.zst"], calls
    assert gm.status()["games"] == 3 and gm.status()["error"] == ""
    assert not os.path.exists(gm.GM_DB + ".part")
    # Zweiter Ladevorgang zur gleichen Zeit: tut nichts
    held = gm.lock()
    calls.clear()
    gm.update()
    assert calls == [] and gm.running()
    held.close()
    assert not gm.running()

    offline(web, pack, base, calls)

    find = lambda q, **k: [p["name"] for p in gm.directory(q, **k)["players"]]
    assert find("magnus CARLSEN") == ["Carlsen, Magnus"] and gm.directory("carlsen")["players"][0]["games"] == 3
    assert gm.directory("hubner")["players"][0]["inactive"] and find("amateur") == [] and find("%") == [] and find("' OR 1=1") == []
    # Schreibweisen, Tippfehler, Land und Blättern
    c = gm.db()
    more = ["Bluebaum, Matthias", "Wojtaszek, Radoslaw", "Nepomniachtchi, Ian", "Korchnoi, Viktor", "Vachier-Lagrave, Maxime", "Praggnanandhaa R", "Tari, Aryan"]
    c.executemany("INSERT INTO gm_players VALUES(?,?,?,?,?,0,0,0,0)", [(900 + i, n, gm.fold(n), "XXX", 2600 - i) for i, n in enumerate(more)] +
                  [(1000 + i, f"Wang, N{i:02d}", f"wang, n{i:02d}", "CHN", 2400 - i) for i in range(35)])
    c.commit()
    for q, want in {"Blübaum": 0, "Bluebaum": 0, "Radosław": 1, "Nepomnjaschtschi": 2, "Kortschnoi": 3, "Lagrave Maxime": 4, "vachier-lagrave": 4, "pragg": 5,
                    "Carlsne": None, "Nepomniachtci": 2, "Tari": 6}.items():
        assert find(q) == ["Carlsen, Magnus" if want is None else more[want]], (q, find(q))
    assert find("Tarx") == [] and find("Hübner") == ["Hübner, Robert"], "Kurze Wörter ohne Tippfehlersuche"
    d = gm.directory("wang")
    assert d["total"] == 35 and d["more"] and len(d["players"]) == 30 and d["ready"]
    assert len(gm.directory("wang", offset=30)["players"]) == 5 and not gm.directory("wang", offset=30)["more"]
    d = gm.directory()
    assert d["total"] == 44 and d["players"][0]["name"] == "Carlsen, Magnus" and d["feds"][0] == ("CHN", 35)
    assert gm.directory(fed="GER")["total"] == 1 and find("wang", fed="GER") == []
    # Profil: Bilanz, Eröffnungen und Fehler aus den Bewertungen
    d = gm.profile(1503014)
    assert d["record"] == [2, 1, 0] and d["open"]["w"] == [("Ruy Lopez", 1)] and d["rated"] == 2 and d["moves"] == 20, d
    assert d["blunders"] == 0 and gm.profile(77) is None and gm.chance("#-2") == -1 and gm.chance(0) == 0
    # Nur die Spielerliste: kein Abruf der Partiedateien
    c.execute("DELETE FROM gm_players WHERE id BETWEEN 900 AND 1100")
    c.execute("DELETE FROM gm_meta WHERE k='players_at'")
    c.commit()
    calls.clear()
    gm.update(True)
    assert calls == [gm.FIDE_URL], calls
    r = gm.games(1503014)
    assert [x["id"] for x in r["games"]] == ["game0002", "game0001", "game0003"] and not r["more"]
    ids = lambda **k: [x["id"] for x in gm.games(1503014, **k)["games"]]
    assert ids(result="w") == ["game0001", "game0003"] and ids(result="d") == ["game0002"] and ids(result="l") == []
    assert r["total"] == r["all"] == 3 and sum(n for _, n in r["choices"]["year"]) == 3
    assert ids(up=True) == ids()[::-1] and ids(sort="unbekannt") == ids()
    assert sorted(ids(side="w") + ids(side="b")) == sorted(ids()) and ids(side="w") != ids()
    assert ids(opening="Ruy Lopez") == [x["id"] for x in r["games"] if x["opening"].startswith("Ruy Lopez")] != []
    y = r["games"][-1]["date"][:4]
    assert ids(year=y) == [x["id"] for x in r["games"] if x["date"].startswith(y)]
    opp = lambda x: x["black_elo"] if x["white_id"] == 1503014 else x["white_elo"]
    elo = [opp(x) for x in gm.games(1503014, sort="elo")["games"]]
    assert elo == sorted(elo, reverse=True)
    last = gm.games(1503014, sort="errors", up=True)["games"]
    assert last[-1]["id"] == "game0003" and last[-1]["errors"] is None and last[0]["errors"] == 0, "Ohne Bewertung ans Ende"
    assert gm.games(1503014, sort="errors")["games"][-1]["errors"] is None
    assert "game0001" in ids(q="Amatuer") and ids(q="gibtesnicht") == [] and ids(offset=3) == []
    assert [p["id"] for p in gm.directory(ids={1503014, 77})["players"]] == [1503014] and gm.directory(ids=set())["ready"]
    assert gm.games(77) is None and gm.game("missing1") is None

    x = gm.game("game0001")
    assert len(x["san"]) == 20 and x["san"][4] == "Bb5" and x["eval"][17:] == [-131, "#3", "#-2"] and x["speed"] == "classical"
    assert gm.game("game0003")["eval"] is None
    import chess.pgn
    p = chess.pgn.read_game(io.StringIO(x["pgn"]))
    assert not p.errors and len(list(p.mainline_moves())) == 20 and '[Black "Anna \\"A\\" Amateur"]' in x["pgn"] and x["black"] == 'Anna "A" Amateur' and "CC BY-SA" in p.headers["Source"]
    book = io.StringIO(gm.export(1503014)["pgn"])
    n = 0
    while (q := chess.pgn.read_game(book)):
        assert not q.errors
        n += 1
    assert n == 3
    # Lichess hängt Bewertungszeichen direkt an den Zug. Gerade Partien mit Fehlern müssen erhalten bleiben.
    san, ev = gm.movetext("1. e4! { [%eval 0.2] } 1... e5?! { [%eval 0.9] } { Inaccuracy. c5 was best. } { [%clk 1:15:00] } 2. O-O-O+?? { [%eval #-2] } 2... e8=Q#!! 1-0")
    assert san == ["e4", "e5", "O-O-O+", "e8=Q#"] and ev == [20, 90, "#-2", None], (san, ev)
    assert gm.movetext("1. e4 Zz9 1-0") is None
    for tc, want in {"5400+30": "classical", "90+30": "classical", "90 min + 30 sec": "classical", "15 min + 10": "rapid", "3+2": "blitz", "180+2": "blitz",
                     "900+10": "rapid", "2h/40": "classical", "": "", "Standard": ""}.items():
        assert gm.speed_of(tc) == want, (tc, gm.speed_of(tc))
    with open(os.path.join(ROOT, "engine", "app", "Dockerfile"), encoding="utf-8") as f:
        assert " gm.py " in f.read(), "gm.py fehlt im Docker-Image"
    print("Großmeisterpartien: Liste, Filter, Fortsetzen und Abfragen in Ordnung")


main()
