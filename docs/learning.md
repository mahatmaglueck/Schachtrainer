# Lernaufbau

Die Eröffnungen beginnen mit drei eigenen Zügen. Neue Abschnitte heißen „Kennenlernen“ und werden nicht als fällige Wiederholungen gezählt. Erna bietet nach dem Ansehen angeleitete Übungen an. Theo prüft bekannte Abschnitte selbstständig. Auch bei Theo müssen unbekannte Abschnitte zuerst angesehen werden; der Trainerwechsel übernimmt den vorhandenen Fortschritt.

Hinweise bleiben verfügbar. Ein mit Hinweisen oder Fehlern abgeschlossener Versuch zählt als unterstütztes Üben. Für einen selbstständigen Nachweis wird nur dieser kurze Abschnitt erneut gespielt. Nach Erfolgen an zwei unterschiedlichen Tagen gilt er als gefestigt; dann kommen zwei eigene Züge hinzu. Wiederholungsabstände: 1, 3, 7, 14 und 30 Tage. Der Katalog und das vollständige Üben bleiben frei zugänglich.

Tagesaufgaben speichern konkrete Ziele einschließlich Variante, Seite, Abschnitt und Lernmodus. Taktik übernimmt das angezeigte Thema und zählt nur passende erfolgreiche Lösungen. Der Umfang beträgt bei Gustav 2, Erna 3, Theo 5, Fridolin 6 und Irina 8 Aufgaben; die Schwierigkeit richtet sich weiterhin nach dem Spielerfortschritt. Endspielaufgaben beziehen sich auf die angezeigte Stellung. Ein Sprachwechsel übersetzt die Beschriftung, ohne das Ziel oder den Erledigt-Status zu verändern.

Der Eröffnungswert im Fähigkeitenprofil basiert auf analysierten Partien. Abschnittsfortschritt und Repertoirebreite werden separat angezeigt. Frühere vollständige Übungen bleiben als Vorerfahrung erhalten. Weil die alten Daten keine verwendeten Hinweise erfassen, gelten sie nicht automatisch als nachgewiesene selbstständige Beherrschung.

Abschnittsdaten werden über die vorhandene State-Schnittstelle gespeichert und beim Laden mit dem lokalen Stand zusammengeführt. Lernkarten (`lp`) und Spielstand (`hero`) schickt jedes Gerät ganz und nennt dazu den Serverstand, auf dem er aufbaut (`srv`, `was`). Hat inzwischen ein anderes Gerät gespeichert, führt `lib/Service/Progress.php` beide zusammen und schickt das Ergebnis zurück. Neue Felder, die sich ansammeln, dort und in `HJ_SUM` eintragen. Tagespläne bleiben wie bisher gerätebezogen. Die neuen Texte stehen in `l10n/ui.csv` in allen elf unterstützten Sprachen. Die gemeinsame Logik steht in `src/learning.js`; die Integration in den jeweiligen Modulen unter `src/app/`. `python3 src/build.py` erzeugt beide Oberflächen und Sprachdateien.

## Prüfen

```sh
python3 src/build.py
python3 tests/i18n_test.py
python3 tests/learning_i18n_test.py
python3 tests/design_test.py
node --test tests/learning.test.cjs
npm ci --prefix tests --ignore-scripts
node tests/learning-dom.cjs
node tests/engine.test.js
node tests/puzzles.cjs
bash tests/install.sh
```

Die DOM-Prüfung lädt die ausgelieferten Skripte und Schachregeln mit nachgebildeten Nextcloud-HTTP-Schnittstellen. Sie prüft keine laufende Nextcloud und ersetzt keinen visuellen Safari-Test. Ein zusätzlicher Playwright-Test für eine Umgebung mit installiertem Chromium liegt unter `tests/learning-browser.cjs`.

## Abnahme vor dem Release

1. Im Tagesplan mit Oma Erna die Italienische Partie öffnen. Nach dem Sprung ans Ende muss ein Button zu den übersprungenen Zügen führen. Nach dem Ansehen aller Stellungen ist die Tagesaufgabe erledigt.
2. Unter „Trainieren“ mit Erna die drei gezeigten Züge spielen. Zu Theo wechseln. Ein Versuch mit Tipp lässt denselben Abschnitt zur Wiederholung offen. Ohne Hilfe abschließen und neu laden.
3. Am folgenden Kalendertag wiederholen. Nach zwei erfolgreichen Tagen geht es mit fünf eigenen Zügen weiter. Bereits gespeicherte alte Ergebnisse dürfen keine sofortige Prüfung der ganzen Variante auslösen.
4. Eine Taktikaufgabe im vorgeschlagenen Thema lösen. Jede Aufgaben-ID zählt höchstens einmal. Sprache wechseln und den Lernstand überprüfen.

Die GitHub-Testversion enthält eine Auswahl aus der [Lichess-Puzzle-Datenbank](https://database.lichess.org/#puzzles) (CC0), erzeugt mit `tools/make_puzzles.py`. Das Release enthält genau diese geprüfte Auswahl. Monatlich kommen frische Aufgaben dazu (`tools/raetsel/paket.py`). Der Installationstest simuliert Proxmox und die Nextcloud-Befehle und prüft die tatsächlichen Dateien auf dem Dateisystem.

Die Änderungen werden ohne Release-Tag vorbereitet. Die App-/Engine-Version und Veröffentlichung werden erst nach dem Installationstest aktualisiert.

## 1.81.0

Der Plan behält die Kapitelkennung in `coach` und die Lehrmethode in `method`. Ein Wechsel erhält erledigte und bereits bearbeitete Taktikaufgaben. Neue Pläne priorisieren ein wiederkehrendes Partiemotiv vor dem ersten Kennenlernen einer Eröffnung. Die Gründe stammen aus der gespeicherten Auswahl.

`tdTacticEvidence` ordnet die erste abgeschlossene Bearbeitung einer Aufgaben-ID ein. `tacShown` allein erhöht den Zähler nicht. Der Wiedereinstieg verwendet `study.reminderDay` als Tagesgrenze und löst kein Ereignis für den Abschluss einer Lernrunde aus.
