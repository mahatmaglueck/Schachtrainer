"""Nachprüfen auffälliger Züge in der Engine: Endspiel exakt, sonst länger rechnen. Aufruf: python3 tests/tablebase_test.py"""
import asyncio
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "engine", "app"))
import chess  # noqa: E402
import chess.engine  # noqa: E402
import bots as B  # noqa: E402

with open(os.path.join(ROOT, "tests", "tb-fixture.json"), encoding="utf-8") as f:
    G = json.load(f)
I, MOVES, FEN = G["i"], G["uci"], G["fen"]
MOVE = MOVES[I]
OTHER = next(m.uci() for m in chess.Board(FEN).legal_moves if m.uci() != MOVE)


class SF:
    """Flüchtige Rechnung sieht am Zug I einen Patzer. Mit mehr Zeit sieht sie keinen, wenn calm gesetzt ist."""
    def __init__(self, before=600, after=-100, calm=False):
        self.before, self.after, self.calm, self.long = before, after, calm, 0

    async def analyse(self, board, t):
        fen = board.fen()
        cp = 0
        if t > .2:
            self.long += 1
        if not (self.calm and t > .2):
            cp = self.before if fen == FEN else self.after if fen == AFTER else 0
        score = cp if isinstance(cp, chess.engine.Score) else chess.engine.Cp(cp)
        return {"score": chess.engine.PovScore(score, chess.WHITE), "pv": [chess.Move.from_uci(OTHER) if fen == FEN else next(iter(board.legal_moves))]}


b = chess.Board(FEN)
b.push_uci(MOVE)
AFTER = b.fen()


class Client:
    calls = []
    answer = None

    def __init__(self, **kw):
        pass

    async def get(self, url, params):
        Client.calls.append(params["fen"])
        if Client.answer is None:
            raise RuntimeError("503")

        class R:
            raise_for_status = staticmethod(lambda: None)
            json = staticmethod(lambda: Client.answer)
        return R

    async def aclose(self):
        pass


B.httpx.AsyncClient = Client


def run(sf, answer, tb=True):
    B.SF_JOB, Client.answer, Client.calls, B.TB_PAUSE = sf, answer, [], 0
    # „Remis“ durch zu wenig Material o. Ä. betrifft nur andere Stellungen dieser Zufallspartie.
    return asyncio.run(B.analyse_uci(MOVES, "w", .12, tb))


def says(root, move, other="loss"):
    return {"category": root, "moves": [{"uci": OTHER, "category": other}, {"uci": MOVE, "category": move}]}


errors = lambda s: s["blun"] + s["mist"] + s["inacc"] + s["mmate"]
s = run(SF(), says("win", "loss"))
assert errors(s) == 0 and s["ex"] == [], ("Beide Züge gewinnen: kein Fehler", s)
assert Client.calls == [FEN.replace(" ", "_")], ("Nur die auffällige Stellung", Client.calls)
s = run(SF(), says("win", "draw"))
assert s["blun"] == 1 and s["ex"][0]["best"] == OTHER, ("Gewinn verschenkt", s)
s = run(SF(), says("cursed-win", "draw", "blessed-loss"))
assert errors(s) == 0, ("50-Züge-Regel: remis bleibt remis", s)
s = run(SF(before=chess.engine.Mate(2)), says("win", "loss"))
assert s["mmate"] == 1, ("Kurzes Matt übersehen bleibt lehrreich", s)
s = run(SF(before=chess.engine.Mate(12)), says("win", "loss"))
assert errors(s) == 0, ("Langes Matt verpasst, Gewinn behalten", s)
# Ohne Antwort rechnet Stockfish länger
sf = SF(calm=True)
s = run(sf, None)
assert errors(s) == 0 and sf.long == 2 and B.TB_PAUSE > 0, (s, sf.long)
sf = SF(calm=True)
s = run(sf, says("win", "draw"), tb=False)
assert errors(s) == 0 and Client.calls == [], "Ausgeschaltet: keine Anfrage"
# Gegenprobe: Ein echter Patzer bleibt einer
s = run(SF(), None)
assert s["blun"] == 1, s
# Die Lösung bringt ihre ganze Zugfolge mit. Als geprüft gilt sie erst nach der langen Rechnung.
sf = SF()
s = run(sf, None)
assert s["ex"][0]["line"] == OTHER and s["ex"][0]["ok"] == 1, s["ex"]
assert "line" not in run(SF(), says("win", "draw"))["ex"][0], "Aus der Endspieldatenbank kommt keine Zugfolge"

# Gespeicherte Lösungen nachprüfen, dieselben Fälle wie tests/nachpruefen.php
SCHLECHT = next(m.uci() for m in chess.Board(FEN).legal_moves if m.uci() not in (MOVE, OTHER))


class Lang:
    """Der beste Zug ist OTHER mit +6. Nach MOVE und nach SCHLECHT gelten die angegebenen Werte."""
    def __init__(self, mine, stored):
        self.werte = {FEN: 600, AFTER: mine}
        b = chess.Board(FEN)
        b.push_uci(SCHLECHT)
        self.werte[b.fen()] = stored

    async def analyse(self, board, t):
        assert t == .7
        pv = [chess.Move.from_uci(OTHER)] if board.fen() == FEN else [next(iter(board.legal_moves))]
        return {"score": chess.engine.PovScore(chess.engine.Cp(self.werte[board.fen()]), chess.WHITE), "pv": pv}


def pruefe(mine, stored, best=SCHLECHT):
    B.SF_JOB = Lang(mine, stored)
    return asyncio.run(B.check_uci(MOVES, "w", [{"ply": I, "best": best}], .7))


assert pruefe(-100, -200) == {I: {"best": OTHER, "line": OTHER}}, "Falsche Lösung wird berichtigt"
got = pruefe(-100, 590)[I]
assert got["best"] == SCHLECHT and got["line"].startswith(SCHLECHT + " "), ("Etwa gleich gute Lösung bleibt", got)
assert pruefe(590, -200) == {I: False}, "War gar kein Fehler"
assert pruefe(-100, 0, OTHER)[I]["best"] == OTHER
assert asyncio.run(B.check_uci(["e2e5"], "w", [], .7)) is None

# Jede Stellung für das Analysebrett, in derselben Form wie im Browser und in tests/hintergrund.php
an = run(SF(), None)["an"]
assert len(an) == len(MOVES) + 1, len(an)
assert {**an[I], "depth": 0} == {"cp": 600, "mate": None, "best": OTHER, "deep": 1, "pv": [OTHER], "depth": 0, "src": "Stockfish"}, an[I]
tb = run(SF(), says("win", "draw"))["an"]
assert (tb[I]["tb"], tb[I]["cp"], tb[I]["best"], tb[I + 1]["tb"], tb[I]["depth"]) == (1, 1500, OTHER, 0, 20), tb[I]
B.SF_JOB = SF()
matt = asyncio.run(B.analyse_uci("f2f3 e7e5 g2g4 d8h4".split(), "w", .12))["an"]
assert matt[4] == {"cp": -10000, "mate": 0, "best": None, "pv": [], "depth": 0, "src": "Regel", "over": True}, matt[4]
print("Endspieldatenbank und Nachprüfen in der Engine in Ordnung")
