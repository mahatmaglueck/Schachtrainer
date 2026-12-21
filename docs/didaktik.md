# Unterricht am Brett · 1.86.0

## Wie ein Schüler beginnt

Auf **Heute** und **Trainieren** startet dieselbe noch offene Aufgabe. Der Tagesplan enthält weitere Schritte, die erst nach dem Abschluss nachrücken. Eine angefangene Lernprobe hat Vorrang. Die Wochenleiste öffnet den Kalender. Am Ende des Plans bleiben Wiederholungen und die drei direkten Einstiege erreichbar.

| Bisheriger Einstieg | Aktueller Weg | Rückweg und Nachweis |
|---|---|---|
| Schlagentscheidung | Trainieren → Schlagen oder warten? | Zurück zu Trainieren. Die Vergleichsserie ist eine Übung. Die gesonderte Tagesaufgabe bleibt im Plan. |
| Taktik | Empfehlung im Tagesplan oder Motiv beim Mentor auf der Reise | Nur reguläre Taktikaufgaben verändern die Taktikwertung. |
| Endspiel | Tagesplan oder freie Partie mit Uhr in den Nebenabenteuern | Die Reise speichert einen eigenen lokalen Spielstand. |
| Gemischte Aufgaben | Bei Theo, Fridolin und Irina nach der letzten gelösten Schlagaufgabe „Gemischte Aufgaben“ wählen | Drei wechselnde Aufgaben im Unterricht. Über „Zurück“ kann der Schüler auch direkt zum Plan wechseln. |
| Eigene Fehler | Direktlink unter Trainieren und persönliche Stellung bei vorliegender Fehlerkette | Zurück zum Training. „Meine Partien“ im Profil enthält die Quelle. |
| Partieanalyse | Direktlink und Profil → Meine Partien | Bestehende Partienablage und Analyse. |
| Repertoire | Direktlink unter Trainieren | Zurück zum Training. |
| Gegnervorbereitung | Direktlink unter Trainieren | Bestehende Freischaltung bleibt wirksam. |

**Entwurfsentscheidung für den Test.** Variante A zeigt nur den Unterricht und feste Verweise. Variante B ergänzt drei persönliche Favoriten. Die erste Umsetzung verwendet A. Ein Favoriteneditor würde gerade bei einem neuen Konto eine zusätzliche Entscheidung verlangen. Die Beurteilung mit Schülern und René bleibt offen.

## Ein Bauer verändert den Auftrag

Nach …b5 ist der Turm a4 angegriffen. Ohne b7 gewinnt Txa6 den Springer. Steht ein schwarzer Bauer auf b7, folgt auf Txa6 der Zug bxa6. Die Stellung springt nach der Vorführung zurück. Ta3 und andere sichere Turmzüge lösen die Rettungsaufgabe. Fridolin stellt danach zwei Gegenfragen. Wie ändert sich die Bilanz bei einer Dame auf a6? Darf b7 überhaupt zurückschlagen, wenn der Bauer vor seinem König an die b-Linie gebunden ist?

## Sieben Lektionen zum Einspielen

Die [deutschen Übungsdateien](unterricht/strategie) sind für die fachliche Durchsicht und den Einzelimport gedacht. Sie werden noch keinem Schüler automatisch als Leistungsaufgabe zugeteilt. Erst A spielen und erklären, dann B ohne Tipp versuchen. Vor dem zweiten Zug soll der Schüler sagen, was der Gegner gegenüber A verändert hat.

| Paar | Leitfrage vor A | Vergleich nach B |
|---|---|---|
| [01a](unterricht/strategie/01a.json) und [01b](unterricht/strategie/01b.json) | Wer schützt d5? | Wann ist Blockieren besser als Schlagen? |
| [02a](unterricht/strategie/02a.json) und [02b](unterricht/strategie/02b.json) | Können die Nachbarbauern d5 angreifen? | Was ändert der Durchbruch vor der Blockade? |
| [03a](unterricht/strategie/03a.json) und [03b](unterricht/strategie/03b.json) | Wo beginnt die Bauernkette? | Welcher Verteidiger ist dazugekommen? |
| [04a](unterricht/strategie/04a.json) und [04b](unterricht/strategie/04b.json) | Wie lange hält der Springer auf d5? | Welche neue Aufgabe findet er auf e4? |
| [05a](unterricht/strategie/05a.json) und [05b](unterricht/strategie/05b.json) | Über welche Linie dringt der Turm ein? | Welcher Bauer sperrt die alte Route? |
| [06a](unterricht/strategie/06a.json) und [06b](unterricht/strategie/06b.json) | Was bleibt nach dem Rückschlag? | Warum lohnt sich derselbe Schlag jetzt nicht? |
| [07a](unterricht/strategie/07a.json) und [07b](unterricht/strategie/07b.json) | Wessen König wird nach dem Abtausch aktiv? | Kannst du den letzten Bauern und deinen Turm behalten? |

## Eigene Aufgaben

„Lernkarten · JSON“ liest eine einzelne UTF-8-Datei. Der Vorzug steht an erster Stelle. Nach ihm ist der Schüler am Zug. Weitere Antworten und Schülerzüge müssen sich abwechseln. Die letzte Aktion ist ein Schülerzug. Den Schlüssel für das Lernziel liefert data/skills.json. Ein erneuter Import derselben Stellung nach dem Vorzug meldet ein Duplikat.

```json
{
  "title": "Ist der Springer gedeckt?",
  "question": "Kann dein Turm den Springer gewinnen? Ziehe auf dem Brett.",
  "source": "Übungsstellung A",
  "skill": "safety.hanging",
  "fen": "6k1/8/np6/8/R7/8/8/6K1 b - - 0 1",
  "moves": "b6b5 a4a6",
  "explanation": "Nach Txa6 kann kein Bauer den Turm zurückschlagen."
}
```

Die private Stellung samt Texten und Notizen verwendet den benutzerbezogenen Nextcloud-Stand st_lp. Der Import prüft Zuglegalität und Datenformat. Die schachliche Bewertung bleibt Aufgabe des Autors. Importierte Aufgaben ergeben keinen Leistungsnachweis.

Eine Meldung benennt einen Anlass und bietet einen nächsten Schritt an. Erst die Person am Brett entscheidet, ob sie anfangen möchte. Die Wahl der Lehrperson bleibt erhalten.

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

Pro lokalem Tag höchstens ein automatischer Lernimpuls. Ein begonnenes Abenteuer am letzten Tag hat Vorrang. Danach folgen neu belegter Lernfortschritt, Trainerfreischaltung, Wiedereinstieg, Revanche, letzter Tag eines unberührten Abenteuers und neue Abenteuer. Nicht mehr passende Anlässe entfallen. Persönliche Einladungen zur Nachbesprechung werden getrennt zugestellt. Auch sie beachten die Ruhezeit.

Der Hintergrunddienst berücksichtigt synchronisierte Daten. Ein Fortschritt kann innerhalb von sieben Kalendertagen gemeldet werden, je Motiv nur einmal. Die Pausenerinnerung ist vom siebten bis zum dreizehnten Tag möglich. Eine erneute Trainingseinheit beendet die Pause.

## Was als Fortschritt zählt

Eine mit Hilfe beendete Taktikaufgabe zählt zum Übungsziel. Wer sich eine Lösung nur ansieht, hat die Aufgabe noch offen. Wer sie anschließend nachspielt, hat mit Hilfe geübt. Pro Stellung zählt das erste abgeschlossene Ergebnis im Tagesplan. Fehlen alte Angaben, entfällt die Aufteilung.

Eine selbst bearbeitete Einzelstellung aus einer Erinnerung oder dem Profil zählt einmal am Tag für Kalender und Tagesziel. Die Lernrunde und die Prüfung bleiben offen. Für den Transfer gilt weiterhin die eigenständige Lösung einer neuen Vergleichsstellung.

Im Profil geht ein konkreter Partiefehler vor. Fehlt eine solche Übung und liegt keine wiederkehrende Partieauffälligkeit vor, führt der nächste Schritt zuerst zur Wiederholung, dann zu einem bisher nur geübten Motiv und danach zu einem Motiv ohne Transferbeleg.

Die Verständlichkeit prüfen wir im [Praxistest](praxistest-181.md).
