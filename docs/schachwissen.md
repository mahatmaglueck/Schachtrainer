# Schachwissen für den Trainer

Hier steht, was der Trainer über Schach wissen soll, bevor jemand einen Satz für ihn schreibt (#288). Es kommt aus freien Schachbüchern, ist in eigenen Worten festgehalten und Stellung für Stellung nachgerechnet.

**So wird die Datei benutzt:** Vor der Arbeit an Trainertexten, Lernkarten oder Aufgaben das passende Thema lesen. Die Idee sagt, was der Trainer erklären soll. Der Denkfehler sagt, warum jemand danebenliegt. Die Frage hilft, bevor die Lösung verraten wird. Die Sätze der fünf Trainer entstehen daraus neu, jeder in seinem Ton. Die Themen 1 bis 8 stecken seit 1.95.57 im Endspieltraining (`ENDG` in `src/app/13-endspiele.js`), Acht Themen erkennt die App seit 1.95.61 beim Namen, in Taktikaufgaben und eigenen Partien (`IX_NAMEN` in `src/app/58g-namen.js`): 3, 4, 10 bis 14 und 16. Für die übrigen gibt es keine sichere Regel.

**So kommt etwas hinein**

1. Nur Bücher, deren Autor seit mehr als 70 Jahren tot ist. Übersetzer und Bearbeiter zählen mit. Dass ein Buch in den USA frei ist, reicht nicht.
2. Bücher kommen nicht ins Projekt und nicht in die App. Kein Satz wird abgeschrieben oder übersetzt.
3. Jede Stellung wird nachgerechnet: `node tools/schachwissen.cjs`. Was nicht stimmt, fliegt raus und steht unten bei „Geprüft und verworfen“.
4. Eine Stellung hat immer diese Form, daran erkennt sie das Werkzeug: Stellung in Klammern aus Backticks, dann „richtig“, wenn es ihn gibt „falsch“, dann das Ergebnis für die Seite am Zug: Gewinn, Vorteil, Remis oder Verlust. Vorteil heißt, die Seite steht klar besser, aber gewonnen ist noch nichts. Im Mittelspiel heißt Remis, dass keine Seite klar besser steht.

## Bauernendspiele

Grundlage: José Raúl Capablanca, „Chess Fundamentals“ (1921), zweites Kapitel. Capablanca starb 1942, das Buch ist in Deutschland seit 2013 frei. Fassung: Project Gutenberg 33870.

### 1 · Einer hält zwei

- **Idee:** Ein einzelner Bauer kann zwei festhalten. Er stellt sich dem vorderen in den Weg und bewacht zugleich das Feld, über das der hintere müsste. Dann bleibt dem eigenen König alle Zeit der Welt. Wer selbst zwei Bauern hat, schickt deshalb den voran, dem niemand gegenübersteht.
- **Stellung:** `8/p7/8/5k2/P7/5K2/1P6/8 b - - 0 1` richtig a5, falsch a6, Ergebnis Remis
- **Denkfehler:** „Ich habe einen Bauern weniger, also verliere ich.“ Gezählt werden Bauern, die laufen können, nicht Bauern auf dem Brett.
- **Frage:** Welcher Bauer kann überhaupt noch laufen, ohne geschlagen zu werden?
- **Spielstärke:** ab etwa 1000
- **Fundstelle:** Abschnitt 9

### 2 · Ein Zug in Reserve

- **Idee:** Kurz vor dem Ziel entscheidet oft, wer dran ist. Ein Bauer auf seinem Ausgangsfeld darf einen oder zwei Schritte gehen. Damit lässt sich der falsche Moment in den richtigen verwandeln. Diesen Bauern lässt man stehen, bis man ihn braucht.
- **Stellung:** `8/6p1/8/8/7p/7k/7P/6K1 b - - 0 1` richtig g6, falsch g5, Ergebnis Gewinn
- **Stellung:** `8/6p1/8/8/7p/7k/7P/7K b - - 0 1` richtig g5, falsch g6, Ergebnis Gewinn
- **Denkfehler:** Der Bauer läuft früh los, weil gerade nichts anderes zu tun ist. Später fehlt genau dieser Zug.
- **Frage:** Wo soll der andere König stehen, wenn dein Bauer ankommt? Wie viele Schritte brauchst du bis dahin?
- **Spielstärke:** ab etwa 1300
- **Fundstelle:** Abschnitt 10

### 3 · Durchbruch in der Mitte

- **Idee:** Drei Bauern stehen drei anderen dicht gegenüber, und keiner kommt vorbei. Dann geht der mittlere vor und wird geopfert. Wie der andere auch schlägt, es öffnet sich daneben eine Linie, und dort läuft ein Bauer frei durch. Das lohnt sich nur, wenn die eigenen Bauern weiter vorn stehen und der fremde König weit weg ist.
- **Stellung:** `8/ppp4k/8/PPP5/8/8/8/7K w - - 0 1` richtig b6, falsch Kh2, Ergebnis Gewinn
- **Stellung:** `8/ppp4k/8/PPP5/8/8/8/7K b - - 0 1` richtig b6, falsch Kg6, Ergebnis Remis
- **Denkfehler:** „Einen Bauern verschenkt man nicht.“ Oder umgekehrt: Der Verteidiger merkt nicht, dass er selbst mit dem mittleren Bauern zuvorkommen muss.
- **Frage:** Wenn einer deiner Bauern geschlagen wird: Welche Linie wird frei?
- **Spielstärke:** ab etwa 1200
- **Fundstelle:** Abschnitt 11

### 4 · Wettlauf: zählen und weiterdenken

- **Idee:** Laufen zwei Bauern um die Wette, zählt man zuerst die Züge. Kommen beide gleichzeitig an, ist die Rechnung noch nicht zu Ende. Eine neue Dame kann das Feld angreifen, auf dem der andere gerade umwandeln will. Dann gewinnt, wer einen Moment früher da ist.
- **Stellung:** `8/p5kp/8/1P6/8/1K6/P7/8 w - - 0 1` richtig a4, falsch Kc4, Ergebnis Gewinn
- **Stellung:** `8/6k1/1p6/P7/7p/1K6/8/8 w - - 0 1` richtig a6, falsch axb6, Ergebnis Gewinn
- **Denkfehler:** Ein Bauer wird geschlagen, weil er dasteht. Danach steht der eigene auf der falschen Linie, und die neue Dame zielt am Eckfeld vorbei.
- **Frage:** Wer kommt zuerst an? Und welche Felder trifft deine neue Dame von dort?
- **Spielstärke:** ab etwa 1100
- **Fundstelle:** Abschnitt 12

### 5 · Opposition: der andere muss ausweichen

- **Idee:** Stehen sich zwei Könige mit einem Feld Abstand gegenüber, kommt keiner vorbei. Wer dann ziehen muss, macht den Weg frei. Das Ziel ist also nicht das Feld, sondern der Moment: Der andere soll dran sein.
- **Stellung:** `8/8/4k3/1p5p/1P2K2P/8/8/8 b - - 0 1` Ergebnis Verlust
- **Stellung:** `8/8/4k3/1p5p/1P2K2P/8/8/8 w - - 0 1` richtig Kd4, falsch Kd3, Ergebnis Remis
- **Stellung:** `8/8/5k2/1p5p/1P2K2P/8/8/8 w - - 0 1` richtig Kf4, falsch Kd5, Ergebnis Gewinn
- **Denkfehler:** Der König nimmt die Abkürzung zum nächsten Bauern. Der andere läuft auf der freien Seite genauso schnell, und am Ende ist es remis.
- **Frage:** Wenn du dich gegenüberstellst: Wer muss danach ausweichen?
- **Spielstärke:** ab etwa 900
- **Fundstelle:** Abschnitt 13

### 6 · Opposition aus der Ferne

- **Idee:** Das Duell der Könige beginnt, lange bevor sie sich berühren. Stehen sie auf derselben Linie, zählt man die Felder dazwischen. Ist die Zahl gerade und man ist dran, geht man geradeaus los. Weicht der andere mit einem Wartezug aus, stellt man sich nicht direkt vor ihn, sondern lässt eine Linie frei und wartet selbst.
- **Stellung:** `4k3/8/8/1p5p/1P5P/8/8/4K3 w - - 0 1` richtig Ke2, falsch Kd2, Ergebnis Gewinn
- **Stellung:** `3k4/8/8/1p5p/1P5P/8/4K3/8 w - - 0 1` richtig Kf3, falsch Ke3, Ergebnis Gewinn
- **Denkfehler:** „Die Stellung ist gleich, also ist es remis.“ Beide Seiten sehen gleich aus, und trotzdem gewinnt, wer am Zug ist.
- **Frage:** Wie viele Felder liegen zwischen den Königen, und wer ist dran?
- **Spielstärke:** ab etwa 1300
- **Fundstelle:** Abschnitt 13

### 7 · Opposition rettet

- **Idee:** Auch mit einem Bauern weniger hält der richtige Abstand das Remis. Kann man sich nicht direkt gegenüberstellen, weil ein eigener Bauer im Weg steht, geht man einen Schritt zurück und hält den Abstand von weiter hinten.
- **Stellung:** `8/8/8/4p1p1/8/5P2/6K1/3k4 w - - 0 1` richtig Kh1, falsch Kf1, Ergebnis Remis
- **Denkfehler:** Wer verteidigt, läuft auf den Angreifer zu. Hier verliert jeder Schritt nach vorn, nur der in die Ecke hält.
- **Frage:** Wohin geht der andere König als Nächstes, und kannst du dich dann passend hinstellen?
- **Spielstärke:** ab etwa 1500
- **Fundstelle:** Abschnitt 13

### 8 · Der falsche Läufer

- **Idee:** Ein Randbauer und ein Läufer gewinnen nur, wenn der Läufer das Eckfeld trifft, auf dem der Bauer umwandelt. Trifft er es nicht, setzt sich der andere König in die Ecke, und niemand kann ihn vertreiben. Wer verteidigt, steuert genau darauf zu. Wer angreift, achtet vor dem Abtausch darauf, welcher Läufer übrig bleibt.
- **Stellung:** `7k/8/8/6K1/8/3B4/7P/8 w - - 0 1` Ergebnis Remis
- **Stellung:** `7k/8/8/6K1/5B2/8/7P/8 w - - 0 1` Ergebnis Gewinn
- **Denkfehler:** „Eine Figur und ein Bauer mehr, das ist gewonnen.“
- **Frage:** Welche Farbe hat das Eckfeld, auf dem der Bauer ankommt? Welche Felder trifft der Läufer?
- **Spielstärke:** ab etwa 1000
- **Fundstelle:** Abschnitt 14

### 9 · Die Stellung stimmt, nur der Zug nicht

- **Idee:** Manchmal steht alles richtig, aber man ist selbst dran und müsste etwas verderben. Dann verliert man absichtlich einen Zug: Die Dame geht mit Schachgeboten im Dreieck und kommt auf dasselbe Feld zurück. Jetzt ist der andere dran, und sein Turm muss sich vom König trennen.
- **Stellung:** `1k6/1r6/2K5/Q7/8/8/8/8 b - - 0 1` Ergebnis Verlust
- **Stellung:** `1k6/1r6/2K5/Q7/8/8/8/8 w - - 0 1` richtig Qe5+, falsch Qb5, Ergebnis Gewinn
- **Denkfehler:** Der erstbeste Angriff auf den Turm. Er tauscht die Dame gegen den Turm oder lässt ein Patt zu.
- **Frage:** Was müsste der andere tun, wenn er jetzt am Zug wäre?
- **Spielstärke:** ab etwa 1700
- **Fundstelle:** Abschnitt 16

## Angriff im Mittelspiel

Grundlage: dasselbe Buch, drittes Kapitel. Alle sieben Beispiele haben eines gemeinsam: Nicht eine Figur gewinnt, sondern alle zusammen. Vor jedem Angriff fragt der Trainer deshalb, welche Figur noch fehlt.

### 10 · Wer droht mehr?

- **Idee:** Stehen sich zwei Damen gegenüber, muss niemand tauschen. Erst zählt, was nach dem Schlagen passiert. Ist der eigene Angriff schneller, darf die Dame hängen bleiben, und der freie Zug holt die letzte Figur zum König. Wer Material zurückliegt und angreift, braucht die Damen meistens noch.
- **Stellung:** `2kr4/ppp1qp2/4bQ2/8/3P2r1/N1P5/PP4P1/R1B2RK1 b - - 0 1` richtig Rdg8, falsch Qxf6, Ergebnis Gewinn
- **Stellung:** `2k3r1/ppp1Qp2/4b3/8/3P2r1/N1P5/PP4P1/R1B2RK1 b - - 0 1` richtig Rxg2+, falsch Bd5, Ergebnis Gewinn
- **Denkfehler:** „Meine Dame ist angegriffen, also muss ich tauschen oder weg.“ Damit ist der Angriff vorbei, und die fehlende Figur entscheidet.
- **Frage:** Wenn deine Dame jetzt geschlagen wird: Was kannst du dann mit Schach machen?
- **Spielstärke:** ab etwa 1500
- **Fundstelle:** Beispiel 43

### 11 · Nach dem Opfer ein stiller Zug

- **Idee:** Ein Opfer muss nicht mit Schach weitergehen. Manchmal ist die Figur, die sonst alles verteidigt, danach an ihren Platz gebunden. Dann reicht ein ruhiger Zug, der die nächste Figur bringt, und gegen das Matt hilft nichts mehr. Die Reihenfolge zählt: Kommt der ruhige Zug zuerst, rettet sich der andere mit Dauerschach.
- **Stellung:** `kr2r3/pRp3pp/Q1P5/5R2/Pp1q4/3pp2P/6PK/8 w - - 0 1` richtig Rxa7+, falsch Ra5, Ergebnis Gewinn
- **Stellung:** `kr2r3/q1p3pp/Q1P5/5R2/Pp6/3pp2P/6PK/8 w - - 0 1` richtig Ra5, falsch Qxa7+, Ergebnis Gewinn
- **Denkfehler:** Nach dem Opfer wird sofort zurückgeschlagen, damit das Material wieder stimmt. Hier verliert genau das.
- **Frage:** Die Dame des anderen steht jetzt vor dem König. Kann sie dort überhaupt weg?
- **Spielstärke:** ab etwa 1400
- **Fundstelle:** Beispiel 44

### 12 · Den Wächter wegnehmen, bevor es zu spät ist

- **Idee:** Eine starke Stellung hält nicht ewig. Der andere braucht nur ein paar ruhige Züge, um sich zu ordnen. Deshalb sucht man die Figur, die alles zusammenhält, und nimmt sie weg, auch wenn das einen Turm für einen Springer kostet. Danach muss es sofort weitergehen, sonst war der Turm verschenkt.
- **Stellung:** `3q1kn1/r5p1/1ppr1pQn/p2ppP2/P3P2R/1BPPB3/1P3PK1/7R w - - 0 1` Ergebnis Gewinn
- **Stellung:** `3q1kn1/r7/1ppr1pQp/p2ppP2/P3P3/1BPPB3/1P3PK1/7R w - - 0 1` richtig Bxh6+, falsch Kf3, Ergebnis Gewinn
- **Denkfehler:** „Ich stehe so gut, ich kann mir Zeit lassen.“ Ein einziger Wartezug nach dem Opfer, und der Vorteil ist weg.
- **Frage:** Welche Figur hält die Stellung des anderen zusammen? Was passiert, wenn sie fehlt?
- **Spielstärke:** ab etwa 1500
- **Fundstelle:** Beispiel 45

### 13 · Der Zwischenzug mit Schach

- **Idee:** Schlägt der andere zurück, muss man nicht gleich wieder schlagen. Zuerst schaut man, ob ein Schach dazwischen passt. Springer sind dafür besonders gut: Sie geben Schach und greifen zugleich eine zweite Figur an. Stehen zwei Springer nah am König, lohnt sich diese Suche immer.
- **Stellung:** `4r2r/p1pb1ppk/2ppn2p/1q3N1N/4PPP1/1P2Q3/4R2P/2R3K1 w - - 0 1` richtig Nfxg7, falsch e5, Ergebnis Vorteil
- **Stellung:** `4r2r/p1pb1pnk/2pp3p/1q5N/4PPP1/1P2Q3/4R2P/2R3K1 w - - 0 1` richtig Nf6+, falsch Nxg7, Ergebnis Vorteil
- **Denkfehler:** Schlagen, zurückschlagen, wieder schlagen, weil es sich so gehört. Hier bleibt danach eine ganze Figur weniger übrig.
- **Frage:** Bevor du zurückschlägst: Hast du ein Schach, das noch etwas anderes angreift?
- **Spielstärke:** ab etwa 1500
- **Fundstelle:** Beispiel 46

### 14 · Das Läuferopfer auf h7

- **Idee:** Der Läufer schlägt neben dem König auf h7, der Springer gibt auf g5 Schach, die Dame kommt dazu. Das klappt vor allem, wenn kein Springer auf f6 steht, der h7 und h5 bewacht, und wenn auch der andere Läufer oder ein Bauer mithelfen kann. Vorher prüft man alle Felder, auf die der König gehen kann: zurück nach g8, vor nach g6, zur Seite nach h6. Nur wenn es für jedes eine Antwort gibt, wird geopfert.
- **Stellung:** `rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1` richtig Bxh7+, falsch O-O, Ergebnis Gewinn
- **Stellung:** `rnbq1rk1/ppp1bppp/4pn2/3p4/3P4/2NBPN2/PPP2PPP/R1BQ1RK1 w - - 0 1` richtig Ne5, falsch Bxh7+, Ergebnis Remis
- **Stellung:** `r1bq1r2/pp2nppk/4p3/2n3N1/8/2N1P3/PP3PPP/R2Q1RK1 b - - 0 1` richtig Kg6, falsch Kg8, Ergebnis Remis
- **Stellung:** `r1bq1r2/pp2n1p1/4p1k1/2n2pN1/8/2N1P1Q1/PP3PPP/R4RK1 b - - 0 1` richtig f4, falsch Kh6, Ergebnis Remis
- **Denkfehler:** „Das Opfer kenne ich, das geht immer.“ Oder als Verteidiger: Der König flüchtet nach g8 zurück, weil es dort sicher aussieht. Meist ist der Schritt nach vorn die bessere Wahl.
- **Frage:** Wohin kann der König nach dem Schach gehen? Hast du für jedes Feld eine Antwort?
- **Spielstärke:** ab etwa 1300
- **Fundstelle:** Beispiel 47

### 15 · Erst alle Figuren, dann der Bauer

- **Idee:** Ein Bauer, der nicht mehr zu retten ist, läuft nicht weg. Statt ihn sofort zu holen, bringt man die letzte untätige Figur dazu. Der Druck wächst, der andere hat immer weniger gute Züge, und am Ende fällt mehr als ein Bauer. Das gilt nur, solange nichts die Beute retten kann.
- **Stellung:** `r5k1/2p2pbp/2pp2p1/6Q1/Prq1P3/2N2P2/1PP3PP/1R1R2K1 b - - 0 1` richtig Rab8, falsch Bxc3, Ergebnis Gewinn
- **Denkfehler:** Sofort nehmen, was zu haben ist. Der Läufer wird gegen den Springer getauscht, und mit ihm verschwindet der Druck.
- **Frage:** Welche deiner Figuren macht gerade noch nicht mit?
- **Spielstärke:** ab etwa 1700
- **Fundstelle:** Beispiel 48

### 16 · Was versteckt der Bauer?

- **Idee:** Hinter einem Bauern steht oft eine Figur, die niemand deckt. Lockt man den Bauern weg, ist die Linie offen und die Figur angreifbar. Dafür darf man etwas anbieten, das so aussieht, als wäre es umsonst. Steht dazu der fremde König offen, kommt das nächste Schach gleich mit.
- **Stellung:** `r4rk1/p3q1pp/1pb5/2pn1p2/8/3BPN2/PP2QPPP/2RR2K1 w - - 0 1` richtig Nd4, falsch Bc4, Ergebnis Vorteil
- **Stellung:** `r4rk1/p3q1pp/1pR5/5p2/1n1p4/3BP3/PP2QPPP/3R2K1 w - - 0 1` richtig Bc4+, falsch Rcc1, Ergebnis Gewinn
- **Denkfehler:** Der naheliegende gute Zug wird gespielt, ohne nach dem besseren zu suchen. Und nach dem Gegenangriff zieht der Turm weg, statt zuerst Schach zu geben.
- **Frage:** Was stünde ungedeckt da, wenn dieser Bauer nicht im Weg wäre?
- **Spielstärke:** ab etwa 1700
- **Fundstelle:** Beispiel 49

## Geprüft und verworfen

| Aussage im Buch | Was herauskommt |
|---|---|
| Abschnitt 9: Nach dem falschen Bauernzug ist Weiß verloren. | Stimmt nicht. In `8/6p1/7p/p5k1/P7/7K/1P5P/8 w - - 0 1` hält Kg3 noch remis, erst Kg2 verliert. Die Idee „einer hält zwei“ bleibt, belegt ist sie mit einer eigenen Stellung. |
| Abschnitt 13: Nach dem Wartezug gibt es nur ein richtiges Feld für den König. | Zwei: Neben Kf3 gewinnt auch Kd2. |
| Abschnitt 14: In der festgefahrenen Stellung hat der Springer sehr gute Aussichten auf den Sieg. | Die Rechnung kommt auf ausgeglichen. Die Faustregel, eigene Bauern nicht auf die Farbe des eigenen Läufers zu stellen, steht deshalb hier noch ohne Beispiel. |
| Abschnitt 16: Ein bestimmter Angriff auf den Turm verschenkt den Sieg. | Er gewinnt weiterhin, verlängert aber den Weg. Ins Patt führt erst, den Turm danach zu schlagen. |
| Beispiel 45: Der Turm muss sich für den Springer opfern. | Es geht auch ohne: Läufer schlägt h6 gewinnt genauso. Die Idee bleibt, der erste Zug hat im Thema deshalb keinen falschen Gegenzug. |
| Beispiel 47: Das Läuferopfer auf h7 führt zu einem Angriff, den Schwarz nicht aufhält. | Mit dem Bauernzug nach f4 hält Schwarz das Gleichgewicht. Verloren geht es erst, weil der König nach h6 läuft. Ein Beispiel, in dem das Opfer wirklich gewinnt, steht als eigene Stellung dabei. |
| Beispiel 48: Schwarz kommt immer etwas in Vorteil. | Am Anfang steht es ausgeglichen. Klar besser steht Schwarz erst nach dem Damenzug nach e3. Und statt des Schachs mit dem Läufer ist der zweite Turm noch stärker. |
