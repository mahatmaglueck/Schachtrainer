"""Kürzt das Programm beim Ausliefern: Kommentare, Einrückungen und Leerzeilen fallen weg, sonst nichts.
Zeichenketten, Vorlagen (`…`) und reguläre Ausdrücke bleiben Zeichen für Zeichen gleich. Zeilen bleiben Zeilen, damit sich an der
automatischen Semikolonregel nichts ändert und Fehlermeldungen lesbar bleiben. Geprüft in tests/knapp_test.py."""
import re

WORT = re.compile(r"[\w$]+")
VOR_REGEX = {"return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do", "instanceof", "yield", "await"}


def knapp(s):
    out, i, n = [], 0, len(s)
    klammern = []  # offene { je Ebene, „`“ heißt: danach geht eine Vorlage weiter
    letztes = ""  # letztes bedeutendes Zeichen oder Wort

    def vorlage(i):
        # ab nach dem öffnenden ` oder nach der schließenden Klammer von ${…}
        while i < n:
            if s[i] == "\\":
                i += 2
            elif s[i] == "`":
                return i + 1, False
            elif s.startswith("${", i):
                return i + 2, True
            else:
                i += 1
        raise ValueError("Vorlage ohne Ende")

    def zeile():
        while out and out[-1].strip(" \t") == "":
            out.pop()
        if out and not out[-1].endswith("\n"):
            out.append("\n")

    def luecke():
        if out and out[-1][-1] not in " \n":
            out.append(" ")

    while i < n:
        c = s[i]
        if c == "\n":
            zeile()
            i += 1
            while i < n and s[i] in " \t":
                i += 1
        elif c in " \t\r":
            j = i
            while j < n and s[j] in " \t\r":
                j += 1
            luecke()
            i = j
        elif s.startswith("//", i):
            j = s.find("\n", i)
            i = n if j < 0 else j
        elif s.startswith("/*", i):
            j = s.index("*/", i) + 2
            if "\n" in s[i:j]:
                zeile()
            else:
                luecke()
            i = j
        elif c in "'\"":
            j = i + 1
            while s[j] != c:
                j += 2 if s[j] == "\\" else 1
            out.append(s[i : j + 1])
            i, letztes = j + 1, '"'
        elif c == "`":
            j, offen = vorlage(i + 1)
            out.append(s[i:j])
            if offen:
                klammern.append("`")
            i, letztes = j, "{" if offen else '"'
        elif c == "}" and klammern and klammern[-1] == "`":
            klammern.pop()
            j, offen = vorlage(i + 1)
            out.append(s[i:j])
            if offen:
                klammern.append("`")
            i, letztes = j, "{" if offen else '"'
        elif c == "/" and (letztes == "" or letztes in VOR_REGEX or letztes in "(,=:[!&|?{};+-*%<>~^"):
            j, menge = i + 1, False
            while s[j] != "/" or menge:
                if s[j] == "\\":
                    j += 1
                elif s[j] == "[":
                    menge = True
                elif s[j] == "]":
                    menge = False
                elif s[j] == "\n":
                    raise ValueError("Regulärer Ausdruck ohne Ende: " + s[i : i + 60])
                j += 1
            out.append(s[i : j + 1])
            i, letztes = j + 1, '"'
        else:
            m = WORT.match(s, i)
            if m:
                out.append(m.group())
                i, letztes = m.end(), m.group()
            else:
                if c == "{":
                    klammern.append("{")
                elif c == "}" and klammern:
                    klammern.pop()
                out.append(c)
                i, letztes = i + 1, c
    return "".join(out)
