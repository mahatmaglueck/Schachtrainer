#!/usr/bin/env python3
"""Der Jahreskalender der Geschichten: Wann ist welches Blatt des Narrenkalenders offen?

Aus den Angaben der Geschichten entstehen zwei Dateien in inhalte/geschichten/narrenkalender/:
  kalender.md    zwölf Monate, GitHub zeigt sie als Seite
  kalender.ics   zum Abonnieren in jedem Kalender, jede Geschichte kehrt jährlich wieder

Läuft mit src/build.py. Gezeigt wird das Jahr der neuesten Version im CHANGELOG, ab Dezember schon das nächste.
So bleibt das Ergebnis bei jedem Bauen gleich und wandert trotzdem von allein weiter.
"""
import calendar
import datetime
import pathlib
import re

import inhalte as I

R = pathlib.Path(__file__).resolve().parent.parent
D = "inhalte/geschichten/narrenkalender"
ICS = f"https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/main/{D}/kalender.ics"
WOCHE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]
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


class Blatt:
    def __init__(self, g):
        c = g.kapitel()[0]
        self.id, self.name, self.zeichen, self.d = g.id, c["t"], c["ico"], c["d"]
        self.tage, self.ordner = c.get("days", 7), g.ordner.name
        wer = I.bekannt()
        self.lehrer, self.gegner = wer["LEHRER"][c["steps"][0]["m"]], wer["GEGNER"][c["steps"][-1]["task"]["bot"]].replace("Schatten", "deinen Schatten")

    def zeit(self, j):
        """(erster, letzter Tag)"""
        a = beginn(self.d, j)
        return a, a + TAG * (self.tage - 1)

    def offen(self, tag):
        return any(a <= tag <= b for a, b in (self.zeit(tag.year), self.zeit(tag.year - 1)))


def spanne(a, b):
    m = I.MONATE
    return f"{a.day}.–{b.day}. {m[a.month - 1]}" if a.month == b.month else f"{a.day}. {m[a.month - 1]} – {b.day}. {m[b.month - 1]}"


def freie_wochen(blaetter, j):
    """Kalenderwochen, in denen keine Geschichte beginnt"""
    return sorted(set(range(1, 53)) - {min(b.zeit(j)[0].isocalendar()[1], 52) for b in blaetter})


def seite(blaetter, j):
    z = [f"# Geschichtenkalender {j}", "", f"{len(blaetter)} Geschichten aus Gustavs Narrenkalender. Ein Zeichen im Kalender heißt: An diesem Tag ist die Geschichte offen. Jede kehrt jedes Jahr wieder.", "",
         "**In deinem eigenen Kalender:** Abonniere diese Adresse, zum Beispiel in der Nextcloud unter „Kalender“ → „Neuer Kalender“ → „Neues Abonnement“.", "", "```text", ICS, "```", "",
         " · ".join(f"[{m}](#{m.lower()})" for m in I.MONATE), ""]
    for m, name in enumerate(I.MONATE, 1):
        z += [f"## {name}", "", "| " + " | ".join(WOCHE) + " |", "|" + ":-:|" * 7]
        for w in calendar.Calendar().monthdatescalendar(j, m):
            z.append("| " + " | ".join("" if t.month != m else " ".join([str(t.day), *(b.zeichen for b in blaetter if b.offen(t))]) for t in w) + " |")
        z.append("")
        im_monat = [(a, b, x) for x in blaetter for a, b in (x.zeit(j - 1), x.zeit(j)) if a <= datetime.date(j, m, calendar.monthrange(j, m)[1]) and b >= datetime.date(j, m, 1)]
        z += [f"- {x.zeichen} **{spanne(a, b)}:** [{x.name}]({x.ordner}/README.md), Übung mit {x.lehrer}, Duell gegen {x.gegner}" for a, b, x in sorted(im_monat, key=lambda y: y[0])] or ["Noch keine Geschichte."]
        z.append("")
    frei = freie_wochen(blaetter, j)
    z += ["## Noch frei", "", f"In {len(frei)} Kalenderwochen beginnt noch keine Geschichte: {', '.join(map(str, frei))}." if frei else "In jeder Kalenderwoche beginnt eine Geschichte."]
    return z


def falten(zeile):
    """Höchstens 75 Bytes je Zeile, die Fortsetzung beginnt mit einem Leerzeichen (RFC 5545)."""
    aus, rest = [], ""
    for ch in zeile:
        if len((rest + ch).encode()) > 75:
            aus.append(rest)
            rest = " "
        rest += ch
    return [*aus, rest]


def ics(blaetter, j):
    def wort(t):
        return re.sub(r"([\\;,])", r"\\\1", t)
    z = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Schachtrainer//Geschichtenkalender//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Schachtrainer: Geschichten", "REFRESH-INTERVAL;VALUE=DURATION:P7D", "X-PUBLISHED-TTL:P7D"]
    for b in blaetter:
        # Was über Silvester läuft, ist am 1. Januar schon offen und beginnt deshalb im alten Jahr.
        a, e = b.zeit(j - 1) if b.offen(datetime.date(j, 1, 1)) else b.zeit(j)
        regel = "" if len(b.d) == 2 else f";BYMONTH={b.d[0]};BYDAY={b.d[2]}{['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][b.d[1]]}"
        z += ["BEGIN:VEVENT", f"UID:{b.id}@schachtrainer", f"DTSTAMP:{j}0101T000000Z", f"DTSTART;VALUE=DATE:{a:%Y%m%d}", f"DTEND;VALUE=DATE:{e + TAG:%Y%m%d}", f"RRULE:FREQ=YEARLY{regel}",
              f"SUMMARY:{wort(f'{b.zeichen} {b.name}')}", f"DESCRIPTION:{wort(f'Gustavs Narrenkalender im Schachtrainer. Übung mit {b.lehrer}, Duell gegen {b.gegner}.')}", "TRANSP:TRANSPARENT", "END:VEVENT"]
    return "".join(x + "\r\n" for y in [*z, "END:VCALENDAR"] for x in falten(y))


def blaetter(geschichten):
    j = jahr()
    return sorted((Blatt(g) for g in geschichten if g.art == "narrenkalender"), key=lambda b: b.zeit(j)[0])


def bauen(geschichten, kopf):
    """kopf: die Zeilen über der Überschrift (Hinweis und Weg nach oben), sie kommen aus tools/netz.py"""
    B, j = blaetter(geschichten), jahr()
    (R / D / "kalender.md").write_text("\n".join([*kopf, *seite(B, j)]).rstrip() + "\n", encoding="utf-8")
    (R / D / "kalender.ics").write_bytes(ics(B, j).encode())
