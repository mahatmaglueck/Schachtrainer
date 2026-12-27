#!/usr/bin/env python3
"""Vorlesen: Die Sprechliste sagt, was auf dem Bildschirm steht, und die Aufnahme bezahlt nichts doppelt."""
import contextlib
import hashlib
import io
import json
import os
import pathlib
import re
import shutil
import sys
import tempfile
import unittest

R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools/stimmen"))
import aufnehmen as A
import liste as L

# Absätze mit dem Namen des Spielers: Die Aufnahme kann ihn nicht kennen.
OHNE_NAMEN = {"dorf1-2", "dorf1-4", "dorf2-5", "dorf4-1", "turm2-3"}


def bildschirm():
    texte = {}
    for s in (s for g in L.inhalte.alle("hauptgeschichte") for s in g.kapitel()[0]["steps"]):
        k = s["k"]
        texte.update({f"{k}-{i}": p for i, p in enumerate(s["story"], 1)})
        for ende, feld in (("out", "out"), ("lose", "outLose"), ("other", "outOther")):
            if s.get(feld):
                texte[f"{k}-{ende}"] = s[feld]
        texte[f"{k}-say"] = s["task"]["say"]
    return texte


def glatt(t):
    # Nach ! und ? fällt das Komma vor „sagt er“ beim Sprechen weg.
    return re.sub(r"([!?]),", r"\1", re.sub(r"[\s„“]|\[[a-z ,]+\]", "", t))


class Sprechliste(unittest.TestCase):
    def test_text_wie_auf_dem_bildschirm(self):
        # Saison, Narrenkalender und Prolog vergleicht tests/vorlesen-browser.cjs.
        soll = bildschirm()
        ist = {k: t for k, t in L.texte().items() if k in soll}
        self.assertEqual(list(soll), list(ist), "Jeder Absatz der Hauptgeschichte, in ihrer Reihenfolge")
        self.assertEqual({k for k, t in soll.items() if "{n}" in t}, OHNE_NAMEN)
        for k, teile in ist.items():
            text = "".join(t for _, t in teile)
            self.assertNotIn("{", text, k)
            if k not in OHNE_NAMEN:
                self.assertEqual(glatt(text), glatt(soll[k]), k)

    def test_besetzung_und_grenzen(self):
        stimmen = L.besetzung()["stimmen"]
        self.assertEqual(len(set(stimmen.values())), len(stimmen))
        for k, teile in L.texte().items():
            self.assertLessEqual({f for f, _ in teile}, {"ton"} if k.endswith("-ton") else set(stimmen), k)
            self.assertLess(sum(len(t) for _, t in teile), 2000, k)


class Bestand(unittest.TestCase):
    """Jede Sprache ist gleich aufgebaut: stimmen/<Sprache>/reise und brett, darin texte.txt und aufnahmen.json."""

    def test_jede_sprache_gleich(self):
        self.assertEqual(sorted(p.name for p in L.STIMMEN.iterdir() if p.is_dir()), sorted(L.SPRACHEN))
        figuren = set(L.besetzung()["stimmen"]) | {"ton"}
        for s in L.SPRACHEN:
            for name in L.TEILE:
                d = L.STIMMEN / s / name
                self.assertLessEqual({"texte.txt", "aufnahmen.json"}, {p.name for p in d.iterdir()}, d)
                self.assertEqual({L.teil(k) for k in L.lesen(d / "texte.txt")}, {name}, d)
            self.assertLessEqual({f for t in L.texte(s).values() for f, _ in t}, figuren, s)

    def test_nur_gueltige_aufnahmen_angemeldet(self):
        """Was die App anbietet, passt zum heutigen Text und liegt beim Release „stimmen“."""
        for s in L.SPRACHEN:
            d = L.pakete(s)
            self.assertEqual({k: e[2] for x in d.values() for k, e in x["index"].items()}, L.aufgenommen(s), f"{s}: python3 src/build.py ausführen")
            for name, x in d.items():
                self.assertEqual({L.teil(k) for k in x["index"]}, {name})
                self.assertTrue(x["url"].startswith(f"{L.ADRESSE}/stimmen-{s}-") and x["url"].endswith(x["sha256"][:12] + ".bin"), x["url"])
                self.assertTrue(all(a >= 0 and n > 0 and a + n <= x["bytes"] for a, n, _ in x["index"].values()))

    def test_abschrift_der_geschichten(self):
        self.assertEqual((L.STIMMEN / "de/reise/texte.txt").read_text(encoding="utf-8"), L.abschrift(), "python3 src/build.py ausführen")
        self.assertEqual(L.lesen(L.STIMMEN / "de/reise/texte.txt"), L.geschichten())


class Ordner(unittest.TestCase):
    def test_jedes_bild_hat_ein_original(self):
        """Neue Bilder gehören nach inhalte/. Was nur in img/hero/ liegt, findet später niemand."""
        soll = {f"{n}.jpg": p for g in L.inhalte.alle() if not g.nachladen for n, p in g.bilder().items()}
        soll.update({p.name: p for p in (R / "inhalte/geschichten/bilder").glob("*.jpg")})
        for n, f in L.figuren().items():
            for p in (L.FIGUREN / n).glob("*.jpg"):
                soll[f"p-{f['id']}" + ("" if p.stem == "portrait" else "-" + p.stem) + ".jpg"] = p
        soll.update({f"wm-{p.name}": p for p in (R / "inhalte/weltmeister").glob("*.jpg")})
        ist = {p.name: p for p in (R / "img/hero").glob("*.jpg")}
        self.assertEqual(set(ist), set(soll))
        for name, p in soll.items():
            self.assertEqual(ist[name].read_bytes(), p.read_bytes(), f"{name}: python3 src/build.py ausführen")


class Aufnahme(unittest.TestCase):
    """In jeder Sprache: nur Fehlendes aufnehmen, Bezahltes übernehmen, gültige Pakete."""

    def setUp(self):
        self.ort = pathlib.Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.ort)
        deutsch = L.texte()
        alt = L.STIMMEN, L.FIGUREN, L.texte, os.environ.get("ELEVENLABS_API_KEY")
        shutil.copytree(L.FIGUREN, self.ort / "figuren", ignore=shutil.ignore_patterns("*.mp3", "*.jpg"))
        L.STIMMEN, L.FIGUREN = self.ort / "stimmen", self.ort / "figuren"
        os.environ["ELEVENLABS_API_KEY"] = "test"

        def zurueck():
            L.STIMMEN, L.FIGUREN, L.texte = alt[:3]
            os.environ.pop("ELEVENLABS_API_KEY", None) if alt[3] is None else os.environ.update(ELEVENLABS_API_KEY=alt[3])
        self.addCleanup(zurueck)
        self.liste = {"dorf1-1": [("erzaehler", "Once upon a time."), ("lotte", "Hi!")], "erna-pr1": [("erna", "Well done.")],
                      "erna-k00000001": [("erna", "Look.")], "gustav-k00000002": [("gustav", "Hm.")], "ben-k00000003": [("ben", "Ha!")]}
        L.texte = lambda s="de": deutsch if s == "de" else self.liste
        self.anfragen = []

    def lauf(self, *args, fehler_bei=None, fehler=None):
        def hole(koerper, form, key):
            text = koerper["inputs"][0]["text"] if "inputs" in koerper else koerper["text"]
            if text == fehler or fehler_bei is not None and len(self.anfragen) == fehler_bei:
                raise OSError("weg")
            self.anfragen.append(koerper)
            return b"ID3" + text.encode() + b"." * 1000
        with contextlib.redirect_stdout(io.StringIO()) as aus:
            A.main([args[0], "--ordner", str(self.ort / "build"), *args[1:]], hole)
        return aus.getvalue()

    def gesagt(self):
        return sorted(a["inputs"][0]["text"] for a in self.anfragen)

    def test_ohne_los_kostet_nichts(self):
        self.lauf("de", "--was", "dorf1")
        self.assertIn("5 offen, 41 Zeichen", self.lauf("en"))
        self.assertEqual(self.anfragen, [])

    def test_nur_was_fehlt(self):
        self.lauf("de", "--los", "--was", "dorf1")
        self.assertEqual(len(self.anfragen), 6)
        self.assertEqual({a["language_code"] for a in self.anfragen}, {"de"})
        self.assertIn(L.besetzung()["stimmen"]["gustav"], [a["inputs"][0]["voice_id"] for a in self.anfragen])
        self.lauf("de", "--los", "--was", "dorf1")
        self.assertEqual(len(self.anfragen), 6, "Zweiter Lauf bezahlt nichts")
        self.lauf("de", "--los", "--neu", "--was", "dorf1-4")
        self.assertEqual(len(self.anfragen), 7)
        self.assertEqual(len(L.aufgenommen("de")), 6)

    def test_mitgebrachte_aufnahmen_kosten_nichts(self):
        """Der Storymaker legt fertige Aufnahmen in den Ordner „ton“. Sie zählen nur, solange Sprecher und Wortlaut stimmen."""
        ton, soll = self.ort / "geschichten/narrenkalender/probe/ton", L.texte()
        ton.mkdir(parents=True)
        for k in ("dorf1-1", "dorf1-2"):
            (ton / f"{k}.mp3").write_bytes(b"ID3" + k.encode() + b"." * 1000)
        falsch = [["theo", "Ganz anderer Text"]]
        (ton / "texte.json").write_text(json.dumps({"dorf1-1": [list(x) for x in soll["dorf1-1"]], "dorf1-2": falsch}), encoding="utf-8")
        self.assertIn("aus dem Storymaker 1", self.lauf("de", "--was", "dorf1-1", "dorf1-2"))
        os.environ["ELEVENLABS_API_KEY"] = ""
        self.lauf("de", "--los", "--was", "dorf1-1")
        self.assertEqual(self.anfragen, [], "Ohne Guthaben und ohne Schlüssel")
        self.assertIn(b"dorf1-1", L.aufnahmen("de", self.ort / "build")["dorf1-1"][0])
        os.environ["ELEVENLABS_API_KEY"] = "test"
        self.lauf("de", "--los", "--was", "dorf1-2")
        self.assertEqual(len(self.anfragen), 1, "Geänderter Text wird neu aufgenommen")

    def test_geraeusch_ohne_stimme(self):
        self.lauf("de", "--los", "--was", "nj2-ton")
        a, = self.anfragen
        self.assertEqual(set(a), {"model_id", "text", "duration_seconds"})
        self.assertEqual(a["duration_seconds"], 8)
        self.assertTrue(a["text"].startswith("One deep warm tower bell"))
        self.assertEqual(list(L.aufgenommen("de")), ["nj2-ton"])

    def test_stimmprobe_je_figur(self):
        self.lauf("de", "--los", "--was", "probe-ben")
        self.lauf("de", "--los", "--was", "probe-ben")
        self.assertEqual(len(self.anfragen), 1)
        self.assertTrue((L.FIGUREN / "ben/stimmprobe.mp3").is_file())
        self.assertEqual(L.pakete("de"), {}, "Proben gehören nicht in die App")
        self.lauf("de", "--los", "--was", "dorf1-1")
        self.assertEqual((L.FIGUREN / "erzaehler/stimmprobe.mp3").read_bytes(), L.aufnahmen("de", self.ort / "build")["dorf1-1"][0])

    def test_abbruch_behaelt_bezahltes(self):
        with self.assertRaises(SystemExit):
            self.lauf("de", "--los", "--was", "dorf1", fehler_bei=2)
        n = len(L.aufgenommen("de"))
        self.assertEqual(n, len(self.anfragen))
        self.assertGreaterEqual(n, 2)
        self.lauf("de", "--los", "--was", "dorf1")
        self.assertEqual((len(self.anfragen), len(L.aufgenommen("de"))), (6, 6))

    def test_geaenderter_text_gilt_nicht_mehr(self):
        self.lauf("en", "--los")
        self.assertEqual(len(L.aufgenommen("en")), 5)
        self.liste["erna-pr1"] = [("erna", "Very well done.")]
        self.assertNotIn("erna-pr1", L.aufgenommen("en"))
        L.bereinigen()
        self.assertEqual({k for p in L.pakete("en").values() for k in p["index"]}, set(self.liste) - {"erna-pr1"})
        self.anfragen.clear()
        self.lauf("en", "--los")
        self.assertEqual(self.gesagt(), ["Very well done."], "Nur der geänderte Satz wird bezahlt")
        self.assertEqual(len(L.aufnahmen("en", self.ort / "build")), 5)

    def test_auswahl_und_packen(self):
        self.lauf("en", "--los", "--nur", "erna,reise")
        self.assertEqual({a["language_code"] for a in self.anfragen}, {"en"})
        self.assertEqual(self.gesagt(), ["Look.", "Once upon a time.", "Well done."])
        self.lauf("en", "--los")
        self.assertEqual(len(self.anfragen), 5, "Vorhandenes wird nicht noch einmal bezahlt")
        d = L.pakete("en")
        self.assertEqual({k: sorted(x["index"]) for k, x in d.items()}, {"reise": ["dorf1-1"], "brett": ["ben-k00000003", "erna-k00000001", "erna-pr1", "gustav-k00000002"]})
        for x in d.values():
            roh = (self.ort / "build" / x["url"].rsplit("/", 1)[1]).read_bytes()
            self.assertEqual((len(roh), hashlib.sha256(roh).hexdigest()), (x["bytes"], x["sha256"]))
        for k, (ton, _) in L.aufnahmen("en", self.ort / "build").items():
            self.assertTrue(ton.startswith(b"ID3" + self.liste[k][0][1].encode() + b"."), k)

    def test_fehlt_oder_kaputt_wird_nie_neu_bezahlt(self):
        self.lauf("en", "--los", "--nur", "erna")
        n = len(self.anfragen)
        for tun in (lambda p: p.write_bytes(b"kaputt"), lambda p: p.unlink()):
            for p in (self.ort / "build").glob("*brett*.bin"):
                tun(p)
            with self.assertRaises(SystemExit):
                self.lauf("en", "--los")
        self.assertEqual(len(self.anfragen), n)

    def test_tippfehler_und_teures_neu(self):
        for args in (["--los", "--was", "dorf9"], ["--los", "--neu"], ["--los", "--neu", "--was", "alles"], ["--los", "--nur", "niemand"]):
            with self.assertRaises(SystemExit):
                self.lauf("de", *args)
        self.assertEqual(self.anfragen, [])


unittest.main()
