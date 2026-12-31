# Schachwissen für den Trainer

Hier steht, was der Trainer über Schach wissen soll, bevor jemand einen Satz für ihn schreibt (#288). Es kommt aus freien Schachbüchern, ist in eigenen Worten festgehalten und Stellung für Stellung nachgerechnet.

**So wird die Datei benutzt:** Vor der Arbeit an Trainertexten, Lernkarten oder Aufgaben das passende Thema lesen. Die Idee sagt, was der Trainer erklären soll. Der Denkfehler sagt, warum jemand danebenliegt. Die Frage hilft, bevor die Lösung verraten wird. Die Sätze der fünf Trainer entstehen daraus neu, jeder in seinem Ton. Die Themen 1 bis 8 stecken seit 1.95.57 im Endspieltraining (`ENDG` in `src/app/13-endspiele.js`), Thema 9 ist noch nirgends eingebaut.

**So kommt etwas hinein**

1. Nur Bücher, deren Autor seit mehr als 70 Jahren tot ist. Übersetzer und Bearbeiter zählen mit. Dass ein Buch in den USA frei ist, reicht nicht.
2. Bücher kommen nicht ins Projekt und nicht in die App. Kein Satz wird abgeschrieben oder übersetzt.
3. Jede Stellung wird nachgerechnet: `node tools/schachwissen.cjs`. Was nicht stimmt, fliegt raus und steht unten bei „Geprüft und verworfen“.
4. Eine Stellung hat immer diese Form, daran erkennt sie das Werkzeug: Stellung in Klammern aus Backticks, dann „richtig“, wenn es ihn gibt „falsch“, dann das Ergebnis für die Seite am Zug.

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

## Geprüft und verworfen

| Aussage im Buch | Was herauskommt |
|---|---|
| Abschnitt 9: Nach dem falschen Bauernzug ist Weiß verloren. | Stimmt nicht. In `8/6p1/7p/p5k1/P7/7K/1P5P/8 w - - 0 1` hält Kg3 noch remis, erst Kg2 verliert. Die Idee „einer hält zwei“ bleibt, belegt ist sie mit einer eigenen Stellung. |
| Abschnitt 13: Nach dem Wartezug gibt es nur ein richtiges Feld für den König. | Zwei: Neben Kf3 gewinnt auch Kd2. |
| Abschnitt 14: In der festgefahrenen Stellung hat der Springer sehr gute Aussichten auf den Sieg. | Die Rechnung kommt auf ausgeglichen. Die Faustregel, eigene Bauern nicht auf die Farbe des eigenen Läufers zu stellen, steht deshalb hier noch ohne Beispiel. |
| Abschnitt 16: Ein bestimmter Angriff auf den Turm verschenkt den Sieg. | Er gewinnt weiterhin, verlängert aber den Weg. Ins Patt führt erst, den Turm danach zu schlagen. |
