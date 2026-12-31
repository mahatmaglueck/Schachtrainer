# Unterricht am Brett · 1.95.8

## Wie ein Schüler beginnt

Es gibt drei Stufen. **Heute** ist die Pflicht: der Tagesplan mit Grund und alles, was fällig ist. **Trainieren** ist die Kür: Oben stehen zusätzliche Aufgaben. **Alle Übungen** darunter enthält alles Weitere, auch das Fällige. Eine angefangene Lernprobe hat Vorrang.

| Bisheriger Einstieg | Aktueller Weg | Rückweg und Nachweis |
|---|---|---|
| Schlagentscheidung | Trainieren → Schlagen oder warten? | Zurück zu Trainieren. Die Vergleichsserie ist eine Übung. Die gesonderte Tagesaufgabe bleibt im Plan. |
| Taktik | Trainieren → Taktik | Nur reguläre Taktikaufgaben verändern die Taktikwertung. |
| Endspiel | Trainieren → Eröffnung und Endspiel, auch die freie Partie mit Uhr | Die Reise speichert einen eigenen lokalen Spielstand. |
| Gemischte Aufgaben | Bei Theo, Fridolin und Irina nach der letzten gelösten Schlagaufgabe „Gemischte Aufgaben“ wählen | Drei wechselnde Aufgaben im Unterricht. Über „Zurück“ kann der Schüler auch direkt zum Plan wechseln. |
| Eigene Fehler | Direktlink unter Trainieren und persönliche Stellung bei vorliegender Fehlerkette | Zurück zum Training. „Meine Partien“ im Profil enthält die Quelle. |
| Partieanalyse | Direktlink und Profil → Meine Partien | Bestehende Partienablage und Analyse. |
| Repertoire | Direktlink unter Trainieren | Zurück zum Training. |
| Gegnervorbereitung | Direktlink unter Trainieren | Ab dem ersten Besuch erreichbar. |

## Erst erklären, dann üben

Kommt ein Thema zum ersten Mal, steht über der Aufgabe in ein bis zwei Sätzen, was es bedeutet (`lpMeaning`). Vorher prüfte die App Themen wie Opposition, Quadratregel oder en passant, ohne sie je zu erklären. Der Satz verschwindet nach der ersten allein gelösten Karte und kommt zurück, wenn die letzten Versuche alle misslingen (`lpNew`). In der Lernprobe, bei Aufgaben auf Zeit und bei Schlagaufgaben steht er nie: Dort wird gemessen und nicht gelehrt.

Die Züge der Figuren lernt man beim Spielen. In der Partie gegen Lotte sagt sie je Figur einen kurzen Satz, sobald ein Neuling sie zum ersten Mal in die Hand nimmt. Einen Kurs davor gibt es nicht.

Ob das besser wirkt, ist noch nicht mit echten Lernenden geprüft.

## Ein Bauer verändert den Auftrag

Nach …b5 ist der Turm a4 angegriffen. Ohne b7 gewinnt Txa6 den Springer. Steht ein schwarzer Bauer auf b7, folgt auf Txa6 der Zug bxa6. Die Stellung springt nach der Vorführung zurück. Ta3 und andere sichere Turmzüge lösen die Rettungsaufgabe. Fridolin stellt danach zwei Gegenfragen. Wie ändert sich die Bilanz bei einer Dame auf a6? Darf b7 überhaupt zurückschlagen, wenn der Bauer vor seinem König an die b-Linie gebunden ist?

## Sieben Lektionen für die Entwicklung

Die Karten stehen in [lernkarten_master.csv](../inhalte/lernkarten/lernkarten_master.csv) und sind für die fachliche Durchsicht und den Einzelimport gedacht. `node tools/lernkarten.cjs --export strategie-01a` gibt eine Karte als Importdatei aus. Sie werden noch keinem Schüler automatisch als Leistungsaufgabe zugeteilt. Erst A spielen und erklären, dann B ohne Tipp versuchen. Vor dem zweiten Zug soll der Schüler sagen, was der Gegner gegenüber A verändert hat.

| Paar | Leitfrage vor A | Vergleich nach B |
|---|---|---|
| 01a und 01b | Wer schützt d5? | Wann ist Blockieren besser als Schlagen? |
| 02a und 02b | Können die Nachbarbauern d5 angreifen? | Was ändert der Durchbruch vor der Blockade? |
| 03a und 03b | Wo beginnt die Bauernkette? | Welcher Verteidiger ist dazugekommen? |
| 04a und 04b | Wie lange hält der Springer auf d5? | Welche neue Aufgabe findet er auf e4? |
| 05a und 05b | Über welche Linie dringt der Turm ein? | Welcher Bauer sperrt die alte Route? |
| 06a und 06b | Was bleibt nach dem Rückschlag? | Warum lohnt sich derselbe Schlag jetzt nicht? |
| 07a und 07b | Wessen König wird nach dem Abtausch aktiv? | Kannst du den letzten Bauern und deinen Turm behalten? |

Zwei weitere Karten zeigen, wann der Plan nicht passt: **03c** (die Basis der Kette ist gedeckt) und **05c** (offene Linie ohne Ziel). Aufbau und Abnahme stehen in [Designvorlage](../inhalte/lernkarten/DESIGNVORLAGE.md) und [Prozesskarten](../inhalte/lernkarten/PROZESSKARTEN.md).

## Strategiekarten in der App ab 1.88.0

Fällige Prinzipien haben Vorrang. Neue wechseln sich mit den übrigen Lernkarten ab, höchstens drei Prinzipien pro Runde. Eine Lösung ohne Hilfe führt nach 1, 3, 7, 14 und 30 Tagen zu einer anderen Stellung desselben Prinzips. Ein Tipp lässt die Stufe stehen, ein Fehlversuch setzt sie zurück. Die Spielstärke kommt aus den verbundenen Spielkonten, sonst aus der App-Elo ab fünf Partien. Ab 800 Elo entfallen Grundlagenkarten. Die Karten ändern weder Elo noch Taktikwertung.

## Eigene Aufgaben

Lernkarten greifen auf die geprüfte Fehlerkette zurück. Datum, Partiekennung und Zugnummer verorten die Aufgabe. Nach dem eigenen Versuch folgt eine Vergleichsstellung. Ohne geeignete eigene Stellung steht eine gekennzeichnete Beispielkarte bereit. Frühere private Karten bleiben gespeichert. Die Dateien in der Tabelle sind Beispiele für die Entwicklung.

## Fünf Stimmen

| Mentor | Lernziel | Beispiel vor einer Revanche |
|---|---|---|
| Gustav | Eine Veränderung auf dem Brett sehen | Stell dir den Zug vor. Was verändert sich danach? |
| Oma Erna | Bedrohte Figuren erkennen | Ganz in Ruhe, Kind. Was greift die andere Seite an? |
| Theo | Kandidatenzüge berechnen | Prüfe zuerst Schachgebote und Schlagzüge. |
| Fridolin | Den eigenen Plan prüfen | Welche Antwort könnte Ihren Plan widerlegen? |
| Irina | Selbstständig vorausrechnen | Rechne voraus. Was ist die stärkste Antwort? |

Die gespeicherte Trainerwahl prägt die Einladung und den Wiedereinstieg. Bei der Freischaltung spricht die neue Lehrperson. Am Brett haben konkrete Drohungen und die tatsächliche Fehlerursache Vorrang. Die allgemeine Mentorfrage kommt nur zum Einsatz, wenn kein passenderer Hinweis vorliegt.

## Vom Anlass zur Übung

- **Revanche.** Der Rivale erinnert an die letzte Begegnung. Keine erfundenen Zugfolgen oder Behauptungen über frühere Fehler. Die Auswahl zeigt den Denkauftrag und den Bonus vor dem Start.
- **Abenteuer.** Gustav lädt in das Kapitel ein. Der letzte Tag eines begonnenen Kapitels hat besondere Dringlichkeit. Nach dem Abschluss des Winterduells entfällt die Erinnerung.
- **Nachbesprechung.** Die Glocke verrät weder die Stellung noch die Frage. Am Brett hat die persönliche Frage Vorrang. Fehlt sie, fragt die App nach der Wirkung des letzten Zuges oder bei der Ausgangsstellung nach einer Drohung.
- **Pause.** Nach sieben Tagen ohne Training wird eine einzelne Stellung der Grundstufe angeboten. Wenn möglich greift sie ein zuvor schwieriges Motiv auf. Ein Klick öffnet den Trainingsbereich. Erst ein zweiter startet die Übung. Zurück führt zum Tagesplan.
- **Lernfortschritt.** Eine eigenständig gelöste Aufgabe an einem früheren Tag und eine neue, ebenfalls ohne Hilfe gelöste Stellung zum gleichen Motiv belegen die Übertragung. Die Rückmeldung nennt das Motiv. Sie sagt nichts über die allgemeine Spielstärke aus. Erfasst werden ungedeckte Figuren, Gegenschläge und Matt in einem Zug. Ein passendes freiwilliges Angebot berücksichtigt die aktuelle Übungsstufe.

## Reihenfolge und Grenzen

Pro lokalem Tag höchstens ein automatischer Lernimpuls. Ein begonnenes Abenteuer am letzten Tag hat Vorrang. Danach folgen Herausforderungen (alle offenen in einer Meldung), neu belegter Lernfortschritt, Trainerfreischaltung, Wiedereinstieg, letzter Tag eines unberührten Abenteuers und neue Abenteuer. Nicht mehr passende Anlässe entfallen. Persönliche Einladungen zur Nachbesprechung werden getrennt zugestellt. Auch sie beachten die Ruhezeit.

Der Hintergrunddienst berücksichtigt synchronisierte Daten. Ein Fortschritt kann innerhalb von sieben Kalendertagen gemeldet werden, je Motiv nur einmal. Die Pausenerinnerung ist vom siebten bis zum dreizehnten Tag möglich. Eine erneute Trainingseinheit beendet die Pause.

## Tipps, Fehler und Wiederkehr

- **Jeder Tipp sagt etwas Neues.** Was schon als Frage in der Aufgabe steht, zählt nicht als Tipp. Beim Matt nennt der erste Tipp die Zahl der Fluchtfelder, sonst sagt er, ob der Zug schlägt, Schach gibt oder still ist (`tacNudge`). Figur und Feld verrät er nicht.
- **Hilfe zu nutzen, ist kein Scheitern.** Wertung einer Taktikaufgabe: allein gelöst ganz, nur mit dem ersten Tipp halb, nach Fehlversuch oder gezeigter Figur ein Viertel, angesehene Lösung nichts (`Puzzles::score`, gleich in `engine/app/tactics.py`).
- **Was nicht gelang, kommt wieder.** Nach 1, 3 und 7 Tagen, ohne Wertung (`HJ.s.study.again`, höchstens 40). Dreimal allein gelöst ist erledigt, mit Hilfe beginnt es am nächsten Tag von vorn. Im Tagesplan steht es vor neuem Stoff, unter „Trainieren“ in „Wiederholen“.
- **Erst sehen, was jemand kann.** Wer noch nichts geübt hat, bekommt auf „Heute“ zuerst die Lernprobe: sechs Stellungen von etwa 500 bis 1000, höchstens zwei eigene Züge (`LP_PLACE`). Nach zwei Fehlversuchen in Folge ist Schluss. Am ersten Tag folgt darauf das erste Kapitel der Reise, ab dem zweiten der übrige Plan, Neues vor dem, was die Probe schon zeigte. Wer alle sechs allein löst, bekommt bis zu vier schwerere Stellungen (`LP_HARD`, etwa 1200 bis 1800), bis zum ersten Fehlversuch. Die letzte sicher gelöste Stufe zählt als vorläufige Spielstärke.

## Partien und Stoff nach Spielstärke

- **Zehn Minuten sind voreingestellt** (`PlanMinutes`). Ohne Lernzeit fehlen die Lernkarten und damit der eigentliche Lehrplan. In den persönlichen Einstellungen lassen sich 5, 10, 20 oder „Aus“ wählen, jede eigene Wahl bleibt. Die Zeit geht zuerst an die Partie, dann an fällige Fehler, den Schwerpunkt des Tages und an Lernkarten. Neulinge machen zuerst die Lernprobe.
- **Eigene Partiefehler stehen im Tagesplan** (`mistDue`, `mistPlan`), jeden zweiten Übungstag, höchstens drei Stellungen, die leichten zuerst. Sie kommen aus allen ausgewerteten Partien und aus den Grundsätzen der Botpartien. Was heute misslingt, ist an einem anderen Tag wieder dran. Allein Gelöstes kommt nach einer Woche einmal zur Probe.
- **Ein Schwerpunkt je Übungstag** (`tdLead`): an den übrigen Tagen Taktik, Grundübung, Eröffnung oder Endspiel, je nachdem, was am längsten nicht dran war. Eine belegte Schwäche geht bei Gleichstand vor. Die Karten bekommen die übrige Zeit. Bei fünf Minuten wechseln sich Karten und Schwerpunkt ab. Früher nahmen die Karten so viel, dass eine angesehene Eröffnung in vier Wochen nie geübt wurde.
- **Neue Karten sind lösbar** (`lpStart`, `LP_AIM`). Sie liegen etwas unter der eigenen Stärke, damit ungefähr zwei von drei gelingen. Zu Schweres wartet, solange es Leichteres gibt. Die Stärke kommt aus den schon gewerteten Themen, sonst aus Partien oder der höchsten gelösten Stufe der Probe. `tools/leichtekarten.cjs` hält für häufige Themen leichte Stellungen vor. Geprüft wird das mit gerechneten Schülern in `tests/plan185.cjs`, echte ersetzt das nicht.
- **Der Vorrat reicht für Monate** (`STOCK` in `tools/leichtekarten.cjs`). Je Thema liegen auf jeder Stufe Karten bereit, soweit die Sammlung sie hergibt. Ist das Passende trotzdem verbraucht, vertieft der Plan ein sicheres Thema an neuen Stellungen oder wiederholt früher. Höchstens eine Karte am Tag darf deutlich schwerer sein. Gerechnet über ein halbes Jahr zu zehn Minuten am Tag: Mit 600 gelangen im sechsten Monat vorher 6 % der neuen Karten, jetzt etwa die Hälfte. Mit 1000 waren es 23 %, jetzt mehr als sechs von zehn.
- **Kein Thema bleibt hängen** (`stuck`, `lpFits`). Wer alle passenden Karten eines Themas gesehen hat, wiederholt dort. Drei gelungene Tage öffnen das nächste Thema.
- **Kein wachsender Stapel** (`lpDueTrim`). Sitzt ein Thema, genügt davon eine fällige Karte am Tag. Sonst bliebe für Neues keine Zeit.
- **Wer nicht spielt, hängt nicht fest.** Bleibt die Partie aus dem Plan liegen, kommen erst wieder ein, zwei, höchstens drei Übungstage. Danach fragt der Plan erneut.
- **Ein gelesener Plan ist noch nicht gelernt** (`lqOpen`). Einen Tag später fragt der Trainer, welcher von drei Plänen zur Stellung passt, danach nach 7 und 21 Tagen. Falsch beginnt von vorn.
- **Matt in Worten.** Die Erklärung nennt, wer Schach gibt, warum niemand hilft und warum der König nicht wegkommt. Felder und Pfeilketten stehen dort nicht.
- **Der Trainer sagt, was wirklich passiert ist.** Gemessen an 2.626 echten Fehlzügen aus der Lichess-Sammlung nannte er bei 27 % einen Grundsatz, jetzt bei 90 %. Fast immer steckt eine zwingende Antwort dahinter: ein Schach, ein Schlag oder ein Angriff auf Figuren (`grForced`). Der Satz nennt sie. Ruhige Grundsätze gelten nur, wenn auch der Gegner ruhig antwortet. Für Zentrum, offene Türme, Tausch bei Vorteil und verbundene Türme fand die Messung keinen sicheren Beleg, dort schweigt der Trainer.
- **Grundsätze aus allen Partien** (`grFromGames`). Wiederholt sich in Online-Partien ein Verstoß, nennt ihn der Trainer, wenn sonst keiner offen ist. „Seit drei Partien nicht mehr passiert“ sagt er nur bei Botpartien, denn nur die sieht er Zug für Zug.
- **Vorbilder statt Noten.** Großmeisterpartien zeigen nach der Partie, was andere in derselben Stellung spielten. Anders heißt nicht schlechter, deshalb steht dort kein Urteil.
- **Eröffnung, Mittelspiel und Endspiel gehören zusammen.** Der Lernpfad verbindet die Züge einer Eröffnung mit der Taktik, dem Plan und dem Endspiel, die daraus entstehen. So hat jede Übung einen Grund.
- **Ein Grundsatz statt einer Fehlerzahl.** „Zwei Patzer“ hilft nicht weiter, „Prüfe ungedeckte Figuren“ schon. Mehr als zwei auf einmal merkt sich niemand. Zu jedem Grundsatz steht seine Ausnahme, und geübt wird zuerst an der eigenen Stellung.
- **Höchstens zwei Momente je Partie** (`momente` in `21b-momente.js`, #271, seit 1.95.41). Vorher ging der Trainer mit jedem alle Fehler durch, auch die kleinen. Jetzt wählt er die teuersten, die zur Stufe passen: Stufe 1 bis 5 wie bei den Lernkarten, also so viele eigene Züge, wie man rechnen muss. Es zählt, wie weit jemand wirklich rechnet (`rtWeite`), einen Zug darüber, sonst die Elo. Fehler ohne sichtbare Strafe sind eine Frage des Plans und kommen ab Stufe 3, feine Unterschiede erst auf Stufe 5. Woran man wachsen kann, geht bei ähnlichem Preis vor. Fehler aus Zeitnot bleiben außen vor. Jeder Moment wird bis zum Merksatz erklärt, bis 1200 Elo Zug für Zug, darüber fallen Schritte weg, die nur sagen, was man ohnehin sieht (`moSchritte`).
- **Fragen, bevor er vermutet** (`21c-rueckfrage.js`, #268, seit 1.95.42). Ob jemand etwas übersehen, sich verrechnet oder zu schnell gezogen hat, steht nicht auf dem Brett. Deshalb fragt der Trainer nach einem groben Patzer einmal kurz nach, solange die Erinnerung frisch ist. Die Antwort zählt mehr als seine Vermutung (`rfUrsache`): Nein heißt übersehen, zu spät heißt zu schnell gezogen, ja heißt verrechnet, beim Tausch falsch eingeschätzt. Bei der Rechentiefe zählt, wie tief die Strafe liegt: Wer kürzer gerechnet hat, hat sich verrechnet, und die Tiefe gilt als übersehen (`HJ.s.tief`). Wer weit genug gerechnet hat, hat falsch bewertet. Benannt wird nur, was die Rechnung sicher zeigt.
- **Lob muss verdient sein** (`21d-starkezuege.js`, #274, seit 1.95.43). Wer für jedes Zurückschlagen gelobt wird, hört beim Lob bald nicht mehr hin. Ein Zug gilt als stark, wenn der zweitbeste ein Fehler gewesen wäre (0,2 Gewinnchance schlechter). `!!` gibt es, wenn alles andere die Stellung verdirbt (0,4) und der Zug erst falsch oder unscheinbar aussieht: Er gibt eine Figur her, oder sein Sinn zeigt sich erst mit dem nächsten eigenen Zug. Selbstverständliches zählt nicht: der einzige legale Zug, Zurückschlagen, sichtbarer Materialgewinn, Matt in einem Zug, Eröffnungswissen und Stellungen, in denen fast alles gewinnt oder verliert. Gemessen an 66 Übungspartien fragt die Auswertung im Schnitt anderthalbmal je Partie nach, das kostet rund 5 % mehr Rechenzeit, nie mehr als ein Drittel.
- **Lob nennt den Grund** (`21e-lob.js`, #275, seit 1.95.44). „Durchgerechnet“ sagt mehr als „gut gemacht“: Wer weiß, was er richtig gemacht hat, kann es wiederholen. Das Schlagwort beschreibt den Zug und nicht die Person. Belegt es das Brett nicht, bleibt es beim Zeichen. Gefragt wird höchstens einmal je Partie, beim stärksten Zug, denn Lob soll keine Prüfung sein. Bauchgefühl nimmt das Lob nicht weg, zählt aber nicht als Fortschritt. Fortschritt heißt: In den letzten fünf Partien kam eine Ursache mindestens zweimal seltener vor als in den fünf davor und ihr Gegenstück mindestens zweimal häufiger.
- **Nach der Partie erst fragen, dann zeigen.** „Wo ist die Partie gekippt?“ steht vor der Analyse. Wer kurz selbst überlegt, lernt mehr aus der Antwort.
- **Eigene Fehler sind der beste Stoff.** Gruppiert wird nach Fehlerart, weil sie sagt, was zu üben ist. Eine Elo je Stellung wäre geraten, denn niemand sonst löst sie.
- **Der Gegner passt.** Die Partie im Plan geht gegen jemanden in der Nähe der eigenen Stärke, nicht gegen den Bot vom ersten Tag. Wer selbst einen passenden gewählt hat, behält ihn.
- **Spielen gehört zum Plan.** An jedem zweiten Tag schließt eine Partie den Tagesplan ab, höchstens an drei von sieben Tagen (`gameDue`). Gegen Bots, auf Lichess oder auf Chess.com zählt gleich. Verlangt die Reise ein Duell oder ist eine Partie offen, gilt das als Partie. Bei zehn Minuten Lernzeit wechseln sich Spieltage und Übungstage ab, bei fünf Minuten passt keine Partie hinein.
- **Bekanntes wird übersprungen** (`skillKnown`). Belegt ist die Spielstärke durch ein Spielkonto oder ab fünf gewerteten Partien, sonst zählt die Lernprobe. Stufe 1 gilt ab 900 als bekannt, Stufe 2 ab 1100, Stufe 3 ab 1400, Stufe 4 ab 1700, Stufe 5 ab 2000. Rochade, en passant und Umwandlung gelten schon ab 900 als bekannt. Zeigen eigene Fehler eine Lücke, kommt der Stoff trotzdem. Ohne Beleg wird nichts übersprungen.
- **Endspiele passen zur Stärke** (`min` und `max` in `ENDG`). Reihenfolge: Kapitel der Reise, zuletzt nur mit Hilfe gelöst, neu, dann Wiederholung nach 7, 21 und 60 Tagen. Ist nichts fällig, bleibt der Platz für anderes frei.

Die Grenzen sind begründete Startwerte, keine Messung an Schülern.

## Endspiele

Jedes der vierzehn Endspiele hat eine Leitfrage, drei Schritte und vier Stellungen (`13b-endspiel-wege.js`, `more` in `ENDG`).

- **Am Brett steht zuerst nur die Frage.** Der Lösungsweg liegt unter „So geht es“ und markiert den Schritt, der gerade dran ist.
- **Drei Tipps:** Der erste nennt den Schritt und zählt nicht als Hilfe. Der zweite markiert die Figur, der dritte zeigt den Zug.
- **Der gezeigte Zug passt zum Schritt,** wenn er nachweislich genauso schnell vorankommt. Sonst heißt es „Stark ist hier …“. Kein Tipp führt beim Gewinnen in eine Stellung zurück, die schon da war.
- **Verschenkt ein Zug den Gewinn oder das Remis,** sagt die App das sofort, wiederholt den Schritt und bietet „Zurücknehmen“ an. Danach zählt die Stellung als mit Hilfe gelöst.
- **Nach jeder gelösten Stellung kommt eine andere,** auch bei der Wiederholung nach Tagen. „Neu starten“ bleibt bei derselben.

**Ausgerechnet statt geschätzt** (`13a-endspiel-tabelle.js`): Dame, Turm, zwei Türme und Bauer gegen König kennt die App vollständig. Tipp, Urteil und die Verteidigung des Gegners stimmen dort auf jedem Gerät, auch ohne Stockfish. Bei zwei Türmen bleibt der eigene König stehen. Ein Umweg von einem Zug ist nur erlaubt, wenn er zum gelernten Schritt passt und das Zuglimit sicher reicht. Lucena und Philidor haben zu viele Figuren dafür und nutzen weiter Stockfish. Prüfung: `tests/endspiel-tabelle.test.cjs` und `tests/endspiel-browser.cjs`.

Geprüft: die 28 Stellungen der ersten sieben Endspiele mit der Endspieldatenbank von Lichess. Das Urteil „verschenkt“ stimmte bei allen 183 geprüften Zügen mit ihr überein. Nur nach den eigenen Tipps gespielt, führen alle 28 gegen Stockfish zum Ziel. Ohne Stockfish im Browser fehlt das Urteil nur bei Lucena und Philidor.

**Sieben Endspiele aus dem Schachwissen** ([schachwissen.md](schachwissen.md), Themen 1 bis 8): Ein Bauer hält zwei, Der falsche Läufer, Wettlauf der Bauern, Durchbruch, Opposition aus der Ferne, Ein Zug in Reserve, Opposition rettet Remis. Vorgeschlagen werden sie ab 900 bis 1400 Elo. 24 der 28 Stellungen sind mit der Endspieldatenbank geprüft, der Durchbruch hat dafür zu viele Steine und ist mit Stockfish geprüft. Das Urteil „verschenkt“ lag bei 738 nachgeprüften Zügen einmal falsch, und nur bei sehr knapper Rechenzeit. Der Abzeichen-Stand „Endspiele“ bleibt bei sieben, damit niemand ein Abzeichen verliert.

## Spiel statt Belehrung

Wer am Anfang steht, lernt eine Gewohnheit leichter im Spiel als aus einem Satz. Darum gehört zu den Grundsätzen, die Anfänger am häufigsten verletzen, ein Minispiel, das genau diese Gewohnheit braucht (`NA_RULE`, `naFor`):

| Was immer wieder passiert | Spiel | Was du dabei übst |
|---|---|---|
| Figur steht ungedeckt | Bärenjagd | vor jedem Zug sehen, wohin der andere schlagen kann |
| Absicht des Gegners übersehen | Turmschmaus | erst die Antwort suchen, dann naschen |
| Dame verliert Zeit oder geht verloren | Damenkränzchen | mit der Dame außer Reichweite bleiben |
| König bleibt im Endspiel stehen | Königsbuffet | den König als Figur benutzen, dem anderen König Felder nehmen |
| Antwort des Gegners übersehen | Bärenjagd | vor jedem Zug prüfen, womit der andere antworten kann |
| Schlagabtausch nicht zu Ende gerechnet | Zwei gegen eine | eine Figur deckt die andere |
| König nicht an den Rand gedrängt | Fang den König | ihm Reihe um Reihe wegnehmen, ohne die Dame zu verlieren |
| Freibauer blieb stehen | Acht gegen einen | Bauern laufen lassen, die einander decken |
| König holt den Freibauern nicht ein | Königslauf | dem anderen König den Weg versperren |

Ist ein Spiel in der Reise noch nicht frei, kommt das nächste passende.

- Die eigene Stellung bleibt der erste Schritt. Das Spiel kommt dazu und ersetzt keine Übung.
- Ab etwa 1000 Elo steht es nur noch auf der Seite des Grundsatzes, nicht mehr auf der Ergebniskarte.
- Danach verbindet der Trainer beides: Er erinnert an die eigene Partie, in der genau das passierte, und bietet die Stellung an (`naBridge`).
- Ein gewonnenes Spiel zählt nicht als eingehaltener Grundsatz. Das zeigt erst die nächste Partie.

## Trainerprüfungen und starke Gegner

- **Jede Prüfung hat drei Aufgaben** zu dem, was auf der Reise bis dahin dran war (`STUDY_EXAM`). Bei Gustav Grundlagen, bei Erna Deckung, Mattabwehr und Umwandlung, bei Theo Falle, Gabel und Matt in zwei, bei Fridolin zwei Doppelangriffe und Matt in drei. Bestanden ist sie nur ohne Hilfe, ein neuer Versuch bringt andere Stellungen.
- **Im Duell** spielt der Lehrer auf deiner Elo. Gustav fragt nicht nach dem Ergebnis, sondern ob du eine Figur verschenkt hast. Dafür braucht es mindestens zwanzig eigene Züge oder einen Sieg.
- **Zweiter Weg in der Reise** (`33f-lernweg.js`): Wer gegen einen Gegner drei ernsthafte Partien (ab zehn eigenen Zügen) nicht gewonnen hat, kann statt dessen fünf Aufgaben zu dessen Spiel lösen, nah an der eigenen Stärke. Vier davon allein, dann geht die Reise weiter. Stern, Titel und Erfolg gibt es nur für den Sieg, die Geschichte behauptet keinen. Ein späterer Sieg zählt voll.

## Nach der Taktikaufgabe

Der Trainer nennt das Motiv und erklärt es in einem Satz (`tacMotif`, Texte `motif.*`), auch nach einer gezeigten Lösung. Vorher verrät er es nicht. Hat eine Aufgabe mehrere Motive, geht das Besondere vor: Eine Gabel im Endspiel heißt Gabel. Ein reines Matt erklärt sich über die Mattstellung. Bei Lernkarten zu einem Motiv kommt dieselbe Erklärung. Die Motive stammen aus den Lichess-Angaben, der Satz beschreibt das Muster und nicht den einzelnen Zug.

## Was als Fortschritt zählt

Eine mit Hilfe beendete Taktikaufgabe zählt zum Übungsziel. Wer sich eine Lösung nur ansieht, hat die Aufgabe noch offen. Wer sie anschließend nachspielt, hat mit Hilfe geübt. Pro Stellung zählt das erste abgeschlossene Ergebnis im Tagesplan. Fehlen alte Angaben, entfällt die Aufteilung.

Eine selbst bearbeitete Einzelstellung aus einer Erinnerung oder dem Profil zählt einmal am Tag für Kalender und Tagesziel. Die Lernrunde und die Prüfung bleiben offen. Für den Transfer gilt weiterhin die eigenständige Lösung einer neuen Vergleichsstellung.

Im Profil geht ein konkreter Partiefehler vor. Fehlt eine solche Übung und liegt keine wiederkehrende Partieauffälligkeit vor, führt der nächste Schritt zuerst zur Wiederholung, dann zu einem bisher nur geübten Motiv und danach zu einem Motiv ohne Transferbeleg.

Die Verständlichkeit prüfen wir im [Praxistest](praxistest/praxistest-181.md).
