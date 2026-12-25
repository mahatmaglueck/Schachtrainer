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
import aufnehmen
import liste as L
import paket
import sprache as S

QUELLE = (R / "src/app/30-held-basis.js").read_text(encoding="utf-8")
# Absätze mit dem Namen des Spielers: Die Aufnahme kann ihn nicht kennen.
OHNE_NAMEN = {"dorf1-2", "dorf1-4", "dorf2-5", "dorf4-1", "turm2-3"}


def bildschirm():
    texte = {}
    for m in re.finditer(r'\{"k":"([a-z]+\d+)","t":', QUELLE):
        s, _ = json.JSONDecoder().raw_decode(QUELLE, m.start())
        k = m[1]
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
        ist = {k: t for k, t in L.lesen().items() if k in soll}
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
        for k, teile in L.lesen().items():
            self.assertLessEqual({f for f, _ in teile}, {"ton"} if k.endswith("-ton") else set(stimmen), k)
            self.assertLess(sum(len(t) for _, t in teile), 2000, k)


class Bestand(unittest.TestCase):
    def test_nur_gueltige_aufnahmen_angemeldet(self):
        d = json.loads((L.AUDIO / "aufnahmen.json").read_text(encoding="utf-8"))
        self.assertEqual(d, L.aufgenommen(), "python3 src/build.py ausführen")


class Paket(unittest.TestCase):
    def test_jeder_satz_liegt_an_seiner_stelle(self):
        with tempfile.TemporaryDirectory() as d:
            d = pathlib.Path(d)
            dateien = {"ben-k1234abcd": b"BBBB", "erna-pr1": b"PP", "dorf1-out": b"AAA", "nz1-ton": b"T", "alt-1": b"weg"}
            for k, ton in dateien.items():
                (d / f"{k}.mp3").write_bytes(ton)
            (d / "aufnahmen.json").write_text(json.dumps({k: "h" + k for k in dateien if k != "alt-1"}))
            v = paket.packen(d, "https://x/y", d)
            for name, ids in {"brett": ["ben-k1234abcd", "erna-pr1"], "geschichten": ["dorf1-out", "nz1-ton"]}.items():
                alles = (d / f"stimmen-{name}.bin").read_bytes()
                self.assertEqual({k: (alles[s:s + n], h) for k, (s, n, h) in v[name]["index"].items()}, {k: (dateien[k], "h" + k) for k in ids})
                self.assertEqual((v[name]["bytes"], v[name]["sha256"], v[name]["url"]), (len(alles), hashlib.sha256(alles).hexdigest(), f"https://x/y/stimmen-{name}.bin"))


class Ordner(unittest.TestCase):
    def test_jedes_bild_hat_ein_original(self):
        """Neue Bilder gehören nach figuren/ oder quests/. Was nur in img/hero/ liegt, findet später niemand."""
        soll = {p.name: p for p in (R / "quests").glob("*.jpg")}
        for n, f in L.figuren().items():
            for p in (L.FIGUREN / n).glob("*.jpg"):
                soll[f"p-{f['id']}" + ("" if p.stem == "portrait" else "-" + p.stem) + ".jpg"] = p
        ist = {p.name: p for p in (R / "img/hero").glob("*.jpg")}
        self.assertEqual(set(ist), set(soll))
        for name, p in soll.items():
            self.assertEqual(ist[name].read_bytes(), p.read_bytes(), f"{name}: python3 src/build.py ausführen")
        uebersicht = (R / "quests/README.md").read_text(encoding="utf-8")
        for p in (R / "quests").glob("*.jpg"):
            self.assertIn(f"`{p.name}`", uebersicht)


class Aufnahme(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        alt = L.AUDIO
        L.AUDIO = pathlib.Path(d.name) / "de"
        self.addCleanup(setattr, L, "AUDIO", alt)
        fig = L.FIGUREN
        L.FIGUREN = pathlib.Path(d.name) / "figuren"
        shutil.copytree(fig, L.FIGUREN, ignore=shutil.ignore_patterns("*.mp3", "*.jpg"))
        self.addCleanup(setattr, L, "FIGUREN", fig)
        os.environ["ELEVENLABS_API_KEY"] = "test"
        self.addCleanup(os.environ.pop, "ELEVENLABS_API_KEY", None)
        self.anfragen = []

    def lauf(self, *args, fehler_bei=None):
        def hole(koerper, form, key):
            if fehler_bei is not None and len(self.anfragen) == fehler_bei:
                raise OSError("weg")
            self.anfragen.append(koerper)
            return b"ID3" + bytes(2000)
        with contextlib.redirect_stdout(io.StringIO()):
            aufnehmen.main(list(args), hole)

    def test_ohne_los_kostet_nichts(self):
        self.lauf("dorf1")
        self.assertEqual(self.anfragen, [])

    def test_nur_was_fehlt(self):
        self.lauf("--los", "dorf1")
        self.assertEqual(len(self.anfragen), 6)
        self.assertEqual(self.anfragen[-1]["inputs"][0]["voice_id"], L.besetzung()["stimmen"]["gustav"])
        self.lauf("--los", "dorf1")
        self.assertEqual(len(self.anfragen), 6, "Zweiter Lauf bezahlt nichts")
        self.lauf("--los", "--neu", "dorf1-4")
        self.assertEqual(len(self.anfragen), 7)

    def test_geraeusch_ohne_stimme(self):
        self.lauf("--los", "nj2-ton")
        a, = self.anfragen
        self.assertEqual(set(a), {"model_id", "text", "duration_seconds"})
        self.assertEqual(a["duration_seconds"], 8)
        self.assertTrue(a["text"].startswith("One deep warm tower bell"))
        self.assertEqual(list(L.aufgenommen()), ["nj2-ton"])

    def test_stimmprobe_je_figur(self):
        self.lauf("--los", "probe-ben")
        self.lauf("--los", "probe-ben")
        self.assertEqual(len(self.anfragen), 1)
        self.assertTrue((L.FIGUREN / "ben/stimmprobe.mp3").is_file())
        self.assertEqual(L.aufgenommen(), {}, "Proben gehören nicht in die App")

    def test_abbruch_behaelt_bezahltes(self):
        with self.assertRaises(SystemExit):
            self.lauf("--los", "dorf1", fehler_bei=2)
        self.assertEqual(set(L.aufgenommen()), {"dorf1-1", "dorf1-2"})
        self.lauf("--los", "dorf1")
        self.assertEqual(len(self.anfragen), 6)

    def test_geaenderter_text_gilt_nicht_mehr(self):
        self.lauf("--los", "dorf1")
        datei = L.AUDIO / "aufnahmen.json"
        d = json.loads(datei.read_text())
        d["dorf1-3"] = "veraltet"
        datei.write_text(json.dumps(d))
        self.assertNotIn("dorf1-3", L.aufgenommen())
        L.bereinigen()
        self.assertEqual(json.loads(datei.read_text()), L.aufgenommen())

    def test_tippfehler_und_teures_neu(self):
        for args in (["--los", "dorf9"], ["--los", "--neu"], ["--los", "--neu", "alles"]):
            with self.assertRaises(SystemExit):
                self.lauf(*args)
        self.assertEqual(self.anfragen, [])


class Sprachen(unittest.TestCase):
    """Andere Sprachen: nur Fehlendes aufnehmen, Bezahltes übernehmen, gültige Pakete."""

    def setUp(self):
        self.ort = pathlib.Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.ort)
        alt = S.verzeichnis, S.lesen, os.environ.get("ELEVENLABS_API_KEY")
        self.liste = {"dorf1-1": [("erzaehler", "Once upon a time."), ("lotte", "Hi!")], "erna-pr1": [("erna", "Well done.")],
                      "erna-k00000001": [("erna", "Look.")], "gustav-k00000002": [("gustav", "Hm.")], "ben-k00000003": [("ben", "Ha!")]}
        S.verzeichnis, S.lesen = (lambda s: self.ort / f"stimmen-{s}.json"), (lambda s: self.liste)
        os.environ["ELEVENLABS_API_KEY"] = "test"

        def zurueck():
            S.verzeichnis, S.lesen = alt[:2]
            os.environ.pop("ELEVENLABS_API_KEY", None) if alt[2] is None else os.environ.update(ELEVENLABS_API_KEY=alt[2])
        self.addCleanup(zurueck)
        self.gefragt = []

    def lauf(self, *args, fehler=None):
        def hole(koerper, form, key):
            text = koerper["inputs"][0]["text"]
            self.gefragt.append((koerper["language_code"], text, form))
            if text == fehler:
                raise OSError("weg")
            return b"ID3" + text.encode() + b"." * 1000
        with contextlib.redirect_stdout(io.StringIO()) as aus:
            S.main(["en", "--ordner", str(self.ort), *args], hole)
        return aus.getvalue()

    def test_auswahl_und_packen(self):
        self.assertIn("5 offen, 41 Zeichen", self.lauf())
        self.assertEqual(self.gefragt, [])
        self.lauf("--los", "--nur", "erna,reise")
        self.assertEqual({g[0] for g in self.gefragt}, {"en"})
        self.assertEqual(sorted(g[1] for g in self.gefragt), ["Look.", "Once upon a time.", "Well done."])
        self.lauf("--los")
        self.assertEqual(len(self.gefragt), 5, "Vorhandenes wird nicht noch einmal bezahlt")
        d = json.loads(S.verzeichnis("en").read_text())
        self.assertEqual({k: sorted(x["index"]) for k, x in d.items()}, {"brett": ["ben-k00000003", "erna-k00000001", "erna-pr1", "gustav-k00000002"], "geschichten": ["dorf1-1"]})
        for x in d.values():
            roh = (self.ort / x["url"].rsplit("/", 1)[1]).read_bytes()
            self.assertEqual((len(roh), hashlib.sha256(roh).hexdigest()), (x["bytes"], x["sha256"]))
            self.assertTrue(all(roh[a:a + 3] == b"ID3" for a, _, _ in x["index"].values()))

    def test_fehler_und_neuer_text(self):
        with self.assertRaises(SystemExit):
            self.lauf("--los", fehler="Hm.")
        n = len(S.vorhanden("en", self.ort))
        self.liste["erna-pr1"] = [("erna", "Very well done.")]
        self.gefragt.clear()
        self.lauf("--los")
        self.assertIn("Very well done.", [g[1] for g in self.gefragt])
        self.assertLessEqual(len(self.gefragt), 5 - n + 1)
        self.assertEqual(len(S.vorhanden("en", self.ort)), 5)
        for p in self.ort.glob("*brett*.bin"):
            p.write_bytes(b"kaputt")
        with self.assertRaises(SystemExit):
            self.lauf("--los")

    def test_listen_und_verzeichnisse(self):
        """Jede Sprache hat eine lesbare Liste. Was die App anbietet, liegt beim Release „stimmen“."""
        S.lesen = lambda s: L.lesen(S.SPRACHEN / f"{s}.txt")
        sprachen = sorted(p.stem for p in S.SPRACHEN.glob("*.txt"))
        self.assertEqual(sprachen, ["en", "es", "fr", "it", "ja", "nl", "pl", "pt", "ru", "zh"])
        figuren = L.besetzung()["stimmen"]
        for s in sprachen:
            self.assertEqual({f for t in S.lesen(s).values() for f, _ in t} - set(figuren), set(), s)
        for p in (R / "data").glob("stimmen-??.json"):
            for x in json.loads(p.read_text(encoding="utf-8")).values():
                self.assertTrue(x["url"].startswith(S.ADRESSE + "/stimmen-" + p.stem[-2:]))
                self.assertTrue(all(a >= 0 and n > 0 and a + n <= x["bytes"] for a, n, _ in x["index"].values()))


unittest.main()
