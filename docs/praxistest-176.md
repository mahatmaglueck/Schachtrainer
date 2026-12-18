# Praxistest 1.76 · Vier Wochen mit 15 Testpersonen

Testplan zu Punkt 12 aus TODO 3. René organisiert die Durchführung. Die App übermittelt keine Nutzungsdaten. Alle Angaben werden von Hand in die Vorlagen unten eingetragen.

## Ziel und Grenzen

- Probleme in den Kernwegen finden: eigene Figur spielen, Spieler nachbauen, eigenen Fehler üben, nächstes Lernziel erklären.
- Vorläufiges Ziel je Kernweg: mindestens 12 von 15 erfolgreichen Durchläufen ohne Hilfe. Ergebnisse zusätzlich je Gruppe ausweisen.
- 15 Personen in vier Wochen ohne Kontrollgruppe sind eine kleine Stichprobe. Sie dient zum Finden von Problemen. Eine Wirkung auf die Spielstärke lässt sich daraus nicht ableiten.

## Vorbereitung

| Punkt | Festlegung |
|---|---|
| Gruppen | je 5 Anfänger, Freizeitspieler, Vereinsspieler |
| Kürzel | A01–A05, F01–F05, V01–V05. Keine Namen, Zugangsdaten oder ungefragten Bildschirmaufnahmen. |
| Je Person festhalten | Endgerät (Handy, Tablet, Rechner), Betriebssystem, Browser oder App, Sprache, Freischaltungsstand (Stufe laut Profil) |
| Testprofil für Spezial | Ein Profil mit freigeschalteter Gegner-Vorbereitung und eingerichteter Schachtrainer Engine. Vorab prüfen: „Gegner importieren“ zeigt „Lichess · Chess.com“, nicht den Hinweis auf fehlende Einrichtung. |
| Partien | Für Aufgabe 3 braucht jede Person mindestens eine analysierte eigene Partie. Falls keine vorhanden ist, vorab eine Partie gegen einen Bot spielen und unter „Meine Partien“ analysieren lassen. |
| Beobachtung | Eine beobachtende Person je Sitzung. Nur zuschauen und notieren. Hilfe erst, wenn die Person ausdrücklich fragt oder drei Minuten nicht weiterkommt. Dann zählt der Durchlauf als „mit Hilfe“. |

## Ablauf

| Woche | Inhalt | Erhebung |
|---|---|---|
| 1 | Aufgabenblatt ohne Menühinweise bearbeiten (Sitzung, ca. 30 Min.) | Beobachtungsbogen je Aufgabe |
| 2 | Freie Nutzung | Kurzfrage am Wochenende: Wie oft? Was hat abgehalten? |
| 3 | Freie Nutzung | wie Woche 2 |
| 4 | Vergleichbare neue Stellungen ohne Hilfen, Abschlussgespräch | Abschlussbogen |

In Woche 4 werden selbstständige Lösungen neuer Stellungen und Anwendungen in echten Partien getrennt erfasst. Gab es in einer Partie keine passende Gelegenheit, bleibt die Anwendung offen. Sie zählt weder als Erfolg noch als Misserfolg.

## Aufgabenblatt (Woche 1, für Teilnehmende)

Bitte löse die Aufgaben in deinem eigenen Tempo. Sprich laut aus, was du gerade suchst oder denkst. Es gibt kein Falsch, wir testen die App, nicht dich.

1. Spiele gegen eine selbst erstellte Figur.
2. Bilde einen Spieler von Lichess nach.
3. Finde einen Fehler aus einer eigenen Partie und übe ihn.
4. Erkläre, was du als Nächstes trainieren solltest.

## Beobachtungsbogen (Woche 1, je Person und Aufgabe)

| Kürzel | Gruppe | Gerät | Sprache | Stufe | Aufgabe | Erfolg ohne Hilfe 0/1 | Zeit bis zur ersten sinnvollen Aktion (s) | Gesamtzeit (s) | Fehlwege (Anzahl, wohin) | Hilfebedarf (wobei) | Originalkommentar |
|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | 1 | | | | | | |
| | | | | | 2 | | | | | | |
| | | | | | 3 | | | | | | |
| | | | | | 4 | | | | | | |

Erste sinnvolle Aktion je Aufgabe:

| Aufgabe | Erste sinnvolle Aktion | Erfolg |
|---|---|---|
| 1 | Spielen → Bots → Gegner wählen → Spezial oder Figur erstellen | Partie gegen die neue Figur läuft |
| 2 | Spezial → Gegner importieren | Auftrag abgeschickt und unter Spezial sichtbar. Fertigstellung nicht abwarten. |
| 3 | Profil → Deine nächste Aufgabe oder Trainieren → Deine Fehler | Eine Stellung aus der eigenen Partie gespielt |
| 4 | Profil → Deine Entwicklung oder Heute | Die Erklärung passt zur Anzeige (Übung, Datenlage oder Aussage aus Partien) |

## Wochenfrage (Woche 2 und 3)

| Kürzel | Woche | Nutzungstage (Selbstauskunft) | Freiwillig wiedergekommen ja/nein | Was hat abgehalten? | Was hat geholfen? |
|---|---|---|---|---|---|
| | 2 | | | | |
| | 3 | | | | |

## Abschlussbogen (Woche 4)

| Kürzel | Stellung | Erste eigene Entscheidung | Richtig 0/1 | Begründung genannt 0/1 | Hilfe genutzt 0/1 | Anwendung in echter Partie: genutzt / verpasst / keine Gelegenheit / keine Analyse |
|---|---|---|---|---|---|---|
| | | | | | | |

Die neuen Stellungen werden aus Sätzen gewählt, die im Training nicht vorkommen. Gesperrte Prüfstellungen trägt man in `data/praxistest-gesperrt.json` ein, damit sie nicht ins Training gelangen.

## Auswertungsvorlage

| Kernweg | Erfolge ohne Hilfe gesamt (/15) | Anfänger (/5) | Freizeit (/5) | Verein (/5) | Median Zeit bis erste Aktion | Häufigster Fehlweg | Ziel ≥ 12/15 erreicht |
|---|---|---|---|---|---|---|---|
| 1 Eigene Figur spielen | | | | | | | |
| 2 Spieler nachbauen | | | | | | | |
| 3 Eigenen Fehler üben | | | | | | | |
| 4 Nächstes Lernziel erklären | | | | | | | |

| Woche 4 | Gesamt | Anfänger | Freizeit | Verein |
|---|---|---|---|---|
| Neue Stellungen ohne Hilfe richtig | | | | |
| Anwendung genutzt (nur mit Gelegenheit) | | | | |
| Anwendung offen (keine Gelegenheit oder Analyse) | | | | |
| Freiwillige Wiederkehr in Woche 2 und 3 | | | | |

Bericht: je Kernweg die drei häufigsten Hindernisse mit Originalkommentaren, getrennt nach Gruppe. Abbrüche und fehlende Gelegenheiten werden nicht weggelassen. Daraus folgen Vorschläge für 09–11. Eine Aussage über die Spielstärke wird nicht abgeleitet.
