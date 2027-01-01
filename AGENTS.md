# Hinweise für KI-Assistenten (ChatGPT/Codex, Claude)

Vor jeder Änderung [Designhandbuch](docs/design.md) und [Veröffentlichungsanleitung](docs/veroeffentlichung.md) vollständig lesen. Beide sind verbindlich.

## Das nächste Todo: so arbeitet jeder neue Chat

René startet einen Chat mit „Mach das nächste Todo im Schachtrainer nach AGENTS.md“. Mehr sagt er nicht. Alles Weitere steht auf dem [Board](https://github.com/users/mahatmaglueck/projects/5/views/2) und in den Tickets, nicht in alten Chats.

1. **Finden:** `python3 tools/todo.py` zeigt, was in Arbeit ist und was als Nächstes kommt. Es gilt die Reihenfolge des Boards von oben nach unten. Steht schon etwas auf „In Progress“, zuerst dort den letzten Kommentar und den offenen Pull-Request lesen und es zu Ende bringen. Es arbeitet immer nur ein Chat.
2. **Lesen:** Ticket mit allen Kommentaren (`gh issue view <Nr.> --comments`), das Sammelticket darüber und die Übergaben der zuletzt fertigen Tickets.
3. **Beginnen:** `python3 tools/todo.py start <Nr.>`. Gibt es einen offenen Pull-Request für die nächste Version, dort weiterarbeiten. Sonst einen neuen Zweig von `main` anlegen. Keine Pull-Requests aufeinander stapeln.
4. **Bauen und prüfen** nach dem Arbeitsablauf unten. Jede Änderung bekommt einen Verhaltenstest und eine Zeile im CHANGELOG. In den Pull-Request kommt „Closes #<Nr.>“, dann schließt sich das Ticket beim Zusammenführen.
5. **Übergeben:** `python3 tools/todo.py fertig <Nr.> text.md`, sobald der Stand hochgeladen und grün ist. Der Text hat vier Überschriften: „Was ist jetzt anders“ (in Worten für René), „Wo im Code“ (Dateien und Funktionen), „Wie geprüft“ (welcher Test, was von Hand), „Was offen ist“ (auch Fallen für den Nächsten, sonst „nichts“). Ohne alle vier nimmt das Werkzeug den Text nicht an.
6. **Weiter:** Danach das nächste Todo, solange im Chat Platz ist. Bricht ein Chat mitten in einem Ticket ab, vorher den Stand hochladen und im Ticket festhalten, was fertig ist und was fehlt.

Entscheidungen gehören René. Verändert ein Ticket das Aussehen einer Seite deutlich, zuerst ein Bild zeigen. Braucht es seine Antwort, `python3 tools/todo.py frage <Nr.> text.md` mit genau einer Frage und einem Vorschlag, dann das nächste Ticket nehmen. Nach der Antwort das Etikett „wartet auf René“ entfernen. Zusammenführen, veröffentlichen und seinen Server aktualisieren macht nur er. In Tickets stehen keine privaten Angaben, keine Serveradressen und keine Schlüssel.

## Verbindliche Regeln für Änderungen der Oberfläche

- Für den Umbau von „Trainieren“ gilt vorrangig [Trainerunterricht ohne Dropdowns](docs/design.md#trainerunterricht-ohne-dropdowns). Drei sichtbare Kacheln für Lernkarten, Faustregel und „Schlagen oder warten?“ öffnen die passende Brettansicht. Außer „Alle Übungen“ (`trAll`) keine Dropdowns, Comboboxen, Akkordeons oder versteckten Themenkataloge für Aufgaben und Unterrichtssteuerung. Der Trainer filtert vor. Der Tagesplan steht nur auf „Heute“, Wochenleiste und Jahreskalender dort unter der Serie. „Trainieren“ zeigt die Reihen Wiederholen, Üben, Grundlagen, Anwendung. Auf Lernkarten und bei Faustregeln steht die private Notiz anstelle von Chat. Freies Üben liegt ungewertet unter Trainieren → Frei üben. Vor dem Entfernen bestehender Wege Ersatz und Gegenproben nach [docs/todo.md](docs/todo.md) belegen.

- Bestehende Navigation, Bausteine und Farbrollen beibehalten. Jede Funktion hat einen eindeutigen Einstieg. „Heute“ sammelt alles, was heute möglich ist, und zeigt den ganzen Tagesplan. Minispiele ausschließlich in der Reihe „Minispiele“ unter „Reise“ anbieten. Auch am Hauptbrett bleibt „Reise“ aktiv. Keine Minispiele unter „Spielen“, im Tagebuch, als eigene Leiste oder als zweite Liste am Brett.
- Tagesepisode, persönliche Wochenquest und Saisonkapitel gehören unter „Reise → Saison“. „Heute“ verweist auf die Episode. Tagesrätsel, Wochenziel, Tagesziel und Rätsel von Freunden stehen nur auf „Heute“.
- Keine neuen Fenster. Nur Auswählen, Bestätigen und Verschicken darf ein Fenster öffnen (Designhandbuch, Abschnitt „Fenster“). Den Weg von der Geschichte zum Brett und zurück einschließlich Fortschritt und einmaliger Belohnung prüfen.
- Auf allen fünf Hauptseiten dieselben Kartenreihen (`tdGroup`, `tdCard`) und Theme-Variablen gemäß Designhandbuch verwenden. Kein zweiter Kachelbaustein. Stationsstile nur in `src/reise.css`. Bei Navigation auch Prolog und Freischaltungen prüfen. Gespeicherte Spielstände bewahren.
- Unter 600 px stehen die drei Unterrichtsformen und beide Dreiergruppen ohne Wischen nebeneinander. Den Jahreskalender im Profil und den Wechsel einzelner Verlaufskurven prüfen. Desktopvergleich, lange Texte und Touchflächen mitprüfen.
- Ein Profil für alle: Kopf und die drei Kartenreihen Überblick, Partien und Üben sind für dich und jede andere Person gleich. Änderungen immer an `65-profil.js` für alle Arten. „Deine Entwicklung“ (Karte in der Reihe „Üben“) mit vier Auswahlfeldern und genau einem sichtbaren Inhalt erhalten. Selbstständige Nachweise von Übungen mit Hilfe trennen. Statistik und Verlauf stehen in einer eigenen Karte. Lernprobe ohne Daten und Vorrang der konkreten Partieübung prüfen.
- Freundespartien mit einer Werkzeugzeile prüfen. Remis erst nach Annahme durch die Gegenseite, Aufgabe nach Bestätigung. Offene Herausforderungen getrennt halten. Für Zuschauer beide Zustimmungen, Widerruf, Verzögerung und die Positivliste der Felder testen. Private Notizen und Talk strikt vom Zuschauerzugriff und vom Standardexport trennen. Bei Partien gegen Bots genügt die eigene Freigabe, Widerruf und Positivliste gelten genauso (`BotLive`).
- Jede UI-Änderung mit einem passenden Verhaltenstest absichern. Bei neuen Designregeln eine Gegenprobe ergänzen. Keine Tests abschwächen, keine Ausnahmelisten einführen. Abweichende Gestaltungsentscheidungen vor der Umsetzung mit René klären und Handbuch, Regeln und Tests zusammen ändern.
- Persönliche Optionen einschließlich Benachrichtigungen gehören in Nextcloud unter „Persönliche Einstellungen → Schachtrainer“. Kein Einstellungsmenü im Nextcloud-App-Profil. Die eigenständige Variante behält ihr Menü. Kein globales Zahnrad. Im Kopf bleibt der Fokusknopf für Brettansichten. Partieaktionen unter dem Brett als einzeilige, zugänglich beschriftete Symbole testen.
- „Meine Partien“ hat genau einen festen Ort im Profil. Spielkonten, Import und Liste dort gemeinsam pflegen. Kontextverweise öffnen ausschließlich diese Ansicht. Kein Import im Zahnrad, kein zweiter Partienkatalog und keine Freigabe über `STG_EL`. Externe Partien ausschließlich im Browser abrufen. Bei Änderungen Prolog, Rundgang, Live-Hinweise, Analyse und Rückwege mitprüfen.
- Spielen öffnet zuerst die Auswahl. Erst eine konkrete Partie aktiviert `#board`. Kein leeres Startbrett, keine vorgelagerten Brettaktionen und keine Folge aus zwei Auswahlfenstern. Bestehende direkte Wege aus Reise, Vorbereitung und Freundespartien funktionsfähig halten. Bei Navigation `STG_EL`, Prolog, Rückwege und die Prüfung „Menü springt“ mitführen.
- `ot-spsave` und Freundespartien getrennt erhalten. Auswahl, Abbruch, Tabwechsel und verspätete Antworten dürfen keine laufende Partie löschen oder ersetzen. Ersatz erst nach ausdrücklicher Bestätigung (`spGuard`) und erfolgreichem Start. Zeit, Zugrecht, Farbe, Gegner und Rivalenbonus beim Fortsetzen prüfen.
- Rivalen unter Bots, Gegnerbau in der Gegner-Vorbereitung mit direkten Verweisen unter Bots → Spezial, Minispiele nur in der Reise, Import nur im Profil. Für jeden geänderten Weg Verhaltensprüfung und negative Gegenprobe ergänzen.
- Im PR Einstieg, Rückweg und betroffene Ansichten nennen. Alle Prüfungen aus beiden Anleitungen ausführen. Lokale Einschränkungen offenlegen und die betroffenen Prüfungen in CI nachholen. Erst nach grünen Jobs `check` und `design` und Sichtkontrolle in beiden Farbschemata durch die Verantwortlichen zusammenführen.

## Arbeitsablauf

1. Nur in `inhalte/`, `stimmen/`, `src/`, `l10n/`, `lib/`, `tools/`, `tests/`, `docs/` ändern. `templates/frame.html`, `js/st-app.js`,
   `css/st-frame.css`, `js/lang-*.js` und `engine/app/static/` entstehen mit `python3 src/build.py`.
   Ein neuer Ordner braucht eine `README.md` mit Überschrift „# pfad · Zweck“, die Links setzt `tools/netz.py` beim Bauen.
   Vorher `npm --prefix tests run format` ausführen, damit `src/app/` einheitlich formatiert bleibt.
2. Designregeln in [docs/design.md](docs/design.md) einhalten: Grundwerte, vorhandene Bausteine, Hauptbrett `#board`,
   Icons statt Emojis, alle Texte in 11 Sprachen. `tests/design_test.py` prüft alle eigenen UI-Quellen. Vor dem Push auch die Gegenproben und die Browserprüfung aus dem Designhandbuch ausführen.
3. Vor dem Push alle Prüfungen laufen lassen (Abschnitt 4 der Anleitung); gearbeitet wird über Pull-Requests.
4. Neue Version: Änderungen bis zum nächsten Release unter der noch unveröffentlichten Nummer sammeln und dort im CHANGELOG ergänzen. Nur wenn die Nummer in `appinfo/info.xml` schon veröffentlicht ist, an drei Stellen erhöhen (`tests/version_test.py`). Ein Tag `vX.Y.Z` funktioniert nur, wenn `appinfo/info.xml` auf `main` genau diese Version trägt. Das Release legt Rene an.
5. Benutzerdaten (`ot-…`) nur erweitern, nie umdeuten. Datenbankänderungen nur als neue Migration.
6. Antworten und Commit-Nachrichten auf Deutsch.
7. Geschichte, Figuren und neue Kapitel nach [docs/story-bibel.md](docs/story-bibel.md), Aufbau nach [inhalte/ANLEITUNG.txt](inhalte/ANLEITUNG.txt). René pflegt `inhalte/` selbst: Dort bleiben Namen, Fehlertexte und Anleitung deutsch und ohne Fachwörter.
8. Vor Arbeiten an Trainertexten, Lernkarten und Aufgaben das passende Thema in [docs/schachwissen.md](docs/schachwissen.md) lesen. Neue Themen dort nur mit nachgerechneter Stellung (`node tools/schachwissen.cjs`) und nie abgeschrieben.
   **Der Grundstock bleibt:** Eine Stellung, die einmal mit Wissen, einer Lernkarte oder einer Aufgabe verbunden ist, wird nie gelöscht. Neue aufnehmen und Falsches mit Grund ablegen: [inhalte/grundstock/](inhalte/grundstock/README.md).
9. Ideen aus anderen Projekten in [docs/vorbilder.md](docs/vorbilder.md) eintragen und nach der Umsetzung den Stand ändern. Fremden Code nur mit geprüfter Lizenz übernehmen.
