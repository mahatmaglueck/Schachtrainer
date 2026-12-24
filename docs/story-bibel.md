# Story-Bibel Schachtrainer

Grundlage, damit die Heldenreise von jedem (Rene, ChatGPT/Codex, Claude) **stimmig und endlos** weitergeschrieben werden kann.
Design- und Textregeln: [design.md](design.md). Alles hier ist Vorgabe, nicht Vorschlag.

## 1. Ton und Zielgruppe

- Für Kinder **und** Erwachsene: warm, etwas schrullig, mit leisen Geheimnissen. Nie düster, nie brutal, kein Spott über Verlieren.
- Kurze Sätze, Bilder zum Anfassen (Apfelkuchen, Laternen, Kopfsteinpflaster, Holzbauer mit Kerbe).
- Der Spieler heißt `{n}` und wird geduzt. Fridolin siezt (Eigenheit), alle anderen duzen.
- Jede Szene endet mit einer **Schachaufgabe** – Geschichte ist der Grund, Schach ist die Handlung.

## 2. Die Welt

| Ort | Kapitel-ID | Stimmung | Boss | Mentor |
|---|---|---|---|---|
| Bauernhain (Dorf, Wirtshaus „Zum Schwarzen Springer“) | `dorf` | gemütlich, laut, schnell | Lotte 600 | Gustav, Erna |
| Gambit-Brücke über der Schlucht | `bruecke` | wackelig, mutig | Ben 900 | Erna |
| Die geduldige Festung im Nebeltal | `festung` | grau, ruhig | Mira 1200 | Theo |
| Donnerpass (Hütte, Gewitter) | `gewitter` | scharf, schnell | Kai 1500 | Theo |
| Bibliothek/Höhle am Fuß der Nebelberge | `hoehle` | still, unheimlich-weich | Dein Schatten 1300 | Fridolin |
| Der lange Weg (Pappelallee) | `weg` | weit, geduldig | Vera 1900 | Fridolin |
| Der Turm hinter den Nebelbergen | `turm` | schwarz, still | Turmalin 2400 | Irina |
| Heimkehr nach Bauernhain | `heim` | Glocken, Ankommen | – | Gustav |
| Jahreszeiten-Orte (z. B. der gefrorene See im Winter) | Saison | wechselnd | Saisonfigur | aktueller Trainer |

Das große Geheimnis: **Gustav** ging vor vierzig Jahren selbst zum Turm. Der Holzbauer mit der Kerbe ist seiner; Turmalin erkennt ihn.

## 3. Figuren

### Gegner (CHARS)

| Figur | Elo | Stil | Eröffnungen W / S | Sprechweise |
|---|---|---|---|---|
| Lotte | 600 | holt früh die Dame raus, übersieht Hängendes | Italienisch, Wiener / Philidor, Skandinavisch | frech, schnell, ehrgeizig |
| Ben | 900 | Gambits, Königsangriff | Königsgambit, Schottisch / Albin, Benko, From | großspurig, ritterlich |
| Mira | 1200 | tauscht ab, wartet | London, Damengambit / Französisch, Caro-Kann, Slawisch | ruhig, wenige Worte |
| Kai | 1500 | scharf, ein entscheidender Schlag | Spanisch, Schottisch / Sizilianisch, Königsindisch, Grünfeld | knapp, elektrisch |
| Dein Schatten | 1300 | spielt wie du am schlechtesten Tag | aus deinen Partien | schweigt |
| Vera | 1900 | sammelt kleine Vorteile, spielt sauber zu Ende | Damengambit, Katalanisch / Nimzo, Caro-Kann | freundlich, geduldig |
| Turmalin | 2400 | fast immer der stärkste Zug | Spanisch, Katalanisch / Sizilianisch, Nimzo | leise, feierlich |

### Trainer (COACHES)

| Trainer | Wesen | Lehrt vor allem | Denkfrage am Brett | Lehrmethode bei Hilfe (offene Aufgaben) | Freiwilliges Duell (siehe 6) |
|---|---|---|---|---|---|
| Gustav | blind, runde dunkle Brille, zählt Schritte, liebevoll unsicher | Vorstellungskraft, Mut | Veränderungen sehen: „Was ist jetzt anders als vor dem Zug?“ | fragt nach der Veränderung durch den letzten Zug | Blindschach-Light |
| Erna | Oma, Apfelkuchen, „Kind“, „mein Schatz“ | Bauern, Ordnung, Geduld | Sicherheit: „Wer könnte deinen Turm danach schlagen?“ | führt einen Zug vor und lässt ihn selbst ausführen | Gewinn durch Umwandlung |
| Theo | senfgelber Pullover, Bleistift hinterm Ohr, ehrlich | Taktik, saubere Züge | Kandidaten vergleichen: „Welche zwei Züge würdest du prüfen?“ (Zahl nur, wenn sie passt) | vergleicht zwei plausible Kandidaten | Gewinn ohne Patzer |
| Fridolin | Monokel, grüne Weste, siezt, spitzfindig | eigene Fehler, Eröffnungstreue | Gegenantwort: „Welche Antwort könnte Ihren Plan widerlegen?“ | fragt in Sie-Form nach der Gegenantwort | 8 Züge Repertoire, dann Sieg |
| Irina | dunkelblauer Mantel, silberne Brosche, „eisern“, sieht aus wie 25: Im Turm vergeht für sie keine Zeit | Endspiele, Präzision | Bewertung: „Welche Stellung möchtest du nach dem Tausch erreichen?“ | lässt die Stellung selbst beurteilen | Gewinn im Endspiel |

**Regel:** Eine neue Figur braucht einen Ordner in `figuren/` mit `figur.json` und `portrait.jpg`, Szenenbilder gehören nach `quests/` (Anleitung: `figuren/README.md`). Ohne neues Bild: vorhandene Figuren neu einsetzen (Rivalen, Saison, Episoden).

## 4. Aufbau einer Reise

Die Reise folgt der Heldenreise: gewohnte Welt → Ruf → Mentor → Schwelle → Prüfungen → größte Prüfung → Heimkehr.

Regeln für Kapitel:

1. Jede Station hat **genau ein Schachthema** (Eröffnung, Taktikmotiv, Endspiel, Minispiel oder Duell).
2. Ein Boss ist höchstens **~300 Elo** stärker als der vorige.
3. Kein Lohn ohne Lernziel: Abzeichen/Titel nur für erfüllte Aufgaben.
4. Vor jedem Boss-Duell kommt eine Vorbereitungsstation, die genau auf diesen Boss zielt (seine Eröffnung, sein Lieblingsmotiv).
5. 2–4 Stationen je Kapitel, Story-Text je Station 2–4 kurze Absätze, immer `t` und `t_en`, `story` und `story_en`.

## 5. Kapitel-Format (Daten, kein Code)

Neue Kapitel sind ein Eintrag im Format von `HCH` (`src/app/30-held-basis.js`):

```json
{"id":"kueste","act":"Akt IV","act_en":"Act IV","t":"Die Küste der Gezeiten","t_en":"The tidal coast",
 "ico":"🗺️","boss":"<figur-id>","g":["#a7c4c9","#2f5560"],
 "steps":[
  {"k":"kue1","t":"Ebbe","t_en":"Low tide","m":"irina",
   "story":["Absatz 1 …","Absatz 2 …"],"story_en":["…","…"],
   "task":{"type":"count","m":"tac","n":2,"th":["fork"],"go":"taktik",
           "goT":"Zwei Rätsel lösen","goT_en":"Solve two puzzles",
           "say":"Kurzer Satz des Mentors.","say_en":"…"}},
  {"k":"kue2","t":"Flut","t_en":"High tide","m":"irina","story":["…"],"story_en":["…"],
   "task":{"type":"duel","bot":"<figur-id>","need":"win","tc":"10+5","say":"…","say_en":"…"},
   "reward":"Gezeitenläufer","reward_en":"Tide runner"}]}
```

`ico` muss ein Zeichen sein, das `icx()` in `01b-icons.js` kennt (sonst dort ergänzen).
Aufgabentypen (`task.type`): `read` (nur lesen), `play` (eine Partie), `count` (`m`: `tac` Taktik mit Themen `th`, `own` eigene Fehler, `end` Endspiel `eg`, `line` Eröffnung mit `rep`), `duel` (`bot`, `need`: `win`/`face`, `tc`, optional `req`).
Neue Figuren zusätzlich in `CHARS` (Gegner) und `HJ_PORT` (Porträt).

Texte der Hauptgeschichte, der Saison, des Narrenkalenders, des Prologs, der Minispiele und die festen Trainersätze stehen auch in `tools/stimmen/sprechliste.txt` (wer sagt was, für die Aufnahme). Beide gemeinsam ändern, `tests/stimmen_test.py` und `tests/vorlesen-browser.cjs` vergleichen sie.

**Ohne App-Update:** Blätter für den Narrenkalender können als eigenes Paket erscheinen, mit denselben Aufgabentypen und Duellregeln. Aufbau und Ablauf: [geschichten/README.md](../geschichten/README.md). Kapitel der Hauptgeschichte gehören weiter hierher.

## 6. Wiederholbare Formate (das „Unendlich“)

| Format | Regel | Daten |
|---|---|---|
| **Trainer-Prüfung** | Nach dem Reiseschritt genügt eine Lernprobe ohne Hilfe oder das bisherige Duell. Jede Prüfung hat mindestens zwei Varianten mit stabiler ID, ein neuer Versuch nimmt die nächste. Der bisherige Lehrer begleitet die Prüfung mit seinem Porträt. Für Erna eine angegriffene Figur sicher retten, für Theo eine Umwandlung vorbereiten und durchführen, für Fridolin gedeckte und ungedeckte Ziele unterscheiden, für Irina eine Mattdrohung ohne vermeidbaren Damenverlust abwehren und danach in einer angekündigten Vergleichsstellung die Folgen einer anderen Verteidigung ausnutzen. Im Duell gilt der bisherige Aspekt. Lehrer spielt auf eigener Elo + ~100. Teilerfolg: Aspekt erfüllt, aber nicht gewonnen. | Aspekt je Trainer (Tabelle 3) |
| **Rivalen kehren zurück** | Ein besiegter Boss kommt nach einiger Zeit unter „Spielen → Bots“ zurück und fragt beim Auswählen selbst („Ich habe extra für dich trainiert“). Nach dem Annehmen spielt er **+200 Elo** stärker, mit neuer Lieblingseröffnung. | Figur, Stufe, neue Eröffnung |
| **Jahreszeiten** | Je Saison ein Ort, eine Eröffnung, ein Minispiel, eine Saisonfigur. | wie Kapitel |
| **Archiv der Meister** | Berühmte gemeinfreie Partien nachspielen, Schlüsselzüge finden. | PGN + 3–5 Schlüsselzüge |
| **Dorfturnier** | 4–8 Figuren der Geschichte, K.-o., Pokal. | Teilnehmer, Bedenkzeit |
| **Würfel-Episoden** | Kurze Nebenquest aus den Tabellen unten. | Tabellen |
| **Persönliche Quests** | Aus dem Fehlerprofil des Spielers (häufigstes Motiv, schwächste Phase). | Motiv → Auftraggeber |
| **Minispiel** | Kleine Schachvariante an einem Ort der Reise, mit kurzer Geschichte beim ersten Start. | Eintrag in `MG` (siehe unten) |
| **Narrenkalender** | Kurioser, nicht religiöser Gedenktag als Mini-Kapitel (2 Stationen: Aufgabe, dann Duell mit Bedingung). Kehrt jedes Jahr wieder. Erzählt aus Bauernhain, gern als Zeitungsmeldung („Bauernhainer Bote“). | Eintrag in `HNAR` (`35-held-narrenkalender.js`) |

### Narrenkalender-Blätter

- Datum als Funktion `d:y=>new Date(y,Monat-1,Tag)` oder als Regel (z. B. zweiter Freitag im Februar).
- Laufzeit: Standard 7 Tage (`NAR_DAYS`), je Blatt mit `days` änderbar (Bett-Tag: `days:4`, 21.–24.12.).
- Nur harmlose, alberne Tage: keine religiösen, politischen oder Gedenktage an Unglücke, keine Marken-Tage.
- Neue Gastfigur nur mit Porträt (`big:true`, siehe Regel in Abschnitt 3), sonst bekannte Figuren einsetzen.
- Duell-Bedingungen (`cond`): `caps`, `ncaps`, `castle`, `minMoves`, `maxMoves`, `kingRest` (König bewegt sich bis Zug N nur zur Rochade), `out` (beide Springer und Läufer bis Zug N entwickelt), `promo` (mindestens N Umwandlungen).
- Saison-Artikel (`putz`, `schlaf`, `drachen`, `neujahr`): Die erste Station ist ein Extrablatt mit einem Rätsel, die Lösung steht erst im Text nach der Aufgabe. Ein Geräusch vor der Geschichte steht als `[…-ton]` in der Sprechliste.
- Alle Texte zusätzlich in `l10n/ui.csv` in allen elf Sprachen.

### Minispiele als Nebenabenteuer

Jedes Minispiel in `MG` (`43-minispiele.js`) trägt seine kleine Geschichte selbst – sie erscheint beim ersten Start, danach geht es direkt ans Brett:

| Feld | Inhalt |
|---|---|
| `ch`, `opp` | Kapitel (Ort) und Standardgegner aus der Geschichte |
| `place` | Ortsname wie auf der Karte, `['Deutsch','English']` |
| `story` | 1–2 kurze Absätze aus Ort und Gegner, `{n}` für den Spielernamen |
| `task` | „Deine Aufgabe“ in einem Satz (Siegbedingung) |
| `tip` | ein Tipp, der bei jedem Start am Brett steht |
| `line` | eine kurze Figurenzeile im Ton der Figur (Kachel, Detailansicht, Begrüßung des Standardgegners). Lotte: „Diesmal komme ich mit meinen Bauern durch!“ Der Schatten schweigt: Erzählzeile ohne Anführungszeichen |

### Würfeltabellen für Episoden (je W6)

| W6 | Ort | Auftraggeber | Problem | Schachthema | Wendung |
|---|---|---|---|---|---|
| 1 | Wirtshaus | Lotte | Ein Brett ist verschwunden | Gabel | Der Dieb war ein Rabe |
| 2 | Brücke | Ben | Jemand blockiert den Weg | Fesselung | Der Gegner ist ein alter Freund |
| 3 | Festungshof | Mira | Ein Streit um eine Regel | Bauernendspiel | Beide hatten recht |
| 4 | Donnerpass | Kai | Ein Sturm zieht auf | Mattangriff | Die Rätsel werden aus dem Gedächtnis gerettet |
| 5 | Bibliothek | Fridolin | Ein Buch hat leere Seiten | Eröffnungsfalle | Die Lösung steht im Rand |
| 6 | Pappelallee | Vera | Die Karte stimmt nicht | Turmendspiel | Der Umweg ist kürzer |

Vier Würfe bestimmen Ort, Figur, Problem und Thema. Die Wendung gehört zum Problem derselben Tabellenzeile. Unter „Reise → Sonderaufgaben“ erzählt die Figur den Anfang. Die erste gelöste Stellung gibt eine Spur, die zweite führt zur Auflösung. Beim erneuten Öffnen bleiben freigespielte Abschnitte bis zum Tageswechsel lesbar.

### Persönliche Quests (Motiv → Auftraggeber)

| Schwäche aus dem Fehlerprofil | Auftrag |
|---|---|
| Figuren hängen lassen | Erna: „Meine Läufer stehen immer allein“ – hängende Figuren finden |
| Taktik übersehen (Gabel/Fesselung) | Kai: Wette am Donnerpass – Motivaufgaben |
| Schwach in der Eröffnung | Fridolin: „Das Buch mit den leeren Seiten“ – Repertoire-Linie |
| Schwach im Endspiel | Irina: „Die Brücke bauen“ – Endspielaufgaben |
| Gewonnene Stellungen verschenkt | Vera: „Hundert kleine Schritte“ – Vorteil verwerten |

## 7. Plan: Die zweite Reise (Akt IV–VI)

Nach der Heimkehr bittet Gustav, einen eigenen Schüler zu begleiten – und ein Brief aus dem Süden erzählt von einem zweiten Turm. Grobe Stationen (Figuren erst, wenn Porträts da sind):

1. **Die Küste der Gezeiten** – Ebbe/Flut als Rhythmus von Angriff und Verteidigung (Mentorin Irina).
2. **Der Markt der tausend Uhren** – Bedenkzeit, Zeitnot, Blitz.
3. **Die Sandwüste** – Endspiele mit wenig Material, Geduld.
4. **Das Spiegelkloster** – Spielen mit Schwarz wie mit Weiß, eigene Fehler spiegeln.
5. **Der zweite Turm** – Meisterprüfung: alle Trainer-Aspekte in einer Partie.

Bis dahin trägt die Welt sich über die Formate in Abschnitt 6.
