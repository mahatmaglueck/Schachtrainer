# Offene Arbeiten

Stand 24. Dezember 2026, in dieser Reihenfolge (René: „arbeite alles nach und nach ab“). Abgehakt wird, was geprüft und im Hauptzweig ist.

| Nr. | Aufgabe | Fertig heißt |
|---|---|---|
| ✓ 1 | Matterklärung auf dem Tablet kürzen, damit die Knöpfe der Analyse sichtbar bleiben | Alle Prüfungen auf GitHub grün, auch mit breiter Schrift |
| ✓ 2 | Eigene Partiefehler fest im Tagesplan (Frage von René): bisher höchstens eine eigene Stellung auf einmal. Auch die Auswertung im Browser merkt sich die Stellungen | Offene Fehler kommen regelmäßig dran, gelöste nach Tagen wieder, geprüft mit und ohne Server-Stockfish |
| ✓ 3 | Leichte Aufgaben zu „Angegriffene Figur retten“ | Mindestens zehn Stellungen bis 900, fachlich geprüft |
| ✓ 4 | Mehr eigene Fehler mit einem Grundsatz erklären. Gemessen an echten Fehlzügen: vorher 27 %, jetzt 90 % | 14 von 22 Regeln mit Beispiel und Gegenbeispiel. Zentrum, offene Türme, Tausch bei Vorteil und verbundene Türme bleiben weg: In 2.900 Fehlern fand sich kein sicherer Beleg |
| ✓ 5 | Bauernstrukturen von fünf auf zwölf, nach Schwierigkeit geordnet | Jede mit Stellung, Plan für beide Seiten und Übung |
| ✓ 6 | Übrige technische Erklärungen vereinfachen | Keine Feldlisten und Pfeilketten mehr, wo Worte genügen |
| ✓ 7 | Spielepaket „Rennen und Jagen“: Königslauf, Runde um die Mauer, Seitenwechsel, Figuren an ihren Platz, Turm gegen acht Bauern, zwei Türme gegen acht Bauern, Schaf und Wolf, König einsperren | Eigene Texte, Bilder und Aufstellungen. Gegner in Stufen, Rückweg, elf Sprachen |
| ✓ 8 | Spielepaket „Knobeln“: Wer steckt wo?, Springerreise, Friedliche Nachbarn, Alles im Blick. Türme tauschen steckt im „Seitenwechsel“ | wie oben |

## Wünsche von René (26. Dezember 2026)

| Nr. | Aufgabe | Fertig heißt |
|---|---|---|
| 1 | Fernschach zwischen zwei Nextclouds. Bisher findet „Freunde“ nur Konten derselben Nextcloud. Als Gegner die Federated Cloud ID eingeben (`name@cloud.example.com`), die andere Nextcloud zeigt die Einladung als Benachrichtigung | Einladen, Annehmen, Ablehnen, Ziehen, Remis und Aufgeben zwischen zwei echten Servern geprüft. Jeder Server prüft Züge selbst, je Partie ein eigener geheimer Schlüssel. Ist ein Server nicht erreichbar, kommt der Zug später an und nur einmal. Die Administration kann es abschalten |
| 2 | **Die Kachel steht seit 1.93.0 und führt zu Leuten in derselben Nextcloud. Offen sind Spieler anderer Nextclouds (Nr. 1).** Nextcloud als eigene Kachel in der Reihe „Plattformen“ ganz unten auf „Spielen“, neben Lichess und Chess.com (`spFixed` in `48b-spielreihen.js`). Sie führt zur Partie gegen Spieler anderer Nextclouds, braucht also Nr. 1 | Die Kachel steht in der Reihe, lässt sich wie die anderen verschieben und öffnet die Einladung aus Nr. 1. Ohne Nextcloud und bei abgeschalteter Funktion fehlt sie |
| ✓ 3 | Banner oben auf „Spielen“ aufräumen (`spHero`, `spCard` in `48-spielauswahl.js`). Unter dem Bild stehen nur noch Partiekreise. Der Knopf „Anderen Gegner wählen“ und alle Angaben unter dem Bild entfallen, auch die Zeile „Deine Partien gegen Mira: 1 gewonnen · 0 remis · 2 verloren“ (`spRec`) und das Lernziel (`spAim`). Die Kreise ganz dezent: nur Rand und Zeichen, keine Füllung. Ganz links ein Kreis mit Lupe, danach die Partien, die neueste zuerst (`krPartien` in `71b-partiekreise.js`) | Unter dem Bild steht außer den Kreisen nichts. Andere Gegner sind über die Reihe „Bots“ erreichbar, auch während eine Partie läuft. Lupe öffnet alle Partien gegen diese Person, gefiltert in „Meine Partien“. Ein Partiekreis öffnet nur diese eine Partie in der Analyse. Beide führen zurück zu „Spielen“. Hell und dunkel lesbar, ohne bisherige Partien keine Kreise |
| ✓ 4 | Reihe „Freunde“ auf „Spielen“ (`spFriends` in `48b-spielreihen.js`) in „Gegner“ umbenennen. Dort stehen alle bisherigen menschlichen Gegner, nicht nur Freunde. Gegner lassen sich schon mit einem Stern als Favorit merken (`FAVS`, `mkStar` in `66-ordnung.js`), auf „Spielen“ sieht man davon aber nichts. Deshalb in der Titelzeile ganz rechts ein Stern, in der Reihe „Gegner“ und genauso in der Reihe „Bots“ (`spBots`): Ein Tipp zeigt in dieser Reihe nur die Favoriten, ein weiterer wieder alle. „Gegner“ zeigt dabei Menschen, „Bots“ die Figuren und nachgebauten Spieler. Favorisierte Großmeister bleiben im Großmeisterverzeichnis, das den Filter schon hat | „Gegner“ in allen elf Sprachen, auch im Designhandbuch. Stern ausgefüllt, wenn der Filter an ist, sonst nur der Umriss. Per Tastatur bedienbar, mit Beschriftung für Screenreader. Beide Reihen nutzen denselben Baustein und filtern unabhängig voneinander. Kein Favorit fehlt wegen der Höchstzahl an Karten (zwölf bei „Gegner“, zehn bei „Bots“). „Alle Bots“ am Ende der Reihe bleibt auch beim Filtern stehen. Jeder Gegner lässt sich auf seiner Seite mit Stern merken. Bisher fehlt der Stern bei Gegnern von Lichess und Chess.com, die nicht nachgebaut sind (`prCanFav` in `65-profil.js`). Ohne Favoriten steht dort, wie man einen anlegt |
| ✓ 5 | Elo im Profil als Mittelwert aller verbundenen Plattformen und des Schachtrainers (`hjEloShown` in `30-held-basis.js`). Bisher zeigt das Profil nur die Elo aus dem Schachtrainer, die Konten liefern höchstens den Startwert. Künftig zählt jede Quelle gleich viel: Lichess, Chess.com, Schachtrainer und jede Plattform, die später dazukommt. Je Plattform ein Wert: Schnellschach, sonst Blitz, erst ab zehn Partien (`TV.rt`) | Beispiel: Lichess 1200, Chess.com 900, Schachtrainer 1050 ergibt 1050. Eine Quelle ohne Wertung zählt nicht mit, auch nicht der Startwert des Schachtrainers vor der ersten gewerteten Partie. Unter der Elo steht, woraus sie besteht. Die Schachtrainer-Elo (`HJ.s.elo`) bleibt getrennt gespeichert, Partien ändern nur sie. Karte nach der Partie, Verlauf und Profil widersprechen sich nicht. Ist eine Plattform nicht erreichbar, gilt ihr letzter Wert. Die Regel „Elo im Profilkopf = letzter Wert in `HJ.s.eloH`“ im Designhandbuch und ihr Test sind angepasst |
| 6 | **„Trainieren“ und „Spielen“ sind in 1.91.1 umgestellt (`seitenKopf`), offen sind „Reise“ und „Profil“.** Einheitlicher Kopfbereich auf allen Hauptseiten. „Trainieren“ fällt heraus: Dort steht oben nur Text und darunter eine flache Karte mit kleinem Bild (`.trHead`, `.trStart` in `49-training.js`), während „Spielen“ ein großes Bild mit Titel und Knopf zeigt (`spHero`). Vorbild ist der Kopf von „Heute“ (`.tdhero`, René), alle anderen gleichen sich ihm an. Ein gemeinsamer Baustein ersetzt die eigenen Lösungen der Seiten. Vorher alle fünf Kopfbereiche nebeneinander aufnehmen | „Heute“, „Trainieren“, „Spielen“, „Reise“ und „Profil“ haben dieselbe Bildhöhe, Schrift, Abstände und Knopfposition, am Handy und am Rechner, hell und dunkel. Auf „Trainieren“ bleiben Trainer, Aufgabe, Begründung und „Training beginnen“ erhalten. René hat die Bilder vorher und nachher verglichen. Der Baustein steht im Designhandbuch, ein Test prüft ihn auf jeder Seite |
| ✓ 7 | „Alle Übungen“ unten auf „Trainieren“ (`trAll` in `49-training.js`) klappt an Ort und Stelle auf, statt eine neue Seite zu öffnen. Der Link „Lernprobe starten“ darunter (`.trMore`, `#lpProbe`) entfällt. Die Lernprobe steht dafür als Karte in der Reihe „Regeln und Denken“ neben den Lernkarten (`trLessons`), denn dort fehlt sie bisher | Ein Tipp zeigt alle Übungen direkt unter den Karten, ein zweiter schließt sie. Die Ansicht springt dabei nicht. Nach einer Übung ist der Bereich wieder offen, an derselben Stelle. Unter „Alle Übungen“ steht auf der Seite kein weiterer Link. Die Lernprobe lässt sich aus der Reihe starten und fortsetzen, eine angefangene steht weiter ganz oben. Der Pfeil zeigt den Zustand, auch für Screenreader (`aria-expanded`). Die Regel „Keine Akkordeons“ für „Trainieren“ in Designhandbuch und `AGENTS.md` bekommt dafür eine ausdrückliche Ausnahme: Empfehlung und drei Karten bleiben immer sichtbar, nur der vollständige Katalog klappt auf. Die Tests zu `#trAllW` sind umgestellt |
| ✓ 8 | Den Fair-Play-Hinweis ganz unten auf „Spielen“ entfernen (`fair.live` in `spSide`, `48b-spielreihen.js`) | Unter den Plattformen steht kein Hinweistext mehr. Die Sperre aller Hilfen in Live-Partien auf Lichess und in Partien gegen Menschen bleibt unverändert. Wird der Text nirgends sonst gebraucht, ist er in allen elf Sprachen entfernt |
| ✓ 9 | Einstellungen nach Rechten trennen. Was für alle auf der Nextcloud gilt, entscheidet nur die Administration. Bisher kann jeder Nutzer in den persönlichen Einstellungen zwei Dinge für alle laden: „Aufnahmen zum Vorlesen“ (`askStories` in `VoiceController.php`) und „Neue Geschichten“ (`load` in `StoryController.php`). Beide Knöpfe ziehen in die Verwaltung um (`templates/admin.php`), je Sprache und Geschichte mit Größe | Persönliche Einstellungen enthalten nur, was einen selbst betrifft. Zu Aufnahmen und Geschichten steht dort höchstens der Stand, ohne Knopf, und dass die Administration sie laden kann. Der Server prüft das Recht selbst: Ein direkter Aufruf ohne Adminrechte wird abgelehnt und lädt nichts, mit Test und Gegenprobe. Administratoren finden von den persönlichen Einstellungen mit einem Link zur Verwaltung. Alle übrigen Routen in `lib/Controller` sind auf Wirkung für alle geprüft. Bereits Geladenes bleibt. Texte in App, Verwaltung, README und App Store sagen nicht mehr, dass jeder laden kann |

## Vor Release 2.0

| Nr. | Aufgabe | Fertig heißt |
|---|---|---|
| ✓ 1 | Paket unter 30 MiB bringen. So viel nimmt der Nextcloud App Store an (`MAX_DOWNLOAD_SIZE`), mit allen Aufnahmen sind es rund 50 MiB | Release-Archiv unter 30 MiB, Stimmen trotzdem hörbar |
| ✓ 2 | Endgültige Bilder für die Saison-Artikel ([Vorlagen](../inhalte/geschichten/bilder/saison-prompts.md)) | Acht Bilder im Stil der App, 1000 × 667 |
| ✓ 7 | Neue Geschichten ohne App-Update ([Anleitung](../inhalte/ANLEITUNG.txt)) | Packen, unterschreiben, laden und spielen geprüft |
| 8 | Erste echte Geschichte auf diesem Weg veröffentlichen und auf einem echten Server laden | Sie erscheint in den Einstellungen und in der Reise |
| 3 | Geräusche für die Saison-Artikel aufnehmen (Freigabe „Sound Effects“ am ElevenLabs-Schlüssel nötig) | Acht Absätze `…-ton` aufgenommen |
| 4 | Update auf einem echten Server mit App und Engine durchspielen, auch die Nachholung der Großmeister-Strukturen | Ohne Fehler im Protokoll, alter Lernstand erhalten |
| 5 | Auf echten Geräten ausprobieren: iPhone, Android, Tablet, Rechner | Partie, Aufgabe, Reise und Stimme laufen |
| 6 | Neue Bilder und Text für den App Store | Aktuelle Ansichten statt der von 1.8x |
| 9 | Wackligen Lichess-Test klären (einmal rot auf GitHub, nicht wiederholbar). Ein roter Test hält das Release an | Ursache gefunden oder zehn Läufe in Folge grün |
| 10 | Rechte an den ElevenLabs-Aufnahmen: Bezahltarife erlauben die kommerzielle Nutzung, Beta-Funktionen nicht. Eleven v4 ist seit 28.09.2026 regulär veröffentlicht. Vorschlag mit 1.89.0: Die Aufnahmen sind in der README von der AGPL ausgenommen | René hat entschieden, der Lizenzhinweis zu den Aufnahmen steht im README |

Nach 2.0, von René am 24.12.2026 so entschieden:
- Eigenständige, kostenlose App ohne Nextcloud für Android, iOS, Mac, Windows und Steam (Mac ergänzt am 26.12.2026). Reihenfolge: Windows und Android, dann Mac und Steam, iOS zuletzt. Grundlage ist eine Version ohne Server (Taktikaufgaben und Spielstand auf dem Gerät).
  Größte Hürde: Stockfish und Chessground stehen unter der GPL, das kann Apples Bedingungen widersprechen. Bei Steam geht es nur ohne das Steamworks SDK. Bilder und Stimmen aus KI muss man dort angeben.

Das braucht Menschen und bleibt offen, bis René es anstößt:
- Vorlese-Aufnahmen für die neuen Minispiele. Sie kosten Guthaben, der Knopf fehlt dort bis dahin.
- Neue Texte in den Fremdsprachen von Muttersprachlern lesen lassen.
- Mit echten Schülern prüfen, ob Tagesplan, Grundsätze und Spiele beim Lernen helfen ([Praxistest](praxistest/praxistest-181.md)).
- Zweites Backup-Ziel für den Server.

# Unterricht mit Trainer und freies Spielen auf der Reise

## Arbeitsstand in [PR #73](https://github.com/mahatmaglueck/Schachtrainer/pull/73)

Basis ist main nach #71 und #72. Häkchen stehen für umgesetzte und automatisiert geprüfte Anforderungen. Teilaufgaben mit fehlender fachlicher, technischer oder praktischer Abnahme bleiben offen. Die ursprünglichen Beobachtungen unten beschreiben den Ausgangsstand. Wege und Importbeispiel stehen in [Didaktik](didaktik.md), Messgrenzen und Katalogexport in [Lernwirkung](lernwirkung.md).

| Paket | In diesem PR prüfbar | Noch zu tun |
|---|---|---|
| 01 | Ein Plan (seit 1.89.0 nur auf „Heute“, mit Wochenleiste und Kalender), drei Unterrichtsformen und sechs direkte Karten auf „Trainieren“. Gegenproben in tests/cards-browser.cjs, tests/trainieren-browser.cjs und tests/design-browser.cjs. | Variante mit persönlichen Favoriten erproben. Bilder der Testläufe am Handy und Desktop mit René vergleichen. |
| 02 | Tagesplan und Probe bleiben erhalten. Freie Mentoraufgaben verändern keine Lernnachweise. Die Lernprobe lässt bekannte Reiseaufgaben aus. | Wiederaufnahme eines unterbrochenen Einzelrätsels über Sprachwechsel und Neustart ausbauen. Durchgängige Sequenz für dasselbe Ziel und alle Ersatzwege prüfen. |
| 03 | Sichtbarer Titel, Zugrecht, Aufgabe, Zugfolge und Notiz. Regelbeispiele, aktuelle persönliche Fehlerstellung und erhaltene private Karten. | Erklärungen für jede Karte und alle Gegenstellungen ausarbeiten. Aufgaben aus weiteren Fehlergruppen beziehen. Zwei reale Nextcloud-Konten mit Import, Export und Freigabe prüfen. |
| 04 | Stellungspaar, sichere Alternativen, schwarzer Turm, Tausch gegen Dame und gefesselter Bauer. tests/learning-dom.cjs und tests/plan185.cjs prüfen die legalen Züge. | Zwischenzüge, Gegenschachs und gleichwertige Pläne ausbauen. Schwierigkeit um 800 Elo mit Spielern verifizieren. |
| 05 | Fünf Themenauswahlen und Denkfragen. Zeitziele ohne Abbruch sowie freie Endspiele 3+2 und 1+2 mit beiden Farben, Uhr, Remis, Matt und Wiederaufnahme. | Fachliche Endspielabnahme, Veras Nachbesprechung, vollständige Methoden und sichere Unterscheidung der Fehlerursachen. |
| 06 | tools/stellungskatalog.cjs prüft 2.081 Zuordnungen und exportiert jede davon mit eigenem Prüfstatus. | Fehlende Erklärungen und Gegenbeispiele ergänzen. Sieben importierbare Strategiepaare stehen in lernkarten/lernkarten_master.csv. Fachliche Abnahme, adaptive Einplanung und Vergleich gleichwertiger Kandidaten bleiben offen. |
| 07 | Die Analyse erkennt 14 von 48 Fähigkeiten. tests/plan185.cjs prüft zusätzlich Rochade und en passant mit gültiger, fehlender und unvollständiger Bewertung. | Bauernendspiele, persönlich vorbereitete Revanchen und ein Tagebucheintrag für tatsächliche Entscheidungen. |
| 08 | Tests für Hilfen, Wertung, Unterbrechung und bestehende Lernstände. Die Browserbilder liegen im jeweiligen GitHub-Actions-Artefakt der Designprüfung. | Neue Wege mit echten Schülern und in Nextcloud durchspielen. Erst danach die Praxisabnahme dokumentieren. |

Verbindliche Gestaltung nach der Excalidraw-Skizze „Neue Version“ im [Designhandbuch](design.md#trainerunterricht-ohne-dropdowns). Die drei direkten Einstiege sind gesetzt. Die Favoritenleiste bleibt ein Vorschlag.

**Leitfrage für den Schüler beim Öffnen von „Trainieren“**

Wer unterrichtet mich heute, was übe ich, warum gerade das und was soll ich als Erstes tun?

**Korrektur der bisherigen Richtung**

Die letzte Änderung machte alle 48 Themen erreichbar. Damit musste der Schüler selbst herausfinden, welcher Stoff gerade sinnvoll ist. Der Trainer übernimmt diese Entscheidung. Wer etwas ausprobieren möchte, findet dafür einen klar erkennbaren, ungewerteten Weg auf der Reise.

## Arbeitsweise

P0 zuerst. Jeden Abschnitt als einzeln prüfbare Änderung umsetzen. Erst abhaken, wenn der positive und der negative Fall geprüft sind. Je Abschnitt den PR, die Tests und bei sichtbaren Änderungen Bilder vom Handy und Desktop ergänzen. Offene Gestaltungsfragen in der Designrunde mit René entscheiden. Die Nummern bezeichnen Arbeitspakete, keine zugesagten Versionen.

| Reihenfolge | Arbeitspaket | Abhängigkeit |
|---|---|---|
| P0 · 01 | Designrunde und Navigation | Vor den UI-Änderungen |
| P0 · 02 | Unterricht auswählen und freie Übung trennen | 01 |
| P0 · 03 | Lernkarten am Brett neu gestalten | 01 und 02 |
| P0 · 04 | „Schlagen oder warten?“ spielbar machen | 02 und 03 |
| P1 · 05 | Fünf Unterrichtsmethoden und Zeitdruck | 02 bis 04 |
| P1 · 06 | Stellungskatalog, Strategie und Berechnung | Ab 01 parallel fachlich prüfen |
| P1 · 07 | Eigene Partien, Motiverkennung und Revanchen | 02 und fachlich geprüfte Motive |
| Durchgehend · 08 | Erreichbarkeit, Bedienung und Migration | Vor jedem Merge |

## 01 · Designrunde für die Trainerseite

### Beobachtungen aus dem Praxistest

- Auf der Trainingsseite konkurrieren Tagesplan, Karten, Lernprobe, Zeitwahl, Regeln, freie Spiele und Verlauf um Aufmerksamkeit. Der nächste sinnvolle Schritt geht unter.
- Nach der Themenwahl fehlen am Brett aus Schülersicht der konkrete Kartentitel, eine verständliche Einführung und die Erklärung der Lösung. Ein allgemeiner Modusname reicht nicht.
- Bei „Schlagen oder warten?“ sind Brett und Antworttasten gleichzeitig aktiv. Die einfachen Wiederholungen fordern einen Spieler um 800 Elo zu wenig.
- Die Zeitdruckaufgaben machen als Spiel Spaß. Im Unterricht brauchen sie einen Lernanlass und eine Auswertung.

### Zielbild und Wege

| Ort | Was der Schüler dort tut | Was gespeichert wird |
|---|---|---|
| Heute | Den nächsten Schritt sehen und fortsetzen | Verweis auf dieselbe Einheit wie unter Trainieren |
| Trainieren | Mit dem gewählten Trainer ein konkretes Ziel bearbeiten | Unterrichtsverlauf mit getrennten Nachweisen für Hilfe und eigene Lösung |
| Reise → Nebenabenteuer | Beim jeweiligen Mentor frei und beliebig oft üben, auch unter Zeitdruck | Keine Elo, kein Kompetenznachweis, kein abgehakter Tagesplanpunkt |
| Spielen | Eine reguläre Partie gegen einen Bot oder Menschen beginnen oder fortsetzen | Bestehende Regeln der Partie bleiben gültig |
| Profil → Deine Entwicklung | Aktuellen Stand, Übungsbedarf und belegte Anwendung verstehen | Bestehende Nachweise und Fortschritt |
| Profil → Meine Partien | Import, Partienliste und Analyse öffnen | Eine gemeinsame Partienablage |

- [ ] **01.1 Bestand aufnehmen.** „Heute“, „Trainieren“ und die bisherige Traineransicht im Profil getrennt abbilden. Für jedes Element Zweck, Zielgruppe, Einstieg, Rückweg und Wertung dokumentieren. Auch das erste Öffnen ohne Daten, die Rückkehr und eine beendete Einheit aufnehmen.
- [ ] **01.2 Zwei Entwürfe vergleichen.** Beide Entwürfe folgen der Skizze mit Tagesplan, Wochenleiste, Kalenderdialog, Wiederholungen und den drei direkten Kacheln. A zeigt oben eine einzelne Unterrichtseinheit mit Trainerporträt, Lernziel, Anlass, geschätzter Dauer und einer Hauptaktion. B ergänzt darunter eine schmale Favoritenleiste. Beide Varianten ohne vollständigen Themenkatalog zeigen. Zeitwahl und Lernprobe bleiben als verständliche Nebenaktionen erreichbar.
- [ ] **01.3 Favoriten erproben.** Vorschlag für die Designrunde sind bis zu drei frei wählbare Verweise, etwa „Letzte Lektion“, „Grundregeln“ und „Eigene Fehler“. Bei Verweisen zur Reise vor dem Start „Ohne Wertung“ zeigen. Keine doppelte Ablage und kein Umgehen von Freischaltungen. Wenn die Leiste den Unterricht verdrängt, Variante A wählen.
- [ ] **01.4 Orientierung prüfen.** Bei 320, 390, 430 und 1.280 Pixeln sowie hellem und dunklem Design testen. Ein neuer Schüler soll ohne Erklärung den Trainer, das heutige Ziel, die Starttaste und den Weg zum freien Spielen finden. Bereits begonnene Aufgaben müssen direkt fortsetzbar sein.
- [ ] **01.5 Entscheidung festhalten.** Vorher-/Nachher-Bilder mit René prüfen. Die verbindlichen Vorgaben aus [Designhandbuch](design.md) und [Projektregeln](../AGENTS.md) in den Verhaltenstests abbilden. [Didaktik](didaktik.md) und [Lernwirkung](lernwirkung.md) beim Umbau aktualisieren. Die bisherigen Vorgaben zum vollständigen freien Trainingsraster ausdrücklich auflösen. Das Raster erst entfernen, wenn die Ersatzwege funktionieren.
- [x] **01.6 Dropdowns beseitigen.** Den Themenwähler `#lpTopic`, die aufgeklappten Steuerbereiche und die vorgeschaltete Themen- und Schwierigkeitswahl durch direkte Wege ersetzen. Für Lernkarten, Faustregel und „Schlagen oder warten?“ je einen Ansichtswechsel testen. Die Wochenleiste öffnet den Kalender als Dialog.
- [x] **01.7 Gegenproben automatisieren.** In den Browserprüfungen gezielt eine native Auswahlliste, ein Menü und ein Akkordeon mit versteckter Aufgabe einsetzen. Jeder Verstoß muss erkannt werden. Kalenderdialog, Notizeditor und Umwandlung dürfen keinen Fehlalarm auslösen.

**Beispiel für die erste Ansicht**

> **Oma Erna · Ist die Figur wirklich ungedeckt?**
>
> Heute prüfen wir, wer nach deinem Schlag zurückschlagen kann. Wir beginnen mit einer Stellung und ändern danach einen einzigen Bauern.
>
> **Etwa 5 Minuten · Unterricht beginnen**

Bei belegten Fehlern kann Erna die passende Partie nennen. Ohne Daten verwendet sie eine neutrale Einführung.

## 02 · Der Trainer stellt die Einheit zusammen

- [ ] **02.1 Auswahl festlegen.** Begonnenen Unterricht bewahren. Danach eine passende fällige Wiederholung oder konkrete eigene Fehlerstellung wählen. Fehlt ein Nachweis, mit einer kurzen Standortbestimmung oder einem einfachen Beispiel beginnen. Neue Inhalte erst bei passenden Voraussetzungen einführen. Der gewählte Trainer bestimmt Methode, Umfang und Schwierigkeit.
- [ ] **02.2 Ein Ziel pro Einheit.** Kurze Erklärung, gemeinsames Beispiel, selbstständige Aufgabe, veränderte Stellung und Rückblick verbinden. Bei fünf Minuten darf die Folge über mehrere Tage gehen. Der Schüler sieht jeweils den nächsten Schritt und kann pausieren, um Hilfe bitten oder ohne Wertung überspringen.
- [ ] **02.3 Schwierigkeit anpassen.** Bei wiederholten Fehlern Figuren reduzieren, den Denkweg erklären und Hilfen danach abbauen. Bei sicheren Lösungen weniger Hinweise und eine unbekannte Vergleichsstellung anbieten. Eine einzelne richtige Antwort bleibt vorläufig. Frühere Freischaltungen bleiben bei Auffrischungsbedarf erhalten.
- [ ] **02.4 Freies Spielen trennen.** Den vollständigen Themenwähler aus dem regulären Unterricht herausnehmen. Unter „Reise → Nebenabenteuer“ je Mentor passende Angebote zeigen. Die Aufgaben können dieselben Stellungen verwenden. Der Startweg legt fest, ob sie Unterricht oder freies Spiel sind. Dieser Zustand bleibt bei Tipp, Neustart, Sprachwechsel, Neuladen und Rückkehr erhalten.
- [ ] **02.5 Wertung technisch prüfen.** Im freien Spiel dürfen weder Taktikwertung, Kartenabstände, Lernprobe, Nachweise, Tagesplan noch Pflichtfortschritt verändert werden. Auch das Anzeigen einer bekannten Lösung darf keinen späteren selbstständigen Erstnachweis vortäuschen. Bereits gesehene Stellungen bei Bedarf separat als bekannt kennzeichnen. Ein Unterrichtsversuch wird genau einmal entsprechend der tatsächlich genutzten Hilfe verbucht.
- [ ] **02.6 Bestehende Wege migrieren.** Alle acht bisherigen Angebote aus dem freien Training zuordnen. Schlagentscheidungen, Taktikrätsel, Endspielaufgaben und gemischte Aufgaben werden vom Trainer ausgewählt oder als freie Reiseübung angeboten. Eigene Fehler und Partieanalyse bleiben über „Meine Partien“ erreichbar. Repertoire und Gegnervorbereitung behalten einen auffindbaren direkten Einstieg, dessen Platz in 01 festgelegt wird.

**Abnahme**

Eine neue Spielerin mit Oma Erna erhält einen einfachen Auftrag. Ein erfahrener Schüler mit Fridolin erhält eine anspruchsvollere Variante. Eine freie Runde während einer pausierten Lernprobe lässt deren Stand unverändert. „Heute“ und „Trainieren“ setzen anschließend dieselbe Aufgabe fort.

## 03 · Lernkarten mit Vorderseite, Brett und Rückseite

Eine Karte vermittelt einen wiederverwendbaren Gedanken. Der Schüler soll vor dem ersten Zug wissen, welche Entscheidung er trifft, und danach erklären können, warum sie richtig oder falsch war.

- [ ] **03.1 Vorderseite.** Konkreter Titel, Trainer, Farbe am Zug, gut sichtbares Hauptbrett, kurzer Anlass und eine eindeutige Handlung. Lernkarten aus eigenen Partien mit dem tatsächlichen Partiebezug versehen. Keine Lösung im Titel verraten. Bei einer offenen Prüfung neutral formulieren.
- [ ] **03.2 Darstellung am Brett.** Den Titel während der gesamten Karte sichtbar lassen. Auf kleinen Bildschirmen dürfen Werkzeugleiste, Trainertext oder ein eingeklappter Bereich weder Titel noch Auftrag verdecken. Für jede Karte „Brett sichtbar“, „richtige Stellung“, „richtige Orientierung“ und „Eingabe möglich“ getrennt testen.
- [ ] **03.3 Zug und Hilfen.** Der Zug erfolgt auf dem Brett. Erst eine Denkfrage, dann auf Wunsch Figur oder Feld markieren. „Lösung ansehen“ dreht die Karte ohne Erfolgsnachweis um. Ein eigener Folgeversuch bleibt als unterstützt erkennbar.
- [ ] **03.4 Rückseite.** Eigenen Zug, gegnerische Antwort, entscheidende Felder und Begründung zeigen. Bei einer Fehlentscheidung die Folge nachspielen lassen. Erklärung und Merksatz in der Sprache und Methode des Trainers. „Nochmal versuchen“, „Ähnliche Stellung“ und „Zurück“ klar unterscheiden.
- [ ] **03.5 Grundsätze mit Stellung verbinden.** Alle 22 Faustregeln auf einen passenden Auftrag, eine Ausnahme und eine Gegenstellung prüfen. Bei einem neuen Begriff eine kurze Erklärung voranstellen. Eine ausgewählte Textantwort allein belegt noch keine Anwendung am Brett.
- [ ] **03.6 Persönliche Karten.** Fehlerursache und passendes Motiv verbinden. Erst die eigene Stellung, später eine neue Stellung mit derselben Idee. Bei fehlender Analyse eine gewöhnliche Übung anbieten und keine persönliche Schwäche behaupten.
- [ ] **03.7 Notizen statt Chat.** Auf Lernkarten und bei Faustregeln die zweite Werkzeugposition für eine private Notiz verwenden. Nach Kartenwechsel und Neuladen dieselbe Notiz zur selben Stellung wiederfinden. Standardexport, Teilen und Zuschaueransicht auf unbeabsichtigte Übernahme prüfen.
- [ ] **03.8 Eigene Aufgaben in Nextcloud.** Aus analysierten Partien je Aufgabengruppe geeignete Stellungen filtern. Titel, Trainerkommentar, Quelle, Stellung, Zugrecht, Auftrag, Lösung und Erklärung nutzerbezogen speichern. Eigene Aufgaben einspielen, ungültige Stellungen und illegale Lösungsfolgen mit einer verständlichen Meldung abweisen, Duplikate erkennen. Mit zwei Konten zeigen, dass fremde Aufgaben und Notizen privat bleiben.

| Kartenabschnitt | Beispiel |
|---|---|
| Titel | Kannst du den Springer gewinnen? |
| Vorderseite | Weiß am Zug. Dein Turm ist angegriffen. Gewinne Material, wenn es sicher ist. Sonst rette den Turm. Ziehe direkt auf dem Brett. |
| Erste Hilfe | Welcher schwarze Bauer könnte nach deinem Zug zurückschlagen? |
| Rückseite nach dem Fehler | Nach Txa6 folgt bxa6. Du gibst einen Turm für einen Springer. Mit Ta3 bringst du den Turm aus dem Angriff. |
| Merksatz | Prüfe vor dem Schlagen, wer zurückschlägt. |
| Folgetest | Dieselbe Idee mit anderer Farbe, anderer Figur oder einem gefesselten Verteidiger. |

## 04 · „Schlagen oder warten?“ für Spieler um 800 Elo

- [x] **04.1 Nur ein Eingabeweg.** Die Antworttasten „Schlagen“ und „Warten“ entfernen. Eine Stellung, in der Schlagen schlecht ist, verlangt einen echten legalen Alternativzug. Die interne Antwort `pass` für neue Brettaufgaben ablösen. Überspringen und Hilfe bleiben separate Funktionen. Tastatur und Touch bedienen dasselbe Brett.
- [x] **04.2 Einstiegsstufe erhalten.** Erna zeigt eine ungeschützte und eine gedeckte Figur in übersichtlichen Stellungen. Danach wechseln Farbe, Figur und Position. Der Schüler soll das Prinzip erkennen können, ohne ein Antwortmuster auswendig zu lernen.
- [ ] **04.3 Kernstufe um 800 Elo.** Gedeckte Figuren, unterschiedliche Figurenwerte, angegriffene eigene Figuren, Rückschlag, Fesselung und einfache Zwischenzüge mischen. Auch Fälle aufnehmen, in denen sich ein Schlag trotz Rückschlag lohnt. Mindestens eine gegnerische Antwort tatsächlich ausspielen.
- [ ] **04.4 Fortgeschrittene.** Fridolin lässt zwei Kandidaten vergleichen, die stärkste Antwort suchen und die Materialbilanz nach der Folge prüfen. Ruhige Verteidigung, Gegenschach und taktische Widerlegung zulassen.
- [ ] **04.5 Faire Auswertung.** Mehrere sichere Rettungszüge akzeptieren, wenn das Ziel „Turm retten“ lautet. Bei einer unklaren Alternative die Bewertung offenlassen und eine überprüfbare Variante anbieten. Eine andere Zugreihenfolge allein begründet keinen Fehler.

**Zwei reproduzierbare Ausgangsstellungen**

Die Zuglegalität und die Möglichkeit des Rückschlags wurden mit der Schachbibliothek des Projekts geprüft. Das Stellungspaar ist ein Test für die Unterrichtslogik. Eine fachliche Prüfung der vollständigen Lösungsmenge folgt in 06.

| Stellung | FEN | Erwartetes Lernverhalten |
|---|---|---|
| A | `6k1/8/n7/1p6/R7/8/8/6K1 w - - 0 1` | Der Bauer b5 greift den Turm a4 an. Nach Txa6 kann Schwarz den Turm nicht sofort zurückschlagen. |
| B | `6k1/1p6/n7/1p6/R7/8/8/6K1 w - - 0 1` | Der zusätzliche Bauer b7 ermöglicht nach Txa6 den Rückschlag bxa6. Ta3 ist ein Beispiel für eine sichere Alternative. |

## 05 · Fünf Mentoren und Zeitdruck

- [ ] **05.1 Die Unterrichtsmethode pro Mentor umsetzen.** Auswahl, Hilfe, Reaktion auf Fehler und Abschlussfrage anhand derselben Ausgangsstellung vergleichen. Die Reise bietet ebenfalls nur Spiele an, die zum jeweiligen Mentor passen.

| Mentor | Auftrag | Bei Schwierigkeiten | Selbstständiger Nachweis |
|---|---|---|---|
| Gustav | Die Veränderung nach dem letzten Zug finden | Vorher und nachher vergleichen | Neue Drohung erkennen |
| Oma Erna | Eine einfache Gefahr an wenigen Figuren verstehen | Vormachen, gemeinsam ziehen, Hilfe abbauen | Eine ähnliche Stellung allein lösen |
| Theo | Zwei Züge prüfen und einen wählen | Auf Schachs und Schläge aufmerksam machen | Auswahl in einer neuen Variante anwenden |
| Fridolin | Den eigenen Plan widerlegen | Stärkste Gegenantwort schrittweise untersuchen | Eine mehrzügige Folge korrekt beurteilen |
| Irina | Einen langfristigen Plan entwickeln | Zwei mögliche Zielstellungen vergleichen | Plan nach einer gegnerischen Antwort anpassen |

- [x] **05.2 Zeitdruck auf die Reise verlegen.** Das frei gestartete Zeitspiel unter „Nebenabenteuer“ einordnen. Vor Start Ziel, Zeit und fehlende Wertung anzeigen. Erna beginnt mit einfachen, freiwilligen Übungen. Fridolin bietet komplexe Entscheidungen an. Kein paralleler Spielekatalog unter „Trainieren“.
- [ ] **05.3 Gezielter Einsatz im Unterricht.** Nur bei passendem Lernanlass eine Zeitaufgabe geben. Zuerst eine Vergleichsaufgabe ohne Uhr, dann dieselbe Idee unter Zeitdruck. Die Nachbesprechung unterscheidet übersehene Gefahr, Rechenfehler, vorschnellen Zug und tatsächliche Zeitnot.
- [ ] **05.4 Vollständige Endspiele unter Zeitdruck.** Aus einer fachlich geprüften Stellung bis Matt, Remis, Aufgabe oder Zeitablauf spielen. Unterschied zwischen freiwilligem Richtwert und echter Schachuhr vorab zeigen. Inkrement, Wiederaufnahme und beide Farben prüfen. Vera kann anschließend einen konkreten kritischen Moment mit dem Schüler nachspielen.

## 06 · Fachliche Qualität, Strategie und Kandidatenzüge

- [ ] **06.1 Alle 48 Fähigkeiten inventarisieren.** Pro Stellung ID, FEN, Lernziel, Vorwissen, Schwierigkeit, Auftrag, geprüfte Lösungen, Gegenbeispiel, Erklärung, Quelle und Prüfstatus erfassen. Mehrfach verwendete Stellungen nach Lernzweck prüfen.
- [ ] **06.2 Fachliche Einzelabnahme organisieren.** Ein Schachtrainer prüft jede Stellung auf Lernziel, Alternativen und verständliche Erklärung. Name oder Kürzel, Datum und Befund dokumentieren. Automatische Zuglegalität und fachliche Freigabe getrennt ausweisen. Unklare Karten bis zur Klärung aus Leistungsnachweisen nehmen.
- [ ] **06.3 Strategischen Unterricht ergänzen.** Isolierte und rückständige Bauern, Bauernketten, schwache Felder, offene Linien, Figurentausch und Endspielübergänge in aufeinander aufbauenden Einheiten behandeln. Je Thema einen eigenen Plan, einen gegnerischen Gegenplan und eine Stellung mit geänderter Voraussetzung entwickeln.
- [ ] **06.4 Mehrere Kandidaten zulassen.** Vor dem Ausführen zwei Züge und mögliche Antworten untersuchen lassen. Fachlich gleichwertige Pläne akzeptieren und ihre Unterschiede erklären. Bei erzwungenem Matt bleibt das konkrete Ziel maßgeblich. Eine Enginebewertung allein erklärt keinen Plan.

## 07 · Eigene Partien, Motiverkennung und Revanchen

- [x] **07.1 Abdeckung offenlegen.** Ausgangsstand in #71 sind zwölf automatisch erkennbare Motive bei 48 Fähigkeiten. Für jede Fähigkeit festhalten, ob eine Erkennung aus Partien zuverlässig möglich ist oder eine praktische Kontrollstellung benötigt wird. Fehlende Daten niemals als Erfolg ausgeben.
- [ ] **07.2 Erkennung einzeln ausbauen.** Zuerst überprüfbare Fälle wie Rochade, en passant und einfache Bauernendspiele untersuchen. Für jedes Motiv echte Gelegenheit, verpasste Gelegenheit, Gegenbeispiel und unvollständige Analyse testen. „Angewendet“, „regelmäßig angewendet“ und „verbessert“ mit unterschiedlichen Belegen versehen.
- [ ] **07.3 Persönliche Revanchen.** Beispiel Ben an der Gambit-Brücke. Eine belegte frühere Fehlentscheidung nachbesprechen, später eine ähnliche Falle aus einer anderen Stellung anbieten und bei der Revanche eine passende Gelegenheit schaffen. Der Gegner darf keine Züge des Schülers erzwingen. Ohne passende Gelegenheit bleibt die Bewertung offen.
- [ ] **07.4 Lernerinnerung.** Rückmeldung und Tagebucheintrag nur auf tatsächlich gespielte Züge stützen. Freie Revanchen bleiben ungewertet. Eine spätere Unterrichtskontrolle verwendet eine andere Stellung.

## 08 · Abnahme für jede Änderung

- [ ] **08.1 Lernstände.** Neue Schülerin ohne Daten, Spieler um 800 Elo, fortgeschrittener Spieler und Rückkehr nach 30 Tagen testen. Jeweils mit gewähltem Trainer sowie mit schrittweiser und vollständiger Freischaltung.
- [ ] **08.2 Bedienung.** Einstieg, Brett, Auftrag, eigene Lösung, Fehlversuch, Tipp, Vorführung, Unterbrechung, Wiederaufnahme, Abschluss und Rückweg prüfen. Auf Handy und Desktop mit Tastatur und Touch, beiden Farbschemata und langen Übersetzungen testen.
- [ ] **08.3 Wertung.** Vor und nach einer freien Runde gespeicherte Wertungen und Lernnachweise vergleichen. Eine pausierte Lernprobe, eine laufende Partie und bestehende Kartenkennungen müssen erhalten bleiben.
- [ ] **08.4 Ersatzwege.** Für jede entfernte Kachel den Ersatzweg nachweisen. Stufensperren erklären. „Alle Funktionen sofort anzeigen“ in den persönlichen Nextcloud-Einstellungen berücksichtigen.
- [ ] **08.5 Praxistest.** Schüler ohne Anleitung beobachten. Finden sie den Unterricht? Können sie vor dem ersten Zug die Aufgabe wiedergeben? Wissen sie danach, warum ihr Zug funktioniert oder scheitert? Finden sie ein ungewertetes Zeitspiel und zurück zum Unterricht?
- [ ] **08.6 Technische Abnahme.** Bestehende Prüfungen gemäß [Veröffentlichungsanleitung](veroeffentlichung.md) ausführen, alle elf Sprachen prüfen und einen echten Nextcloud-Durchlauf dokumentieren. Automatisierte Tests, Sichtprüfung und fachliche Abnahme getrennt festhalten.

### Einstiegspunkte im Code

| Bereich | Dateien |
|---|---|
| Heute, Training und Profil | `src/app/40-heute.js`, `src/app/49-training.js`, `src/app/38-held-trainerseite.js` |
| Karten, Brett und Mentor | `src/app/59-karten.js`, `src/app/10-taktik.js`, `src/app/10b-unterricht.js`, `src/app/03-brett.js` |
| Schlagentscheidung und Varianten | `src/app/50-study.js`, `src/app/53-offen.js`, `src/app/54-kette.js` |
| Reise und Revanche | `src/app/43b-nebenabenteuer.js`, `src/app/47-rivalen.js`, `src/app/31b-reisetagebuch.js` |
| Diagnose und Transfer | `src/app/58-diagnose.js`, `src/app/60-transfer.js`, `data/skills.json`, `data/learning-deck.json` |
| Gestaltung und Prüfungen | `src/reise.css`, `tests/cards-browser.cjs`, `tests/design-browser.cjs`, `tests/learning-dom.cjs`, `tests/plan185.cjs` aus #71 |

**Ursprünglicher erster Umsetzungsschritt**

Den heutigen Bildschirm und beide Entwürfe aus 01 mit denselben Beispieldaten vergleichen. Als erste vollständige Lektion das Stellungspaar aus 04 mit Erna und Fridolin durchspielen. Erst wenn Einstieg, Erklärung, Zug, Rückmeldung und Rückweg verständlich sind, das Muster auf weitere Themen übertragen.
