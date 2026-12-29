# Designhandbuch Schachtrainer

## Trainerunterricht ohne Dropdowns

**Verbindlich für „Trainieren“ ab 1.86.0.** Grundlage ist die Excalidraw-Skizze „Website Aufbau“, Bereich „Neue Version“. Für die Trainingsübersicht, den Kalenderzugang und die drei Unterrichtsformen haben diese Regeln Vorrang vor den älteren Vorgaben zum freien Trainingsraster, zu aufklappbaren Aufgaben und zur Aktionsleiste. Diese Vorgabe ersetzt auch die in PR #71 vorgesehene freie Auswahl aller 48 Themen. Die Ersatzwege stehen in [Didaktik](didaktik.md). Die [Aufgabenliste](todo.md) trennt Zielbild und bereits umgesetzte Funktionen.

### Was auf der Seite zuerst sichtbar ist

| Reihenfolge | Inhalt | Verhalten |
|---|---|---|
| **Alle Übungen** (`trAll`, klappt auf der Seite auf) | Die Reihen 1 bis 6 dieser Tabelle | Von „Trainieren“ einen Tipp entfernt, nach Themen sortiert, nichts gesperrt. Zurück von einer Übung führt zur selben Karte. |
| Oben, nur wenn etwas Vorrang hat | Übungslink einer Erinnerung | Der Seitenkopf mit Trainerbild und genau einer goldenen Aktion (`.trStart`). Sonst steht dort die Empfehlung (`trAdvice`). Die Lernprobe startet auf „Heute“; nur wenn sie dort nicht dran ist, liegt sie als Karte bei den Lernkarten (`trProbe`). |
| 1 · Wiederholen (`#trRepeat`) | Fällige Eröffnungen, Stellungen mit Hilfe, wieder aufgenommene Aufgaben, Endspiele mit Hilfe | Höchstens zehn, am längsten Fälliges zuerst. Jede Karte zeigt ihre Stellung und öffnet sie direkt. Ohne fällige Wiederholung entfällt die Reihe. |
| 2 · Aus deinen Partien (`#trGames`) | **Deine Fehler**, Partieanalyse, **Gegner** | Mit ausgewerteten Partien öffnet „Deine Fehler“ die Sammlung als Seite (`mistPage`), sonst wie bisher die Übung mit Hinweis. Die Partieanalyse öffnet „Partien“ im Profil. „Gegner“ fragt zuerst, gegen wen, und öffnet dessen Seite mit der Reihe „Üben“. |
| 3 · Taktik (`#trTactics`) | Bunt gemischt, 2 bis 8 Züge, GM-Züge, freie Motive, Zeitdruck | Wertung nach dem ersten gewerteten Versuch, gelöste Aufgaben je Länge. |
| 4 · Eröffnung und Endspiel (`#trPhases`) | **Eröffnungen**, Endspiele, freie Endspielthemen, Partie mit Uhr | „Eröffnungen“ ist der eine Ort für alles dazu (`lwPage`), das Endspiel öffnet die nächste Stellung. |
| 5 · Regeln und Denken (`#trRules`) | **Lernkarten** (mit Grundsätzen und Strategie), **Schlagen oder warten?**, freie Themen zu Figuren, Strategie und Rechnen | Die Kachel der Lernkarten zeigt die nächste Stellung, darunter Anzahl und Thema („3 · Gabel“, `trLessons`). Jede Karte wechselt in eine eigene Brettansicht mit einer passenden Aufgabe. Der Schüler wählt die Übungsform, der Trainer stellt die Aufgaben zusammen. |
| 6 · Übungspartien (`#trOdds`), nur wenn verfügbar | Vorgaben und Lernpartie | Ohne Wertung. |

**Eine Empfehlung, drei Karten, alles Übrige zum Aufklappen:** „Trainieren“ zeigt unter der Empfehlung genau drei Karten (`trPicks`): erst Offenes (Fälliges, eigene Fehler), dann Taktik, dann was zur Spielstärke passt. Die Eröffnungen bekommt, wer eine Eröffnung begonnen hat oder etwa 1000 Elo spielt, davor kommen Lernkarten und ein Endspiel. Ein falsch eingeschätzter Schüler findet alles unter „Alle Übungen“.

**Bilder:** Jede Kachelart hat genau eine Bildart, festgelegt unter „Kachelbilder“ und geprüft in `tests/kacheln-browser.cjs`.

**Eine Ordnung für alle Reihen:** Jede beantwortet „Was möchtest du verbessern?“. Freie Übungen (`lessonFree`) stehen bei ihrem Thema (`lessonRow`), „ohne Wertung“ steht auf der Karte. Die neun festen Zugänge stehen vorn in ihrer Reihe und sind ohne Wischen erreichbar. Keine Übung steht doppelt.

**Deine Fehler** (`49b-fehler.js`): vier Arten aus der Partieanalyse, die mit den meisten offenen zuerst. Behoben ist eine Stellung nur, wenn sie ohne Tipp und ohne Fehlversuch gelingt. Misslingt sie später, ist sie wieder offen. Innerhalb einer Art kommen leichte zuerst (Schlagen oder Schach, großer Verlust). Diese Einteilung ist grob geschätzt und wird nicht angezeigt. Die Wertung je Art bewegt nur der erste Versuch je Stellung, sichtbar wird sie ab fünf Versuchen. Im Vordergrund steht der Fortschritt, nicht die Zahl. Prüfung: `tests/fehler-browser.cjs`.

**Seit 1.89.0 im Kartenstil von „Heute“** (`tdGroup`, `tdCard`), auf Wunsch von René. Der Tagesplan steht nur auf „Heute“, Wochenleiste und Jahreskalender dort unter der Serie (`#classWeek`), der Kalender zusätzlich im Profil unter „Verlauf“. Die festen Zugänge stehen in kleinen Gruppen da, nie nur durch Wischen erreichbar, und sind ab dem ersten Besuch verfügbar. Jede Karte nennt unter dem Titel den eigenen Stand, ohne Daten das Lernziel. Kein Import, keine Zeitwahl und keine Vorgaben auf dieser Seite. Die Zeitwahl liegt in den persönlichen Nextcloud-Einstellungen. Die Reihe **Taktik** (`#trTactics`, `trTactics`) ist auf Wunsch von René ein Karussell nach Rechentiefe: Bunt gemischt, 2, 3, 5 und 8 Züge finden, dann **GM-Züge finden**. Die Zugzahl (`TC.len`) gilt, bis man das Taktikbrett verlässt, und geht einer Reiseaufgabe vor. Über dem Brett steht „Zug 1 von 5“. Der Server wählt nahe an der eigenen Taktik-Wertung (`Puzzles::pickLength`), 5 und 8 Züge kommen aus `data/puzzles-lang.json` (`tools/make_long_puzzles.py`). Die GM-Karte erscheint nur, wenn wirklich Partien geladen sind, und startet eine zufällige Partie mit Schlüsselstellen (`gmPlay`). Prüfung: `tests/taktik-browser.cjs`, `tests/puzzles_test.php`. Die letzte Reihe **Frei üben** (`#trFree`, `lessonFree`, „ohne Wertung“) enthält vier Themen der Lehrperson, Zeitdruck, Endspiel mit Uhr und Vorgaben gegen einen deutlich stärkeren Gegner. Das Bild ist die Stellung, die dann am Brett steht. Nur bei Zeitdruck fehlt sie, sonst ließe sich vorausdenken. Vom Brett führt der Rückweg zur selben Karte an derselben Stelle (`TR.back`). Prüfung: `tests/trainieren-browser.cjs`.

Die Skizze zeigt die drei Kacheln unter „Frei trainieren“. Für die geführte Auswahl verwenden wir den Arbeitsnamen „Mit deinem Trainer üben“. Freie Spiele, insbesondere „Zeitdruck“, liegen unter **Trainieren → Frei üben** beim jeweiligen Mentor. An der Reihe steht „ohne Wertung“. Nur ein gezielter Auftrag des Trainers kann dasselbe Spiel als Unterricht einsetzen. Reguläre Partien bleiben unter „Spielen“.

### Kein Dropdown als Weg zur Aufgabe

**Thema, Schwierigkeit, Aufgabengruppe, Trainerauftrag, Lernprobe und Trainingsdauer dürfen im Unterricht weder über ein Dropdown ausgewählt noch in einer Aufklappliste versteckt werden.** Das gilt für die Übersicht, die einzelnen Aufgaben und ihre mobilen Varianten.

| Verboten | Verbindliche Alternative |
|---|---|
| Eine Liste aller 48 Themen als HTML-Select, Combobox, Menü oder nachgebauter Auswahlknopf | Der Trainer wählt vorab passende Aufgaben. Sichtbar sind konkrete Titel und kurze Kommentare. |
| Eine Reihe aus aufklappbaren Abschnitten für Zeit, Lernprobe, Grundsätze und Zeitdruck | Lernprobe mit einem Klick am Brett starten, Zeit in den persönlichen Nextcloud-Einstellungen ändern, Grundsatz als Ansicht öffnen, freie Zeitspiele auf die Reise legen. |
| „Thema und Schwierigkeit“ aufklappen, um eine Aufgabe überhaupt zu verstehen oder zu beginnen | Der Trainer legt das Niveau fest. Bei einer zulässigen Wahl stehen wenige beschriftete Tasten sichtbar nebeneinander oder umbrechend. Die aktive Wahl ist auch ohne Farbe erkennbar. |
| Ein Akkordeon, schwebendes Menü oder Dialog mit demselben Gesamtkatalog | Direkt zur nächsten Aufgabe wechseln. Bei mehreren passenden Karten zeigt die eigene Ansicht eine kleine Auswahl mit Titel und Lernanlass. |
| Titel, Auftrag oder Erklärung nur im Tooltip, hinter einem Pfeil oder ausschließlich im Chat | Fester Titel und Auftrag auf der Vorderseite. Die Rückseite erklärt den Zug und zeigt die konkrete Antwort am Brett. |

Das Verbot umfasst auch `details/summary` und Schaltflächen mit `aria-expanded`, wenn sie diese Inhalte verbergen. Der Kalenderdialog, ein Notizeditor, die bewusste Kartenwendung und die Auswahl der Umwandlungsfigur erfüllen andere Zwecke. **Einzige Ausnahme** (René, 26.12.2026): „Alle Übungen“ unter den drei Karten klappt an Ort und Stelle auf (`trAll`). Empfehlung und drei Karten stehen immer sichtbar darüber, nur der vollständige Katalog ist zugeklappt. Einstellungen und administrative Formulare außerhalb des Unterrichts bleiben von dieser Regel unberührt.

### Drei Ansichtswechsel und ein Dialog

| Einstieg | Schüler sieht unmittelbar | Auflösung |
|---|---|---|
| Lernkarten | Persönlichen Titel, Trainerkommentar, Brett, Farbe am Zug und eine Frage | Nach dem Versuch erklärt die Rückseite den eigenen Zug und die gegnerische Antwort. „Lösung ansehen“ ist jederzeit als Hilfe erkennbar. |
| Grundsatz | Einen Grundsatz und eine konkrete Stellung mit einer Frage, ohne Zielfeld | Die Rückseite begründet den Zug, zeigt, wann die Regel greift und was sich in der Gegenstellung ändert. |
| Schlagen oder warten? | Ein angegriffenes Ziel, den eigenen Auftrag und das spielbare Brett | Schlagen oder einen sicheren Alternativzug **auf dem Brett** ausführen. Die Antwort des Gegners zeigt die Konsequenz. Kein Passen, keine konkurrierenden Antworttasten. |
| Wochenleiste (Heute, unter der Serie) | Den Jahreskalender als Seite mit Rückweg | Escape oder „Heute“ führt zum Auslöser zurück. |

Alle drei Lernformen verwenden das vorhandene Hauptbrett `#board`. Auf großen Bildschirmen steht links das Brett und rechts die Unterrichtskarte mit Trainer. Auf dem Handy steht unmittelbar am Brett die Leiste mit den Aktionen, darunter Titel, Auftrag und Rückmeldung. Keine zweite Brettkopie, keine leere Zwischenansicht. „Zurück“ führt zur auslösenden Kachel oder zur begonnenen Einheit. Auf der Reise bleibt der Rückweg beim jeweiligen Mentor.

**Werkzeugleiste für Lernkarten und Grundsätze**

Tipp · Notiz · Teilen · Weiter. Die Notiz ersetzt hier den Chat. Sie ist der Stellung zugeordnet und privat. Eine gezielte Freigabe an den Trainer erfordert eine ausdrückliche Auswahl. Geteilte Stellungen, Standardexport und Zuschaueransicht enthalten keine privaten Notizen. Die Vorgaben zu Talk in Freundespartien bleiben unverändert.

**Hilfen und Rückmeldung bei Grundsätze (ab 1.89.0)**

- Vor dem ersten Zug steht eine Frage zur Stellung. Sie nennt kein Feld als Lösung. Ein Feld, das zum Problem gehört, darf vorkommen. Erster Tipp: Denkanstoß. Zweiter Tipp: „Zielfeld zeigen“ mit Markierung am Brett. Danach „Lösung“. Die Frage bleibt bei jeder Hilfe sichtbar.
- Jeder Zug, der die Frage erfüllt und nichts verliert, zählt. Die Begründung nach der Lösung muss für jeden dieser Züge stimmen. `tests/plan185.cjs` vergleicht Frage und angenommene Züge.
- Ein Fehlversuch lässt Stellung und Frage stehen. Zuerst steht ein konkreter Verlust, falls es einen gibt, sonst dass der Zug die Aufgabe noch nicht löst.
- Über dem Brett und in der Sprechblase steht dieselbe Lehrperson.

**Rückmeldung nach einem Fehler (ab 1.89.0)**

- Zuerst die konkrete Antwort des Gegners (`replyExplain`): Matt, sonst ein Verlust ab zwei Bauern nach Abzug der Gegenschläge. Der Text nennt Zug und Figur. Am Brett ist der eigene Versuch gestrichelt, die Antwort rot. Das Trainerbild erscheint dann nicht, weil es den Pfeil verdeckt.
- Die Frage der Lehrperson kommt nur, wenn es keine solche Antwort gibt. Ein verpasstes Matt in einem Zug geht vor. Nie einen Verlust behaupten, der nur ein Abtausch ist.
- Hält die Lehrperson eine Partie an, bleibt das Brett frei. Die Warnung steht in ihrer Sprechblase (`coReview`), „Zurücknehmen“ zuerst und hervorgehoben, „Weiterspielen“ zuletzt. Der Spruch des Gegners pausiert. Auf dem Handy liegen alle Knöpfe über der unteren Leiste. Fragen auf dem Brett (`coAsk`) nur bei Umwandlung und Partieende.
- Sprechblasen am Feld (`coFly`) brechen am Rand der Ansicht um.
- Geprüft in `tests/rueckmeldung-browser.cjs`, jede Messung mit Gegenprobe.

**Brett und Figuren (ab 1.89.0)**

- Drei eigene Sätze: „Geschnitzt“ (Standard, Ahorn und Nussbaum), „Klar“ (flach) und „Bauernhain“ (Leute aus der Geschichte). Formen, Felder und Markierungen stehen in `tools/figuren.py`, das Skript schreibt `src/figuren.css`. Dort nichts von Hand ändern.
- Ein Satz gilt überall: großes Brett, Vorschaukarten, Schlag-Effekte, Umwandlung und PGN-Ansicht. Er hängt allein an `data-pieces` und CSS-Variablen (`--pc-wk` … `--pc-bp`, `--light`, `--dark`, `--b-last`, `--b-sel`, `--b-err`). Neue Bretter brauchen deshalb keine eigenen Regeln, eine Vorschau setzt nur das Attribut.
- Jeder Satz bringt seine Markierungen mit, hell und dunkel. Letzter Zug, Auswahl und Fehlerfeld müssen sich auf beiden Feldfarben deutlich abheben, jede Figur auf beiden Feldern und in 30 px von den anderen. `tests/figuren-browser.cjs` misst das.
- Auswahl nur in den persönlichen Nextcloud-Einstellungen (Entscheidung von René), mit allen zwölf Figuren je Satz (`templates/personal.php`, `css/look.css`). Dort stehen auch „Töne am Brett“ und „Trainer und Gegner sprechen am Brett“. In der App gibt es dafür keinen zweiten Schalter.

**Moment am Brett (ab 1.89.0)**

- Ein Zeichen am Zielfeld, nie nur Farbe: `boardNo` rot mit Kreuz (1,6 s), `boardOk` grün mit Häkchen (1 s). Ist die Aufgabe gelöst (`'done'`), bleibt das Häkchen bis zur nächsten Stellung stehen. Sterne (`'star'`) gibt es nur ohne Hilfe und ohne Fehlversuch und nur bei vollen Effekten.
- Kein Kreuz, wo die App nicht „falsch“ sagt: Strategiefragen, Großmeisterzüge und Schlagkarten, auf denen der Rückschlag zu sehen ist.
- Töne entstehen in `37b-toene.js` im Browser, ohne Klangdateien. Jeder gehört zu einem Bild: Aufsetzen am Ende des Gleitens (gezogene Figuren sofort), Treffer mit `fxDie`, dazu ab Stufe 2 der Ton der Signatur in `fxSig` (Läufer Schnitt, Bauer Schritte der Reihe, Turm Druckstöße, Springer Hufe, Dame Strahlen, König Schockwelle) und die Explosion der Splitter. Wer eine Animation ändert, passt Dauer und stärksten Moment des Tons mit an.
- Zurückblättern und Sprünge in eine andere Stellung sind still. Spricht eine Figur, bleiben Züge und Schläge gleich laut (Entscheidung von René, 27.12.2026). Bei „Dezent“ und „Aus“ bleiben nur Aufsetzen, Treffer und Ergebnis.
- Eigener Schalter „Töne am Brett“ (`ot-sound`, Standard an) in den persönlichen Einstellungen und bei der Trainerwahl am Brett. Geprüft in `tests/toene-browser.cjs`.

**Strategiekarten**

Einstieg über die Kachel Lernkarten, gleiche Brettansicht und Werkzeugleiste. „Tipp“ öffnet eine Frage mit einem Eingabefeld für Feld oder Zug. Das Feld dafür steht unter der Werkzeugzeile. Nach der Eingabe schließt es, das Feld ist am Brett eingekreist. Danach heißt die Taste „Lösung“. Ein Fehlversuch markiert das Feld und begründet es. Leitsatz und Erklärung stehen nach der Lösung vollständig da, ohne „mehr“. Bei Feldfragen sind Züge gesperrt. In die App kommen nur Karten aus `lernkarten/freigabe.txt`.

### Auswahl, Daten und Schwierigkeit

- Jede angebotene Karte hat einen Titel, eine kurze Begründung und einen Arbeitsauftrag. Erst eine verlässliche Analyse rechtfertigt den Hinweis „aus deiner Partie“. Ohne passende Partie greift der Trainer auf fachlich geprüfte Beispiele zurück.
- Aufgaben aus eigenen Spielen nach Gruppe filtern und im persönlichen Nextcloud-Bereich speichern. Eigene Aufgaben lassen sich validiert einspielen und später wiederfinden. Quelle und Gruppe bleiben nachvollziehbar. Kein zweiter Partienimport auf der Trainingsseite.
- Oma Erna begleitet einfache, übersichtliche Übungen. Fridolin verlangt die Prüfung einer Gegenantwort und einer Alternative. Die Auswahl der freien Reiseübungen folgt ebenfalls dem Mentor. Beispiele, Grundregeln und freie Spiele verändern keine Elo.
- Die Wochenleiste darf keine Lernkarte ersetzen. Favoriten dürfen keinen weiteren Themenkatalog erzeugen. Das System zeigt den nächsten sinnvollen Schritt auch ohne Favoriten.

### Verbindliche Gegenproben für die UI-Umsetzung

1. Im Ausgangszustand mit Tastatur und Touch jede der drei Kacheln erreichen. Eine Aktivierung öffnet die passende Ansicht. Kein vorgeschalteter Filter und kein Aufklappen. Titel, Auftrag, Stellung und Zugrecht vor der ersten Eingabe prüfen.
2. In Übersicht und Lernansicht sichtbare und versteckte Auswahlpfade untersuchen. Eine native Themenliste, ein nachgebautes Dropdown sowie ein Akkordeon mit verstecktem Auftrag müssen den Verhaltenstest jeweils scheitern lassen. Kalender und Notizen müssen weiterhin funktionieren.
3. Bei 320, 390, 430 und 1.280 CSS-Pixeln in beiden Farbschemata prüfen. Auf dem Desktop stehen die drei Kacheln in einer Reihe. Mobil dürfen sie umbrechen. Im zweispaltigen Raster nutzt die dritte Kachel bei Bedarf beide Spalten. Vollständige Titel, sichtbarer Tastaturfokus und mindestens 44 × 44 Pixel große Ziele sind Pflicht.
4. Eine eigene Aufgabe speichern, erneut laden und ohne private Notiz teilen. Dieselbe Übungsform frei auf der Reise und als Trainerauftrag öffnen. Nur der Unterricht darf den Lernplan verändern. Den Unterschied vor dem ersten Zug anzeigen.

## Verbindlich für die mobile Hauptansicht

Das Handy ist die erste Abnahmeumgebung. Bei 320, 390 und 430 CSS-Pixeln müssen mehrere Angebote gleichzeitig sichtbar bleiben. Auswahl steht auf allen Hauptseiten in Kartenreihen. Das Wichtigste einer Seite steht fest darüber. Das Brett bleibt quadratisch und so groß wie möglich.

- Touchziele mindestens 44 × 44 px (`--tap`, geprüft in `tests/design_test.py`), ausgenommen Züge in der Zugliste. Graue Schrift (`--mute`) hat auch auf farbigen Sprechblasen mindestens 4,5:1. Platz durch kleinere Innenabstände, kompakte Porträts und weniger gleichzeitig sichtbare Erklärungen gewinnen. Titel, Sperren, Fortschritt und Sterne lesbar lassen. In Kapiteln die Anzahl selbst gelöster und mit Hilfe geübter Inhalte getrennt zeigen. Die vollständigen Nachweise stehen auf der Seite des Kapitels. Keine feste Maximalhöhe, kein Abschneiden.
- Außerhalb des Unterrichts öffnet „Beschreibung“ die vollständigen Inhalte derselben Gruppe in einer Spalte. Taste mit aria-expanded und aria-controls, Fokus und Reihenfolge erhalten. Ab 600 px gelten die bisherigen Desktop-Layouts. Beide Farbschemata prüfen.
- Alle Werkzeugleisten verwenden boardTools. Reihenfolge von links nach rechts und für die Tastatur identisch. Ist Platz zwei für Talk vorgesehen, bleibt er bei deaktiviertem Talk frei. Die Notiz auf Unterrichtskarten funktioniert unabhängig von Talk. Beim Abschluss sind passende Folgeaktionen erlaubt.

| Ansicht | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Bot | Tipp | Zurück | Teilen | Notizen |
| Nextcloud | Ende | Chat | Teilen | Notizen |
| Fehleranalyse am Fehler | Lösen | Chat | Teilen | Weiter |
| Lernkarte und Grundsatz | Tipp | Notiz | Teilen | Weiter |
| Fehler-Puzzle, Taktik, Tagesrätsel, eigene Fehler | Tipp | Chat | Teilen | Weiter |

„Weiter“ ohne Lösung gibt keinen Lösungsnachweis. Ein Tipp führt von der Denkfrage über das markierte Ausgangsfeld zur Lösung. Die kostenfreie Denkfrage der Botpartie respektiert die Einstellung zur Denkroutine. Für die Lösung derselben Stellung wird kein zweiter Bot-Tipp abgezogen.


Neue Funktionen und Änderungen an bestehenden Ansichten folgen denselben Regeln. Vor der Umsetzung festlegen, welche Aufgabe die Seite erfüllt und welche Aktion als Nächstes sinnvoll ist.

**Rückweg am Brett** (`33e-brettkopf.js`): Jedes Brett hat denselben Kopf in einer Zeile: links der Pfeil zurück (`bdBack`, 44 × 44 px, immer an derselben Stelle), in der Mitte Titel und Stand (`bdHead`), rechts der Fokusknopf. Das Ziel steht in `title` und für Vorleseprogramme im Knopf, nie als eigener Textlink. Kein zweiter Ausgang wie „Beenden“. In einer laufenden Lichess-Partie fehlt der Pfeil, weil man sie erst beenden muss. **Es gibt nur einen Zurück-Knopf** (`pgBack` in `33b-seite.js`, René, 27.12.2026): ein brauner Pfeil nach links, ohne Wort und ohne Fläche, 44 × 44 px oben links, auf jeder Seite und an jedem Brett an derselben Stelle. Wohin er führt, steht in `title` und für Vorleseprogramme im Namen. Den Rahmen um das Element im Fokus gibt es nur mit der Tastatur, nach einem Tipp nie (`.tippt`). Nur zusätzlicher Inhalt wie der Episodenfortschritt bekommt eine weitere Zeile. Prüfung: `tests/brettkopf-browser.cjs`.

**Nach der Lösung** gibt es genau eine Leiste zum Blättern, die Zugleiste unter dem Brett mit „Nächste Aufgabe“ als einziger goldener Aktion. Die Erklärung steht ganz da, ohne „mehr“. Darunter folgen die Züge zum Antippen und nur noch „Chat“ und „Teilen“. Die acht Spielfelder je Reihe liegen mittig in der Brettspalte. Die Randzahlen zählen beim Zentrieren nicht mit. Zugpunkte bleiben auch bei Berührung und Hinweisen sichtbar.

Unter 600 px stehen die Vorschaukarten des Profils in zwei Spalten. Zeitreihen im Verlauf sind einzeln umschaltbar, ab 600 px gemeinsam sichtbar. Mobile Bedienelemente mindestens 44 px hoch. Beschriftungen dürfen umbrechen.

### Laufende Botpartien

Unter dem Brett stehen Tipp, Zurück und „Mehr“ (siehe „Mehr: ein Menü unter jedem Brett“). Zurück gibt es nur ohne Uhr und mit Erlaubnis des Trainers. Teilen, Notizen, frühere Partien, Remis und Aufgeben stehen im Menü, Aufgeben fragt nach. Die Pfeile zum Nachspielen bleiben unabhängig davon verfügbar. Ein Tipp zur aktuellen Stellung ist beim Nachspielen deaktiviert.
Private Notizen gehören zum gewählten Halbzug. Beim Teilen ist ihre Aufnahme in die PGN ausdrücklich zu wählen. Die automatische Ablage erfolgt nach dem Speichern auf dem Server. Cron ergänzt ältere Partien auch ohne geöffneten Browser. Ablagefehler stehen im Nextcloud-Protokoll und ändern den Importstatus nicht. Automatische Fernpartien (Match-ID.pgn) enthalten keine privaten Notizen. Bewusste Exporte (Export-ID.pgn) bleiben getrennt.

### Freundespartien in Nextcloud

Unter dem Brett stehen der Chat (bei aktivem Talk) und „Mehr“ mit Teilen, Notizen, Neue Partie und Ende. Bietet der Gegner Remis an, steht „Ende“ offen in der Leiste. Nur ein Werkzeug ist geöffnet. Nach Abschluss ersetzt die Analyse das Ende, wenn Züge vorhanden sind. Die Aufgabe erfordert eine Bestätigung. Zugbezüge verwenden Partie-ID und Halbzug. Der private Talk öffnet sich erst auf Wunsch. Die Zugliste unter Notizen zeigt Notizen und geladene Chatverweise.
Zuschauer sehen nach beiderseitiger Zustimmung nur Anzeigenamen, freigegebene Züge und Ergebnis. Die Verzögerung hält zwei Halbzüge und nach Ende 60 Sekunden zurück. Freigaben können beide Seiten entziehen. Ein kopierter Stellungslink ist eine statische Kopie einschließlich des bewusst eingegebenen Kommentars. Private Notizen verlassen die App nur nach ausdrücklicher Auswahl. Dateien sind Exporte, externe Änderungen haben Vorrang.

## 1. Aufgaben und Reihenfolge

| Bereich | Frage des Spielers | Zuerst sichtbar | Weitere Inhalte |
|---|---|---|---|
| Heute | Was kann ich heute tun? | Begrüßung und nächste Übung mit Start | Weitere Aufgaben des Tages, „Wartet auf dich“, „Nur für kurze Zeit“, Reise |
| Trainieren | Was möchte ich verbessern? | Eine Empfehlung mit Grund | Reihen: Aus deinen Partien, Taktik, Eröffnung und Endspiel, Regeln und Denken. Gewählte Übung am Brett |
| Spielen | Gegen wen möchte ich spielen? | Spielbereiter Gegner oder laufende Partie | Reihen: Bots, Gegner, Plattformen. Farbe, Bedenkzeit, Fernschach und Turnier |
| Reise | Wie geht es weiter? | Karte und nächster Schritt mit der einzigen goldenen Aktion | Reihen: Hauptgeschichte (am Ende das Reisetagebuch), Trainer, Saison, Minispiele |
| Profil | Was kann diese Person? | Eigenes: Banner, direkt darunter die Woche, dann Dein Können, Dein Weg, Partien. Bei anderen: Kopf mit einer Hauptaktion, Überblick, Partien, Üben | Kacheln: Spielstärke, Eröffnungen, Taktik, Endspiele, Geschafftes, Erfolge |

- **Heute** zeigt den ganzen Tagesplan und alles, was sonst heute möglich ist. Trainieren wiederholt ihn nicht. Dort steht oben eine Empfehlung, darunter wählt man selbst. Die Zugnavigation am Brett entfällt, wenn beide Richtungen gesperrt sind. Die Startaktion steht vor den Aufgaben und dem Kalender. Der Kalender nutzt Goldstufen, die Flamme bleibt grün. Höchstens drei Aufgaben zählen für den Tagesplan. Freies Training und Herausforderungen sind getrennt erreichbar. Erst die Wahl einer Übung öffnet das Brett. Der Rückweg führt dorthin, wo die Übung begann: nach „Heute“ oder zur Trainingsübersicht (`TDL.run`).
- **Eine Entscheidung je Bereich.** Eine zusammengehörige Gruppe wie eine Aktionszeile, ein Dialog oder eine Karte hat höchstens eine sichtbare Hauptaktion. Gleichwertige Alternativen bleiben neutral. Kein zweiter hervorgehobener Startknopf für dasselbe Ziel.
- **Feste Kopfzeile.** Navigation (`#sw`) und Platz für den Fokus-Knopf (`#boardAction`) stehen in jeder Ansicht an derselben Stelle und in derselben Größe. Alle Seiten und die Kopfzeile sind gleich breit (`--page`, 1160 px), jeder Seitentitel ist gleich groß (`--fs-page`: 28 px, ab 700 px 34 px) und beginnt auf derselben Höhe. Nur Lesetexte wie Kapitel sind schmaler. Das gilt auch für die Brettansichten (`blInner`). Die Browserprüfung vergleicht die Position in allen Ansichten („Menü springt“).
- **Platz auf kleinen Geräten.** Bei 390 px die Hauptinhalte untereinander anordnen. Lange Namen und übersetzte Texte dürfen umbrechen. Nur klar erkennbare Teilbereiche wie eine Reiterleiste oder die Karte dürfen horizontal scrollen. Die untere Navigation darf das Ende der Seite nicht verdecken.
- **Zusatzinformationen** erst nach der Hauptaufgabe zeigen. Eine lange Liste durch Filter, eine Detailansicht oder ein aufklappbares Element gliedern. Neue Inhalte ersetzen vorhandene Bausteine am selben Ort, wenn sich die Ansichten gegenseitig ausschließen.

### Verbindliche Regeln für die Reise

- **Karte ohne Knöpfe** (`41-reisekarte.js`, Wunsch von René, 28. Dezember 2026): Sie ist immer gleich klein, antippbar sind nur die Orte und der Held. Die Quest, die dran ist, steht in der Mitte, am Kartenrand so mittig, wie es geht. Verschieben geht mit Finger, Maus, Rad und Pfeiltasten. Danach gleitet die Karte von selbst zurück, bei weniger Bewegung springt sie. Am Handy rollt sie erst aus, bei der Tastatur bleibt knapp eine Sekunde zum Umsehen. Wer mit der Tastatur zu einem Ort außerhalb geht, sieht so lange diesen. Prüfung: `tests/reisekarte-browser.cjs`.
- Die Karte steht vorn, ohne Kachel darunter (Wunsch von René). Der Held und jeder offene Ort öffnen direkt die Szene, die dran ist (`hjStory`), der Fokus steht auf ihr. Ein verschlossener Ort öffnet nichts, die Zeile unter der Karte (`.mapSay`) nennt den Grund. Darunter stehen vier Reihen mit demselben Baustein wie auf „Heute“ (`jrShelves`, `tdGroup`, `tdCard`), jede genau einmal: **Hauptgeschichte** (`#jrChapters`), **Trainer** (`#jrTrainer`), **Saison** (`#jrSpecial`) und **Minispiele** (`#jrSide`). Im geöffneten Kapitel erscheinen nur seine eigenen Minispiele. Keine Reiter.
- **Hauptgeschichte:** offene Kapitel in ihrer Folge, das nächste verschlossene, am Ende die Karte „Reisetagebuch“. Weiter voraus steht nichts. Beim ersten Öffnen und nach einem Fortschritt steht das aktuelle Kapitel im Blick. `ot-journey-view` bleibt gespeichert, wird aber nicht mehr gelesen.
- **Trainer** (`jrTrainer`, Wunsch von René, seit 1.95.18): alle fünf in fester Folge, Bild und kurzer Name (`kz.co.*`, sonst verdrängt ein zweizeiliger Name die Mission), darunter eine Angabe. Wer da ist, zeigt seine Klasse oder „Dein Trainer“, ein Tipp öffnet sein Profil, dort wählt man ihn. Wer fehlt, zeigt den nächsten Schritt: die Szene der Hauptgeschichte („Lies …“, „Besiege …“), danach die Trainerprüfung. Der Tipp führt genau dorthin. Liegt das Kapitel noch weit weg, ist die Kachel gesperrt und nennt es. Eine neue Reise nimmt keinen Trainer weg. Prüfung: `tests/reisetrainer-browser.cjs`.
- **Saison:** alles, was nur eine Zeit lang da ist: Episode des Tages, Quest der Woche, Kalenderblätter, Jahreszeit, angekündigte Blätter. Letzte Karte ist immer Gustavs Narrenkalender mit allen Tagen und gesammelten Stickern (Wunsch von René). Wohin eine Meldung führt, dahin muss auch die Oberfläche führen. Freie Übungen ohne Wertung stehen unter Trainieren.
- **Rückweg:** Karte, Seite, Brett und Kapitel führen je eine Stufe zurück, zur selben Karte mit demselben Scrollstand (`JR.at` je Ebene, `jrReturn`). Beim Nachladen bleibt die Seite stehen. Prüfung: `tests/reise-browser.cjs`.
- Episode und Quest gibt es ab der Taktikfreigabe. Sie öffnen zuerst ihre Geschichte als Seite (`epRead`), kein Fenster. Nach den gelösten Aufgaben bleibt die Auflösung lesbar. Das Tagesrätsel steht auf „Heute“, Rivalen unter „Spielen“. Auf dem Brett bleibt „Reise“ aktiv, der Rückweg heißt „Reise“.
- Minispiele gibt es nur in der Reise. Eine separate Leiste „Minispiel-Stationen“ gibt es nicht (Prüfung „Keine Minispiel-Leiste“). Kein weiterer Einstieg unter Spielen, Trainieren, Tagebuch oder am Brett. Die Karte zeigt keine zusätzlichen Abzweig-Knöpfe.
- Für alle Arten dieselbe Karte (`nbCard`, `tdCard`): Szene oder Figur, Titel, eine Angabe, die zählt. Jedes Abenteuer hat genau einen Button über die gesamte Fläche. Keine verschachtelten Aktionen.
- Die Tabelle legt die Reihenfolge fest. Bei Gleichstand entscheidet die Reihenfolge im Kapitel- bzw. Ereigniskatalog.

| Art | Bild | Inhalt und Reihenfolge innerhalb der Art |
|---|---|---|
| Nur kurz | Szene | Kalenderblatt und Restzeit, z. B. „noch 3 Tage“. Kürzeste Restzeit zuerst. |
| Jahreszeit | Szene | „Der gefrorene See“ und „1 von 2“, aus den erledigten Schritten berechnet. |
| Minispiel | Standardgegner | Spielname. Vor dem ersten Start das Lernziel, danach „2 von 3 Sternen“ (`mgStars` aus `HJ.s.mg[id].st`). Nur mit `mgOpen` freigegebene Spiele in Kapitelfolge. |
| Bald verfügbar | `lock` | Titel und „Gesperrt · ab 21. Dez.“. Frühester Beginn zuerst. Nativ deaktivierter Button ohne Startfunktion. |

- Kalender nach lokalen Kalendertagen rechnen (`narAdd`, nicht Millisekunden). S ist der erste offene Tag, D die Zahl der offenen Tage (`days`, sonst `NAR_DAYS` = 7). Vorschau von S − 2 × D bis einschließlich S − 1 (`narSoon`). Offen von S bis einschließlich S + D − 1 (`narStart`). Danach ausblenden. Am Starttag wechselt dieselbe Kachel die Gruppe. Beispiel Bett-Tag (D = 4): Vorschau 13.–20., offen 21.–24., ausgeblendet ab 25. Dezember.
- Beim ersten Start pro Minispiel die Kapitelansicht mit Szene, ein bis zwei Absätzen, Aufgabe und neutralem „Ans Brett“ zeigen (`nbIntro`). Erst nach erfolgreichem Brettaufruf als gesehen markieren (`HJ.s.mg[id].seen`). Zurück vor dem Start verbraucht die Geschichte nicht. Bei Wiederholung direkt ans Hauptbrett. Ein vorhandener Eintrag in `HJ.s.mg` (Altstand, auch mit null Sternen) gilt als gesehen. Kein zweiter Fortschrittsspeicher.
- Hauptbrett `#board` im Modus `mini`, Reise bleibt aktiv. Regeln und Tipp am Brett, Gegnerwahl ausschließlich dort. Der Pfeil im Kopf stellt die Ansicht wieder her und setzt den Fokus auf die Ausgangskarte, sonst auf die Überschrift „Minispiele“. Ausstehende Botzüge beim Verlassen abbrechen.
- Stile ausschließlich in `src/reise.css`. Fläche `--card`, Rahmen `--line`, Titel `--ink`, Zusatz und leere Sterne `--mute`, Art, Symbol, erreichte Sterne und Fokus `--acc`, Symbolgrund `--acc-soft`. Keine eigenen Farbwerte, Statusfarben oder festen Schriftgrößen. Nur vorhandene Icons, ausgenommen Sticker und ★/☆.
- Bei 390 px eine Spalte, ab Platz für zwei vollständige Kacheln zwei, höchstens zwei. Höhe nach Inhalt. Titel, Status und Ortsnamen umbrechen lassen. Keine Ellipsen und kein horizontaler Seitenlauf. Mindestens `--tap` je Aktion, sichtbarer `:focus-visible`-Rahmen. Status auch ohne Farbe eindeutig.
- Kurze Du-Texte in allen elf Sprachen über `T` bzw. `stT`. Ganze Sätze mit Platzhaltern und lokalisierte Datumsformate verwenden.

### Lernproben am Brett

- **Lernkarten sind ein Eintrag** (René, 29.12.2026): Grundsätze und Strategie gehören dazu. `lessonWahl` sagt der Kachel und dem Start, was als Nächstes kommt, deshalb zeigt das Bild immer die Aufgabe, die sich öffnet. Ist nichts fällig, ist jede zweite freie Karte ein Grundsatz. Fällige Karten haben auf „Heute“ eine eigene Karte (`tdKarten`): am Handy direkt nach dem Training, am Rechner zuerst in „Wartet auf dich“, mit der Stellung und „Als Nächstes“. Ein Tipp startet sofort. In „Wiederholen“ stehen sie nicht noch einmal. Prüfung: `tests/lernkartenkarte-browser.cjs`.
- „Schlagen oder warten?“ steht neben den Lernkarten. Auf dem Hauptbrett zieht der Schüler eine Figur. Ein sicherer Ausweichzug muss spielbar sein. Tipp und Vorführung bleiben von der Antwort getrennt.
- Den ersten Versuch ohne Hilfe und das Wiedererkennen derselben Idee an einem späteren Tag in einer anderen Stellung getrennt zählen. Nach einem Tipp oder Fehlversuch bleibt die Aufgabe eine Übung. Niemals eine zweite Taktikwertung senden.
- Unter „Wiederholen“ darf die letzte unterstützte Taktik erneut spielbar sein. Ein Damenmatt aus einer freien Partie erst nach legaler Rekonstruktion des tatsächlichen Mattzugs anbieten. Daraus keine Aussage über die allgemeine Spielstärke ableiten.
- Bei Reiseaufgaben genau das Endspiel oder die geforderten Motive prüfen. Eine Stellung liefert höchstens einen Nachweis pro Aufgabe. Bereits abgeschlossene Schritte und gespeicherte Tagespläne bleiben erhalten.
- Die sichtbare Rückmeldung („Ohne Hilfe“, „Gelöst – mit Hilfe.“, „Lösung angesehen.“) beruht nur auf Tipps und Fehlversuchen dieser Stellung. Die Information über die ganze Runde wird getrennt geführt und entscheidet allein über Trainerprüfungen. Eine Prüfung schaltet erst nach einer vollständig selbstständigen Runde frei.
- Tipp und Lösung sind getrennte Aktionen. Tipps lenken die Aufmerksamkeit in Stufen (Fluchtfelder, deckende Figur, ziehende Figur) und simulieren keinen Zug. „Lösung zeigen“ erscheint erst nach dem ersten Tipp und nennt Zug und Grund. Jede Aussage wird aus der Stellung abgeleitet und im Test an der Stellung geprüft. Der erste Tipp beendet den selbstständigen Versuch. Eine vorgespielte Lösung ist kein Erfolg ohne Hilfe.
- Ein falscher Zug verrät die Lösung nicht. Bei Ja-Nein-Fragen zählen nur der angebotene Schlag und „Nicht schlagen“. Andere legale Züge lassen die Stellung unverändert und erinnern an die Entscheidung, mit dem richtigen Figurennamen.
- Die Grundrunde hat eine feste Länge. Fehler führen höchstens zu einer Vergleichsstellung je Motiv in der anderen Farbe. Sie wird nach der Runde als freiwillige Zusatzaufgabe angeboten („Zusatzaufgabe üben“ oder „Zurück zum Training“) und ändert weder Länge noch Bewertung der Grundrunde. Trainerprüfungen haben keine Zusatzaufgaben.
- Eine vollständig bearbeitete Runde zählt einmal pro lokalem Kalendertag: ein Trainingstag, ein Schritt zum Tagesziel und genau der passende Planpunkt. Erneutes Öffnen, Doppelklick, Abbruch und Zusatzaufgaben vergeben nichts zusätzlich.

### Lernnachweise und Wiederholung ab 1.65.0

- Eine eigene richtige Entscheidung ist für jede Aufgabe erforderlich. Eine Vorführung nach Fehler oder Teilzug startet auf Wunsch dieselbe Aufgabe von vorn, ohne Gutschrift. Tipp und Vorführung allein setzen keinen Haken. Nach der Vorführung zählt der erneute Versuch als unterstützt. Freiwillige Wiederholungen und Zusatzaufgaben ändern die Tagesgutschrift nicht.
- Beim ersten Anzeigen einer Lernstellung die Figuren, Zugrecht, Rochade und en passant speichern. Zugnummern und Halbzugzähler sind unerheblich. Bei alten Spielständen bekannte Lösungen, Zusatzaufgaben und abgeschlossene Grundrunden berücksichtigen.
- Das Profil zeigt je Motiv die bisher höchste belegte Stufe. „In neuer Stellung bestätigt“ erfordert eine eigenständige Lösung an einem früheren lokalen Tag und eine beim ersten Kontakt selbstständig gelöste andere Stellung. Bekannte Stellungen bleiben zum Üben verfügbar. Ältere Erfolge bleiben erhalten und liefern keine rückwirkende Bestätigung nach den neuen Regeln.
- Ein nachweisbares Damenmatt aus dem Botspiel ist als konkreter Anwendungsfall erneut spielbar. Keine allgemeine Beherrschung ableiten. Die Anzeige unter „Verlauf“ öffnet dieselbe Wiederholung wie der Trainingsbereich.
- Bei einer Prüfung stehen Name, Bild und Denkfrage des Prüfers zusammen. Porträts bleiben beim Ausdruckswechsel gleich groß. Am Brett nennen Schlagentscheidungen die Zielfigur. Abgeschlossene Tagespläne lassen sich aufklappen. Zurückgelegte Wege bekommen eine Perlenlinie.
- Praxistest und Auswertung stehen in [Lernprobe über vier Wochen](praxistest/praxistest-165.md).

### Aufgabenstufen und Wiederholung ab 1.68.0

- Die 24 Grundstellungen und ihre IDs bleiben. Je Motiv folgt eine schwierigere Stufe mit plausibler Ablenkung in beiden Farben: günstiger Tausch trotz Deckung (`tradeW/B`, Schlagen ist richtig), scheinbar freie Figur, deren Schlag die Grundreihe öffnet (`tabooW/B`, Nicht schlagen ist richtig), freie Figur neben einem Matt in einem Zug (`mateXW/B`). Stufen: 1 freie Figur finden, 2 Deckung prüfen, 3 Abtausch bewerten, 4 Gegenantwort berechnen, 5 vollständige Stellung (offene Aufgabe, Paket B). Gespiegelte Farben allein sind keine höhere Stufe.
- `studyInfo(id)` leitet Ziel, Farbe, Stufe, erlaubte Alternativen, typische Fehlentscheidung, legale Gegenantwort und Erklärung aus der Stellung ab. `studyValid` sortiert unklare Stellungen vor der Auswahl aus. Ein Test prüft jede Aufgabe.
- Hinweise binden sich an den tatsächlich möglichen Gegenzug: Rückschlag (mit Figur und Feld), Matt oder keiner. Ohne gegnerischen Bauern keine Bauernfrage. „Folge zeigen“ spielt genau diesen Gegenzug.
- Wiederholung je Motiv in `HJ.s.study.sched` (`next`, `step`, `lvl`, `last`, `day`): Lerntage 1, 2, 4, 8, 15, 30 (Abstände 1, 2, 4, 7, 15), gerechnet ab dem tatsächlichen lokalen Übungstag. Hilfe, Fehler oder Vorführung: am Folgetag wieder, Abstand von vorn. Ein Ergebnis je Motiv und Tag; Neustart, Doppelklick, Zusatzaufgaben und freiwillige richtige Lösungen verschieben nichts. Nach dem dritten richtigen Termin in Folge steigt die Stufe.
- Auswahl: fällige Motive zuerst. Die Grundrunde bleibt bei drei Aufgaben (je Motiv eine) in einer Farbe, abwechselnd. Unbekannte Stellungen der aktuellen Stufe zuerst (Transfer), dann unbekannte der unteren Stufen, sonst die am längsten nicht gesehene bekannte Stellung. Die Tageszahl entscheidet nichts mehr.
- Der Tagesplan enthält die Lernprobe nur an Tagen mit fälligen Motiven und bleibt nach dem Erstellen unverändert. Die direkte Kachel bietet jederzeit eine Vergleichsübung. Alte Spielstände ohne Termine werden einmal mit „heute fällig, Grundstufe“ übernommen, ohne rückwirkende Nachweise.

### Offene Aufgaben und Lehrmethoden ab 1.69.0

- Vom Trainer gewählte „Gemischte Aufgaben“: drei Stellungen mit gemischten Themen (Matt setzen, Matt verhindern, Figur retten, Material gewinnen, Abtausch, Entwicklung, Königssicherheit), Farben im Wechsel. Einstieg „Du bist am Zug. Was würdest du spielen?“. Vor dem ersten Zug verraten weder Titel, Markierung, Vorlesetext noch Trainerfrage das Motiv.
- Bewertung (`openJudge`) nur, wo sie sich an der Stellung prüfen lässt: Matt, Matt in einem Zug für den Gegner, Materialverlust durch einen legalen Schlag. Bei Entwicklung und Königssicherheit gelten nur geprüfte, gleichwertige Züge als gut. Andere sichere Züge bekommen eine Erklärung ohne Fehlwertung.
- Nach einem guten Zug die Wirkung nennen und auf Wunsch eine legale Gegenantwort am Hauptbrett zeigen. Nach einem Fehler die Wirkung nennen, die Folge zeigen und einen neuen Versuch zulassen. Gespeichert wird getrennt: erste eigene Entscheidung (`first`), Hilfe vor der Entscheidung, späterer Erfolg (`solved`, ohne Hilfe zusätzlich `solo`).
- Hilfe nur auf Wunsch, einmal je Aufgabe, nach der Methode des zuständigen Mentors (Story-Bibel, Tabelle 3): Gustav fragt nach der Veränderung durch den bekannten letzten Zug (sonst allgemeine Frage), Erna führt einen guten Zug vor und lässt ihn selbst ausführen, Theo stellt zwei Kandidaten in neutraler Reihenfolge gegenüber, Fridolin fragt in Sie-Form nach der Gegenantwort auf den verlockendsten Zug, Irina lässt die Stellung selbst beurteilen. Bewertung und gute Züge hängen nie vom Mentor ab. Zuständig ist der Prüfer, sonst der Planmentor, sonst der persönliche Trainer. Keine Zugberatung in Live- und Freundespartien.

### Denkroutine und Fehlererklärung

- Pro Stellung höchstens eine Leitfrage aus fünf: Was hat der letzte Zug verändert? Was droht dir? Welche Figuren sind ungedeckt? Welche Schachgebote, Schlagzüge und Drohungen kommen infrage? Was kann dein Gegner danach tun? Ohne vorherigen Zug entfällt die erste. Prüfreihenfolge vor dem Schwerpunkt des Mentors ist Schach, eigener Mattzug, gegnerisches Matt im nächsten Zug, Materialgefahr, weitere Kandidaten.
- Mentoren setzen eigene Schwerpunkte (Story-Bibel, Tabelle 3): Gustav Veränderungen, Erna Sicherheit, Theo Kandidaten, Fridolin Gegenantwort (Sie-Form), Irina Bewertung. Eine Zahl nur nennen, wenn sie zur Stellung passt. Die Lösung hängt nie vom Mentor ab. Persönlicher Trainer und Kapitelmentor bleiben getrennt.
- Nach fünf verschiedenen selbstständig gelösten Stellungen je Motiv tritt die Frage zurück. Pro Aufgabe höchstens ein Ergebnis. Zwei Fehler in den letzten drei Aufgaben desselben Motivs oder ein ausdrücklicher Tippwunsch bzw. „Denkfrage zeigen“ aktivieren sie wieder. Bis zu drei verschiedene Nachweise bleiben erhalten, zwei weitere sind mindestens nötig. Die persönliche Trainerwahl bleibt erhalten. Gegen Bots zeigt „Tipp“ zuerst die Denkfrage, ohne einen Tipp zu verbrauchen. Keine Zugberatung in Live- und Freundespartien.
- Bei Schlagentscheidungen in der Lernprobe zuerst nach dem Rückschlag auf dem Zielfeld fragen, danach nach möglichen Bauernangriffen. Erst beim dritten Fehler die Deckung oder den fehlenden Rückschlag benennen. Nur eine der beiden angebotenen Entscheidungen zählt. Bei anderen Aufgaben zuerst eine passende Frage stellen, bei belegtem Gegenangriff anschließend die konkrete Figur nennen. Die Fehlerstufe gilt nur für den aktuellen eigenen Zug. Tipp und Lösung bleiben getrennt. „Folge zeigen“ spielt nur legale Züge aus der Schachbibliothek auf dem Hauptbrett vor, „Zur Ausgangsstellung“ kehrt zurück. Ohne belegte Wirkung bleibt die Rückmeldung neutral. Keine Wertung, kein erfundener Gegenzug.
- Erfolge im bestehenden Aufgabentext erklären. Tatsächlichen Zug verwenden, niemals den Musterzug für eine Alternative ausgeben. Bei Matt die deckende Figur nur bei belegter Deckung nennen. Nach zurückgenommener Denkfrage reicht bei einem selbstständigen Matt die kurze Bestätigung. Nach Hilfe bleibt die Erklärung sichtbar.
- Ist das Ziel Matt, zählt jedes Matt. Prüfungen akzeptieren alle Züge, die das Ziel erfüllen (sichere Felder, geprüfte Abwehr ohne vermeidbaren Damenverlust). Eine Abweichung im Repertoire nennt die verlassene Variante beim Namen.
- Ab 1.66.0 haben die drei Grundmotive je vier Stellungen pro Farbe. Nach dem Einstieg zuerst unbekannte, danach die am längsten nicht gezeigten Varianten derselben Farbe anbieten. Im Endspiel je erfolgreicher Partie höchstens die Stellung vor dem letzten eigenen Zug werten, innerhalb derselben Übung.
- Die Trainerprüfung nennt die Bestehensregel. Nach Fehler oder Tipp bleibt „Übungsrunde“ mit einem Hinweis auf den nötigen Neustart bis zum Ende sichtbar. Die nächste Teilaufgabe hat weiterhin ihre eigene Rückmeldung.
- Trainerprüfungen haben drei Aufgaben und mindestens zwei Varianten mit stabiler ID (`erna-1`, `erna-2` …). Jeder neue Versuch nimmt die nächste Variante.

### Persönliche Ansprache

- **Ein Weg ohne Sackgasse** (`trainingOn`, `trainingHome` in `49-training.js`): Was auf „Heute“ beginnt (`TDL.run`, `TDL.task`), geht nach dem Lösen mit dem goldenen Knopf zur nächsten Übung des Plans. Vor Partie und Reise und am Ende des Plans führt er nach „Heute“. Frei Geübtes führt nach „Trainieren“ zurück. Der Knopf sagt immer, wohin es geht. Es gibt nur einen goldenen, ein weiterer Lernschritt steht leiser daneben.
- **Partie im Plan** (`tdPlay`, `tdOpp`, `spFit`): Der Startknopf nennt den Gegner und öffnet das Brett. Eine angefangene Partie geht vor. Sonst spielt der zuletzt gewählte Gegner, wenn er höchstens 300 Elo entfernt ist, andernfalls der nächste freie aus der Reise. „Anderen Gegner wählen“ steht darunter.
- **Rückweg aus Partie und Analyse** (`spFrom`, `GV.from`): nach „Heute“, wenn die Partie dort begann, nach einem Duell ins Kapitel, sonst zur Spielauswahl. Prüfung für alle drei Punkte: `tests/wege-browser.cjs`.
- **Vergleich mit Großmeistern** (`48d-vorbild.js`, `/api/gm/line`, `line` in `engine/app/gm.py`): steht auf der Ergebniskarte unter den Schritten, leiser als der goldene Knopf. Gezählt werden nur Züge, die ein Großmeister selbst gemacht hat, ohne Blitz und ohne Züge, die laut Bewertung mehr als 0,8 Bauern kosten. Lob erst ab drei gemeinsamen eigenen Zügen mit je drei Partien, eine Abweichung nur ab fünf Partien in der Stellung. Der Text nennt Zahlen, kein Urteil. Einem Großmeister wird nie ein Satz zugeschrieben. Nie während der Partie und nie gegen Menschen. Das Verzeichnis (`gm_pos`) reicht 12 Züge weit, erkennt Zugumstellungen und holt einen älteren Bestand selbst auf. Prüfung: `tests/vorbild-browser.cjs` und `tests/gm_positions_test.py`.
- **Großmeister in der Sprechblase** (`vbTalk`): höchstens zwei Sätze je Botpartie, erst ab dem vierten eigenen Zug, nur nach dem eigenen Zug und nie mit dem Zug der Großmeister. Kritik des Trainers geht vor.
- **Bauernstrukturen** (`66b-bauern.js`, `/api/gm/struct`, `structure` in `engine/app/gm.py`): zwölf in drei Stufen, von leicht nach schwer. Zum Einstieg italienisches Zentrum, offene e-Linie, Bauernkette. Danach Isolani, geschlossenes Zentrum, Karlsbad, Steinwall, festes Zentrum. Anspruchsvoll sind schwaches Zentralfeld, hängende Bauern, Maroczy-Zange und Igel. Neue Strukturen holt die Engine nach einem Update einmal nach (`index_structures`, `STRUCT_V`). Gerät und Server erkennen sie nach denselben Regeln, `tests/bauern-fixture.json` prüft beide. Eine Struktur prägt eine Partie erst nach zehn Halbzügen am Stück. Die Seite zeigt immer beide Pläne, sie wertet keine Partie. Bilanz und Vorbilder kommen nur aus klassischen Partien, in denen beide Großmeister sind. Fehlen sie, fehlt nur dieser Teil. Prüfung: `tests/bauern-browser.cjs`.
- **Weltmeisterschaften** (`66e-weltmeister.js`, `/api/wm`, `lib/Service/WorldMatches.php`): Liste in vier Zeitabschnitten, neueste zuerst, dann die Partien, dann `gmPlay` wie bei jeder Partie ohne Bewertungen. Ein Match zeigt sein Ergebnis, ein Turnier die Zahl der Spieler. Geladen wird nur auf der Verwaltungsseite (`#st-wm`). Die Karte sehen alle erst, wenn Partien da sind, die Verwaltung schon vorher. Die Quelle nennt keine Erlaubnis zum Weitergeben, deshalb nie Partien in App, Paket oder Tests legen.
- **Alle Weltmeister** (`66f-champions.js`, `/api/champions`, `lib/Service/Champions.php`): oben in der Großmeisterliste, in der Spielersuche und als Seite `wc:<Kennung>`. Eine Kachel „Du spielst wie“ im Profil ist ein Link dorthin, mit Bild, Prozentzahl und Nachname, ohne Erklärung. Bis zur 20. Partie zählt sie hoch. Seite: Überblick mit Gewonnen, Remis und Verloren, darunter je Wettkampf eine Reihe, neueste oben, Überschrift „gegen Name · Jahr“ mit Ergebnis (Wunsch von René, 27.12.2026). Die Bretter entstehen erst, wenn ihre Kachel ins Bild kommt. Alle 23 stehen auch unter „Trainieren › Alle Übungen › Weltmeister“ (`chpPage`), der jüngste zuerst.
- **Trainer wechseln** (seit 1.95.16): zwei feste Stellen, im Kopf von „Heute“ (`tdCoachHTML`) und oben rechts im eigenen Profil (`coKnopf`), beide mit demselben kleinen Gesicht. Keine Sperre nach Stufen.
- **Ecke im Profilkopf** (`.prEcke`, seit 1.95.16): Trainer und Dozenten-Bereich, am Rechner mit Wort, am Handy als Kreise. Der Kopf wird dadurch nicht höher, und der Name bleibt in einer Zeile. Den Dozenten-Bereich sieht nur, wer in Nextcloud eine Gruppe verwaltet (`__NC.teach`). Der Server prüft es bei jeder Abfrage neu.
- **Neue Aufgabe** (`#dznw`, seit 1.95.17): eine Seite, vier Fragen als Überschriften, unten ein goldener Knopf in ganzer Breite, der sagt, an wen es geht. Gewählt wird mit Kacheln, runden Auswahlknöpfen (`.dzWahl`, 44 px hoch) und Gesichtern (`.dzLeute`). Der goldene Ring heißt auch hier „an“. Alle sind vorgewählt, nur man selbst nicht. Die Seite ist höchstens 860 px breit.
- **Stand einer Aufgabe** (`#dzStand`, seit 1.95.17): Gesicht, Name, rechts „fertig“ mit Haken, „angefangen“ oder „offen“. Immer in der Reihenfolge der Gruppe, nie nach Stand oder Können sortiert, und ohne Zahl. Der Haken auf der Kachel heißt: alle sind fertig.
- **Partie mit Fragen, Dozent** (`65e-partie-aufgeben.js`, seit 1.95.17): Die Partie steht am Brett, darunter alle Züge. Ein Zug mit Frage trägt ein „?“. An jedem Zug wartet eine leere Frage, leere verschwinden wieder. Der Entwurf bleibt gespeichert, bis die Aufgabe hinausgeht. Antworten stehen je Frage in der Reihenfolge der Gruppe, ohne Zählung und ohne Vergleich.
- **Partie mit Fragen, Lernende** (`64b-partiefragen.js`, seit 1.95.17): Hauptbrett, die Frage direkt darunter als Sprechblase mit dem Gesicht des Dozenten. Kreise und „Mehr“ fehlen hier, der goldene Knopf steht unter den Antworten. Vor der ersten Antwort und an jedem Textfeld steht, wer sie liest. Eine gegebene Antwort lässt sich nicht ändern, denn danach steht die Lösung da.
- **Partien besprechen** (`65f-partie-besprechen.js`, `Talks.php`, seit 1.95.17): Brett, Pfeile und Zugliste sind dieselbe Tafel wie bei den Fragen (`dzfTafel`). Ein Punkt am Zug heißt: Dort steht eine Anmerkung. Bei den Lernenden steht sie als Sprechblase mit dem Gesicht des Dozenten, hier und in der Partieanalyse (`#zpb`). Gezeigt wird nur mit einem eigenen Knopf, darüber steht, was der Dozent dann sieht. Zurücknehmen steht immer unten auf derselben Seite. Beim Dozenten stehen Partien ohne Anmerkung vorn, besprochene tragen den Haken und gehen nach 30 Tagen aus der Reihe.
- **Gemeinsam lösen** (`65g-gemeinsam.js`, `Live.php`, seit 1.95.17): Kachel neben „Neue Aufgabe“. Am Beamer (`#glbw`) füllt die Seite alles aus, das Brett ist so groß wie es geht, rechts stehen nur die Zahl und ein goldener Knopf. Beim Wählen bleibt die Lösung zugeklappt, denn die Seite kann schon an der Wand zu sehen sein. Nach dem Auflösen zeigt ein goldener Pfeil die Lösung, ihr Balken trägt die Akzentfarbe, alle anderen sind grau, nichts ist grün oder rot. Nie Namen, auch nicht für den Dozenten: Er sieht vorher nur, wie viele gezogen haben. Den eigenen Zug erkennt nur, wer ihn gemacht hat. Der Pfeil zurück beendet nichts, die Kachel führt wieder hin. Nachgefragt wird alle drei bis vier Sekunden, auf „Heute“ alle fünfzehn, und nur, wer einen Dozenten hat und die Seite gerade sieht.
- **Turnier** (`65h-turnier.js`, `Cups.php`, seit 1.95.17): Es gehört einer Person, nicht einer Gruppe. Alle in der Nextcloud können eines beginnen (Wunsch von René, 29. Dezember 2026), der Dozenten-Bereich füllt nur die Gruppe vor. Eine Seite zum Anlegen (`#cupn`) mit denselben Bausteinen wie „Neue Aufgabe“, eine Seite für alles danach (`#cupw`). Beide sind für Leitung und Mitspielende gleich, die Leitung hat unten ein paar Knöpfe mehr. Die eigene Partie steht oben mit Brett, die eigene Zeile heißt „Du“ und trägt links einen Strich in der Akzentfarbe. Tabelle und Paarungen färben Sieg und Niederlage nicht. Eine Turnierpartie steht auf „Heute“ genau einmal, als Turnierkarte. Meldungen kommen nur in der einen am Tag.
- **Termin eines Turniers** (`CupDates.php`, `lib/Dav`, seit 1.95.17): ein eigener Kalender in der Nextcloud, nur zum Lesen, immer der Stand von eben. In die Kalender der Leute schreibt die App nichts, und E-Mails verschickt sie nicht. Ohne Turnier mit Termin gibt es den Kalender nicht. Nach dem Verschieben werden alle neu gefragt.
- **Was der Gruppe schwerfällt** (`[data-dzweak]`, `GroupWeak.php`, seit 1.95.17): höchstens drei Kacheln unter den Aufgaben, das schwerste Thema zuerst, ein Tipp führt zu „Neue Aufgabe“ mit gewähltem Thema. Ein Thema zählt ab fünf Personen mit je drei Aufgaben in 90 Tagen, jede Person gleich viel, gerundet auf Zehntel und einen Tag lang fest. Nie Namen, nie, wer oder wie viele geübt haben. Der lange Name eines Themas wird gekürzt, damit der Wert darunter zu sehen bleibt.
- **Aufgabe vom Dozenten auf „Heute“** (`#tdDozent`, seit 1.95.17): steht vor allen anderen Karten, mit Gesicht und Namen des Dozenten. Zweite kleine Kachel ist immer „Was sieht …?“. Dieselbe Seite steht als Knopf ganz unten im eigenen Profil (`#prSieht`), sobald jemand eine der eigenen Gruppen verwaltet, auch ohne Aufgabe. Bei mehreren Dozenten wählt man oben das Gesicht. Sie nennt genau das, was der Server herausgibt. Kommt dort etwas dazu, muss es auch hier stehen (`tests/aufgaben.php`, `40c-aufgaben.js`).
- **Rechentiefe am Zug** (`10d-rechentiefe.js`, seit 1.95.16): Nach einem Fehlversuch steht vorn höchstens ein Satz dazu, wie weit der Zug trägt. Trifft nichts sicher zu, sagt der Trainer nichts darüber. Im Profil steht eine Zeile, erst ab zehn Aufgaben. Eine Note oder ein Vergleich gehört nicht dazu.
- **Zugtiefe der Lernkarten** (`59b-zugtiefe.js`, seit 1.95.16): 20 Themen haben eine Leiter, höchstens bis sieben eigene Züge. Drei verschiedene Karten allein gelöst: höher. Zweimal hintereinander daneben: zurück. Ein Tipp zählt nicht. Die Zahl steht hinter dem Thema über dem Brett und lässt sich in den persönlichen Einstellungen verbergen. Fällige Karten kommen als andere Stellung derselben Stufe.
- **Grundsätze mit Beispiel** (`59-karten.js`, seit 1.95.16): Beim ersten Mal zieht der Trainer selbst, der goldene Knopf heißt „Selbst versuchen“. Danach kommen wechselnde Stellungen, nach drei gelungenen auch Ausnahmen.
- **Zughilfe** (`03b-zughilfe.js`, seit 1.95.16): vier Stufen nach Elo, unter 800 alle Punkte, ab 800 nach drei Sekunden, ab 1200 keine, ab 1600 dazu keine Hinweise ohne Nachfrage. Gewechselt wird nach drei Messungen in Folge. Die Einstellung (nur in der Nextcloud) geht vor. Letzter Zug, Schach und gewählte Figur bleiben immer markiert, mit der Tastatur auch die Zielfelder. Im Duell gilt die Stufe des Schwächeren, sie steht beim Start fest (`Zughilfe.php`). Die App sagt nicht, nach wem sie sich richtet.
- **Schlussworte in der Taktik** (`tacSchluss`, seit 1.95.16): Jeder Trainer hat für „glatt gelöst“, „nach einem Fehlversuch“, „mit Tipp“ und „nicht gelöst“ einen eigenen kurzen Satz (`fin.<Trainer>.<Fall>`). Danach kommt die Erklärung. Fehlt die Aufnahme, wird nur das Schlusswort übersprungen.
- **Eröffnungszüge** (`zug` je Variante in `src/openings.json`): Jeder Satz nennt nur, was am Brett nachprüfbar ist. `tests/eroeffnungszuege.test.cjs` prüft jede Aussage.
- **Profilkopf** (`prScene`): Bild wie auf „Heute“. Erst der Held (`bru1`), dann das Bild des Weltmeisters (`inhalte/weltmeister/`). Davor das eigene Nextcloud-Bild. Links ist es dunkler für Bild und Text, rechts steht der König frei. Prüfung: `tests/champions-browser.cjs`.
- **Menschlichkeit** (`65d-menschlich.js`, `/api/human`, `lib/Service/Humanness.php`): Prozentzahl am Profilbild (`hmPct`), im Profil als Streifen im Bild (`hmStrip`, ohne genug Partien „– %“), sonst als Schild am unteren Rand. Nur die Zahl, keine Erklärung. Verlauf auf fester Skala von 0 bis 100: bei dir hinter dem eigenen Bild, bei Bots als Karte. Kein Knopf, keine Meldung.
- **Eröffnungen** (`66c-lernpfad.js`, eine Seite seit 1.95.9): die vier Repertoire-Eröffnungen, jede klappt an Ort und Stelle auf und zeigt vier Schritte mit einem Satz Begründung. Golden ist nur der nächste, alle anderen bleiben frei wählbar. Der Stand kommt aus gespeicherten Übungen. Gezeigte Lösungen und Endspiele mit Hilfe zählen nicht. Darunter führen zwei Zeilen zu den Bauernstrukturen und zum Katalog. Dieselbe Seite öffnet der Kreis am Brett (`rep`) und klappt dort die Eröffnung auf, die gerade am Brett steht. Eine zweite Liste gibt es nicht. Prüfung: `tests/lernpfad-browser.cjs`.
- **Grundsätze zu Fehlern** (`66d-grundsatz.js`): Genannt wird eine Grundsatz nur, wenn der Zug mindestens 20 Prozentpunkte Gewinnchance gekostet hat und die Stellung den Verstoß zeigt. Sonst schweigt der Trainer. Höchstens zwei je Partie, die teuersten zuerst, statt der Zahl der Patzer. Auf der Ergebniskarte steht nur der teuerste, der zweite unter „Mehr“. Zurückgenommene Züge zählen nicht, Partien ohne Trainer und Prüfungen auch nicht. Prüfung: `tests/grundsatz-browser.cjs` mit `tests/grundsatz-fixture.json`.
- **Empfehlung auf „Trainieren“** (`trAdvice`): Oben steht genau ein Vorschlag mit Bild, Grund und dem einzigen goldenen Knopf. Eine Erinnerung geht vor. Sonst in dieser Reihenfolge: Misslungenes, Fälliges, eigener Partiefehler, belegte Schwäche (`tdPractice`), offenes Endspiel, Eröffnung, Lernkarten. Jeder Grund stammt aus gespeicherten Ergebnissen. Was oben steht, fehlt in „Wiederholen“. Die Bretter der Auswahl darunter sind gedämpft, Texte nicht.
- **Schritt im Kapitel** (`.hjbtns`): Der Knopf der laufenden Szene haftet am unteren Rand der Szene, auf dem Handy über der Navigation. Es gibt ihn nur einmal.
- **Profil:** Es zeigt nur und fordert zu nichts auf. Den Tagesplan liest es nicht um, angelegt wird er auf „Heute“.
- **Reiter öffnen oben**, unabhängig vom Scrollstand der vorigen Seite. Prüfung für alle vier Punkte: `tests/empfehlung-browser.cjs`.
- **Nach der Partie** (`48c-partieende.js`, `body.gameEnd`): eine Karte unter dem Brett. Oben das Gesicht des Gegners (geschlagen, jubelnd oder neutral), Ergebnis, Grund, Züge und Elo. Darunter höchstens ein Wort des Trainers mit einer Frage, dann die Schritte. Gold ist immer genau einer: „Schlüsselmomente ansehen“, nach einem erfüllten Duell „Geschichte weiter“, bei einer zu kurzen Partie „Nochmal spielen“. In der Trainerprüfung spricht nur der Prüfer. Meldungen dieses Moments sammelt `GE.notes`, sie stehen in der Karte und nicht über dem Brett. Nach einer Niederlage wird nicht gelobt, Aussagen zu Fehlern gibt es erst ab fünf bewerteten Zügen. Prüfung: `tests/partieende-browser.cjs`.
- **Ein Gedanke, ein Knopf** (`geSteps`, `grSay`): Nennt der Trainer einen Grundsatz, ersetzt er Frage und Spruch, ein Satz sagt dazu, was in dieser Partie geschah, ohne den besseren Zug zu verraten. Gold öffnet genau diese Stellung, danach die neue Aufgabe. Einzige Ausnahme: Geht nach einem Sieg die Reise weiter, bleibt sie golden. Neben Gold stehen höchstens zwei Schritte, alles andere unter „Mehr zu dieser Partie“.
- Heute und Tagesplan verwenden dieselbe nächste offene Aufgabe. Eröffnungsname, Farbe, Abschnitt und gelöste Taktikaufgaben stammen aus dem gespeicherten Plan. Trainerhinweise zu Fehlern nur mit passender Auswertung und passender Übung anzeigen.
- Bei Taktik nennt der Mentor das Motiv und die Zahl der auf Anhieb gelösten Aufgaben. Grundlage sind die letzten bis zu fünf verschiedenen Aufgaben je Motiv im gespeicherten Trainingsverlauf der letzten 28 Tage. Ab drei Aufgaben und mindestens der Hälfte mit Hilfe, Fehlversuch oder angezeigter Lösung erhält das Motiv Vorrang. Zwei abschließende Erfolge auf Anhieb beenden diesen Vorrang. Pro Aufgabe zählt der erste gewertete Versuch. Überspringen, alte Ergebnisse ohne Hilfestatus und mehrdeutige Motive ohne passende Themenwahl bleiben außen vor. Eine angezeigte Lösung zählt nie als gelöste Aufgabe. Tagesziel und Begründung bleiben bis zum nächsten Plan stabil. Nach der ersten gelösten Aufgabe zeigt der Mentor den Fortschritt.
- Beim Erstellen des Tagesplans zählen die letzten bis zu fünf nach dem Zurücksetzen gespielten, ausgewerteten Partien aus 28 Tagen mit bekannter eigener Farbe und Motiven der Server- oder Einzelanalyse. Ab drei Partien muss das Motiv in mindestens zwei verschiedenen Partien vorkommen. Eine mögliche Antwort mit Schlagzug belegt keine fehlende Deckung. Die Zahl der betroffenen Partien und das Übungsthema nennen. Verpasste Mattchancen führen zu Mattaufgaben, zugelassenes Matt zu Verteidigung, Schlagmöglichkeiten zu „Hängende Figur“. Ein passender Trainingsschwerpunkt erhält die Partiebegründung. Bei unterschiedlichen Themen hat der Trainingsschwerpunkt Vorrang. Zwei direkte Erfolge bei verschiedenen Aufgaben nach dem letzten Vorkommen beenden den Vorrang aus den Partien. Ohne belastbare Daten eine zur Spielstärke passende Aufgabe anbieten.
- Reisegegner dürfen vor der freien Partie einen kurzen Satz sagen. Beim Fortsetzen, für eigene Bots und für den Schatten entfällt die Einladung. Begrüßungen verdecken das Brett nie. Ergebnisbilder bleiben an die beendete Partie gebunden.

- Beim selbstständigen Wiederholen von Eröffnungen Tipp, Abweichung von der Variante und fehlerfreien Versuch unterscheiden. Nur die gleiche Variante, Farbe und Abschnittslänge vergleichen. Eine abweichende Fortsetzung ist kein Beleg für einen schlechten Schachzug. Fortschritt als Text mit Haken anzeigen, ohne das Brett zu verdecken.
- „Deine Fehler“ trennt die frühere Fehlerart vom aktuellen Auftrag „Finde den besten Zug“. Die Überschrift bleibt bei Hinweisen neutral. Vergleiche den damaligen Zug mit dem tatsächlich gespielten oder gezeigten Lösungszug aus identischer Stellung. Nenne nur überprüfbare Folgen. Keine erfundene Gegnerantwort bei Altbeständen. Als ungedeckte Figur zählt hier nur eine geschlagene Leicht- oder Schwerfigur ohne legalen direkten Rückschlag und ohne eigenen Schlag unmittelbar davor.
- „Deine Fehler“ unterscheidet leere Ergebnisse („Meine Partien“), fehlgeschlagene Abrufe („Erneut versuchen“) und abgeschlossene Aufgabenserien („Zurück zum Training“). Verspätete Ergebnisse dürfen die neue Auswahl nicht ersetzen.

### Wertung, Brett und Dialoge

- Überspringen einer offenen Standardaufgabe ist neutral und wird weder an den Server noch an Tagesplan oder Serie gemeldet. „Nächste Aufgabe“ ist erst nach Abschluss die Hauptaktion.
- Beim Wechsel in einen anderen Modus steht die eigene Seite unten (`flip=side=='b'`). Eine manuelle Drehung gilt nur innerhalb derselben Übung. Brettbezogene Zusatzzeilen wie `#tacrate` blendet jeder Moduswechsel aus, nur die eigene Ansicht zeigt sie wieder.
- Zustandstexte wie „Du bist am Zug“ in `--ink` mit farbiger Markierung, mindestens 4,5 zu 1 in beiden Schemata.
- `hjModal` verknüpft den Titel (`aria-labelledby`), setzt den Fokus auf „Schließen“, hält Tab im Dialog, sperrt den Hintergrund mit `inert`, schließt mit Escape ohne zu bestätigen und gibt den Fokus an den Auslöser zurück. Aufrufer setzen den Fokus höchstens auf eine neutrale Aktion.

### Rückmeldungen und Fortschritt

- Zähler nennen, was sie zählen: Tagesplan „Aufgaben“, Tagesziel „Übungen“. Wertungsänderungen nur aus bestätigten Serverantworten zeigen.
- Lob nach dem Lösen steht unter dem Brett, nie als Sprechblase über der Stellung (`coFly(...,{noText:1})`).
- Kalenderfelder wählen nur. Details öffnet das beschriftete Datum, große Tasten wechseln den Tag.
- Trainerfragen dürfen keinen falschen Schachinhalt behaupten: Einzahl und Null haben eigene Sätze, Fragen zu Schach nur bei Schach.

### Verbindliche Regeln am Brett (Layout)

- Unter 700 px unverändert. 700–959 px eine Spalte (`body.brett1`), ab 960 px zwei Spalten (`body.brett2`), sofern Brett ≥ 384 und rechts ≥ 344 passen. Die Kopfzeile `.top` bleibt in allen Modi gleich.
- Zwei Spalten: links Brett und Zugnavigation, rechts `#bside` mit `#ocard`, Aktionen, Spielzeilen und Rückmeldungen, darunter `#info`. `91-brettlayout.js` verschiebt dieselben Knoten (keine Kopien) und stellt die Reihenfolge unter 960 px wieder her.
- Brettkante `--bk` = 8 × floor(min(640, W, H − Y − U − 24) / 8), mindestens 384. Gemessen nur bei Ansichts-, Modus-, Größen- oder Zoomwechsel, nie beim Zug, Uhrtick oder Tipp. Danach `redrawAll` für Berührung und Ziehen.
- Die Analyse (`#zen`) nutzt weiter ihren eigenen Aufbau.

### Brett per Tastatur

- Jedes Brett aus `cgRender` hat einen Tabstopp (`cgKbd`). Pfeile bewegen den Cursor `.cgkbc` passend zur Drehung, Eingabe/Leertaste wirken wie ein Tipp, Escape hebt die Auswahl auf. Eine Live-Region liest Feld, Figur, Auswahl und Zugrecht vor. Tastenereignisse am Brett gehen nicht an die Zugnavigation weiter.
- `92-zugang.js` sagt jeden Zug an, solange das Brett den Fokus hat, und liest neue Texte aus `#otext` und `#msg` vor (`#ansage`). Verschwindet ein gedrückter Knopf mit seiner Seite, setzt `fokusHalten` den Fokus auf denselben Knopf der neuen Seite, sonst aufs Brett oder auf die Überschrift.
- Ein Gesicht mit `data-cp` öffnet überall das Profil. `92-zugang.js` macht es zum Knopf mit Namen, außer es steckt schon in einem.
- Rote Pfeile sind gepunktet, grüne durchgezogen, der Plan ist gestrichelt. Farbe allein trägt nie die Bedeutung.
- `tests/zugang.cjs` prüft in jeder Ansicht die Namen für Vorleser, den Kontrast (4,5 : 1, große Schrift 3 : 1) und ob alles Tippbare auch mit der Tastatur geht.

### Verbindliche Regeln für Heute

- **Ein nächster Schritt** (`tdKopfHTML`, seit 1.95.2): Der Kopf nennt die nächste offene Übung mit Dauer und trägt den einzigen goldenen Knopf (`#tdLos`). Ist das Training geschafft, wechselt er zur obersten Karte und tut dasselbe wie ihre erste kleine Kachel (`tdWeiter`). Geprüft in `tests/fuehrung-browser.cjs`.
- **Karte für Karte** (Wunsch von René, 27.12.2026): Was erledigt ist, verschwindet sofort, auch einzelne Aufgaben des Trainings. Erledigt für heute heißt: Training fertig, Tagesrätsel versucht (nur der erste Versuch zählt), Episode gelöst, eine Szene der Reise geschafft, eine Partie für das Wochenziel gespielt, beim Freund gezogen. Ein Kalendertag bleibt am letzten Tag stehen, bis er ganz gelöst ist. Angefangene Partien und offene Einladungen bleiben, bis sie gespielt oder vergeben sind. Eigene verschickte Rätsel sind keine Aufgabe.
- **Alles erledigt** (`tdEnde`, `#tdAlles`): Ist keine Karte mehr da, steht auf der leeren Seite groß und blass das Zeichen der App mit einem Haken, darunter nur „Alles erledigt“. Es erscheint erst, wenn der Server geantwortet hat (`TDL.da`).
- **Hinter der Flamme** (`tdStreakHTML`) bleiben die Seiten der verschwundenen Karten erreichbar: Rangliste, Wochenziel, Episode, verschickte Rätsel.
- **Keine Knöpfe auf den Karten von „Heute“** (Entscheidung von René, 26.12.2026). Jede Meldung ist gleich gebaut (`tdRowHTML`): Gesicht, wer spricht, Titel, eine Angabe und ein Satz.
- **Handy, bis 850 px: ein Feed** (Entscheidung von René, 26.12.2026, `tdFeedPaint`). Jede Meldung ist eine eigene weiße Karte mit wenig Abstand. **Alle Karten sind gleich hoch und gleich gebaut:** Gesicht, daneben: wer und rechts wann (oder eine Angabe), Titel, ein Satz in höchstens zwei Zeilen. Langes wird gekürzt. Die kleinen Kacheln sind genauso hoch wie die Karten, deshalb springt beim Öffnen nichts (Wunsch von René, 26.12.2026). Keine Gruppenüberschriften. Auf einem Handy mit 390 px sind mindestens fünf Meldungen ohne Blättern zu sehen. Die Begrüßung behält ihre volle Höhe.
- **Das Neueste steht oben** (`tdRang`): erst was gerade passiert ist, neueste zuerst (Zug eines Freundes, Rätsel von Freunden, Neues), dann was heute dran ist (Training, Tagesrätsel, Kalendertag, Episode), dann was Zeit hat (angefangene Partie, Wochenziel, Reise). **Herausforderungen kommen zuletzt** (Entscheidung von René, 27.12.2026): erst Einladungen und Revanchen, ganz am Ende die Weltmeister. Am Rechner gilt dieselbe Reihenfolge der Gruppen. Zeiten nur, wo es eine echte gibt (`tdAgo`).
- Am rechten Rand sitzt ein kleiner Pfeil (`.tdMore`). Er oder Wischen holt die kleine Kachel, und die startet (`#tdgo` beim Training). Sie bleibt immer eine Kachel: Bild oben, darunter Befehl und Angabe, hochkant wie die Karten auf den anderen Seiten, nie breiter als hoch und nie ein Streifen. Geschlossen sieht man nichts von ihr. Noch ein Tipp schiebt sie wieder weg. Ein Tipp auf die Karte tut dasselbe wie der Pfeil. Der Fokus landet auf dem Pfeil, solange die Kachel verdeckt ist (`tdStart`).
- **Rechner, ab 851 px:** dieselben Meldungen als Bildkachel, die Befehle stehen offen daneben, der erste in Akzentfarbe. Diese Ansicht erscheint nie am Handy. Nur die Darstellung unterscheidet sich, der Inhalt ist derselbe.
- Die übrigen offenen Aufgaben des Tages folgen als weitere Kacheln.
- Daneben die Restdauer (`tdMinsLeft`): Summe der offenen `min`, angefangene Taktik anteilig nach `target`/`solved`, einmal aufgerundet. Bei unbekannter Dauer keine Schätzung, nach Abschluss keine Dauer.
- „Deine Reise“ hat zwei Befehle: zur Geschichte, die dran ist, und zur Karte (`#tdreise`). Nach dem Finale nur die Karte, ohne Kapitelnummer.
- Vier Gruppen in fester Reihenfolge (`40b-heute-liste.js`): **Dein Training**, **Wartet auf dich** (angefangene Partie, Freunde am Zug, Einladungen, Rätsel von Freunden, Revanche), **Nur für kurze Zeit** (Tagesrätsel, Narrenkalender, Episode, Wochenziel), **Deine Reise**. Leere Gruppen entfallen. Jeder Eintrag steht nur einmal, Freischaltungen gelten weiter.
- Trainieren, Spielen, Reise und Profil behalten ihre Reihen mit Vorschaukarten (`.tdShelf`, `tdCard`): Bild, Titel, eine Angabe, die zählt. Bis zu drei Karten stehen nebeneinander (`tdFew`), erst ab vier wird gewischt. **Alle Kacheln sind auf allen Seiten gleich breit und gleich hoch, egal ob Foto, Brett oder Zeichen:** bis 630 px genau ein Drittel der Reihe, darüber 148 px. **Höchstens zwei Zeilen Text** (Wunsch von René, 26.12.2026): eine Zeile Titel und eine Zeile Angabe. Braucht der Titel beide Zeilen, entfällt die Angabe. Zu lange Texte bekommen eine Kurzfassung (`tk` für den Titel, `k` für die Angabe, Texte `kz.*`, auf Deutsch höchstens etwa 16 Zeichen), der volle Text steht auf der Seite dahinter. Titel von Geschichten enden nach zwei Zeilen mit „…“, deshalb kurz halten. Unter 375 px stehen zwei Kacheln in der Reihe. Den Zusatz in Klammern lässt die Kachel weg (`tdKurz`). `tests/kacheln-browser.cjs` misst Größe und Zeilen jeder Kachel. Wischen mit dem Finger, Ziehen mit der Maus, Pfeilknöpfe für alle, die nicht ziehen können. Ziehen löst nie einen Klick aus. Das Wichtigste einer Seite steht immer fest über den Reihen.
- Das Bild ist echt: die aktuelle Stellung, die Figur oder die Szene. Kein Füllbild. Übungen zeigen eine Stellung, die dort vorkommt (`artSkill`, `artTheme`, `artCard`, `artRule`), verschlossene Kapitel ihre Szene im Dunkeln. Ist etwas fällig, steht statt des Bildes die Anzahl. Ein bloßes Zeichen bekommen nur Knöpfe (Suchen, Hinzufügen), Plattformen und Werte, die es noch nicht gibt. Das Tagesrätsel zeigt vor dem ersten Versuch keine Stellung, weil in der Rangliste die Zeit zählt. Porträts auf Karten sind nur Bild und öffnen kein Profil.
- Gibt es mehr zu lesen (Rangliste, Rätsel von Freunden, Wochenziel, Revanche), öffnet die Kachel eine ganze Seite (`#tdZoom`) mit höchstens einer Hauptaktion. Zurück, Escape und der Reiter „Heute“ führen zur selben Kachel zurück. Ohne Bewegung bei reduzierter Animation.
- Unveränderte Meldungen werden beim Nachladen nicht neu gezeichnet, sonst geht ein Tipp verloren. Das gilt auch, wenn im Feed oben etwas dazukommt.
- Tagesziel und Serien klappen unter der Begrüßung auf. „Neu für dich“ ist eine Meldung wie alle anderen, ganz oben, unterwegs sagt nur ein kurzer Hinweis Bescheid.
- Nachgeladene Daten zeichnen nur die Listen neu. Ohne Server oder bei einem Fehler bleibt die Seite bedienbar. Prüfung: `tests/heute-browser.cjs`.

### Neues ohne App-Update

- Eine Karte „Neu für dich“ auf „Heute“ (`tdFresh`, `40b-heute-liste.js`), höchstens eine zugleich, nach den Freischaltungen der Stufen. Weggetippt kommt sie auf keinem Gerät wieder (`HJ.s.news`). Ganz Neue sehen sie nicht, nach 30 Tagen verschwindet sie.
- Geschichten: erst „gibt es“, mit dem Weg zum Laden in der Verwaltung und nur für Administratoren, nach dem Laden für alle „ist da“. Dazu die Glocke, aber nur mit eingeschalteten Hinweisen zu neuen Abenteuern. Berichtigungen kommen ohne Meldung.
- Rätsel: nur die Karte, keine Glocke. Prüfung: `tests/neuigkeiten-browser.cjs`, `tests/puzzle_pack.php`.

### Einstellungsseiten der Nextcloud

- Persönlich, in dieser Reihenfolge: Training, Darstellung, Töne und Stimmen, Reise und Geschichten, Spielkonten und Partien, Benachrichtigungen, Was andere sehen, Hilfe und Fragen (erst häufige Fragen, dann eigene Frage), Protokoll und Zurücksetzen. Nichts steht ohne Überschrift, Unwiderrufliches ganz unten.
- Verwaltung: erst alles, was „Speichern und prüfen“ speichert (Engine mit Großmeisterpartien, Partien auswerten, KI-Trainer), dann der Knopf, darunter Stimmen, „Rätsel, Geschichten und WM-Partien“ und Übersetzungen. Technisches steht zugeklappt unter „Feineinstellungen“.
- `tests/gliederung.test.cjs` legt fest, welches Feld in welche Gruppe gehört. Ein neues Feld dort eintragen.

### Fenster

- Ein Fenster gibt es nur, wenn man etwas **auswählt, bestätigt oder verschickt** und danach genau dort weitermacht. Lesen, Üben und Bearbeiten gehört auf eine Seite, Zusatzinformationen klappen auf oder wachsen aus ihrer Karte.
- Es gibt genau drei Fenster. `WINDOWS` in `tests/design_test.py` nennt sie, jedes weitere lässt die Prüfung scheitern. Auch einfache Rückfragen des Browsers (`confirm`, `alert`, `prompt`) sind verboten.
  1. **Person wählen** (`personBox`): Gegner, Trainer und Spielersuche.
  2. **Bestätigen** (`askBox`): Aufgeben, Löschen, Partie ersetzen, Fortschritt zurücksetzen, Freigaben. Der Fokus steht immer auf „Abbrechen“, nicht Umkehrbares ist rot. Läuft noch eine Partie, heißen die Knöpfe „Zur Partie“ und „Neue Partie“, das Kreuz schließt ohne Folgen. Scheitert die Aufgabe, bleibt das Fenster mit einem Hinweis offen.
  3. **Woher kommst du?** (`welOpen`, `31a-willkommen.js`, Entscheidung von René): einmal beim ersten Öffnen, vor dem Prolog. Lichess, Chess.com, „Duolingo oder woanders“, „Ich fange neu an“. Kein Konto ist vorgewählt. Schließen heißt „neu anfangen“. Fehlt eine Wertung oder lassen sich Partien nicht holen, geht es trotzdem weiter. Prüfung: `tests/willkommen-browser.cjs`.
- **Kein Zwischenfenster vor dem Spielen und kein Menü für Werkzeuge** (René, 27.12.2026): Farbe und Bedenkzeit sind Kreise auf der Karte des Gegners, jede Partie beginnt sofort damit. Beim Herausfordern steht der Farbkreis direkt neben dem Knopf, verschickt wird erst mit „Herausfordern“. Zum elektronischen Brett und zum Export gibt es keine eigene Seite, alles davon sind Kreise.
- Alle schließen mit Escape, Kreuz und Tippen daneben. Der Fokus bleibt darin und kehrt danach zum Auslöser zurück. Prüfung: `tests/fenster-browser.cjs`.

- **Seite mit Rückweg** (`hjPage`, `pgBind` in `33b-seite.js`) ersetzt das Fenster: Navigation bleibt, die Ansicht darunter bleibt unverändert stehen, Seiten lassen sich stapeln. Zurück und Escape führen eine Stufe zurück, mit Fokus und Scrollstand. Ein Bereichswechsel schließt alle. Ein offenes Auswahlfenster wartet so lange unsichtbar. Liegt sie über der Partieanalyse, gehören Escape und Pfeile der Seite allein. Auch das Protokoll (`logOpen`) und die Einstellungen der eigenständigen Version (`hjSettings`) sind Seiten. Prüfung: `tests/einstellungen-browser.cjs`.

- **Teilen** (`tlOpen` in `71i-teilen.js`, seit 1.95.16) ist überall dasselbe Feld am Brett, erreichbar über „Mehr“: als Rätsel schicken, Stellung (FEN), Partie (PGN). „Weitergeben“ öffnet das Teilen-Menü des Geräts und fehlt, wo es keines gibt. Solange die Aufgabe offen ist, enthält alles nur die Stellung. Namen und Notizen kommen nur mit, wenn man es ankreuzt. Prüfung: `tests/teilen-browser.cjs`.
- **Feld am Brett** (`bdPanel` in `33c-brettfeld.js`) für Tipp, Chat, Notiz, Plan wählen, KI-Erklärung, Meldung zu einer Erklärung (`lpInbox`) und Fehlermeldung. Es steht unter der Werkzeugzeile, am Desktop neben dem Brett, und liegt nie auf dem Brett. Immer nur eines ist offen. Schließen: dasselbe Werkzeug, Escape, Kreuz, neue Aufgabe oder anderer Bereich. Gehört der Inhalt zu einer Stellung (`watch`), schließt ihn auch der nächste Zug. Eine Notiz wird bei jedem Schließen gesichert.
- **Umwandlung** (`bdPromo`, auf Wunsch von René): vier Figuren auf dem Brett, beginnend am Zielfeld, ohne Vorauswahl und ohne Empfehlung. Gilt für jede Übung, Endspiele, Studien, Großmeisterpartien und Partien gegen Freunde (`extSel`). In Partien gegen Bots hält weiterhin die Lehrperson die Figuren hin (`coPromo`). Nirgends wird ungefragt eine Dame gesetzt, außer im Prolog. Prüfung: `tests/brett-browser.cjs`.

### Verbindliche Regeln für Stärken und Fortschritte

- Kurven ab zwei Punkten. Jede Reihe nennt Datenbasis und Zeitraum (`dev.games`, `dev.weeks`, `dev.days`, `tvRange`).
- „Aus deinen Partien“ nutzt dieselbe Stichprobe wie der Tagesplan (`ST_LEARNING.gameSample`, `tacticFocus`). Unter drei Partien nur `dev.minimum`. Aussage nur mit `motif` aus `tacticFocus`, n betroffene von m berücksichtigten Partien.
- Planverweis nur, wenn der heutige Plan (`ot-today`, nur gelesen) eine offene Taktikaufgabe mit gleichem Thema, Motiv, Zahlen und Stichprobe (`ids`, `from`, `to`) hat. Widersprüchliche Zahlen blenden die Beobachtung aus. Der Profilbesuch erzeugt oder ändert den Plan nie.

### Profil nach Fähigkeiten und Partiefehler ab 1.70.0

- Die Karte „Verlauf“ zeigt unter Woche und Kurven „Meine Stärken“, „Fortschritte“ und „Übungsbedarf“ zum Aufklappen (`tvDevelopment`). Teile ohne Inhalt entfallen, der erste ist offen. Geübt wird hier nicht: Der nächste Schritt aus einer eigenen Partie steht auf „Heute“ oder „Trainieren“ (René, 27.12.2026). Unter Stärken stehen selbstständige Nachweise. Fortschritte zeigen die erste selbstständige Lösung je Motiv, datierte Übertragung und separat Übungen mit Hilfe. Jede Aussage nennt Nachweis, Stichprobe und Zeitraum (`prof.proof`, `prof.practised`, `dev.*`, `chain.source`).
- Unter drei analysierten Partien erklärt `dev.missing`, wie viele noch fehlen. Mit ausreichenden Daten ohne Muster nennt `dev.clear` den Zeitraum. Profilwert und Verlauf werden nur aus derselben Quelle und demselben Stichtag verglichen (Anteil des Schachtrainers = letzter Wert in `HJ.s.eloH`). Die Elo im Profilkopf ist der Mittelwert aller Quellen mit Wertung (`hjEloShown`, `ELO_QUELLEN`, René, 26.12.2026): jede zählt gleich, je Plattform Schnellschach, sonst Blitz, ab zehn Partien. Bei mehreren Quellen steht darunter, woraus sie besteht.
- Partiefehler-Kette (`HJ.s.chain`): eine eigene, legal rekonstruierte Fehlentscheidung (`chainCheck`: Stellung, gegnerischer Zug, eigene Farbe am Zug, Original- und Analysezug verschieden und legal) aus der Stichprobe des Tagesplans (`chainPick` über `gameSample`/`tacticFocus`). Schritte: Originalstellung, neue Vergleichsstellung derselben Fehlerart (`OPEN` `o-save`/`o-mate`/`o-defend` in eigener Farbe), Wiederholung frühestens zwei Kalendertage später, nach Hilfe am nächsten Tag erneut, Anwendung in einer weiteren Partie.
- Doppelte Importe zählen nicht: gleiche Stellung, gleicher Gegnerzug und gleicher eigener Zug ergeben dieselbe Kette (`chainSig`); die Quellpartie und Partien mit demselben Zeitpunkt sind keine weitere Partie. Höchstens eine offene Kette je Motiv. Wartende Motive bleiben unter „Fortschritte“ sichtbar.
- Anwendung nur aus Partien nach dem Lösen der Originalstellung, mit Farbe und Analyse. `summary.occ` zählt je Fehlerart Gelegenheiten und genutzte Gelegenheiten in sicher bewerteten eigenen Zügen (Regelprüfung ohne Engine-Tiefe, `chainOcc`). „Keine Gelegenheit“ (`chain.app.none`) steht getrennt von genutzt und verpasst. Partien ohne passende Analyse werden nur gezählt (`chain.app.raw`), nie bewertet.
- Die Kette läuft als offene Aufgabe am Hauptbrett ohne Motiv vor dem ersten Zug. Nur der Analysezug gilt sicher als gut, der eigene Partiezug als Fehler; andere Züge nur bei Matt oder zugelassenem Matt bewertet, sonst ohne Wertung. Rückweg ins Profil. Ein Abbruch speichert nichts. Keine Einträge in `HJ.s.study.mixed`.

### Zugbewertung und Lernweg ab 1.71.0

- Bewertung und Hilfe nutzen dieselbe Entscheidung je Aufgabentyp (`openDecide`: offene Aufgaben `openJudge`, Partieketten `chainJudge`). Erna führt nur einen Zug vor, den die Aufgabe als gut wertet; bei Partieketten zuerst den belegten Analysezug. Ohne sicher gute Lösung gibt es nur die Denkfrage, keine erfundene Empfehlung. Theo darf einen falschen Kandidaten als Auswahl neben einen guten stellen.
- „Fehler“ nur mit sicherem Nachweis: zugelassenes Matt in einem Zug, verpasstes vorhandenes Matt in einem Zug oder Materialverlust nach vollständigem Schlagabtausch auf dem Feld (`openSee`, legale Züge, Fesselungen eingeschlossen). Schach, Umwandlung, Bauernvorstoß ab der sechsten Reihe, eigenes Matt, eigenes Schach oder ein Rückgewinn nach dem Schlag (`openBack`) machen den Fall unklar. Erzwungenes Matt in zwei (`openMate2`) gilt auch bei Materialopfer als gut. Unklare Züge zählen weder als Fehler noch als Versuch mit Hilfe.
- Eine Gegenantwort erscheint nur, wenn sie belegt ist (Schlag mit Materialgewinn oder Matt), nie ein beliebiger legaler Zug. Keine Zugberatung außerhalb der Lernaufgaben (`openHelp` nur in `view==='study'`).
- Partiekette: Anwendung zählt erst nach der selbstständigen Wiederholung (`chainFrom`), frühere Beobachtungen bleiben getrennt sichtbar (`item.apps`, `chain.app.early`). Für den Nachweis zählen mindestens drei Gelegenheiten mit mindestens zwei Dritteln Erfolgen insgesamt und Treffern in zwei verschiedenen Partien. Eine Partie ohne Treffer bei vorhandener Gelegenheit oder eine zu geringe Quote ab drei Chancen führt zu „erneut üben“. Danach zählen neue Partien. Ein abgeschlossener Nachweis bleibt als datierter Meilenstein erhalten. Eine ausstehende Partie oder spätere Wiederholung darf andere Motive nicht blockieren. Begonnene Vergleiche und fällige Wiederholungen haben Vorrang. Selbstkorrektur ohne Tipp separat ausweisen. Bei alten uneindeutigen Einträgen keine Hilfe unterstellen. `item.app` bleibt die erste Beobachtung wie in 1.70.0.
- Tagesplan: Gesamtrestzeit (`tdMinsLeft`) an der Gruppe „Dein Training“, Einzelzeit (`tdTaskMin`) an jeder Aufgabe. Unbekannte Zeiten entfallen.

### Offene Stellungen und Denkroutine ab 1.72.0

- Mindestens zehn eigenständige offene Stellungen je Motiv (Matt setzen, Matt verhindern, Figur retten, Material gewinnen, Abtausch, Entwicklung, Königssicherheit), je Motiv mindestens vier mit Weiß und vier mit Schwarz am Zug. Farbspiegelungen, andere Zugnummern und Wiederholungen zählen nicht. Bestehende IDs (`o-…-w/-b`) und Ergebnisse bleiben.
- Neue Stellungen entstehen nur mit `node tools/offene-stellungen.cjs` (deterministisch) in `src/app/52b-offen-daten.js` aus geprüften Puzzles und Eröffnungslinien. Jede trägt Ziel, akzeptierte Lösungen (`ok` = `openSplit().good`), plausible Fehlentscheidung (`wrong`, Schlag oder Schach, bei Strategie auch ein nachweislich verlierender Zug), belegte Antwort (`reply`), Stufe und Quelle. Entwicklung: nur Leichtfiguren von der Grundreihe, nicht an den Rand, ohne Materialverlust. Königssicherheit: sichere Rochade.
- Gesperrte Prüfstellungen (`data/praxistest-gesperrt.json`) kommen nie ins Training. `tests/open-report.cjs` zählt, meldet Dubletten (auch gespiegelt), prüft Varianten und simuliert 30 Tage.
- Auswahl (`openRound`): drei verschiedene Motive, Farben im Wechsel. Zuerst unbekannte Stellungen (niedrigste Stufe), im dritten Feld bewusst eine fällige Wiederholung (`openWhy = 'due'`: erste Entscheidung falsch, unklar oder mit Hilfe, frühestens zwei Tage später, bis zur Lösung ohne Hilfe). Keine Stellung aus der letzten Runde oder von heute, solange Alternativen da sind.
- Denkroutine: 1 Was hat sich durch den letzten Zug verändert? · 2 Was droht mir? · 3 Was kann ich gewinnen? · 4 Wie könnte mein Gegner antworten? · 5 Ist mein Zug danach sicher? Je Situation genau eine Frage (`thinkStep`, angezeigt als „Denkroutine · Schritt n von 5“). Schach und Matt zuerst, ohne bekannten letzten Zug kein Schritt 1. Schwerpunkte: Gustav 1, Theo 3, Fridolin 4 (immer Sie-Form, `think.q*.sie`), Erna und Irina 5. Die Regeln aus 1.66.0 (Zurücktreten nach fünf Stellungen, erneute Hilfe) bleiben.

### Kapitelabschluss ab 1.70.0

- Abgeschlossene Kapitel nennen auf ihrer Seite unter dem Titel knapp „Selbst gelöst“ und „Geübt mit Hilfe“ (`hjChapterSkills`), getrennt nach Einzelnachweis: Nachweise mit `help` (`HJ.s.proofs`), sonst `HJ.s.stepHelp` (Partie ohne Trainerhilfe, Eröffnungslinie ohne Fehler). Ältere Spielstände ohne Einzelnachweis werden als solche benannt, freigeschaltete oder übersprungene Schritte belegen nichts. Keine Medaillenleiste, keine zweite Liste der Nebenabenteuer.

### Lernziele und Nachweise ab 1.73.0

- Heute entscheidet `tdFocusInfo` anhand der Aufgabendaten, ob der Mentor die Übung bereits nennt. Nur bei fehlender Nennung erscheint die zusätzliche Zeile. Keine Suche in übersetzten Sätzen.
- Das Profil zeigt „Das kannst du schon“ nur über selbstständigen Nachweisen, „Das hast du geübt“ über unterstützten Übungen. Ohne Nachweis bleibt die Überschrift neutral. Zeitraum, Stichprobe und Verweisregeln bleiben erhalten.
- Die Kapitelseite erzählt in kurzen Sätzen von belegten Schritten. Bei mehreren Taktikmotiven die Hilfe für jedes Motiv getrennt auswerten. Übernommene Spielstände ohne Angaben, übersprungene Aufgaben und reine Freischaltungen liefern keine eigenständige Leistung.

### Der erste Besuch und der Prolog

- **Wer neu ist, landet zuerst bei Gustav**, nicht auf einer Übersicht (`startCheck`). Drei Szenen auf „Heute“: der Brief, der erste Zug, das Angebot der Lernprobe. „Los geht’s“ startet sie direkt, „Später“ und „Überspringen“ führen auf „Heute“.
- **Neu ist nur, wer nirgends eine Spur hat:** keine Reise, keine Partie, kein Trainingstag, keine Karte. Entschieden wird erst, wenn der Server den Spielstand geliefert hat. Antwortet er nicht, kommt der Prolog nicht. Links zu Partien und Nachbesprechungen haben Vorrang.
- **Nach der Probe** öffnet sich „Heute“ mit der letzten Szene: Ergebnis, „Kapitel 1 beginnen“ und „Zum Tagesplan“. Bei höchstens einer richtigen Stellung steht dort keine Zahl, sondern dass der Trainer ganz vorn anfängt.
- **Der erste Tag endet nicht mit der Probe.** Danach steht das erste Kapitel im Plan, unabhängig von der Lernzeit.
- `HJ.s.pro0` heißt: Anfang gesehen, Schluss offen. `HJ.s.pro`: fertig oder übersprungen. Beide gelten auf allen Geräten. Wer nach dem Anfang zuerst in die Reise geht, sieht dort nur die letzte Szene. Wer als Neuer sofort die Reise antippt, bekommt denselben kurzen Anfang dort.
- Rundgang und Spielkonten gehören nicht zum ersten Besuch. Sie bleiben im vollständigen Prolog (Reisetagebuch) und für alle, die schon trainiert haben und die Reise zum ersten Mal öffnen.
- Das Profil ist von Anfang an offen. Aktionstage erscheinen ab der ersten Partie.
- Der Rundgangshinweis wählt die Seite mit Platz (über der unteren Navigation, auf dem Desktop unter der oberen), wird auf den sichtbaren Viewport begrenzt und bei Größenänderung neu gesetzt. Bei Platzmangel scrollt nur der Text, „Weiter“ und „Überspringen“ bleiben sichtbar.
- Der erklärte Knopf trägt im Rundgang einen hellen Rahmen (`--light`) mit Schein, ein Pfeil am Hinweis zeigt auf ihn, am Rechner rückt der Hinweis mit. Abdunkeln allein genügt nicht: Im dunklen Modus war der Unterschied unsichtbar. `tests/rundgang-browser.cjs` misst den Kontrast an echten Bildpunkten, hell und dunkel.
- Prolog-Karten und Rundgang sind benannte modale Dialoge mit Anfangsfokus, Tab-Falle und inertem Hintergrund (`hjProTrap`). Escape = Überspringen. Nach dem Schließen ist nichts mehr inert, der Fokus steht auf der Kapitelüberschrift.

### Verlässliche Angaben

- Restzeit nur über `tdMinsLeft`/`tdTaskLeft`, auf Heute und im Plan identisch. Teilzeiten erst bei der Anzeige runden, gespeicherte Werte nie überschreiben.
- Analysebrett ab 700 px über `body.zen1`/`body.zen2` (nur CSS-Raster, keine verschobenen Knoten): Aufgabe, ganze Stellung und nächste Aktion im ersten Ausschnitt. `--zk` wie `--bk` berechnet.
- Nach dem Lösen weder Sprechblase noch Porträt über der Stellung; die Reaktion steht im Ergebnisfeld. Lehrsätze nur für sicher geprüfte Muster an der tatsächlichen Endstellung (`pMateLesson`).
- Zustands- und Rollentexte auf Bildern liegen auf einem verlässlichen dunklen Verlauf (mindestens 4,5:1). Bedienbare Segmente in `--ink`, Auswahl zusätzlich mit Kontur; `#sw` setzt `aria-current="page"` synchron zur Klasse `on`.
- Taktik-Wertung ohne Statistik vor dem ersten gewerteten Versuch.

### Orientierung (1.64.0)

- Belegter Grund (`tdReason`): Der Mentor nennt für die erste offene Aufgabe nur, was gespeichert ist – Datum der Lernprobe, letzter Übungstag einer Eröffnung (gleiche Farbe), Endspiel mit Hilfe oder noch ungelöst, Datum der laufenden Partie. „Gestern“ nur, wenn der lokale Tag genau gestern ist. Ohne Daten bleibt der Text neutral. Heute und Trainieren zeigen denselben Grund und starten dieselbe gespeicherte Aufgabe.
- Lernprobe ab zwei Spalten (`body.brett2`): rechts Mentor (`#studyco`), Frage, Hilfe, Aktion und Rückmeldung als eine Gruppe; leere Zeilen ausgeblendet. Darunter bleibt die bisherige Anordnung.
- Spielen: Zum gewählten Gegner die eigene Bilanz aus gespeicherten Ergebnissen, sonst der Vergleich mit der eigenen Wertung (ab 10 gewerteten Partien), sonst nichts. Keine Aussage über Spielstil. Eine laufende Partie hat Vorrang.
- Minispiele: Jede Station hat eine Figurenzeile (`line`) aus der Story-Bibel. Auf schmalen Kacheln erscheint sie in der Detailansicht, sonst auf der Kachel. Der Standardgegner sagt sie beim Start. Der Schatten schweigt; seine Zeile ist Erzählung, kein Zitat.

### Trainerrollen

- Die gewählte Lehrperson bestimmt die Aufgabenmenge und den Denkanstoß im Tagesplan. Ohne gespeicherte Wahl übernimmt der Kapitelmentor. Heute und Profil benennen bei unterschiedlichen Personen beide Rollen. Ein Kapitelwechsel lässt die persönliche Wahl und die Einstellung für Hilfen unangetastet.
- Am Brett steht die aktuelle Handlung vor den Eröffnungsplänen. Die Eröffnungen öffnet ein Kreis, den Hintergrund ein Aufklapper. Die Zahl der Aufgaben bleibt sichtbar. Die fünf Denkfragen erscheinen mit dem aktiven Schritt erst auf Wunsch.
- Beim Rückblick gilt der gespeicherte Ausgang der Station. Übersprungene Schritte erhalten keine Siegesgeschichte. Ein früherer Sieg über einen Rivalen sagt nichts über das Ergebnis der letzten Begegnung aus.

- Im Taktiktraining stellt der aktive Trainer eine kurze Leitfrage. Missionshinweise und „Deine Fehler“ behalten ihren eigenen Einstieg. Gustav nennt die Ziellinie, Erna stellt eine Leitfrage, Theo unterscheidet Schach, Schlagzug und ruhigen Zug. Fridolin siezt und nennt die Zahl der legalen Züge mit der gesuchten Figur. Irina nennt die Zahl der legalen Antworten. Alle Hinweise beziehen sich auf die hinterlegte Variante.
- Nach dem Denkanstoß führt „Figur zeigen“ zur Markierung, erst „Lösung“ spielt die Variante vor. Ohne Trainer direkt markieren. Jede neue eigene Stellung beginnt ohne Hinweis. Bereits genutzte Hilfe zählt für die ganze Aufgabe. Keine Hilfe während einer ausstehenden Antwort. Die Sprechblase am Hauptbrett muss den ganzen Hinweis zeigen.

### Verbindliche Regeln für Spielen

- Botpartien zeigen unter dem Brett eine einzelne Zeile mit Symbolen, übersetzten zugänglichen Namen und mindestens 44 px großen Zielen (`--tap`). Die Fahne öffnet eine Rückfrage mit Fokus auf Abbrechen.
- Der reguläre Einstieg öffnet die Spielauswahl ohne Brett und ohne Brettaktionen (`body.spsel`). Keine Reiter: Bis zu fünf Reihen stehen untereinander. Freischaltungen bleiben wirksam. Die Kopfzeile `.top` mit `#sw` und Platz für den Fokusknopf bleibt in jeder Ansicht gleich groß und gleich positioniert.
- Die erste `.gcard` (`#scur`) bietet bei gültigem Botstand „Partie fortsetzen“, sonst sofort eine freie Partie gegen den sichtbar benannten Gegner (`spFrei`). Direkt darunter stehen drei Knöpfe mit Wort: Gegner, Farbe, Zeit (`.spW`, René, 29.12.2026). Farbe und Zeit schalten weiter, „Gegner“ öffnet die Gegnerseite. Je Gruppe höchstens eine `.btn.pri`. Bei 390 px bleibt die wichtigste verfügbare Aktion ohne Scrollen erreichbar.
- **Eine Gegnerseite für alle Wege** (`spSetup`, Seite `#spsetup`, René, 29.12.2026): Reiter Reise, Spezial und Freunde, zwei Karten nebeneinander mit Bild, Name und Stärke. Verschlossene stehen dunkel am Ende und nennen nur „Kapitel N“. Alle Wege öffnen dieselbe Seite: der Knopf „Gegner“ und die Kachel „Alle Bots“ auf „Spielen“, „Freund herausfordern“, „Trainieren“, der Kreis „Gegner wechseln“ und „Neue Partie“ am Brett. Nur der Zweck ist verschieden (`SPV.zweck`): Karte öffnen, für die nächste Partie wählen oder gegen ihn üben. Zurück führt genau an die Stelle, von der man kam. Prüfung: `tests/gegnerwahl-browser.cjs`. Farbe und Bedenkzeit sind Kreise auf der Karte des Gegners (`prWahl`). `.tbox` und `.trow` für Listen, `.seg` für Auswahlen, `.hint` für Hilfen. Sichtbarer Fokus, mindestens `--tap` je Aktion, Auswahl mit `aria-pressed` kennzeichnen. Gesperrte Figuren mit Schloss und Freischaltziel zeigen. Keine Auswahl startet eine Partie ohne Startaktion.
- Nur Start, Fortsetzen oder Öffnen einer konkreten Partie aktiviert das vorhandene `#board`. Bestehende Modi verwenden, Erweiterungen über `EXTM` mit `extG`, `extTap` und `extCard`. Kein zweites Brett. Der Pfeil im Kopf (`#spback`, „Zur Spielauswahl“) bewahrt Partie, Reiter und Rückkehrposition. Vor einem tatsächlichen Verlust einer laufenden Partie mit `hjModal` bestätigen (`spGuard`).
- **Die Geschichte ist die erste Kachel** (René, 29.12.2026): Das nächste Duell (`spNext`, erstes offenes Duell ab der aktuellen Szene) steht vorn in der Reihe „Bots“, mit dem Bild der Szene und „Kapitel N“ in Gold. Es führt in die Reise, oder direkt ans Brett, wenn das Duell dran ist. Wer dort steht, erscheint in der Reihe nicht noch einmal.
- Startkarte: Das große Bild (`spHero`) nennt den Gegner der freien Partie. Die Partien gegen ihn stehen als Kreise im Bild, links neben dem Knopf (`reihe`, `spKreise`): die Lupe zu allen Partien, dann höchstens zwölf, die neueste zuerst. So bleibt der Kopf immer gleich hoch. Eine laufende Partie steht zusätzlich unter „Offene Partien“ (`resume`).
- Reisepartie: Ist ein Gegner in der Reise gerade dran (`spStep`, erst die Hauptgeschichte, dann Saison und Kalender), beginnt `spStart` die Partie der Geschichte, egal von wo (Entscheidung von René, 27.12.2026): Sätze des Gegners und des Trainers, Bedenkzeit der Szene, Wertung und Rückweg ins Kapitel. Die Karte des Gegners nennt „Reise“ vor Farbe und Zeit, aufgeklappt Kapitel und Szene, und bietet nur die Uhr der Geschichte an. Von „Heute“ kündigt das Startfenster eine Uhr an. Vorgaben und Lernpartien zählen nicht. Eine angenommene Revanche behält ihre höhere Stärke, der Sieg zählt dann für beides.
- Unter der Startkarte stehen bis zu fünf Reihen (`#spside`, `48b-spielreihen.js`):
  - **Offene Partien** (`#spOpen`, `spOpen`, René, 26.12.2026): jede laufende Partie gegen Leute aus der Nextcloud einzeln, auch mehrere gegen dieselbe Person, dazu Einladungen und die angefangene Botpartie. Das Bild ist die Stellung aus der eigenen Sicht. Reihenfolge: du bist am Zug, Botpartie, du wartest. Ohne offene Partie fehlt die Reihe.
  - **Bots** (`#spBots`): zuerst das nächste Duell der Geschichte, dann alle Rückkehrer („Möchte eine Revanche“), dann die zuletzt gespielten mit Ergebnis und Tag, dann weitere, Favoriten zuerst. Höchstens zehn, jeder einmal. Letzte Karte „Alle Bots“ mit Import und Archiv.
  - **Gegner** (`#spFriends`): echte Gegner aus Nextcloud, Lichess, Chess.com und importierten PGN (`spPeople`), die zuletzt gespielten vorn. Es öffnet sich die Seite der Person mit Bilanz und dem Weg zur Herausforderung. Laufende Partien stehen unter „Offene Partien“. Letzte Karte „Freund herausfordern“ (`spInvite`, Nextcloud). Sie steht von Anfang an da, unabhängig von der Reise, damit die Reihe nie fehlt (René, 26.12.2026).
  - **Minispiele** (`#spMini`, `spMinis`, René, 26.12.2026): dieselben Karten wie in der Reise, so weit sie dort offen sind. Hier geht es ohne die Geschichte direkt ans Brett, zurück führt der Weg zur selben Karte.
  - **Plattformen** (`#spPlat`): Turnier, Lichess, Chess.com, Nextcloud, eigene Links, E-Brett, am Ende die Pluskarte (Reihenfolge von René, 26.12.2026). Nextcloud führt zur selben Suche wie „Freund herausfordern“. Eine selbst gewählte Reihenfolge bleibt, die alte Vorgabe zählt nicht als gewählt. Reihenfolge und eigene Einträge liegen im Spielstand (`HJ.s.plat`) und gleichen sich zwischen Geräten ab. Ordnen mit der Maus durch Ziehen, mit dem Finger nach kurzem Halten, mit Alt und Pfeiltaste oder mit den Pfeilen auf der Seite der Pluskarte. Eigene Adressen nur mit https (`spUrl`), höchstens acht, Öffnen immer mit `noopener`.
- Ein Bot öffnet seine Charakterkarte. „Spielen“ startet dort sofort, mit der zuletzt gewählten Farbe und Bedenkzeit. Beides schalten zwei Kreise darunter weiter (`prWahl`), der Stand steht in einer Zeile (`#prStand`). Wer gerade eine Revanche anbietet, fragt vorher auf seiner Karte, eine laufende Partie wird nie ohne Rückfrage ersetzt. „Zur Übersicht“, „Zurück“ und der Rückweg vom Brett führen zur selben Karte zurück, mit Scrollstand der Seite und der Reihe. Prüfung: `tests/spielen-browser.cjs`.
- **Stern für Favoriten** (`.spStern`, René, 26.12.2026): bei „Bots“ und „Gegner“ ganz rechts in der Titelzeile, Umriss aus, ausgefüllt an. Jede Reihe filtert für sich und zeigt dann alle Favoriten ohne Höchstzahl. Ohne Favoriten steht dort, wie man einen anlegt. Merken geht auf der Seite jedes Gegners.
- Unveränderte Reihen bleiben beim Nachladen stehen. Ladefehler zeigen „Erneut versuchen“ statt einer leeren Liste.
- Rivalen und Revanchen stehen ausschließlich in der Reihe Bots. In „Alle Bots“ tragen alle offenen Rückkehrer den Zusatz „Möchte eine Revanche“. Beim Auswählen fragt die Figur auf ihrer Karte: „Annehmen“ steht genau dort, wo sonst „Spielen“ steht, darunter die neue Stärke. Ein eigenes Nein gibt es dort nicht, „Zurück“ heißt: heute nicht (René, 27.12.2026). Auf „Heute“ lässt „Zurück“ die Zeile stehen, „Jetzt nicht“ räumt sie weg. „Annehmen“ setzt sie dauerhaft 200 Elo höher auf die Bot-Liste. Ein Nein gilt bis zum nächsten Tag, „Herausforderung ansehen“ bleibt an der Figur. „Wieder mit normaler Stärke“ nimmt den Bonus zurück. Der Bonus einer laufenden Partie ändert sich nie (`rvb` im Spielstand). Partien der Geschichte bleiben ohne Bonus. Meldungen öffnen nur die Auswahl, nie die Herausforderung. Freunde verwaltet Nextcloud-Partien. Live enthält externe Plattformen, Fair Play und die verfügbare Turnierleitung. Bots → Spezial zeigt vor der Gegnerliste zwei neutrale Zeilen im Gegnerformat mit Kettenglied und Plus. Beide öffnen dieselben Werkzeuge wie die Gegner-Vorbereitung mit derselben Freischaltung. Speichern setzt den Fokus auf die neue Figur, ohne eine Partie zu starten. Partienimport bleibt im Profil.
- **Weltmeister nach der Geschichte** (`47b-herausforderung.js`): Wer dran ist, steht etwa einmal pro Woche in „Heute“ (`wcCard`), immer als Letzter in der Reihe Bots und in „Alle Bots“ unter Reise, hinter den freien Gegnern. „Annehmen“ öffnet seine Karte mit dem Fokus auf dem Start (`wcReady`). Die Sammlung ist eine Kachel im Profil und eine Seite (`#wcSet`): besiegt mit Haken, wer dran ist im hellen Bild, alle anderen dunkel mit Schloss. Ihr Gesicht ist ein Ausschnitt aus ihrem Bild. Regeln und Stärke: [weltmeister.md](weltmeister.md).
- Bei 390 px eine Inhaltsspalte, vollständige Texte, keine abgeschnittenen Knöpfe. Vorhandene Theme-, Schrift-, Abstands- und Rundungsvariablen nutzen. Keine festen Schriftgrößen, Hex-Farben oder Inline-Stile. `icon(name)` statt Emojis, ausgenommen vorhandene CHARS-Figurensymbole. Alle Texte, Zustände, Zeitangaben und zugänglichen Namen für die elf Projektsprachen über `T` oder `stT` pflegen.
- Ohne spielbaren Gegner zeigt die Liste eine kurze Erklärung (`.spempty`), bei der Reise mit einem Knopf dorthin, nie eine fremde Figur oder einen Start. Farbe und Zeit gelten für jeden Gegner, bis eine Partie beginnt (`SPV.w`). Der Revanchebonus gehört nur zum Gegner der Herausforderung (`HJ.s.riv`). Serverantworten setzen nichts zurück.
- Laufende Importe (`SP.bots` ohne `ready`) stehen in Spezial direkt unter den beiden Aktionen (`.sppend`, `data-spbot`): „Wartet auf Start“, „Wird erstellt“, „Wird erstellt · 65 %“ (nur mit Wert zwischen 0 und 100), „Import fehlgeschlagen“ mit Ursache als Text. `spBotsUpdate` aktualisiert dieselbe Zeile ohne Fokus-, Scroll- oder Auswahlverlust und sagt nur Statuswechsel an (`#splive`). Fertige Gegner erscheinen genau einmal als normale Zeile, ohne automatischen Start.
- **Live-Partie auf Lichess** (`70-lichess-partie.js`, Prüfung `tests/lichess-partie-browser.cjs`): Die Karte „Lichess“ öffnet die Seite `#lgw` mit Gegnersuche oder Herausforderung, Bedenkzeit und genau einer Hauptaktion. „Gewertet“ ist anfangs aus. Gesucht wird nur mit Schnellschach und klassischer Zeit, Blitz nur bei direkter Herausforderung, kein Bullet und kein Fernschach. Wer die Seite verlässt, sucht nicht weiter.
  - **Fair Play:** Solange die Partie läuft (`lgLive`), öffnet sich kein anderer Bereich. Neue Wege zum Brett oder zu einer Ansicht müssen über `setView`, `extEnter`, `setMode` oder `spSelEnter` gehen, dort sperrt `lgBlocks`. Keine Lehrperson, Tipps, Pfeile, Bewertung, Notizen oder Chat am Brett. Analyse erst nach dem Ende.
  - Gegner und Uhr stehen über dem Brett, du und deine Uhr darunter, beide ohne Rollen sichtbar. Die Uhr am Zug ist golden, unter 20 Sekunden umrandet. Maßgeblich ist immer die Zeit von Lichess.
  - Der eigene Zug erscheint sofort. Lehnt Lichess ihn ab, geht er zurück. Bricht die Verbindung ab, steht das da, Züge sind bis zur Rückkehr gesperrt. Nach dem Neuladen geht dieselbe Partie weiter.
- Gegner importieren hat ein gemeinsames Suchfeld ohne Plattformwahl. Erst Enter oder „Suchen“ fragt die Anbieter ab, nie das Tippen. Treffer stehen untereinander nach Fundort: Lichess, Chess.com, Großmeisterliste. Jede Gruppe zeigt Laden, Treffer, keinen Treffer oder Störung für sich. Eine Störung blockiert die anderen nicht. „Nachbauen“ steht an der Zeile. Vorhandene Gegner sind gekennzeichnet. Lichess schlägt Namen ab vier Zeichen vor, Chess.com liefert nur den genauen Namen. Die GM-Liste stammt von Chess.com und wird eine Woche im Browser gespeichert. Nach HTTP 429 ruht der Anbieter 60 Sekunden. Echte Namen in `PF_GM` nur mit belegter Zuordnung ergänzen.
- Großmeister aus der FIDE-Liste stehen in derselben Trefferliste, höchstens acht, mit „Profil“. „Nachbauen“ steht nur daneben, wenn ein Chess.com-Konto bekannt ist. „Alle Großmeister ansehen“ und „Alle {n} Treffer ansehen“ ersetzen die Treffer im selben Dialog durch das Verzeichnis: nach Elo sortiert, Länderfilter als natives Auswahlfeld, 30 Zeilen je Schritt, „Zurück zu den Treffern“. Umlaute, deutsche Schreibweisen und kleine Tippfehler finden denselben Spieler. Tippfehlertreffer erscheinen nur, wenn es keinen besseren gibt.
- Fehlt die FIDE-Liste, nennt die Gruppe den Grund (Engine nicht erreichbar, Engine zu alt, Liste nicht geladen). Eine kürzere Trefferliste ohne Erklärung ist ein Fehler.
- Die Partien eines Großmeisters sind eine echte Tabelle (`.gmTab`, `aria-sort`). Klick auf die Spalte sortiert, der zweite kehrt um. Partien ohne Angabe stehen immer am Ende. Unter 700 px werden die Spaltenköpfe zu Knöpfen und die Zeilen zu Karten, ohne Querscrollen. Suche und aufklappbare Filter bleiben beim Nachladen mit Text und Fokus stehen. „{n} von {m} Partien“ nennt immer die Gesamtzahl. Start: gewonnene Partien, neueste zuerst.
- Reisekalender (`68-reisekalender.js`, `lib/Service/Calendar.php`): Reisetagebuch mit drei Ansichten. „Woche“ senkrecht von Montag bis Sonntag, „Trainer“, „Album“ (Begegnungen, Gelerntes, Wappen, Kapitel). Ein Erfolg steht nur an einem belegten Tag, sonst unter „Früher erreicht“. Kein geratenes Datum. Etappen gehören dem Trainer der Geschichte, freie Übungen dem damals gewählten Trainer. Ohne Prüfung freigeschaltete Trainer gelten nicht als bestanden. Leere Tage werden nicht bewertet. „Geübt“ kommt aus den Trainingstagen. Geräte werden zusammengeführt, „Fortschritt zurücksetzen“ leert auch den Kalender. Kein weiterer Weg zu EP. Prüfung: `tests/kalender-browser.cjs`, `tests/calendar.php`.
- Vorlesen (`31c-vorlesen.js`, `tools/stimmen/`): Einstieg über einem Szenentext auf der Kapitelseite (Hauptgeschichte, Saison, Narrenkalender), beim Nachlesen im Reisetagebuch und auf den erzählten Seiten des Prologs. Der Rundgang durch die App bleibt stumm. Minispiele haben den Knopf auf ihrer Einleitung. Startet nie von selbst, ein Knopf für Vorlesen, Pause und Weiter. Der gelesene Absatz ist mit `--acc-soft` hinterlegt und steht über der Navigation. Nur auf Deutsch und nur, wenn die ganze Szene aufgenommen ist, sonst kein Knopf. Verlassen beendet den Ton, Neuzeichnen nicht. Die Aufnahme nennt den Namen des Spielers nicht. Wer Text der Hauptgeschichte ändert, ändert auch die `sprecher.txt` daneben, bei Trainersätzen `stimmen/de/brett/trainer.txt` (`pr`, `cr`, `end` in `16-trainer-spiel.js`). Prüfung: `tests/vorlesen-browser.cjs`, `tests/stimmen_test.py`.
- Solange eine Szene vorgelesen wird, bleibt das Display an (`00c-wach.js`, René, 27.12.2026). Pause, Ende und Verlassen geben es frei. Kann der Browser das nicht, wird trotzdem vorgelesen.
- Stimmen am Brett (`31c-vorlesen.js`, `stimmen/de/brett/texte.txt`): Gegner und Trainer sprechen den Satz aus ihrer Sprechblase, in der Partie, bei Aufgaben und in Minispielen. Von Anfang an eingeschaltet (Entscheidung von René). Ein Schalter gilt für beide, nur in den persönlichen Nextcloud-Einstellungen. Ohne eigene Wahl folgt er den Tönen am Brett. Wer spricht, darf ausreden, ein neuer Satz derselben Person ersetzt den alten. Felder, Züge und Zahlen bleiben am Brett zu lesen, die Stimme sagt den Satz ohne sie (in der Partieanalyse spricht sie Züge). Ohne Aufnahme bleibt es beim Text.
- Stimmen in der Partieanalyse (`zVoice`, `21-partieanalyse.js`): Der gewählte Trainer spricht den Überblick, die Erklärung zu eigenen Fehlern und starken Zügen und die Texte beim Üben. Beim Durchblättern anderer Züge schweigt er. Zugeklapptes spricht er nicht, vor der Lösung verrät er nichts. Reihenfolge in Text und Stimme: dein Fehler, was der Gegner damit macht, der bessere Zug, warum er besser ist. Züge und Felder stehen in diesen Sätzen immer nach einem Doppelpunkt am Ende („Dein Fehler: 23. Sg7.“). So lassen sie sich aus kurzen Aufnahmen zusammensetzen (`vlTeile`: Figur, Feld, Schach, Matt). Von der Lösung spricht er nur den ersten Zug. Fridolin siezt, auf dem Bildschirm und in der Aufnahme (`Z_SIE`). Wer einen Analysetext ändert oder ergänzt, trägt ihn in `tests/brettsaetze.cjs` ein, sonst bleibt er stumm. `tests/analysestimmen-browser.cjs` prüft das an echten Stellungen.
- Was für alle auf der Nextcloud gilt, lädt und ändert nur die Verwaltung (`Rights`, René, 26.12.2026). Persönliche Einstellungen zeigen dazu höchstens den Stand, ohne Knopf. Der Server prüft das Recht selbst, `tests/gliederung.test.cjs` hält beides fest.
- Neue Geschichten lädt man nur in der Verwaltung: Name und Beginn links, Knopf mit Größe oder Stand rechts, auf dem Handy untereinander. In der App führt nur eine Zeile unter Gustavs Narrenkalender dorthin, und nur für Administratoren. Geladene Geschichten sehen aus wie eingebaute.
- Fehlen die Aufnahmen der Geschichten auf dem Server, steht statt „Vorlesen“ der Knopf „Aufnahmen zum Vorlesen laden“. Er führt in die Verwaltung, nur dort wird geladen. Ohne Adminrechte steht dort kein Knopf.
- Stimmen beim Lernen: Eröffnungen Zug für Zug, Endspiele und die Erklärung nach dem Rätsel. Was nur dasteht (der eigene Zug, die Wertung), trägt `data-still` und wird übergangen. Ohne das bliebe der Trainer beim ersten Satz ohne Aufnahme stehen. `sprich()` in `tests/brettsaetze.cjs` macht aus „Lxc6“ „Läufer schlägt C sechs“. Die Aufnahme kennt keine Felder: Zwei Erklärungen dürfen sich nicht nur im Feld unterscheiden. Fridolins Sie-Form steht in `LEHR_SIE`.
- Stimmen-Wächter (`tests/stimmen-waechter.cjs`): Die App schweigt ohne Meldung, wenn eine Aufnahme fehlt. Deshalb hört jede Seite mit, die ein Browser-Test öffnet. Zeigen Trainer oder Gegner am Brett einen Satz ohne Aufnahme, erscheint eine gelbe Warnung am Prüflauf. Er bleibt grün, denn eine fehlende Aufnahme hält kein Release auf (Entscheidung von René). Keine Warnung gibt es, wenn der Satz mit Grund in `tools/stimmen/stumm.txt` steht: `[bewusst]` soll still bleiben, `[fehlt]` ist noch nicht aufgenommen. Die Datei ist zugleich die Übersicht, wo niemand spricht. Der Wächter sieht nur, was ein Test auch zeigt. Eine neue Ansicht braucht deshalb einen Browser-Test.
- Texte am Brett geändert? `node tests/brettsaetze.cjs --schreiben` erneuert die Liste, danach fehlende Sätze aufnehmen.
- KI-Erklärung (`67-ki-erklaerung.js`): Einstieg beim Nachspielen (Einleitung, Erklärung, Abschluss) und in der Partieanalyse im Trainergespräch („Chat“). Feld am Brett (`bdPanel`) mit drei Schritten, immer nur einer sichtbar: wählen, kopieren, Antwort einfügen. Gelungenes Kopieren führt weiter zum Einfügen, ist die Zwischenablage gesperrt, erscheint der Text markiert. Gibt es schon eine Anleitung zu dieser Partie, führt Schritt 1 direkt zum Einfügen (das Handy lädt die Seite oft neu, während man in der KI-App ist). Beginnt eine Aufgabe oder eine andere Partie, schließt das Feld, gerechnete Linien bleiben. Nicht während einer offenen Frage und nicht im Fehler-Puzzle. Die App verschickt nichts, die Person kopiert selbst. Namen eigener Partien stehen nicht in der Anleitung. Varianten kommen aus Stockfish. Geprüft werden Partiezüge und Varianten, nicht der Text. „KI-Text, nicht geprüft“ steht bei jeder Erklärung. Varianten, die nicht von Stockfish stammen, sind so benannt. Rückweg: Nachspielen im vorherigen Stand oder Partieanalyse. Prüfung: `tests/ki-browser.cjs`.
- Gegner ordnen (`66-ordnung.js`): Favorit für alle Gegner und Großmeister. Sie stehen auf der Gegnerseite zuerst, einen eigenen Reiter gibt es nicht. Archivieren und Löschen nur für nachgebaute Spieler und eigene Figuren. Archivieren blendet aus und braucht keine Rückfrage. Löschen fragt nach, der Fokus liegt auf „Zurück“, gespielte Partien bleiben. Gegner einer laufenden Partie lassen sich nicht löschen. Erneutes Nachbauen holt aus dem Archiv zurück. Prüfung: `tests/ordnung-browser.cjs`.
- Großmeister nutzen das gemeinsame Profil (`gm:<FIDE-Nummer>`). Es liegt als Steckbrief über der Suche und ist kein Auswahlfenster. Schließen führt zurück zu den Treffern. Partien stehen nur dort. Nachgespielt wird am Hauptbrett (`mode==='gm'`). Höchstens sieben Schlüsselstellen, davor zieht das Kind selbst. Der Zug des Großmeisters bleibt bis dahin verborgen, auch über die Zugleiste. Erklärungen nennen nur am Brett geprüfte Tatsachen und Stockfish-Werte, keine angeblichen Gedanken. Fehlt ein sicherer Grund, heißt es „ruhiger Zug“. Quelle und Lizenz stehen an Liste, Einleitung und Abschluss. Der Rückweg führt ins Profil zur selben Zeile, Suche oder Verzeichnis bleiben darunter erhalten. Prüfung: `tests/gm-browser.cjs`.
- „Erneut versuchen“ nur bei vorübergehenden Fehlern, mit ursprünglicher Plattform und ursprünglichem Namen (`spRetry` → `makeBot`). Mehrfachklicks lösen einen Auftrag aus. Fehler vor einer Bot-ID (Eingabe, Limit mit nächstem Versuch, Höchstzahl, Netzwerk, fehlende Einrichtung) bleiben im Dialog, die Eingabe bleibt stehen.
- Engine-Zustand (`SPV.eng`): geprüft, eingerichtet, nicht eingerichtet, Prüfung fehlgeschlagen. Nur eine bestätigte Auskunft ohne Fehler gilt als „nicht eingerichtet“: dann steht am Import „Die Schachtrainer Engine ist hier nicht eingerichtet.“, der Import öffnet eine Erklärung und sendet nichts. Verspätete Prüfungen werden verworfen. Die Freischaltung hat Vorrang.
- Die Gegnerseite beginnt oben, der Fokus liegt auf „Zurück“ wie auf jeder Seite. Die Wahl eines Gegners öffnet seine Karte, Zurück gibt den Fokus an den Auslöser zurück. Direkte Herausforderungen und Statusaktualisierungen springen nicht. Fokussierte Aktionen bleiben über der festen Navigation (`scroll-margin`).

### Zugleiste unter jedem Brett

**Verbindlich für alle Bretter** (René, 26.12.2026): Direkt unter dem Brett steht immer dieselbe Zugleiste (`#nav`, in der Analyse `#znav`): Anfang, zurück, Regler, Zug, vor, Ende, Brett drehen. Am Handy, bis 699 px, fehlt der Regler, in der Analyse steht er in einer eigenen Zeile darunter, denn dort zeigt er die wichtigen Momente. Gibt es nichts zu blättern, bleibt sie stehen und die Pfeile sind blass (`navUi`). Der Regler lässt sich antippen (`navZu`). In der Zugleiste steht nie etwas anderes, der goldene Knopf zum Weitergehen gehört in die Kreise. `tests/design-browser.cjs` prüft beides an jedem Brett.

### Zugliste mit Abzweigung und Zugqualität

- **Eine Liste, eine Farbe je Zeichen:** `ZGT` in `00-art.js` ordnet „!!“, „!“, „!?“, „?!“, „?“ und „??“ ihre Farbe zu (`--zg-…`, hell und dunkel). Marke auf dem Brett, Punkt in der Leiste, Karte, Zugleiste, Zugliste und Nachbesprechung nehmen nur diese Farben. Züge ohne Zeichen bleiben neutral. Das Zeichen steht immer dabei, Farbe allein sagt nie etwas.
- **Abzweigung** (`10e-zugliste.js`): Oben steht die Partie, darunter mit einer Linie der bessere Zug, eine zweite Antwort und eigene Versuche. Immer nur eine Ebene tief, auch am Handy. Der gemeinsame Anfang steht nur in der obersten Zeile.
- **Eng wie im Schachbuch** (René, 29.12.2026): fortlaufender Text ohne Kästchen, die Zugzahl nur vor Weiß und am Zeilenanfang, 24 px je Zeile (`--zugh`). Das ist die einzige Ausnahme von den 44 px: Hier zählt, wie viele Züge man auf einmal sieht, und die Pfeile unter dem Brett führen zu jedem Zug.
- Jeder Zug ist antippbar, das Brett zeigt genau diese Stellung. Die Pfeile laufen durch die gewählte Zeile. Solange eine Aufgabe offen ist, gibt es keine Liste. Prüfung: `tests/zugliste-browser.cjs`.

### Ein Brett, ein Menüband je Titel

**Verbindlich** (René, 27.12.2026): Es gibt nur einen Aufbau für alle Bretter: Titel, Brett, Zugleiste, Menüband, goldener Knopf, Sprechblasen. Was sich ändert, ist allein das Band, und das richtet sich nach dem Titel (`KS_BAND` in `71g-seitenkreise.js`).

- **Feste Plätze:** links die Hilfe, in der Mitte das Wichtigste der Seite, dann der goldene Knopf, ganz rechts „Mehr“.
- **Kein Menü über oder unter dem Band.** Listen und Auswahlen öffnen sich als Feld darunter. Erlaubt sind Sprechblasen, die Aufgabe selbst und „Mehr zu dieser Partie“.
- **Eine neue Brettseite** bekommt einen Eintrag in `KS_BAND` und eine Zeile in `tests/menueband-browser.cjs`. Der Test prüft die Regel an jeder Ansicht.
- **Ausnahme:** Das kleine Brett im Prolog hat kein Band, dort zieht jemand zum ersten Mal.

### Mehr: ein Menü unter jedem Brett

**Verbindlich für alle Bretter** (René, 27.12.2026, `71h-mehr.js`): Direkt unter der Zugleiste steht genau eine Reihe (`#spKreise`, in der Analyse `#zkreise`). Sie zeigt **höchstens drei Knöpfe, jeden mit einem Wort darunter**, dazu den goldenen, wenn es weitergeht. Am Handy und am Rechner ist sie gleich. Ein neues Brett bekommt keine eigene Leiste.

- **Wer zu sehen ist,** entscheidet `krOrdnen`: die Hilfe (`KM_HILFE`), sonst das Erste aus `KM_MITTE`. Alles Übrige steht im Menü. Die Knöpfe bleiben im Gerüst, wo sie sind, eine Zeile im Menü drückt ihren Knopf. So geht nichts verloren und nichts steht doppelt.
- **Im Menü** hat jede Zeile Zeichen und Wort, was an ist, trägt einen Haken. Vier Gruppen mit Linien dazwischen: das Eigene der Seite mit Teilen und Notizen, frühere Partien, Trainer und elektronisches Brett, ganz unten Remis und Aufgeben. Aufgeben ist rot und fragt nach.
- **„Mehr“ steht immer ganz rechts.** Es öffnet sich darunter, bei wenig Platz darüber. Escape, ein Tipp daneben und jede Wahl schließen es. Pfeiltasten gehen durch die Zeilen. Wartet darin eine Nachricht, trägt es einen Punkt. Bliebe nur eine einzige Sache übrig, steht sie selbst in der Leiste, außer dem elektronischen Brett.
- **Höchstens ein goldener Knopf, immer in derselben Reihe und einzeilig** (René, 27.12.2026), direkt vor „Mehr“. Reicht der Platz nicht, weicht zuerst der mittlere Knopf ins Menü. Erst dann wird der goldene ein Kreis (`krPlatz`, `krEng`): Der erste Tipp klappt ihn zur vollen Schrift auf, der zweite geht los.
- **Trainer:** nur wo man ihn abschalten kann, also in Botpartien und in der Vorbereitung auf einen Gegner. Ein Tipp schaltet ihn aus, der nächste führt zur Auswahl. Beim Lernen führt er immer, gegen echte Gegner hilft er nie.
- **Das Eigene der Seite** (`71g-seitenkreise.js`, René, 27.12.2026): Was eine Seite außer dem Brett anbietet, steht hier und nirgends darunter. Eröffnungen: der Umschalter „Ziehen | Erklären“, Farbe, Eröffnungen (öffnet die Seite), Katalog ändern, Pfeile, PGN kopieren (nicht während einer Abfrage, es verriete die Lösung). Gegner vorbereiten: Gesicht (Profil), wechseln, spielen, erkunden, „Lernen · Üben“. Endspiele: „So geht es“ und die Liste. Nachspielen, KI-Erklärung, Nachbesprechung und Partieende: ihre Schritte. Eigene Fehler: die Arten. Der Hauptknopf (`gold`) steht am Ende (`#krGold`). Längeres öffnet ein Feld unter der Reihe (`feld`).
- **Umschalter** (`paar`): Zwei Möglichkeiten, die sich ausschließen, stehen als Wörter in einer Pille, etwa „Ziehen | Erklären“. Der braune Ring zeigt, was gilt, ein Tipp irgendwo darauf wechselt. Eine Lektion bleibt dabei bestehen.
- **Kurze Wahl** (`.krWahl`): Remis annehmen, ablehnen oder aufgeben legt sich in Freundespartien über die Reihe. Rechts schließt ✕, ebenso Escape.
- **Ein Zeichen, eine Bedeutung:** Neues Wort, neues Zeichen, eingetragen in `KR_ZEICHEN`. Was nichts bewirkt, fehlt.
- **Elektronisches Brett:** Ohne Verbindung verbindet die Zeile sofort. Verbunden trägt sie einen Haken und klappt im Menü „Lichter testen“, „Protokoll kopieren“ und „Trennen“ auf. Kann der Browser kein Bluetooth, fehlt sie.
- **Bisherige Partien** gegen diesen Bot, neueste zuerst, höchstens zwölf: 1, ½ oder 0 aus deiner Sicht, die kleine Lupe heißt ausgewertet. Ein Tipp öffnet die Analyse, zurück geht es in die laufende Partie. Gewonnen braun gefüllt, remis neutral, verloren als Umriss. Kein Rot, kein Grün.
- „Du spielst Weiß“ entfällt sichtbar in Botpartien, das zeigt das Brett. Die Zugzahl steht neben dem Titel.

### Der Trainer spricht in seiner Sprechblase

Was der Trainer an einem Brett sagt, steht nie als bloßer Text da, sondern in seiner Blase mit Gesicht, Namen und ✕ (René, 26.12.2026). Überschrift und Farbe am Zug stehen darüber. Analyse (`#zcob`) und Lernkarten (`#ocob`) nutzen dafür `blasePaint`, das Gesicht zeigt, wie es läuft. Aussagen ohne Sprecher, etwa zum Stand einer Partie gegen Freunde, bleiben schlichter Text.

### „Neue Partie“ gegen Freunde

Neben einer Partie gegen Freunde stehen „Neue Partie“ und die anderen Partien nicht unter dem Brett, sondern hinter „Neue Partie“ im Menü „Mehr“. Ein Tipp öffnet die Gegnerseite im Reiter „Freunde“ (`spSetup('freunde')`): oben das Suchfeld, darunter laufende Partien und bisherige Gegner als Karten. Ein Tipp auf einen Treffer klappt „Herausfordern“ mit dem Farbkreis auf. Zurück führt ans Brett, wie es war. Offen ist dort immer nur eins: Chat oder Werkzeug.

### Höchstens drei Zeilen

Jede Sprechblase zeigt höchstens drei Zeilen Rede, auch bei Trainer und Bots (René, 26.12.2026). Längere tragen am Ende der letzten Zeile das Aufklappzeichen (`.comore`, 44 px). `coClamp` erledigt das für alle Blasen von selbst. Knöpfe, Aufklappzeilen, Lösung und Zugrecht zählen nicht mit und bleiben sichtbar. Aufgeklappt bleibt eine Blase, bis sie etwas Neues sagt. Die Stimme liest immer den ganzen Text.

### Chat mit Freunden

Der Chat mit einem Menschen aus der Nextcloud sieht aus wie der mit Bots und Trainer (René, 26.12.2026): Der Gegner spricht links in der Bot-Blase (`.obub`), du rechts in der Trainer-Blase (`.cobub`), daneben das Profilbild aus der Nextcloud. Das Eingabefeld steht darunter. Jede Nachricht zeigt höchstens drei Zeilen, längere tragen in der Blase das Aufklappzeichen (`.tchAuf`). Die Liste ist mindestens so hoch wie die letzten beiden Nachrichten (`tchMass`), ältere scrollen unter Menü und Brett. Am Handy passen Brett, Menü, die letzten beiden Nachrichten und die Eingabe zusammen auf den Bildschirm.

### Chats und Sprechblasen schließen

Jeder Chat und jede Sprechblase am Brett hat oben rechts ein ✕ (René, 26.12.2026). In `#otext` setzt es `sayMalen` von selbst, neue Ansichten brauchen nichts dafür. Geschlossen bleibt eine Blase, bis sie etwas Neues sagt. Beim Chat mit Freunden steht links davon das Zeichen `expand`, es öffnet das Gespräch in Talk.

### Startbild

Bis das Programm geladen ist, steht nur das Startbild da (`#ladeBild` in `trainer.html`): Springer, Name, Balken. `91-brettlayout.js` nimmt es als Letztes weg. Die Seite darunter ist bis dahin halbfertig und bleibt verborgen.

### Seitenkopf

„Trainieren“ und „Spielen“ tragen denselben Kopf wie „Heute“ (`seitenKopf`, René, 26.12.2026): ein Bild mit goldener Zeile, großer Überschrift, einem Satz und genau einem goldenen Knopf. Lage, Höhe und Schrift kommen von „Heute“, das Vorbild bleibt unverändert. Die goldene Zeile nennt die Seite, ein eigener Seitentitel darüber entfällt. Am Rechner steht der Knopf rechts unten, am Handy neben dem Satz. Ein Rahmen um das Bild entfällt. `tests/seiten-browser.cjs` vergleicht die Köpfe in jeder Größe.

### Mitlesen in Geschichten

Das Bild der offenen Szene bleibt oben stehen (`.mitB`), der Text gleitet dahinter weg (`31d-mitlesen.js`, René, 26.12.2026). Das gilt in Kapiteln, bei Minispielen und im Reisetagebuch, noch nicht im Prolog.

- Still läuft der Text nach dreieinhalb Sekunden knapp unter dem Lesetempo (elf Zeichen je Sekunde). Ist der Rest ganz zu sehen, bleibt er stehen.
- Ein Tipp auf einen Absatz liest ab dort vor (`vlAb`), noch einer macht Pause. Das Zeichen `.vlHier` steht über der Zeile und verdeckt kein Wort. Der Text folgt der Stimme, der gelesene Absatz verschwindet hinter dem Bild. Ohne Aufnahme hält der Tipp nur das Gleiten an oder lässt es weiterlaufen.
- Wer selbst scrollt, übernimmt. Still bleibt es dann stehen, beim Vorlesen folgt der Text erst wieder ab dem nächsten Absatz.
- Bei weniger Bewegung im System gleitet nichts.

### Elektronische Bretter

- Die App spricht nur mit `BG` (`71-brettgeraet.js`). Was eine Marke besonders macht, steht in ihrem Treiber (`BG_TREIBER`): Namen, Merkmale, Startbefehle, `lesen` und `licht`. Eine neue Marke ist ein neuer Eintrag, sonst ändert sich nichts.
- **Ungeprüfte Marken** (`71a-brettmarken.js`, René, 26.12.2026): Millennium und Square Off sind nach offenen Beschreibungen gebaut. Lief eine Marke noch an keinem echten Brett, fehlt ihr `geprueft`, und nach dem Verbinden steht da, dass sie ungeprüft ist. Geprüft wird sie erst mit einem Protokoll von einem echten Brett. DGT Pegasus (Schlüssel vom Hersteller nötig), ChessUp (führt seine eigene Partie) sowie Certabo und Tabutronic (Kabel) sind nicht dabei.
- Eine Stellung ist immer eine Zeile aus 64 Zeichen, a8 bis h1. „?“ heißt besetzt, für Bretter, die nur Belegung melden (`ebBlind`). Dort zählt ein Schlagzug erst, wenn das Zielfeld kurz leer war (`EB.leer`), eine Umwandlung ist immer eine Dame, und das Brett muss richtig herum liegen.
- Eine eigene Seite hat das Brett nicht (René, 27.12.2026). Alles geht über den **Bluetooth-Kreis** (`bgKnopf`) auf der Karte des Gegners und im Menü „Mehr“ unter jedem Brett. Er verbindet sofort, man bleibt, wo man ist. Verbunden trägt er den braunen Rand und ein kleines Häkchen, nie Grün, und klappt daneben auf (`bgTaten`). Name und Akku stehen in der kurzen Meldung.
- Welche Marke es ist, erkennt die App am Namen, sonst an den Diensten. Nur wenn beides nicht reicht, fragt sie einmal „Welches Brett hast du?“ und merkt es sich bis zum Trennen von Hand.
- Wer das Auswahlfenster schließt, bekommt eine kurze Meldung, der nächste Tipp zeigt alle Geräte. Klappt etwas nicht, erklärt ein Fenster in einem Satz, was hilft, und bietet das Protokoll zum Kopieren an (`bgHilfe`).
- **Kachel „E-Brett“** (`brett`) in der Reihe Plattformen, vor der Pluskarte: Ein Tipp verbindet, dann geht es von selbst oben auf „Spielen“ weiter zur Gegnerwahl.
- **Spielen auf dem Brett** (`71c-brettspiel.js`, René, 26.12.2026): in Botpartien und Partien gegen Freunde. Verglichen wird die Stellung der Partie mit der auf dem Brett. Gezogen ist, wenn das Brett eine halbe Sekunde lang so steht wie nach einem erlaubten Zug, gegen Freunde anderthalb, denn dort gibt es kein Zurück. Der Zug geht denselben Weg wie ein Tipp (`doHuman`, `mtZug`).
- **Zu zweit am Brett** (`73-zuzweit.js`, Modus `duo`, René, 28.12.2026): Kachel in der Reihe „Gegner“ vor „Freund herausfordern“, davor eine Seite mit Name, Farbe und Zeit. Am Brett stehen beide Namen mit Uhr in den Leisten `#lgTop` und `#lgBot`, darunter „Zurücknehmen“ und „Mehr“. „Beenden“ im Menü fragt über den Kreisen: Remis oder wer aufgibt. Kein Trainer, keine Tipps, keine Bewertung, und beide sehen alle Zugpunkte. Auf dem elektronischen Brett kommen die Züge beider Farben von dort. Weil niemand auf den Bildschirm wartet, gilt ein Zug auch dann, wenn der Gegner schon zugreift oder schon geantwortet hat (`ebSchonWeiter`). Die halbe Sekunde Wartezeit geht nicht von der Uhr ab. Gespeichert wird mit der Quelle `duo`, die in Leistung, Schatten, Menschlichkeit und Weltmeistern nicht mitzählt.
- **Eröffnung zu zweit lernen** (`73b-zuzweitlernen.js`, `ZZ.lern`, René, 28.12.2026): Umschalter „Partie | Eröffnung lernen“ auf derselben Startseite, dazu „Zu zweit lernen“ auf der Seite „Eröffnungen“. Drei Stufen: Ansehen (Pfeil und Erklärung zu jedem Zug beider Farben), Abwechselnd (nach dem ersten falschen Zug ein Grund und die Figur, nach dem zweiten der ganze Zug), Auswendig (der Zug erst nach dem dritten falschen). Golden ist die nächste Stufe, nach „Auswendig“ ist es „Weiterspielen“. „Farben tauschen“ fängt vorn an. Der Trainer spricht in seiner Blase und redet beide mit „ihr“ an. Zum Lernstand zählen nur Züge, Fehler und Tipps der angemeldeten Person. Eine Lektion lässt eine laufende Partie zu zweit stehen, erst „Weiterspielen“ fragt nach. Nach dem Ende ruht das Brett (`zzDarf`).
- **Gemeinsam üben an zwei Geräten** (`73c-zuzweitfern.js`, `ZZ.fern`, `Pairs.php`, René, 28.12.2026): dieselbe Lektion über Nextcloud. Auf der Startseite steht beim Lernen „An einem Gerät | An zwei Geräten“, das zweite sucht die Person in der Nextcloud. Beide müssen zusagen. Jeder zieht nur seine Farbe, Pfeil und Tipp gibt es nur, wenn man dran ist. Den Stand hält der Server, wer hinausgeht, macht eine Pause. Fehler und Tipps (`note`) liefert der Server nur der Person selbst, die andere merkt auch am Zähler nichts. „Nochmal“, „Farben tauschen“ und die nächste Stufe gelten für beide und gehen erst am Ende der Variante. In den Lernstand kommt ein Durchgang, sobald der Server den eigenen letzten Zug hat. Es heißt überall „Übung“ und nie „Partie“: Auch das Weiterspielen danach wird nicht gespeichert und nicht gewertet. In Partien gegen Menschen (Modus `match`) bleibt der Trainer still.
- Der Zug des Gegners leuchtet, bis er nachgestellt ist. Ein Satz unter den Kreisen (`#bsSagt`) sagt, was auf dem Brett zu tun ist. Stimmt alles, steht dort nichts und kein Licht brennt, außer bei einem Tipp. Rät der Trainer zum Zurücknehmen, leuchten Woher und Wohin deines Zugs (`ebWarnen`), bis du dich entscheidest. Eine Figur in der Hand ist kein Fehler. Endet die Partie mit dem Zug des Gegners, leuchtet auch dieser (`ebSchluss`). Danach schweigt das Brett, während du aufräumst.
- **Fehlstellung** (`71e-brettfehler.js`, René, 26.12.2026): Der Bildschirm zeigt immer die richtige Stellung. Steht auf dem Brett etwas anderes, liegt darüber in Rot die falsche Figur an ihrem jetzigen Ort, in Gold ihr richtiges Feld und dazwischen ein Pfeil. Das kommt und geht mit dem Satz `#bsSagt`. Mit der falschen Figur in der Hand bleibt ihr Ziel markiert. Die Ebene liegt im Rahmen von Chessground und wird nach jedem Umbau neu gezeichnet.
- **Stehendes Brett** (René, 27.12.2026): Im Hochformat (`max-aspect-ratio:3/4`) ab 600 px Höhe klebt der Brettrahmen (`.bwrap>.bbox`, `#zen .zbbox`) oben, alles darunter gleitet dahinter weg. Tippt jemand darunter oder ist ein hohes Feld offen, scrollt es mit (`brettFrei`, `blFrei`). Stehen bleibt es erst wieder, wenn es ohnehin an seinem Platz zu sehen ist. So springt es nie über einen Knopf. In zwei Spalten steht die linke Spalte. Angesprungene Knöpfe landen durch `scroll-margin-top` unter dem Brett.
- **Früher Gesagtes** (`71f-sprechverlauf.js`, `#spAlt`, René, 27.12.2026): In Botpartien und Minispielen blendet sich keine Sprechblase von selbst aus. Oben steht, was jetzt gilt, darunter der Verlauf, das Neueste zuerst, mit Zugnummer, höchstens 40 Einträge. Nur das ✕ nimmt etwas weg. „überlegt …“ zählt nicht als Rede. Der Verlauf wird mit der Partie gespeichert.
- Rochade: König zuerst. Zieht der Turm zuerst, wartet das Brett länger. Bei der Umwandlung zählt die hingestellte Figur, ein stehen gelassener Bauer gilt als Dame. Kommt die echte Dame später, gilt sie genauso.
- Am echten Chessnut GO geprüft (Mac, 26.12.2026): Die erste Funkmeldung kommt ohne Namen, nur mit der Kennung 0x4450 „CS“, der Name folgt später. Dienste, Stellung, Akku und Lichter stimmen mit dem Treiber überein, ein Zug kommt als Abheben und Setzen an.
- Solange das Auswahlfenster des Browsers offen ist, zeichnet die Seite nichts neu und versetzt keinen Fokus. Schließt es sich in unter einer Sekunde, war es der Browser selbst: `bg.flash` nennt die fehlende Berechtigung als häufigsten Grund. Meldet er „not supported“ wie Opera auf Android, steht dort `bg.nobt`, und die Knöpfe verschwinden.
- **Dunkler Bildschirm** (`71d-brettdunkel.js`, Zeichen `moon`, René, 26.12.2026): nur in einer Partie mit verbundenem Brett. Der Weg ist der Knopf oben rechts (`#zentop`, `edBereit`): erster Klick Zen, dabei wird sein Zeichen zum Mond, zweiter Klick dunkel, ein Tipp führt zur normalen Ansicht zurück. Ohne Brett beendet der zweite Klick Zen. Wer Zen abgeschaltet hat, kommt mit dem ersten Klick ins Dunkle. In den Kreisen steht kein Mond. Der Kopf am Brett (`bdHead`) wird im Zen nur unsichtbar und behält seinen Platz, sonst rutscht das Brett am Handy unter den Knopf. Steht eine Figur falsch, wird das Logo auf dem dunklen Bildschirm rot und trägt ein Ausrufezeichen, bei einem halb gespielten Zug nicht. Sonst steht es gedämpft über dem Satz. Schwarz im Vollbild, gedämpft stehen da der Satz zum Brett, wer am Zug ist und die Uhr. Der Platz wechselt jede Minute. Hell wird es durch Tippen, Escape, Zurück und am Ende der Partie.
- In einer Partie mit dem Brett bleibt das Display an (`00c-wach.js`), denn bei dunklem Display friert der Browser die Seite ein. Reißt die Verbindung ab, versucht es `bgWieder` von selbst in wachsenden Abständen, und sofort, sobald die Seite wieder zu sehen ist. Von Hand getrennt bleibt getrennt.
- Gesucht wird nach Namen **und** Herstellerkennung (`hersteller`), weil manche Bretter ihren Namen nicht mitsenden. Der zweite Tipp nach einem Abbruch sucht ganz ohne Filter. Ob das gewählte Gerät ein Brett ist, entscheiden seine Dienste, nicht sein Name.
- Verbinden geht nur aus einem Tipp und nur über https in Chrome oder Edge, nicht auf dem iPhone. Sonst fehlt der Knopf, und die Kachel erklärt, was zu tun ist.

### Feinschliff (Entscheidung von René, 27.12.2026)

- **Unterseiten beginnen mit ihrer Überschrift**, vor jedem Bild, in `--font-story` und `--fs-page`. Abschnitte darunter tragen dieselbe Schrift eine Stufe kleiner, nie Großbuchstaben.
- **Der goldene Ring heißt „an“**, sonst nichts. Offen (`aria-expanded`) zeigt eine Fläche in `--acc-soft`, der Tastaturfokus eine Linie in `--ink`, auf Bildern in der Schriftfarbe. Der nächste Schritt einer Liste liegt auf `--acc-soft`.
- **Jede Zahl steht einmal.** Die eigene Elo gehört in den Profilkopf.
- **Nichts schaut halb herein.** Im Feed von „Heute“ sieht man von der kleinen Kachel erst etwas, wenn man sie holt.
- **Am Rechner stehen die Reihen von „Trainieren“ und „Spielen“ nebeneinander**, jede so breit wie ihre Karten, zusammen so breit wie der Kopf. Auf „Spielen“ folgen die Plattformen dort direkt auf die Gegner. Die Karten behalten ihre Größe. „Alle Übungen“ sind dort immer offen (`trOffen`), die Zeile zum Aufklappen gibt es nur am Handy.
- Grün gehört nicht zum Design, auch nicht für geübte Tage.
- **Die Lernprobe startet an genau einer Stelle** (Entscheidung von René, 28.12.2026): oben auf „Heute“ (`tdProbe`). So lange entfällt „Dein Training“, der Trainer lässt sich im Kopf wählen. „Trainieren“ zeigt sie nicht noch einmal (`tdProbeHeute`).
- **Uhren stehen groß am Brett** (Entscheidung von René, 28.12.2026): oben der Gegner, unten du, die laufende in Gold, unter 20 Sekunden mit rotem Rand. Partien auf Lichess und das Endspiel mit Uhr nutzen dieselbe Leiste (`uhrHTML`). Unter dem Titel steht keine Zeit.

Geprüft in `tests/feinschliff-browser.cjs`.

### Verlauf und Stärken im Profil

- Woche, Kurven, Stärken und Fortschritte stehen zusammen in der Karte „Verlauf“. Die sieben lokalen Kalendertage einschließlich heute verwenden dieselbe Quelle wie der Trainingskalender. Haken zeigen Aktivität, keine Spielstärke. Eine Kurve braucht zwei Messpunkte. Elo umfasst bis zu 40 Partien, Genauigkeit bis zu zwölf erfasste Wochen, Taktik bis zu 90 erfasste Tage. Start- und Endwert, Zeitraum und Details bleiben lesbar. Ohne Vergleichswerte folgt ein Hinweis, wie der erste Vergleich entsteht.
- Der Profilkopf bleibt sichtbar. Nur gemessene Trends zeigen. Profiltexte umbrechen lassen.
- Ohne gespeicherte Partien entfallen die Quellenfilter. Bei einem leeren Filterergebnis bleiben sie sichtbar.
- Gibt es eine konkrete Übung aus einer eigenen Partie (`chainCur`), nennt „Fortschritte“ ihren Stand in vier Schritten, ohne Startknopf. Angeboten wird sie auf „Heute“ und „Trainieren“ (`trAdvice`).
- Aussagen aus Partien nutzen ausschließlich `devObs` (dieselbe Stichprobe und Motivwahl wie der Tagesplan: `gameSample`, `tacticFocus`). Die Datenlage steht in einem Satz („Für einen Trend fehlen noch n ausgewertete Partien.“), Zähler und Regeln stehen hinter „Wie wird das ermittelt?“. Ein einzelner Fehler begründet keine Schwäche. Ein bestehender Tagesplan bleibt unverändert, Detailansichten setzen nichts zurück.

### Kachelbilder

Das Bild sagt, was dich erwartet. Es gilt überall dieselbe Regel, `tests/kacheln-browser.cjs` liest dafür alle Kacheln der App.

| Was dahinter liegt | Bild |
|---|---|
| Übung oder Eröffnung, die mit genau dieser Stellung beginnt | Ausschnitt der Stellung (`miniZoom`), mindestens vier Figuren, das Feld des letzten Zugs ist dabei |
| Partie | ganzes Brett |
| Bauernstruktur | ganzes Brett, nur Bauern |
| Benannte Übung ohne feste Stellung (Turm ziehen, Dame gegen König, Rätsel von Freunden) | ihr Zeichen oder ihre Figuren im Kreis, klein dazu ein Puzzleteil |
| Eigene Fehler, eigene und neue Stellung zu einem Grundsatz | Kraftbauer, klein dazu das Zeichen der Fehlerart |
| Thema oder Werkzeug (Eröffnungen, Gegner, Zeitdruck, Wochenziel) | ein eigenes Zeichen im Kreis, jedes steht für genau ein Thema |
| Stand oder Menge | Zahl |
| Person, Episode oder Gustavs Narrenkalender | Porträt oder Szene |
| Naschspiel | Figur, mit der du spielst, klein dazu Kuchen oder Bärchen |
| Rennen und Jagen | die Figuren, um die es geht, klein dazu eine Fahne |

- Alle gezeichneten Bilder sitzen im selben ruhigen Kreis (`biArt`, `.tdBild`): 46 Prozent der Kachel, feine Linien aus `icon()`, nur die Farben der App. Keine großen, bunten oder comichaften Zeichnungen (Wunsch von René).
- Das kleine Merkmal am Kreis wiederholt nie das Zeichen in der Mitte.


### Minispiele: Gegner werden stärker

- Keine Gegnerwahl am Brett. Es beginnt mit Lotte, nach jedem Sieg kommt die nächste, stärkere Figur der Reise (`mgLadder`, `HJ.s.mg[id].lv`). Nach einer Niederlage oder Remis bleibt sie. Nach der letzten bleibt es bei ihr. Im Spiel „Überleben“ steht zuerst dein Schatten da, so erzählt es die Geschichte.
- Die Stärke steigt wirklich: sechs Stufen (`MG_LV`), Figuren dazwischen mischen zwei Stufen. Höchstens 0,9 Sekunden je Zug. Jede Änderung an `mgBrain` muss `tests/minispiele.test.cjs` bestehen, dort spielen die Stufen gegeneinander.

### Naschspiele

- Sieben Minispiele, in denen statt Bauern Kuchen oder Bärchen auf den Feldern liegen (`42c-naschen.js`). Erlaubt sind nur die normalen Züge der Figuren. Ein Stück beendet den Zug.
- „Ernas Apfelkuchen“ spielst du allein: zehn Kuchen, gewertet nach dem kürzesten Weg (`naPar`, ausgerechnet). Ein Stern heißt derselbe Kuchen noch einmal, „Neu starten“ behält die Aufstellung.
- Die anderen sechs gehen gegen Figuren der Reise. Aufstellungen sind zufällig, aber gespiegelt: gleiche Wege für beide, im ersten Zug kein Bissen und kein Schlag.
- Eine Partie endet durch Fangen, durch Mehrheit, wenn die eigene Sorte leer ist, oder nach 20 Zügen ohne Bissen durch Zählen.
- Über dem Rat des Trainers steht der Stand in einer Zeile (`.naScore`). Steht deine Figur so, dass sie geschlagen werden kann, warnt der Trainer sofort.
- Zurückblättern gibt es hier nicht, die Stücke stehen in keiner Stellungsangabe.
- Spielideen sind frei. Texte, Zeichnungen, Figuren, Namen und Aufstellungen aus Büchern übernehmen wir nicht.
- Einstieg ist die Reihe „Minispiele“ in der Reise. Dazu kommt die Empfehlung des Trainers auf der Seite eines Grundsatzes und, bis etwa 1000 Elo, auf der Ergebniskarte. Beide führen zurück, woher du kamst, und beide sind nie golden.

### Rennen und Jagen

- Acht Minispiele mit normalen Figurenzügen und eigenem Ziel (`42d-rennen.js`), über dieselben Haken wie die Naschspiele. Gegeneinander: Königslauf, Fang den König, Acht gegen einen, Schaf und Wolf, Zwei Jäger. Allein: Um die Mauer, Alle an ihren Platz, Seitenwechsel.
- Die Zielreihe ist golden umrandet, wenn man selbst dorthin will, und rot, wenn der Gegner dort nicht ankommen darf. Beim Sortieren zeigt jedes Zielfeld blass die Figur, die dorthin gehört. Außerhalb des Spielfelds tritt das Brett zurück, Mauern gibt es nur bei „Um die Mauer“.
- Jede Aufstellung ist gemessen, nicht geschätzt: Wer gut spielt, kann gegen jeden Gegner gewinnen. Der Königslauf ist vollständig ausgerechnet und startet nur aus Stellungen, in denen Geradeauslaufen gegen gutes Spiel nicht reicht. Bei den Aufgaben allein ist der kürzeste Weg ausgerechnet (`rePar`).
- Nach dem Ende sagt der Trainer in einem Satz, worauf es ankommt.

### Knobeln

- Vier Denkaufgaben allein (`42e-knobeln.js`): Wer steckt wo?, Springerreise, Friedliche Nachbarn, Alles im Blick. Acht bis zehn Stufen, jede nachweislich lösbar (`tests/minispiele.test.cjs`).
- Gespielt wird durch Antippen. Wegnehmen kostet nichts, Aufstellen und Fragen zählen für die Sterne. In einer Sackgasse bleibt dieselbe Reise stehen, ein neuer Versuch gibt weniger Sterne.
- Rot umrandet heißt: Diese Figuren greifen sich an. Ein Ring heißt: Dieses Feld bewacht noch niemand. Zahlen sagen, wie viele versteckte Figuren das Feld angreifen.

### Ein Profil für alle

- Du, Reisefiguren, nachgebaute Spieler, eigene Gegner, Großmeister, Trainer und Nextcloud-Spieler haben denselben Aufbau (`65-profil.js`). Man muss nicht unterscheiden, ob man im eigenen oder in einem fremden Profil ist.
- **Kopf:** Bild, Name, eine Zeile, Elo genau einmal, Quelle. Darunter eine Hauptaktion (du: „Trainieren“, Gegner: „Spielen“, Großmeister: „Partien nachspielen“, Trainer: „Als Trainer wählen“), bei Gegnern daneben „Analyse“, und der Stern zum Merken. Einen eigenen Spruch gibt es nicht (René, 29.12.2026), nur Gegner und Trainer haben einen.
- **Drei Reihen untereinander** (dieselben Karten wie auf „Heute“): bei anderen Überblick, Partien und Üben (`prRows`), bei dir Dein Können, Dein Weg und Partien (`prMineGroups`), am Rechner jede über die volle Breite. **Das eigene Profil zeigt, „Trainieren“ übt** (René, 27.12.2026). Nichts ist hinter einem Reiter versteckt. Reihen und Karten ohne Inhalt entfallen.
- **Die Woche steht immer direkt unter dem Banner** (`prWoche`, `65c-geschafft.js`, nur im eigenen Profil, René, 29.12.2026), auch ohne einen einzigen Übungstag. Ein Tipp öffnet „Verlauf“: Kalender, Kurven, Stärken. Banner und Woche passen zusammen auf einen Handybildschirm.
- **Dein Können:** ein Satz mit der stärksten Seite und dem, was am meisten bringt, dann Spielstärke, Eröffnungen, Taktik, Endspiele und „Du spielst wie“.
- **Dein Weg** (`growTiles`): Was geschafft ist, sind Kacheln und nichts zum Aufklappen (René, 29.12.2026). Höchstens vier in fester Folge: allein gelöst, Elo gewonnen, Besiegte, Themen, Partien, Kapitel. Dahinter Erfolge und Weltmeister. Nur Belegtes, nie eine Null und nie ein Minus: Ist die Elo gefallen, steht dort die Zahl der Partien. Themen, die die Lernprobe nur ableitet, zählen nicht. Hinter „Besiegt“ und „Themen“ steht die ganze Liste.
- **Jede Angabe steht im eigenen Profil an einer Stelle.** Den Trainer wechselst du in der Ecke des Banners, der Verlauf liegt hinter der Woche, der Verlauf der Menschlichkeit hinter dem eigenen Bild (`#prHuman`). Die Prozentwerte je Bereich stehen nur unter „Spielstärke“. Prüfung: `tests/fortschritt-browser.cjs`.
- Was für eine Aussage noch fehlt („Für einen Trend fehlen noch …“), steht nur unter „Verlauf“, nicht im Profil selbst.
- **Überblick** (bei anderen)**:** Darüber stehen ein bis zwei Sätze, die auffallen. Die Karten haben eine feste Reihenfolge. Das Bild ist die Stellung oder die wichtigste Zahl, nie nur Schmuck. Antippen vergrößert die Karte zur Seite.
- **Wer einen Gegner antippt, sieht immer zuerst diese Karte**, in den Reihen von „Spielen“ und in der Gegnerliste (`spProfile`, `cpOpen`). „Spielen“ startet sofort. **Knöpfe und Kreise** (René, 27.12.2026), dieselbe Regel wie am Brett: Die erste Reihe hat Knöpfe mit Wort und abgerundeten Ecken, 44 px hoch. Alles andere steht darunter in einer Reihe als runde Kreise (`.prKreise`, 44 × 44 px, passt nicht alles, wird gewischt): Farbe, Bedenkzeit, Bluetooth, Lupe, Stern. Ein Tipp auf Farbe oder Bedenkzeit schaltet weiter, in der Reise steht die Zeit fest. Fordert dich ein Rückkehrer gerade heraus, steht dort „Annehmen“.
- **Echte Gegner** (`prPerson`, Schlüssel `pp:<Quelle>:<Name>`): Lichess startet live in der App, Nextcloud als Fernschach, Chess.com öffnet die eigene Seite, weil es dort keine Schnittstelle zum Spielen gibt. PGN-Namen haben nur „Analyse“.
- **Letzte 25 Partien auswerten** (`prStats`) steht bei Lichess und Chess.com vor den Reihen und verschwindet nach dem Laden. Bilanz, Punkte je Farbe, Eröffnungen und Endspiele kommen aus allen Partien, Fehler nur aus denen, die Lichess schon analysiert hat. Die Zahl steht dabei.
- **Partien:** höchstens acht Karten mit der Eröffnungsstellung aus Sicht des Spielers, Ergebnis und Datum. „Zurück zum Profil“ führt aus der Analyse zur selben Karte (`prGameOpen`). „Alle Partien“ am Ende öffnet die vollständige Liste, „Überblick“ führt zu dieser Karte zurück.
- **Üben:** nur bei anderen, das Gegner-Training (`prTrain`). Der Weg dorthin aus „Trainieren“ ist die Karte „Gegner“ mit der Personenwahl.
- Dein Profil ist der Bereich, alle anderen öffnen als Seite mit Rückweg über der aktuellen Ansicht. Die Quelle führt bei nachgebauten Spielern in die Spielersuche, bei eigenen Gegnern in den Editor, bei dir zu den Spielkonten.
- Öffentliche Partien lädt erst „Letzte 25 Partien auswerten“, „Analyse“ oder „Alle Partien“, direkt im Browser. Sie zählen nie zu deinen Partien und lassen sich geführt nachspielen (`gmPlay`). Der Rückweg führt zur selben Karte oder Zeile.
- Beim erneuten Öffnen bleiben bekannte Daten stehen, bis der Server geantwortet hat (`tvOpen`). Karten, Fokus und Wischstand verschwinden nicht.
- Vorhandene Bausteine (`#prStore`) ziehen für die Dauer einer Seite um und kehren danach zurück. Prüfung: `tests/profil-browser.cjs`.

### Verbindliche Regeln für Meine Partien

- „Profil → Partien“ ist der einzige dauerhafte Einstieg für Partienliste, externe Spielkonten und Import (Prüfung „Import nur in Meine Partien“). Er öffnet sich über die Karte „Alle Partien“, die ab dem ersten Besuch sichtbar ist, unabhängig vom Reisefortschritt. Andere Bereiche verweisen kontextbezogen dorthin (`data-pvgo`, `goPartien`) und enthalten keine eigene Importoberfläche. Das Zahnrad enthält keinen Import.
- Die Liste (`#pview`) zeigt zuerst eine `.gcard` mit Spielkonten, Abrufstatus und Aktionen. Ohne Namen ist „Konto hinzufügen“ die Hauptaktion, mit Namen „Partien holen“, nach einem Fehler „Erneut versuchen“. Während des Abrufs ist der Start deaktiviert. Höchstens eine `.btn.pri` je Gruppe. „Konten“ und „PGN einfügen oder Datei öffnen“ bleiben neutral und öffnen eine Seite mit Rückweg (`gTab('acc')`, `gTab('pgn')`).
- Die Partienliste nutzt `.tbox`, `.trow`, `.tgh` und `.tgb`. „Analysieren“ ist eine neutrale `.btn.tl.sm` und öffnet die Partie am Hauptbrett. „Meine Partien“ am Analysebrett führt zur gewählten Zeile zurück. Weitere Aktionen (neu analysieren, Farbe, Gegner vorbereiten, löschen) stehen im Optionsmenü der Zeile. Quellenfilter verwenden `.chip`. Keine Liste am Analysebrett. Gespeicherte Partien bleiben während des Abrufs und bei Fehlern zugänglich.
- Online-Abruf nur im Browser (`window.__NCIMP` aus `nc_shim.js`), nie über PHP, Cron oder einen Server-Umweg. Status mit Zeitpunkt, Ergebnis und betroffener Quelle in `#pvstat` (`role=status`), Fehler mit `icon('warn')` und Klartext.
- **Mit Lichess anmelden** (`69-lichess.js`, Prüfung `tests/lichess-browser.cjs`): OAuth mit PKCE. Einmal anmelden, auf allen Geräten verbunden. Die ganze Seite wechselt zu lichess.org und kommt auf „Spielkonten“ zurück. Der Einmalcode verschwindet sofort aus der Adresse, nur die selbst begonnene Anmeldung löst ihn ein. Die Freigabe liegt verschlüsselt je Benutzer in der Nextcloud (`LichessController.php`, Prüfung `tests/lichess.php`), im Browser nur im Arbeitsspeicher, nie in `localStorage`, Protokoll oder Adresse. Gelesen wird sie erst, wenn eine Ansicht sie braucht. Mit Lichess spricht allein der Browser. Lehnt Lichess sie ab, zählt zuerst der neueste Stand der Nextcloud. Neue Rechte erst in `LI_SCOPE`, wenn eine Funktion sie braucht. Trennen löscht sie auch bei Lichess, ohne Verbindung steht ein Hinweis mit Link. Ein Namensfeld für Lichess gibt es nicht mehr, der Name kommt aus der Anmeldung. Früher eingetragene Namen gelten weiter, bis man sich anmeldet oder trennt.
- Automatik je Konto ausdrücklich im Kontendialog einschalten („Beim Öffnen automatisch holen“, anfangs aus). Beim Einschalten einmal sofort abrufen, danach beim Öffnen nur im sichtbaren, verbundenen Browser und frühestens 12 Stunden nach dem letzten Versuch. Status je Anbieter und Kontoname in `ot-imp` (geräteübergreifend als state `imp`): Automatik, letzter Versuch, letzter Erfolg, neue Partien, Fehler. Ein Lauf ohne neue Partie zählt als Erfolg. Offline wird kein Versuch verbucht. Eine kurze Sperre (`ot-implock`) verhindert parallele Abrufe in mehreren Tabs. Ein geänderter Kontoname verwirft laufende Antworten und alte Aktivierungen. Bei Teilerfolg fragt „Erneut versuchen“ nur die fehlgeschlagenen Quellen ab. Kein Dialog, keine Navigation, kein Wechsel der geöffneten Partie durch die Automatik.
- Bei 390 px eine Spalte mit umbrechenden Filtern und vollständigen Beschriftungen. Vorhandene Theme-, Schrift-, Abstands- und Rundungsvariablen sowie `--tap` verwenden. Texte in allen elf Sprachen über `T` oder `stT`.
- Prolog, Freischaltungen, Rundgang und Leerzustände nennen dasselbe Ziel. Kapitel 5 führt Fridolin und „Dein Schatten“ ein und öffnet „Meine Partien“.

### Partieanalyse und Übung

- **Eine Stelle für alle Knöpfe** (`#zact`): direkt unter der Zugleiste, beim Üben direkt unter dem Brett, am Rechner unter dem Text rechts. In jedem Zustand derselbe Platz, auf dem Handy ohne Scrollen zu sehen. Vor der Auswertung steht dort genau ein Knopf, danach „Üben (Anzahl)“, „Chat“, „Teilen“, „Erklären“.
- **Kein Ziel doppelt:** „Üben“ führt zu den Fehler-Puzzles, „Erklären“ zum ersten Moment, „Chat“ zum Trainergespräch. Dort steht auch die KI-Erklärung. Eine zweite Moduswahl gibt es nicht.
- **Zurück heißt zurück** (`trainingBar`, `PV.open`): Der Pfeil oben führt in „Meine Partien“, ins Profil oder in den Bereich, aus dem die Partie geöffnet wurde. Ein zweiter Rückweg weiter unten ist überflüssig. Prüfung: `tests/richtung-browser.cjs`.
- „Meine Partien“ öffnet die gewählte Partie im vorhandenen Analysebereich. Der Überblick nennt die Zahl der eigenen wichtigen Momente und die Zahl der Übungsstellungen getrennt. Nur verlässliche Fehler mit einer passenden Fortsetzung und bekannte Theorieabweichungen gehören in die Übungsrunde. Theorieabweichungen sind kein Beleg für schlechte Züge.
- „Üben“ öffnet die vorhandenen Fehler-Puzzles vor dem gespielten Zug. Noch offene und mit Hilfe gelöste Stellungen haben Vorrang. Während der Suche bleiben Bewertung und Lösung verborgen. Gibt es keine geeignete Stellung, führt die Hauptaktion zu den Momenten oder zum Nachspielen. Kein inaktiver Übungsknopf.
- „Lösen“ öffnet das Fehler-Puzzle beim gleichen Halbzug. Die Analyse erklärt den gespielten Zug, die belegte Folge, eine Alternative und eine Prüffrage. Nur nachspielbare Folgen markieren. Bei unsicherer Ursache neutral bleiben.
- Für die Rundenbilanz zählt je Stellung der erste Abschluss der aktuellen Runde. Selbstständig, nach Fehlversuchen, mit Hilfe, Lösung angesehen und übersprungen getrennt ausweisen. Überspringen verändert den Verlauf nicht. Nach eingeblendeter Lösung, Tipp, geöffneter Partiehilfe oder gestellter Trainerfrage gilt eine Wiederholung lokal 24 Stunden als unterstützt. Fehlversuche gehen beim Blättern nicht verloren. Nach dem letzten Moment und nach der Übungsrunde kommt wieder der Überblick. „Meine Partien“ führt zur gewählten Zeile zurück. Eine verspätete Prüfung darf keine andere Stellung bewerten.

### Persönliche Rückmeldungen am Brett

- Eine Partie hat genau einen Ausgang, auch wenn Mission und Wertung sie auswerten. Nur beobachtete erste Siege erhalten ein Datum. Frühere Siege ohne Zeitstempel bleiben undatiert.
- In der Reise stehen Begegnungen und der Einstieg in die Geschichte im Vordergrund. Hinweise zu älteren Spielständen stehen unter Profil → Verlauf → Fortschritte.
- Die erste Puzzle-Hilfe folgt der Unterrichtsmethode des Trainers. Fragen werden auf einer Brettkopie gebildet. Die Lösung und die Wertung bleiben für alle Trainer gleich.
- Die zusätzliche Probe setzt eine selbstständige Wiederholung und mindestens 48 Stunden Abstand zur Vergleichsaufgabe voraus. Nur eine unbekannte Stellung derselben Farbe und desselben Motivs anbieten. Übung und Anwendung in einer Partie getrennt ausweisen.

## 2. Bausteinkatalog

Zum Ansehen und Kopieren: [Design-Baukasten](../tools/baukasten.html): Allgemeines, Fenster und Hinweise, Eingaben, Listen, Formen am Brett und jede Hauptseite. Er nennt 28 Formen, alles andere ist ein Beispiel dafür (`mit` in `tools/baukasten/bausteine.json`). Vor einer neuen Form erst dort nachsehen. Nach Änderungen am Aussehen `node tests/baukasten.cjs --schreiben` ausführen.

| Zweck | Baustein und Einsatz |
|---|---|
| Hauptaktion | `.btn.pri` für den nächsten Schritt. Für weitere Aktionen `.btn`, für kurze Beschriftungen `.btn.sm` mit unveränderter Tippfläche. |
| Auswahl | `.seg.tabs` für einen Ansichtswechsel, `.chip` für Filter. Beide eckig, das Gewählte mit braunem Rand (seit 26.12.2026). Auswahlzustand auch für assistive Technik kennzeichnen. |
| Aufklappen | `details`: frei auf der Seite eine weiße Karte, in einer Karte oder Sprechblase nur eine Zeile. |
| Karte und Liste | Listen (`.tbox`, `.miList`, `.hjrank`) und Hinweiskarten (`.gcard`) sind immer weiße Karten (`--card`, `--r-l`, `--sh-1`), nie beige. Beige bleiben Sprechblasen. |
| Liste | `.tbox` mit `.trow`, Text in `.tgh`, Aktionen in `.tgb`. Listenknöpfe `.btn.tl.sm` bleiben neutral. |
| Training | `.gcard` als Karte, `.tdrow` für Plan und Extras. Vorhandenes Markup und seine Zustände wiederverwenden. |
| Spielbrett | Neue Spielarten verwenden `#board` über `EXTM` und `extG/extTap/extCard`. Kein eigenes Spielfenster oder zweites Spielbrett. |
| Brettinformationen | `#ocard` mit `#otitle`, `#olabel`, `#oside` und `#otext`. `extRow(a,b,primary)` setzt die Aktionen in `#prepa` und `#prepb` zurück. `primary` ist `'a'`, `'b'` (Standard) oder `null`. |
| Gespräche | `coBubHTML(text)` oder `.cobub.one` mit `coach()` für den Trainer, `.obub` für Gegner. |
| Fortschritt | `.hhbar` für Kapitel, `.goalCard` und `.crest` für Lernziele und Wappen. Stufe und Wert auch als Text zeigen. |
| Dialoge und Rückmeldungen | `hjModal` für Details, `hjToast(text,xp)` für kurze Bestätigungen. Ein Fehler bleibt lesbar und bietet einen nächsten Schritt. |
| Leere Ansicht | In einer Karte mit `.hint` erklären, welche Daten fehlen und wie sie entstehen. Fehlende Messwerte als Strich statt als Null zeigen. |
| Symbole | `icon(name)` aus `01b-icons.js`. Keine neuen Emojis in Bedienelementen. Ausnahmen sind ★ und ☆ sowie Figurensymbole aus `CHARS`. Symbolknöpfe brauchen zugängliche Namen. |

## 3. Grundwerte und Sprache

- Gold (`--action` mit `--action-ink`) kennzeichnet die sichtbare Hauptaktion einer Gruppe. Braun im hellen und der warme Akzent im dunklen Schema (`--acc`) kennzeichnen Auswahl, Symbole und Kurven, der Tastaturfokus trägt `--ink`. Nebenabenteuer und gleichwertige Alternativen bleiben neutral.
- `--font-story` für Seitentitel, Abschnittsüberschriften, Erzählungen und Figurenrede. `--font-ui` für Bedienelemente, Messwerte, Hilfen und Beschriftungen. Am Anfang stehen `-apple-system` für Safari und `BlinkMacSystemFont` für Chrome am Mac, beide sind nötig. Die Liste nennt feste Schriften vor `system-ui`: Unter Linux wäre das oft eine sehr breite Schrift, mit der Kacheltitel drei Zeilen bräuchten. Seitentitel in 2xl, Abschnittstitel in xl. Figuren und Schachnotation behalten ihre Zeichen.

Die gemeinsame Quelle ist der Abschnitt „Designsystem“ in [trainer.html](../src/trainer.html). Der Build übernimmt die Grundwerte auch für die Turnierseite.

| Eigenschaft | Vorgaben |
|---|---|
| Schrift | `--fs-xs` 12, `--fs-s` 14, `--fs-m` 16, `--fs-l` 18, `--fs-xl` 22, `--fs-2xl` 28, `--fs-3xl` 34 px |
| Hierarchie | Begrüßung 3xl, Seite 2xl, Abschnitt xl, Kartentitel l, Text m, Zusatz s, Beschriftung xs. Ganze Sätze sind auch am Handy mindestens `--fs-s` groß, `--fs-xs` gehört kurzen Angaben |
| Gewicht | `--fw-r`, `--fw-m`, `--fw-b`, `--fw-x` |
| Abstände | `--sp-1` bis `--sp-6` für 4, 8, 12, 16, 24 und 32 px |
| Rundungen | `--r-xs`, `--r-s`, `--r-m`, `--r-l`, `--r-xl`, `--r-pill` |
| Farben | `--ink`, `--mute`, `--acc`, `--acc-ink`, `--acc-soft`, `--surf`, `--surf2`, `--card`, `--bg`, `--line`, `--ok`, `--bad`, `--gold` |
| Brett | `--b-last`, `--b-sel`, `--b-hint`, `--b-err`, `--b-dest`, `--b-good`, `--b-bad`, `--b-plan` |
| Bedienung | `--tap` für mindestens 40 × 40 CSS-Pixel pro Aktion. Das Symbol darin darf kleiner sein. Tastaturfokus sichtbar halten. |

Neue Stile über Klassen und Grundwerte definieren. Keine festen Schriftgrößen, Hex-Farben oder Inline-Stile. Dynamische Bildquellen und Fortschrittswerte gehören in die bestehenden Hilfsfunktionen. Kontrast in beiden Farbschemata prüfen.

Texte über `T(key)` in [texts.csv](../l10n/texts.csv) oder `stT([de,en])` in [ui.csv](../l10n/ui.csv) für alle elf Sprachen pflegen. Freundlich und kurz in der Du-Form schreiben. Gegner beim Namen nennen. Einzahl und Mehrzahl beachten. Werte auch ohne Farbe verständlich machen.

## 4. Automatische Prüfung und Sichtkontrolle

```bash
python3 src/build.py
python3 tests/design_test.py
python3 tests/design_rules_test.py
npm ci --prefix tests --ignore-scripts
tests/node_modules/.bin/playwright install --only-shell chromium
node tests/design-browser.cjs
```

Der Quelltest durchsucht eigene HTML-, CSS- und JavaScript-Dateien unter `src/`, einschließlich Reise und Turnier, sowie die eigenen Nextcloud-Stile, Skripte und PHP-Templates. Fremdcode unter `vendor/` und `stockfish/` bleibt ausgenommen. Die Tests erkennen typische Muster. Dynamisch zusammengesetztes Markup und alle CSS-Kaskaden lassen sich so nicht vollständig beurteilen.

Alle geprüften Quellen müssen ohne historische Ausnahmen bestehen. Die Palette für Grafiken liegt in `src/app/00-art.js`, die CSS-Farben im Theme. Dynamische Maße, Bildquellen und Positionen werden als benannte CSS-Variablen übergeben. Sichtbare HTML-Beschriftungen werden getrennt von internen Icon-Schlüsseln geprüft.

Der Browserlauf lädt die gebaute Oberfläche mit Testdaten. Für Heute, Trainingsübersicht, Übungsbrett, Spielauswahl mit Bots, Freunden und Plattformen, Gegnerliste, Spielpartie, Reisekarte, Kapitel mit Minispielen, Minispiel-Erststart, Minispielbrett, Profil ohne und mit Vergleichswerten, Meine Partien, Analyseüberblick, Übungsstellung und Lösung entstehen 102 Aufnahmen bei 390, 768 und 1280 px in Hell und Dunkel. Geprüft werden unter anderem die Seitenbreite, ausgewählte Tippflächen, sichtbare Hauptaktionen je direkter Gruppe und das Überlappen der Kartensteuerung. Die Bilder allein entscheiden nicht über die Freigabe.

Auf GitHub laufen Tests und Ansichten in vier Gruppen gleichzeitig (`tests/gruppen.cjs`). Jede Datei `tests/*-browser.cjs` läuft von selbst mit. Eine Gruppe allein: `node tests/design-browser.cjs --teil 2/4`. Am Ende steht, welcher Test wie lange gebraucht hat.

Im GitHub-Lauf die vier Artefakte **design-…** herunterladen, entpacken und je `index.html` öffnen. Die Galerie zeigt helle und dunkle Varianten nebeneinander. Vor dem Zusammenführen mit dem letzten Stand und mit einer bestehenden Ansicht vergleichen. Insbesondere Textumbruch, Fokus, Kontrast, Knopfreihen und den nächsten Schritt kontrollieren. Neue Dialoge, seltene Spielzustände und das Turnier zusätzlich manuell prüfen.


### Abnahme für jede Änderung der Oberfläche

1. Im Pull Request die betroffenen Ansichten, den Rückweg und die verwendeten Bausteine nennen. Bei einer neuen Ansicht die Browsermatrix und mindestens eine überprüfbare Erwartung ergänzen.
2. Die Tests prüfen unter anderem Reihenfolge und Inhalt der Reihen, freigeschaltete Minispiele, Sterne, Vorschaugrenzen, Erststart, Tippflächen und Rückkehr vom Brett samt Fokus. Gegenproben in `tests/design_rules_test.py` müssen verbotene Muster erkennen. Keine Ausnahmelisten oder gelockerten Prüfungen für einzelne Änderungen.
3. Nur mit grünen GitHub-Jobs `check` und `design` sowie nach Sichtkontrolle der betroffenen Ansichten zusammenführen. Wenn sich eine Gestaltungsregel bewusst ändern soll, vorab mit René abstimmen und Regel, Beispiele, Implementierung und Tests gemeinsam aktualisieren. Ein grüner Test allein bestätigt keine visuelle Übereinstimmung.

## Wiederholung und Nachweise

- Bei gemischten Aufgaben bleiben erste Entscheidung und Übungsdatum erhalten. Pro Lerntag zählt der erste Versuch. Die Richtwerte für die nächste Wiederholung sind 2 Tage nach Hilfe oder Fehler, sonst 4, 8, 16 und 30 Tage. Bei erschöpftem Vorrat darf freies Üben früher auf die am längsten ruhende Stellung zurückgreifen. Spiegelungen teilen die Pause. Der 90-Tage-Test prüft Abwechslung auch nach der ersten Runde durch den Vorrat.
- Feldkoordinaten liegen auf dem Kartenhintergrund außerhalb der Spielfläche. Pfeile, Tastaturfokus und Zugmarkierungen beziehen sich auf dieselben acht Felder. Analyse und Fehler-Puzzle stehen im Kopf der Brettansicht. Die Analyse erklärt den gespielten Zug sofort. Das Puzzle beginnt vor dem Zug und hält die Lösung auch im Teilen-Dialog zurück. Tipp, Trainerchat, Teilen und Weiter stehen direkt in einer Symbolleiste wie bei den Spielpartien. Die PGN-Ansicht in Dateien verwendet Chessground mit denselben Figuren und Koordinaten.
- Während einer Zugfolge ersetzt die sichtbare Wirkung die ursprüngliche Frage. Nach der Rückkehr gilt wieder die Ausgangsstellung. Bei selbstständigen Lösungen den tatsächlichen Zug und seine Wirkung erklären.
- Selbst gelöst bezeichnet einzelne belegte Lösungen. Gefestigt gilt vorläufig ab drei verschiedenen Stellungen desselben Motivs an mindestens zwei Tagen. Für die Anwendung ist ein Beleg in einer Partie nötig. Ohne Nachweise die Lernprobe anbieten und ergänzende Informationen einklappen.
- Nach drei verschiedenen Stellungen und drei selbstständigen Erfolgen zuletzt steht nur noch die kurze Selbstfrage. Nach fünf bleibt die Frage auf Wunsch abrufbar. Die bestehende Rückkehr bei Schwierigkeiten bleibt erhalten. Der Tagesplan erklärt die älteste fällige Wiederholung nur anhand eines gespeicherten Ergebnisses.
- Nur vor freien Bot-Partien ein kürzlich geübtes Motiv nennen. Nach der Partie ausschließlich nachgespielte Beispiele ohne Trainerhilfe aufgreifen. Minispiele zeigen ihr Lernziel direkt auf der gemeinsamen Kachel.

## Schachpartie im Chat

- Talk-Picker „Schachpartie“ („/“ im Chat): eine kurze Auswahl ohne Vue. Ohne verlässlichen Raumkontext startet „Gegner auswählen“. Offene Herausforderungen gelten sieben Tage. Eine neue Suche löscht die vorherige Auswahl. Die Hauptaktion ist „Partie anlegen“, „Abbrechen“ bleibt daneben. Kein `<form>`: Ergebnis ist nur der Partie-Link als `submit`-Ereignis. Die Stile in `css/st-reference.css` nutzen Nextcloud-Variablen für Farben und eigene `--stp-*`-Variablen für Abstände und Rundungen; Tippflächen 44 px.
- Offene Herausforderung: Für Fremde ist „Herausforderung annehmen“ die Hauptaktion, daneben „Link kopieren“. Für die Person, die herausfordert, „Zurückziehen“ mit Rückfrage. In der Liste steht „Offene Herausforderung“ statt eines leeren Gegnernamens.
- Chat-Spalte unter der Freundespartie: nur mit Talk und echtem Gegner, nie bei offener Herausforderung oder Bots. Kopf als Knopf mit `aria-expanded` und Zähler für Ungelesenes, „In Talk öffnen“ als Link. Erst bewusstes Öffnen verbindet mit Talk. Auf dem Desktop bleibt das Öffnen nur für die zuletzt gewählte Person und das jeweilige Konto gemerkt. Auf dem Handy startet der Chat zugeklappt. Enter sendet, Umschalt+Enter macht eine neue Zeile. Beim Verlassen der Freundespartie endet der Abruf.

## Nachbesprechung

- Profil → Meine Partien → Optionen → Nachbesprechung und Spielen → Gegner → beendete Partie verwenden dieselbe schreibgeschützte Zugfolge auf dem Hauptbrett. Der Rückweg führt zur jeweiligen Liste. Laufende Partien erhalten diese Aktion nicht.
- Die Zugnavigation zählt ab der geladenen Stellung. Halbzug 0 ist die Ausgangsstellung. Bei einer Partie aus der Grundstellung zeigt Halbzug 28 die Stellung nach dem 14. Zug von Schwarz. Zugnummer und Farbe bei abweichender Start-FEN aus dem Brett lesen.
- Die eigene Notiz gehört zum ausgewählten Halbzug. Ein Sprechblasensymbol markiert gespeicherte Notizen in der Zugliste. Ungespeicherte Eingaben bleiben während der Sitzung der Stellung zugeordnet. Speichern ist die Hauptaktion, Teilen bleibt neutral.
- Stellung teilen zeigt den ausgewählten Zug und erklärt die Freigabe der ganzen Partie. Empfänger gezielt auswählen, Gegnername zunächst verborgen, Frage immer leer. Link erst nach Bestätigung anzeigen. Die Talk-Karte zeigt nur den Titel. Die empfangende Person kann die Zugfolge durchgehen, ohne Notizen, PGN-Kopfzeilen oder Analysewerte zu erhalten.
- Auf einer Test-Nextcloud mit drei Konten überprüfen. A schreibt eine Notiz und gibt B eine Stellung mit Frage frei. C kann mit demselben Link keine Daten laden. B verliert nach Widerruf, Spielentfernung oder Wegfall der Gruppenberechtigung den Zugang beim nächsten Abruf. Auch bei deaktiviertem Talk funktioniert der Link. Bereits gelesene Inhalte können nicht zurückgeholt werden.

## Benachrichtigungen

- Unter „Nextcloud → Persönliche Einstellungen → Schachtrainer“ liegt der aufklappbare Bereich „Nextcloud-Benachrichtigungen“. Er ist nur in der Nextcloud sichtbar. Einstellungen erst beim Öffnen laden. Gruppen mit Legende und Symbol für Reise, Spielen und Trainieren. Jede Zeile ist als Ganzes bedienbar. Schmale Ansichten stapeln die Gruppen. Eine Speicheraktion, Status direkt daneben.
- Keine vorausgewählten Kategorien. Ruhezeit in der angezeigten Zeitzone, ab einschließlich Start bis ausschließlich Ende. Gleiche Stunden deaktivieren die Ruhezeit. Spieleanfragen und Zugmeldungen behalten die bisherigen Regeln.
- **Herausforderungen halten die Tagesgrenze ein** (René, 27.12.2026): höchstens eine Meldung am Tag. Alle offenen Revanchen und der Weltmeister stehen zusammen darin und gehen vor Lernimpulsen, so geht keine verloren. Eine einzelne führt zu ihrer Karte, mehrere führen zu den Herausforderungen unten in „Heute“. Alle hängen am Häkchen „Herausforderungen und Revanchen“.
- Ein Link startet keine Aufgabe und ersetzt keinen Spielstand. Rivalen führen zur Auswahl unter Bots. Kalender und Winter führen zum offenen Kapitel, nach Ablauf zur Reise. Neue Trainer öffnen die Auswahl. Eine Pause oder ein belegter Lernfortschritt führt zum Tagesplan. Nachbesprechungen prüfen beim Öffnen erneut die Freigabe.
- [Didaktik der Meldungen](didaktik.md) beachten. Bei Änderungen die Profilansicht in beiden Farbschemata bei 390, 768 und 1280 Pixeln prüfen. Bei deaktivierten Kategorien darf auch während der nächsten Hintergrundläufe keine Meldung entstehen.

## Vorschau und freiwilliger Wiedereinstieg

- Unter „Nextcloud → Persönliche Einstellungen → Schachtrainer“ beginnen Reise, Spielen und Trainieren eingeklappt. Jede Überschrift nennt die Zahl der gewählten Kategorien und die Gesamtzahl. Eine Beispielmeldung lässt sich vor der Aktivierung lesen. Aufklappen verändert keine Auswahl. Erst „Speichern“ übernimmt die Änderungen.
- Ruhezeit, Zeitzone, Tageslimit und die Ausnahme für persönliche Einladungen direkt bei den Einstellungen erklären. Gleiche Anfangs- und Endzeiten deaktivieren die Ruhezeit. Speicherung und Fehler im selben Bereich melden.
- Eine Meldung öffnet eine Ansicht. Aus einer Pause oder einer bestätigten Fähigkeit entsteht ein einmaliges Angebot oben auf „Trainieren“. Nur sein Knopf öffnet die Stellung. Der Rückweg bleibt erhalten.
- Die Beispiele entsprechen den fünf Stimmen aus dem [Didaktikhandbuch](didaktik.md). Die Prüfung umfasst die aufgeklappte Vorschau und den Wiedereinstieg in drei Breiten und beiden Farbschemata. Beim Prüfen des Rückwegs sicherstellen, dass eine angefangene Partie erhalten bleibt.

### Vorgaben und Lernpartien

Vorgaben und Lernpartie stehen ausschließlich unter „Trainieren“ → „Übungspartien“ (`vgCards`). Bei einem gewählten, freigeschalteten Gegner mit mindestens 150 Elo Vorsprung erscheinen die vier direkten Möglichkeiten. Eigene Bots und externe Gegner sind ausgenommen. Die Spielauswahl bleibt auch nach einer Aktualisierung frei von Trainingsstufen. Die Partie beginnt sofort mit der zuletzt gewählten Farbe und Zeit, ein kurzer Hinweis erklärt die Vorgabe. Nur wenn noch eine Partie läuft, fragt die App vorher. „Zur Spielauswahl“ führt zur normalen Auswahl mit der Möglichkeit, eine angefangene Partie fortzusetzen.

### Eine Hauptaufgabe je Ansicht

- Nur der Name öffnet die Trainerwahl. Das Porträt ist dekorativ.
- Nach einem Erinnerungslink ist die Einzelstellung auf Trainieren die einzige Hauptaktion. Mit eigener Tageszeit führt die Erinnerung zum Tagesplan auf „Heute“.
- Spielen zeigt vor dem Start entweder die passende Lernfrage oder die Einladung des Gegners. Die Bilanz folgt unter der Auswahl. Fortsetzen hat Vorrang.
- Reise betont auf der Karte die gewählte Station. Nach Abschluss der Reise bleibt der Neustart auf der Karte eine Nebenaktion.
- Profil hat keine Hauptaktion. Aktualisierungen erhalten den offenen Zustand der Aufklapper.

### Persönlicher Unterricht in Taktik und Fehler-Puzzles
- Die Rückfrage nach einem Versuch bezieht sich nur auf den versuchten Zug. Nach der Lösung führt eine aufklappbare Frage zum ersten eigenen Lösungszug. Erna prüft Schläge auf das Zielfeld, Gustav das frei gewordene Feld, Theo Schachgebote, Fridolin andere legale Züge derselben Figur und Irina die Zahl legaler Antworten. Legal bedeutet nicht gleich gut.
- Ohne KI gibt es im Chat eine lokale Feldaufgabe zum sichtbaren Brett. Sie liest keine Lösungsvariante. Nur das bewusste Aufdecken in einer offenen Übung zählt als Hilfe. Bei Stellungswechsel oder neuem Versuch die Antwort verbergen. Kein Zugriff aus laufenden Fernpartien.

## Turnier

- Die Turnierseite übernimmt die Bedienung des eigenständigen Schachturniers: Gewinnchance als Balken mit Etikett unter jeder offenen Partie, Zuschauerzeile, Sammelbestätigung als Hinweiszeile mit einer Hauptaktion, Spielerliste mit Name, Elo und „Entfernen“ in einer Zeile.
- Spieler-Handy: drei gleich breite Reiter „Mein Spiel / Rangliste / Meine Partien“ mit `role="tab"` und `aria-selected`. Siegerehrung: Platz, „Partie des Abends“ und Abstimmungsknöpfe mit `aria-pressed`, die eigene Partie ist deaktiviert.
- Zen-Modus (Fernseher und Leitung): Grundwerte des Themes, große Schrift, Stand rechts, unter 900 px untereinander. Neue Paarungen blenden gestaffelt ein, bei `prefers-reduced-motion` ohne Bewegung. Gong nur nach Antippen.
- Urkunden als eigene Druckansicht mit Icons statt Schachsymbolen. Breiten aus Daten nur über `--ui-width`.
- Spielerliste der Leitung: je Spieler Name und Elo, darunter rechtsbündig „angemeldet“, „QR-Login“, „Rauswerfen“ (nur angemeldet) und „Entfernen“ (nur ohne Partie). Rauswerfen und Entfernen mit Rückfrage. Der persönliche QR erscheint im bestehenden Dialog und wird nie gespeichert.
- „In Nextcloud sichern“ steht neben der Siegerehrung, die Rückmeldung mit Link „Ordner öffnen“ in der Statuszeile. Urkunden-PDF zeichnet weiße Seiten mit `--gold` und benannten Grautönen, unabhängig vom Farbschema.

### Rückmeldung am Brett und im Profil

- Der Analyseüberblick zeigt die Stellung vor der Entscheidung. „Üben“ startet dort ohne Lösung oder Wertungsbalken. „Erklären“ zeigt den tatsächlich gespielten Zug und seine Folge. Bei Matt werden Angriffsweg und Fluchtfelder aus der Endstellung bestimmt.
- Während des Taktikversuchs bleibt die Ergebnisbilanz verborgen. Thema und Schwierigkeit sind aufklappbar. Nach dem Versuch zählen Ersttreffer, Selbstkorrektur, Denkhinweis, gezeigte Figur und aufgedeckte Lösung getrennt. Bei älteren mehrdeutigen Ergebnissen bleibt die Zuordnung offen.
- Ein erreichter Meilenstein behält sein Datum. Für die spätere Anwendung nur belegte Chancen aus den letzten fünf auswertbaren Partien innerhalb von 28 Tagen zeigen. Ohne spätere Gelegenheit keine Quote anzeigen.

### Freie Lernkarten und Nachweise
- Die drei Unterrichtstasten und beide Kartengruppen bleiben auch bei ausgeschaltetem oder abgeschlossenem Plan sichtbar. Eine angefangene Lernprobe steht oben auf „Heute“ und nur dort.
- Freie Runden verwenden das Hauptbrett. Zurück führt zum Training. Eine freie Runde ändert weder die Taktikwertung noch die Position einer pausierten Lernprobe. Eigene Aufgaben aus Partien haben weiterhin ihren eigenen Einstieg.
- Eine vorläufige Einordnung öffnet Folgeübungen. Für aktuelle Sicherheit zählen die letzten Versuche einschließlich Wiederholungen. Bei Auffrischungsbedarf bleiben frühere Freischaltungen erhalten. Kein Nachweis aus vorgegebenen Zielfeldern.
- Vergleiche aus Partien nur für tatsächlich erkannte Motive und hinreichend viele Gelegenheiten auf beiden Seiten des Vergleichs. Fehlende Daten explizit kennzeichnen.
