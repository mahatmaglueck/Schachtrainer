#!/usr/bin/env python3
"""Der Geschichtenkalender: In welcher Kalenderwoche erscheint welche Geschichte?

Aus den Angaben der Geschichten entsteht inhalte/geschichten/narrenkalender/kalender.md, eine Zeile je Kalenderwoche.

Läuft mit src/build.py. Gezeigt wird das Jahr der neuesten Version im CHANGELOG, ab Dezember schon das nächste.
So bleibt das Ergebnis bei jedem Bauen gleich und wandert trotzdem von allein weiter.
"""
import datetime
import pathlib
import re

import inhalte as I

R = pathlib.Path(__file__).resolve().parent.parent
D = "inhalte/geschichten/narrenkalender"
TAG = datetime.timedelta(1)


def jahr():
    j, m = re.search(r"^## .+ – (\d{4})-(\d{2})-\d{2}", (R / "CHANGELOG.md").read_text(encoding="utf-8"), re.M).groups()
    return int(j) + (m == "12")


def beginn(d, j):
    """Erster Tag im Jahr j. d wie in tools/inhalte.py: [Monat, Tag] oder [Monat, Wochentag (0 = Sonntag), der wievielte]"""
    if len(d) == 2:
        return datetime.date(j, *d)
    t = datetime.date(j, d[0], 1)
    return t + TAG * ((d[1] - t.isoweekday()) % 7 + (d[2] - 1) * 7)


def termine(geschichten, j):
    """Kalenderwoche → [(erster Tag, Zeichen, Name, Ordner)]. Um Neujahr kann eine Woche zum Nachbarjahr gehören."""
    aus = {w: [] for w in range(1, datetime.date(j, 12, 28).isocalendar()[1] + 1)}
    for g in geschichten:
        if g.art != "narrenkalender":
            continue
        c = g.kapitel()[0]
        for tag in (beginn(c["d"], y) for y in (j - 1, j, j + 1)):
            if tag.isocalendar()[0] == j:
                aus[tag.isocalendar()[1]].append((tag, c["ico"], c["t"], g.ordner.name))
    return {w: sorted(x) for w, x in aus.items()}


def seite(geschichten, j):
    z = [f"# Geschichtenkalender {j}", "", "| KW | Erscheint am | Geschichte |", "|:-:|---|---|"]
    for w, x in termine(geschichten, j).items():
        z += [f"| {w} | {tag.day}. {I.MONATE[tag.month - 1]} | {zeichen} [{name}]({ordner}/README.md) |" for tag, zeichen, name, ordner in x] or [f"| {w} | – | – |"]
    return z


def bauen(geschichten, kopf):
    """kopf: die Zeilen über der Überschrift (Hinweis und Weg nach oben), sie kommen aus tools/netz.py"""
    (R / D / "kalender.md").write_text("\n".join([*kopf, *seite(geschichten, jahr())]) + "\n", encoding="utf-8")
