"""Menschlichkeit: Die Engine zählt dieselbe Partie genauso wie die Nextcloud-App (tests/menschlich.php). Aufruf: python3 tests/human_test.py"""
import asyncio
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "engine", "app"))
import chess  # noqa: E402
import chess.engine  # noqa: E402
import bots as B  # noqa: E402

with open(os.path.join(ROOT, "tests", "human-fixture.json"), encoding="utf-8") as f:
    F = json.load(f)


class SF:
    asked = 0

    async def analyse(self, board, t, multipv=1):
        assert multipv == 4 and t == .1
        self.asked += 1
        out = []
        for uci, cp, mate in F["lines"].get(str(board.ply()), []):
            s = chess.engine.Mate(mate) if mate is not None else chess.engine.Cp(cp)
            out.append({"score": chess.engine.PovScore(s, board.turn), "pv": [chess.Move.from_uci(uci)]})
        return out


async def main():
    B.SF_JOB = SF()
    moves = F["uci"].split()
    got = await B.human_uci(moves, .1)
    assert got == F["count"], got
    assert B.SF_JOB.asked == min(len(moves), 86) - 16, "Eröffnung und Technik rechnet niemand"
    assert await B.human_uci(["e2e4", "e2e4"], .1) is None
    assert await B.human_uci(["e2e4"], .1) == {"w": [0] * 4, "b": [0] * 4}
    print("Menschlichkeit: Engine zählt wie die Nextcloud-App")


asyncio.run(main())
