"""Verzeichnis nach Stellung: nur Züge von Großmeistern, ohne Blitz und grobe Fehler, unabhängig von der Zugfolge."""
import json, os, sys, tempfile, zlib
tmp = tempfile.TemporaryDirectory()
os.environ["GM_DB"] = os.path.join(tmp.name, "gm.db")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "engine", "app"))
import gm  # noqa: E402

GM, GM2, AMATEUR = 1, 2, 77
c = gm.db()
c.executemany("INSERT INTO gm_players VALUES(?,?,?,?,?,?,?,?,?)", [(i, f"Meister {i}", "", "", 2700, 0, 0, 0, 0) for i in (GM, GM2)])


def add(gid, san, w=GM, b=GM2, we=2700, be=2700, speed="classical", evals=None):
    data = zlib.compress(json.dumps({"san": san, **({"evals": evals} if evals else {})}).encode())
    c.execute("INSERT OR REPLACE INTO gm_games VALUES(" + ",".join("?" * 17) + ")",
              (gid, w, b, f"W{gid}", f"B{gid}", we, be, "1-0", "2025.01.01", "Turnier", "", "", speed, len(san.split()), "", int(bool(evals)), data))


def ask(*uci):
    return gm.line(list(uci))


# Leer: keine Aussage, kein Fehler
assert ask("e2e4") == {"ready": False, "plies": [], "games": {}, "source": gm.SOURCE}
assert gm.pos_behind() is False

ital = "e4 e5 Nf3 Nc6 Bc4 Bc5"
for i in range(4):
    add(f"game000{i}", ital, we=2750 - i * 50)
add("queengam", "d4 d5 c4 e6 Nc3 Nf6")
add("transpos", "c4 e6 d4 d5 Nc3 Nf6")                 # andere Zugfolge, dieselbe Stellung
add("blitzzzz", "e4 c5 Nf3 d6 d4 cxd4", speed="blitz")  # Blitz zählt nicht
add("amateurw", "f3 e5 g4 Qh4#", w=AMATEUR)             # f3 und g4 stammen nicht vom Großmeister
add("blunders", "e4 e5 Qh5 Nc6 Bc4 Nf6", evals=[30, 25, -120, -110, -100, 9000])  # Dh5 und Sf6 sind grobe Fehler
c.commit()
assert gm.pos_behind() is True
assert gm.index_positions(c) == 9 and gm.pos_behind() is False
assert gm.index_positions(c) == 0, "Nichts wird doppelt gezählt"

r = ask("e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5")
assert r["ready"] and [(x["n"], x["own"]) for x in r["plies"]] == [(7, 5), (5, 5), (4, 4), (4, 4), (4, 4), (4, 4)], r["plies"]
assert r["plies"][0]["san"] == "e4" and r["plies"][2]["top"] == "g1f3"
assert r["plies"][2]["gid"] == "game0000", "Beleg ist die Partie mit der höchsten Elo"
assert r["games"]["game0000"]["gm"] == [True, True] and r["games"]["game0000"]["white"] == "Wgame0000"
# Abgebogen: die Stellung ist bekannt, der eigene Zug nicht. Danach endet der Vergleich.
r = ask("e2e4", "e7e5", "d1h5", "b8c6")
assert [(x["n"], x["own"], x["san"]) for x in r["plies"]] == [(7, 5, "e4"), (5, 5, "e5"), (4, 0, "Nf3"), (1, 1, "Nc6")], r["plies"]
assert ask("e2e4", "e7e5", "d1h5", "b8c6", "f1c4", "g8f6")["plies"][-1]["own"] == 1, "Der grobe Fehler Sf6 fehlt im Verzeichnis"
# Zugumstellung: gleiche Stellung, beide Partien zählen
r = ask("d2d4", "d7d5", "c2c4", "e7e6", "b1c3")
assert (r["plies"][4]["n"], r["plies"][4]["own"]) == (2, 2)
# Züge des Amateurs und Blitz fehlen, der Zug des Großmeisters gegen den Amateur zählt
assert all(x["top"] != "f2f3" for x in ask("f2f3")["plies"]) and ask("f2f3")["plies"][0]["own"] == 0
assert ask("e2e4", "c7c5")["plies"][1]["own"] == 0
assert ask("f2f3", "e7e5")["plies"][1]["own"] == 1
# Unsinn beendet den Vergleich, statt zu scheitern
assert len(ask("e2e4", "e2e4")["plies"]) == 1 and ask("xx")["plies"] == [] and ask()["plies"] == []
# Neue Partien holen auf, ohne die alten erneut zu zählen
add("newgame1", ital)
c.commit()
assert gm.index_positions(c) == 1 and ask("e2e4")["plies"][0]["own"] == 6
# Ein Abbruch mitten im Bestand verliert nichts
for i in range(1500):
    add(f"many{i:04d}", "d4 Nf6")
c.commit()
assert gm.index_positions(c, limit=1000) == 1000 and gm.pos_behind() is True
assert gm.index_positions(c) == 500 and ask("d2d4")["plies"][0]["own"] == 1501
assert gm.loss([20, 10], 1) == 10 - 20 and gm.loss([20, "#3"], 1) is None and gm.loss([-100], 0) == 120
print("PASS: Verzeichnis nach Stellung, Belege, Zugumstellung, grobe Fehler, Aufholen nach Abbruch")

# ---------- Bauernstrukturen ----------
import chess  # noqa: E402
for fen, k, side in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "bauern-fixture.json"))):
    b = chess.Board(fen + " w - - 0 1")
    got = gm.structure(b.pawns & b.occupied_co[True], b.pawns & b.occupied_co[False])
    assert got == ((k, side) if k else None), (fen, got)
    m = b.mirror()
    got = gm.structure(m.pawns & m.occupied_co[True], m.pawns & m.occupied_co[False])
    assert got == ((k, "b" if side == "w" else "w") if k else None), ("gespiegelt", fen, got)
A, B = ("iso", "w"), ("block", "b")
assert gm.held([None] * 5 + [A] * 12 + [B] * 15 + [None]) == ("block", "b", 18)
assert gm.held([A] * 9 + [None] + [A] * 9) is None, "Zweimal kurz ist nicht lang"
assert gm.held([]) is None
# Tarrasch mit Isolani von Schwarz: eine Partie gewinnt Schwarz, eine Weiß, eine endet remis. Der Amateur zählt nicht.
TARR = "d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O dxc5 Bxc5 Bg5 Be6 Rc1 Bb6 b3 Re8 e3 h6 Bxf6 Qxf6 Na4 Rad8 Nxb6 axb6"
for gid, res, w, we in (("tarrblac", "0-1", GM, 2800), ("tarrwhit", "1-0", GM, 2750), ("tarrdraw", "1/2-1/2", GM, 2700), ("tarramat", "0-1", AMATEUR, 2000)):
    add(gid, TARR, w=w, we=we)
    c.execute("UPDATE gm_games SET result=? WHERE id=?", (res, gid))
add("tarrrapi", TARR, speed="rapid")
c.commit()
gm.index_positions(c)
s = gm.struct("iso")
assert (s["n"], s["won"], s["drawn"]) == (3, 1, 1), s
assert [(x["id"], x["own"], x["side"]) for x in s["games"]] == [("tarrblac", True, "b"), ("tarrwhit", False, "b")] and s["games"][0]["ply"] >= 17
assert gm.struct("block")["n"] == 0 and gm.struct("x")["games"] == []
# Nach einem Update holt die Engine neue Strukturen für alte Partien einmal nach, ohne die Züge doppelt zu zählen. Ein Abbruch schadet nicht.
ITAL = "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 Nbd2 Be6 Nf1 h6"
add("italneu1", ITAL)
c.commit()
gm.index_positions(c)
assert gm.struct("ital")["n"] == 1 and gm.struct("iso")["n"] == 3 and gm.pos_behind() is False
before = ask("e2e4")["plies"][0]["n"]
c.execute("DELETE FROM gm_struct WHERE k='ital'")
c.execute("DELETE FROM gm_meta WHERE k IN ('struct_v','struct_at')")
c.commit()
assert gm.pos_behind() is True, "Alter Bestand ohne neue Strukturen"
total = c.execute("SELECT COUNT(*) FROM gm_games WHERE speed='classical'").fetchone()[0]
assert 0 < gm.index_structures(c, limit=1) < total and gm.pos_behind() is True and gm.struct("ital")["n"] == 0
gm.index_positions(c)
assert gm.struct("ital")["n"] == 1 and gm.struct("iso")["n"] == 3 and gm.pos_behind() is False and gm.index_structures(c) == 0
assert ask("e2e4")["plies"][0]["n"] == before, "Züge werden nicht noch einmal gezählt"
print("PASS: Zwölf Bauernstrukturen, beide Farben, Bilanz und Vorbildpartien, Nachholen nach einem Update")
