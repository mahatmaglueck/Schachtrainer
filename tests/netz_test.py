#!/usr/bin/env python3
"""Das Netz der Ordner: Jeder hat eine Übersicht, kein Link ist tot, und von überall kommt man zu allem Verwandten und zurück."""
import collections
import os
import pathlib
import re
import sys
import unittest
import urllib.parse

R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
import netz as N  # noqa: E402


def sprungmarken(text):
    marken = set(re.findall(r'<a id="([^"]+)"', text))
    for h in re.findall(r"^#+ (.+)$", re.sub(r"```.*?```", "", text, flags=re.S), re.M):
        h = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", h)
        marken.add(re.sub(r"[^\w\- ]", "", h.strip().lower()).replace(" ", "-"))
    return marken


def links(datei):
    """[(Ziel vom Projekt aus gesehen, Sprungmarke)] einer Markdown-Datei"""
    text = re.sub(r"```.*?```|`[^`\n]*`", "", datei.read_text(encoding="utf-8"), flags=re.S)
    for ziel in re.findall(r"\]\(([^)\s]+)\)", text):
        if not re.match(r"[a-z]+:", ziel):
            p, _, marke = urllib.parse.unquote(ziel).partition("#")
            yield os.path.normpath(os.path.join(datei.parent.relative_to(R), p)) if p else str(datei.relative_to(R)), marke


class Netz(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.ordner = N.ordner()
        cls.seiten = [p for p in [R / "README.md", R / "AGENTS.md", *(R / d / "README.md" for d in cls.ordner), *(R / "docs").glob("*.md")] if p.is_file()]
        cls.ziele = {str(p.relative_to(R)): list(links(p)) for p in cls.seiten}

    def test_jeder_ordner_hat_eine_uebersicht(self):
        self.assertGreater(len(self.ordner), 150)
        self.assertEqual([d for d in self.ordner if not (R / d / "README.md").is_file()], [], "README.md anlegen: „# pfad · Zweck“, dann python3 src/build.py")

    def test_kein_link_ist_tot(self):
        tot = []
        for seite, ziele in self.ziele.items():
            for p, marke in ziele:
                if not (R / p).exists() or marke and p.endswith(".md") and marke not in sprungmarken((R / p).read_text(encoding="utf-8")):
                    tot.append(f"{seite} → {p}{'#' + marke if marke else ''}")
        self.assertEqual(tot, [])

    def test_nach_oben_und_nach_unten(self):
        """Jede Übersicht führt zum Ordner darüber, und der führt zu ihr zurück."""
        for d in self.ordner:
            oben = os.path.dirname(d)
            while N.OHNE.match(oben):
                oben = os.path.dirname(oben)
            hier, dort = os.path.join(d, "README.md"), os.path.join(oben, "README.md")
            self.assertIn(dort, [p for p, _ in self.ziele[hier]], f"{hier} führt nicht nach oben")
            self.assertIn(hier, [p for p, _ in self.ziele[dort]], f"{dort} führt nicht zu {d}")

    def test_geschichte_figur_und_stimme_kennen_sich(self):
        n = 0
        for g in N.I.alle():
            hier = N.relativ(g.ordner) + "/README.md"
            da = {p for p, _ in self.ziele[hier]}
            for p in g.ordner.iterdir():
                if p.suffix == ".txt":
                    self.assertIn(N.relativ(p), da, f"{hier} nennt {p.name} nicht")
            if (g.ordner / "sprecher.txt").is_file():
                self.assertIn("stimmen/de/README.md", da, hier)
                self.assertIn(hier, {p for p, _ in self.ziele["stimmen/de/README.md"]}, hier)
            for figur in {p for p in da if re.fullmatch(r"inhalte/figuren/\w+/README\.md", p)}:
                self.assertIn(hier, {p for p, _ in self.ziele[figur]}, f"{figur} kennt {hier} nicht")
                n += 1
        self.assertGreater(n, 60)

    def test_hoechstens_fuenf_klicks_vom_anfang(self):
        weit, offen = {"README.md": 0}, collections.deque(["README.md"])
        while offen:
            s = offen.popleft()
            for p, _ in self.ziele.get(s, []):
                if p in self.ziele and p not in weit:
                    weit[p] = weit[s] + 1
                    offen.append(p)
        self.assertEqual(sorted(set(self.ziele) - set(weit)), [], "Von der Startseite nicht erreichbar")
        self.assertLessEqual(max(weit.values()), 5)

    def test_alles_frisch_gebaut(self):
        vorher = {p: p.read_text(encoding="utf-8") for p in self.seiten}
        N.Netz().bauen()
        self.assertEqual([str(p.relative_to(R)) for p, t in vorher.items() if p.read_text(encoding="utf-8") != t], [], "python3 src/build.py ausführen")


if __name__ == "__main__":
    unittest.main()
