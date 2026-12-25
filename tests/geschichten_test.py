#!/usr/bin/env python3
"""Geschichten zum Nachladen: Das Werkzeug findet Fehler, packt richtig und unterschreibt.

  python3 tests/geschichten_test.py                    Test
  python3 tests/geschichten_test.py --muster <Ordner>  packt und unterschreibt die Mustergeschichte (für tests/stories.php)
"""
import copy
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile
import unittest

R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools/geschichten"))
import paket  # noqa: E402

MUSTER = json.loads((R / "tests/geschichten/muster/geschichte.json").read_text(encoding="utf-8"))
KURZ = ["de", "en", "fr"]
BILDER = {"muster1.jpg": "img/hero/nz1.jpg", "muster2.jpg": "img/hero/ny2.jpg", "p-probus.jpg": "inhalte/figuren/paul/portrait.jpg"}


def anlegen(ordner, geschichte=MUSTER):
    d = pathlib.Path(ordner) / "muster"
    d.mkdir(parents=True)
    (d / "geschichte.json").write_text(json.dumps(geschichte, ensure_ascii=False), encoding="utf-8")
    for name, von in BILDER.items():
        shutil.copyfile(R / von, d / name)
    return d


def schluessel(ordner):
    k, p = pathlib.Path(ordner) / "test.key", pathlib.Path(ordner) / "test.pem"
    subprocess.run(["openssl", "genrsa", "-out", k, "2048"], check=True, capture_output=True)
    subprocess.run(["openssl", "rsa", "-in", k, "-pubout", "-out", p], check=True, capture_output=True)
    return k, p


def muster(ziel):
    """Packt das Muster in <Ziel>/build und unterschreibt es mit einem Wegwerf-Schlüssel."""
    ziel = pathlib.Path(ziel)
    build = ziel / "build"
    build.mkdir(parents=True)
    e = paket.packen(anlegen(ziel), build, sprachen=KURZ)
    (build / "verzeichnis.txt").write_text(json.dumps({"serial": 100, "stories": [e]}, ensure_ascii=False), encoding="utf-8")
    key, pub = schluessel(ziel)
    subprocess.run(["bash", R / "tools/geschichten/unterschreiben.sh", build, key, pub], check=True, capture_output=True)
    return e


class Werkzeug(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        self.d = pathlib.Path(d.name)

    def test_muster_ist_in_ordnung(self):
        e = muster(self.d)
        alles = (self.d / "build" / e["url"].rsplit("/", 1)[1]).read_bytes()
        self.assertEqual(len(alles), e["bytes"])
        teile = {n: alles[s:s + k] for n, (s, k, _) in e["index"].items()}
        self.assertEqual(json.loads(teile["geschichte.json"]), MUSTER)
        self.assertEqual({n: teile[n] for n in BILDER}, {n: (R / p).read_bytes() for n, p in BILDER.items()})
        u = json.loads((self.d / "build/verzeichnis.json").read_text(encoding="utf-8"))
        self.assertEqual(json.loads(u["data"])["stories"], [e])

    def test_falscher_schluessel_faellt_auf(self):
        muster(self.d)
        fremd, _ = schluessel(self.d)
        r = subprocess.run(["bash", R / "tools/geschichten/unterschreiben.sh", self.d / "build", fremd], capture_output=True)
        self.assertNotEqual(r.returncode, 0, "Passt der Schlüssel nicht zu data/geschichten.pem, wird nichts veröffentlicht")

    def test_jeder_mangel_wird_genannt(self):
        def tun(f):
            m = copy.deepcopy(MUSTER)
            f(m)
            return m
        faelle = {
            "gibt es schon in der App": lambda m: m.update(id="putz"),
            "MM-TT": lambda m: m.update(date="02-29"),
            "zwei Namen aus": lambda m: m.update(colors=["leaf74", "#ff0000"]),
            "es fehlt fr": lambda m: m["title"].pop("fr"),
            "leer, zu lang": lambda m: m["title"].update(de="<b>Tag</b>"),
            "gleich viele Absätze": lambda m: m["steps"][0]["story"]["fr"].pop(),
            "Kennung ist vergeben": lambda m: m["figure"].update(id="paul"),
            "Gegner niemand gibt es nicht": lambda m: m["steps"][1]["task"].update(bot="niemand"),
            "rule nennt die Bedingung": lambda m: m["steps"][1].pop("rule"),
            "unbekanntes Thema": lambda m: m["steps"][0]["task"].update(themes=["gabel"]),
            "button fehlt": lambda m: m["steps"][0].pop("button"),
            "genau der letzte Abschnitt": lambda m: m["steps"].reverse(),
            "outLose fehlt": lambda m: m["steps"][1]["task"].update(need="face"),
        }
        for nr, (text, f) in enumerate(faelle.items()):
            with self.subTest(text), self.assertRaisesRegex(paket.Fehler, text):
                paket.pruefen(anlegen(self.d / str(nr), tun(f)), KURZ)
        with self.assertRaisesRegex(paket.Fehler, "es fehlt es, pt"):
            paket.pruefen(anlegen(self.d / "alle"))

    def test_bild_und_sprechliste(self):
        d = anlegen(self.d)
        (d / "muster2.jpg").write_bytes(b"GIF89a")
        with self.assertRaisesRegex(paket.Fehler, "muster2.jpg: fehlt, ist kein JPEG"):
            paket.pruefen(d, KURZ)
        shutil.copyfile(R / BILDER["muster2.jpg"], d / "muster2.jpg")
        zeilen = [f"[{k}]\nerzaehler: {t}\n" for k, t in paket.absaetze(MUSTER).items()]
        (d / "sprechliste.txt").write_text("\n".join(zeilen), encoding="utf-8")
        paket.pruefen(d, KURZ)
        with self.assertRaisesRegex(paket.Fehler, "Aufnahme fehlt"):
            paket.packen(d, self.d, sprachen=KURZ)
        (d / "sprechliste.txt").write_text("\n".join(zeilen).replace("Blatt füllt", "Blatt leert"), encoding="utf-8")
        with self.assertRaisesRegex(paket.Fehler, "muster1-out: anderer Text"):
            paket.pruefen(d, KURZ)

    def test_alles_unter_geschichten(self):
        paket.main([])
        g = next(g for g in paket.inhalte.alle() if g.nachladen)
        d = paket.auslegen(g, self.d)
        self.assertEqual({p.name for p in d.glob("*.jpg")}, {"puzzle1.jpg", "puzzle2.jpg"})
        self.assertEqual(paket.pruefen(d)[0]["id"], "puzzle")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--muster"]:
        muster(sys.argv[2])
    else:
        unittest.main()
