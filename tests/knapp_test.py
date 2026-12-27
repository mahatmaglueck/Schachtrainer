#!/usr/bin/env python3
"""Das Kürzen beim Ausliefern (src/knapp.py) lässt Zeichenketten, Vorlagen und reguläre Ausdrücke unberührt."""
import pathlib, sys, unittest

R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "src"))
from knapp import knapp


class Knapp(unittest.TestCase):
    def gleich(self, vorher, nachher):
        self.assertEqual(knapp(vorher), nachher)

    def test_kommentare_und_einrueckung(self):
        self.gleich("a();\n    // weg\n    b(); // auch weg\n\n\n  /* und\n  das */\n  c();\n", "a();\nb();\nc();\n")

    def test_zeichenketten(self):
        for s in ["'// bleibt'", '"/* bleibt */"', "'it\\'s // da'", '"a  b"']:
            self.gleich("x = " + s + ";", "x = " + s + ";")

    def test_vorlagen(self):
        s = "x = `<p>\n   // bleibt\n   ${a ? `innen\n     ${b}  ` : '}'}\n  </p>`;"
        self.gleich(s, s)

    def test_regulaere_ausdruecke(self):
        for s in ["s.replace(/\\/\\*[/*]\"/g, '')", "return /'/.test(x)", "a / b / c", "(a + b) / 2 // c".split(" //")[0]]:
            self.gleich(s, s)

    def test_zeilenende_bleibt(self):
        self.gleich("return // Grund\n  1", "return\n1")

    def test_gebaute_datei(self):
        for name in ("st-app.js", "st-mehr.js"):
            js = (R / "js" / name).read_text(encoding="utf-8")
            self.assertEqual(knapp(js), js, "Zweimal kürzen ändert nichts mehr")
        erster = (R / "js/st-app.js").stat().st_size
        self.assertLess(erster, 1_600_000, "st-app.js wächst: Was davon braucht jeder schon beim ersten Laden?")


if __name__ == "__main__":
    unittest.main()
