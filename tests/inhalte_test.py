#!/usr/bin/env python3
"""Geschichten in inhalte/: Alle sind in Ordnung, die Vorlage geht, und jeder Fehler wird mit Datei und Grund genannt."""
import calendar
import datetime
import json
import pathlib
import re
import shutil
import sys
import tempfile
import unittest

R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
import inhalte as I  # noqa: E402
import kalender as K  # noqa: E402

VORLAGE = I.ORT / "narrenkalender/_vorlage"


class Inhalte(unittest.TestCase):
    def setUp(self):
        # Neben den echten Ordnern, weil Mängel den Pfad im Projekt nennen
        self.d = pathlib.Path(tempfile.mkdtemp(prefix="_probe", dir=I.ORT / "narrenkalender"))
        self.addCleanup(shutil.rmtree, self.d)
        shutil.copytree(VORLAGE, self.d, dirs_exist_ok=True)

    def tausche(self, datei, alt, neu):
        p = self.d / datei
        t = p.read_text(encoding="utf-8")
        self.assertIn(alt, t)
        p.write_text(t.replace(alt, neu, 1), encoding="utf-8")

    def lesen(self):
        g = I.Geschichte(self.d)
        g.bilder()
        return g, g.kapitel()[0]

    def test_alle_geschichten(self):
        alle = I.alle()
        self.assertGreaterEqual(len(alle), 51)
        self.assertFalse([g.wo for g in alle if g.ordner.name.startswith("_")], "Die Vorlage gehört nicht in die App")
        for g in alle:
            g.bilder()
        self.assertGreaterEqual(sum(not g.fehlende_sprachen() for g in alle), 51)

    def test_vorlage(self):
        g, c = self.lesen()
        self.assertEqual((c["id"], c["d"], [s["k"] for s in c["steps"]]), ("markttag", [5, 12], ["markttag1", "markttag2"]))
        self.assertEqual(c["steps"][0]["task"]["th"], ["fork"])
        self.assertEqual({k: c["steps"][1]["task"][k] for k in ("bot", "need", "cond")}, {"bot": "lotte", "need": "win", "cond": {"caps": 4}})
        self.assertEqual(len(c["steps"][0]["story"]), 2)
        self.assertEqual(len(g.hinweise()), 2, "Übersetzungen und Bild fehlen, das hält niemanden auf")
        json.dumps(I.fuer_app([g]))

    def test_jeder_mangel_in_einem_satz(self):
        faelle = [
            ("angaben.txt", "GEGNER: Lotte", "GEGNER: Lisa", "Bei GEGNER kenne ich „Lisa“ nicht. Möglich sind: Ben, "),
            ("angaben.txt", "THEMEN: Gabel", "THEMEN: Gabeln", "„Gabeln“ nicht. Möglich sind: Gabel, Fesselung"),
            ("angaben.txt", "LEHRER: Theo", "LEHRER: Lotte", "Abschnitt 1: Bei LEHRER"),
            ("angaben.txt", "FARBEN: amber74, amber43", "FARBEN: gelb, rot", "Diese FARBEN kenne ich nicht"),
            ("angaben.txt", "ZEICHEN: 🧀", "ZEICHEN: Käse", "ein einzelnes Emoji"),
            ("angaben.txt", "BEGINN: 12. Mai", "BEGINN: 31. Juni", "Den 31. Juni gibt es nicht"),
            ("angaben.txt", "BEGINN: 12. Mai", "BEGINN: bald", "„2. Freitag im Februar“"),
            ("angaben.txt", "AUFGABE: Rätsel", "AUFGABE: Quiz", "AUFGABE „Quiz“ kenne ich nicht"),
            ("angaben.txt", "ANZAHL: 2", "ANZAHL: zwei", "Bei ANZAHL fehlt eine Zahl"),
            ("angaben.txt", "mindestens schlagen 4", "vier schlagen", "BEDINGUNG „vier schlagen“ kenne ich nicht"),
            ("angaben.txt", "AUFGABE: Duell", "AUFGABE: Lesen", "Der letzte Abschnitt muss ein Duell sein"),
            ("angaben.txt", "KENNUNG: markttag", "KENNUNG: Markt-Tag", "3 bis 12 kleine Buchstaben"),
            ("text-de.txt", "\nREGEL\nGewinnen und mindestens viermal schlagen.\n", "\n", "Zur BEDINGUNG in angaben.txt gehört eine REGEL"),
            ("text-de.txt", "GESCHICHTE\nAuf", "Auf", "„TITEL“ darf nur einen Absatz haben"),
            ("text-de.txt", "ABSCHNITT 2", "ABSCHNITT 3", "steht an der Stelle von ABSCHNITT 2"),
        ]
        for datei, alt, neu, satz in faelle:
            with self.subTest(neu):
                self.tausche(datei, alt, neu)
                with self.assertRaises(I.Mangel) as e:
                    self.lesen()
                self.assertIn(satz, str(e.exception))
                self.assertIn(self.d.name, str(e.exception), "Der Satz nennt die Datei")
                shutil.copytree(VORLAGE, self.d, dirs_exist_ok=True)

    def test_bilder(self):
        for name, inhalt, satz in (("bild-1.jpg", b"\x89PNG", "kein JPG-Bild"), ("bild-1.jpg", b"\xff\xd8\xff" + bytes(I.MAX_BILD), "zu groß"),
                                   ("Käse.jpg", b"\xff\xd8\xff", "Bilder heißen bild-1.jpg"), ("bild-3.jpg", b"\xff\xd8\xff", "Einen Abschnitt 3 gibt es nicht")):
            (self.d / name).write_bytes(inhalt)
            with self.subTest(satz), self.assertRaisesRegex(I.Mangel, satz):
                self.lesen()
            (self.d / name).unlink()

    def test_weltmeister_in_app_und_server_gleich(self):
        """Namen und Jahre stehen in Champions.php und in 47b-herausforderung.js. Jede Eröffnung muss es in der Auswahl geben."""
        lies = lambda p: (R / p).read_text(encoding="utf-8")
        php = re.findall(r"'([a-z]+)' => \['([^']+)', (\d{4})", lies("lib/Service/Champions.php"))
        block = re.search(r"const WC_ALL = \[(.*?)\n\]\.map", lies("src/app/47b-herausforderung.js"), re.S)[1]
        alle = re.findall(r"\['([a-z]+)', '([^']+)', (\d{4})", block)
        self.assertEqual(alle, php)
        self.assertEqual(len(alle), 23)
        app = re.findall(r"\['([a-z]+)', '([^']+)', (\d{4}), '([^']+)', '([^']+)'\]", block)
        # Entscheidung von René, 27.12.2026: Als Gegner nur, wer seit mehr als zehn Jahren tot ist. Kein Lebender, nicht Spasski.
        zehn = re.search(r"LEGENDS = \[(.*?)\];", lies("lib/Service/Champions.php"))[1]
        self.assertEqual([x[0] for x in app], re.findall(r"'([a-z]+)'", zehn))
        self.assertEqual([x[0] for x in app], "steinitz lasker capablanca alekhine euwe botvinnik smyslov tal petrosian fischer".split())
        auswahl = lies("src/app/07-reiter.js")
        for x in app:
            for name in (x[3] + "|" + x[4]).split("|"):
                self.assertRegex(auswahl, r"\[\s*'" + re.escape(name) + "'", x[0])

    def test_uebersetzung_passt_zum_deutschen_text(self):
        t = (self.d / "text-de.txt").read_text(encoding="utf-8")
        for neu, satz in ((t.replace("\n\n„Zwei", " „Zwei"), "hat 1 Absätze, im deutschen Text sind es 2"), (t.replace("\nKNOPF\nZwei Rätsel lösen\n", ""), "„KNOPF“ fehlt"),
                          (t.replace("Such zweimal", "{n}, such zweimal"), "Platzhalter")):
            (self.d / "text-en.txt").write_text(neu, encoding="utf-8")
            with self.subTest(satz), self.assertRaisesRegex(I.Mangel, satz):
                self.lesen()


class Kalender(unittest.TestCase):
    """Der Jahreskalender sagt dasselbe wie die App (narTag und narStart in 35-held-narrenkalender.js)."""

    def test_beginn(self):
        for d, j, tag in (([1, 13], 2027, "2027-01-13"), ([2, 5, 2], 2027, "2027-02-12"), ([2, 5, 2], 2030, "2030-02-08"), ([5, 0, 1], 2027, "2027-05-02"), ([5, 0, 1], 2033, "2033-05-01")):
            with self.subTest(d=d, j=j):
                self.assertEqual(K.beginn(d, j).isoformat(), tag)

    def test_jede_geschichte_steht_an_jedem_offenen_tag(self):
        B, j = K.blaetter(I.alle("narrenkalender")), K.jahr()
        monate = re.split(r"^## (\w+)$", (K.R / K.D / "kalender.md").read_text(encoding="utf-8"), flags=re.M)
        felder = {}
        for m, name in enumerate(I.MONATE, 1):
            for tag, zeichen in re.findall(r"\| (\d+)((?: [^\s|]+)*)", monate[monate.index(name) + 1].split("\n\n- ")[0]):
                felder[m, int(tag)] = zeichen.split()
        self.assertEqual(len(felder), 366 if calendar.isleap(j) else 365)
        for b in B:
            soll = {(t.month, t.day) for y in (j - 1, j) for t in (K.beginn(b.d, y) + K.TAG * i for i in range(b.tage)) if t.year == j}
            self.assertEqual({t for t, z in felder.items() if b.zeichen in z}, soll, b.name)

    def test_kalender_zum_abonnieren(self):
        roh = (K.R / K.D / "kalender.ics").read_bytes()
        self.assertNotIn(b"\n", roh.replace(b"\r\n", b""))
        self.assertLessEqual(max(map(len, roh.split(b"\r\n"))), 75)
        text = roh.decode().replace("\r\n ", "")
        B = K.blaetter(I.alle("narrenkalender"))
        self.assertEqual(text.count("BEGIN:VEVENT"), len(B))
        self.assertIn(f"DTSTART;VALUE=DATE:{K.jahr() - 1}1229", text)
        for b in B:
            a, e = b.zeit(K.jahr() - b.offen(datetime.date(K.jahr(), 1, 1)))
            self.assertIn(f"DTSTART;VALUE=DATE:{a:%Y%m%d}\r\nDTEND;VALUE=DATE:{e + K.TAG:%Y%m%d}\r\nRRULE:FREQ=YEARLY", text)
            self.assertIn(b.name, text)


if __name__ == "__main__":
    unittest.main()
