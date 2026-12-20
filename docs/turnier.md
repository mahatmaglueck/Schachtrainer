# Turnier in Nextcloud testen

Vor dem Einspielen die Nextcloud einschließlich Datenbank sichern. Die Version legt eine eigene Tabelle an. Beim Test eines PR-Commits die Commit-ID mit dem Update-Skript verwenden. Ein Release ist dafür nicht nötig.

1. Im Browser die reguläre HTTPS-Adresse der Nextcloud öffnen. Unter „Spielen → Live → Turnier“ öffnet sich die Leitung in einem eigenen Tab. Pro Konto gibt es ein laufendes Turnier. Das Konto der Leitung ist vom Gastzugang getrennt.
2. Unter „Spieler und Einstellungen“ vor der ersten Runde Modus und ggf. Bretterzahl oder Rundenzahl einstellen. Das Brettlimit gilt für ähnliche Spielstärke. Bei „Jeder gegen jeden“ ergibt sich die Rundenzahl aus der Teilnehmerzahl. Die Teilnehmerliste dafür während des Turniers möglichst unverändert lassen.
3. „Anmeldung öffnen“ wählen. Den QR-Code mit zwei getrennten Browserprofilen oder Handys scannen. Der Gastlink muss dieselbe Domain und denselben Nextcloud-Unterordner wie die Leitung verwenden. Ein Proxy oder eine vorgeschaltete zweite Anmeldung muss den Gastpfad und den zugehörigen Spiel-Endpunkt erreichbar lassen. Der Direktlink zum Ausprobieren steht unter dem QR-Code. Nur mit den Teilnehmern teilen.
4. Unterschiedliche Testnamen verwenden. Gastnamen und Turnierwertungen sind im Raum sichtbar. Kein Nextcloud-Konto und keine Nextcloud-Spielstände werden für Gäste angelegt. Gastticket im selben Browser behalten. Die Tagesanmeldung endet um Mitternacht in Berlin. Das Schließen der Anmeldung verhindert neue Beitritte. Ein neuer TV-Link ersetzt den alten. Die Anzeige zeigt bei offener Anmeldung auch den Spieler-QR.
5. Als Leitung auslosen. Schachuhr öffnen, 3+2 wählen, starten und nach einem Zug tippen. Weiß erhält den Zuschlag einmal, Schwarz läuft. Mit dem zweiten Gerät kontrollieren. Für Blitzpartien empfiehlt sich ein gemeinsames Handy. Die Uhr läuft auch bei geschlossener Ansicht auf Basis der Serverzeit weiter. Bedienung und Abgleich brauchen eine Verbindung.
6. Beide Spieler melden das Ergebnis, die Leitung bestätigt es. Bis zur Bestätigung ist die nächste Runde gesperrt. Widersprüche am Brett klären. Beim Löschen und Neustart verfällt der Zugang für Gäste und TV. Statistik vorher herunterladen.

7. Am Ende „Siegerehrung“ wählen. Spieler stimmen am Handy über die „Partie des Abends“ ab. „Urkunden drucken“ öffnet die Urkunden zum Drucken oder Speichern als PDF. „Siegerehrung zurücknehmen“ erlaubt weitere Runden.

Die Turnier-Elo dient nur diesem Turnier. Höchstens 64 Spieler und 64 Runden. K-Faktor (Standard 32), Standard-Elo für Spieler ohne Angabe und Turniername stehen unter „Spieler und Einstellungen“ und gelten rückwirkend für die Rangliste. Bei „Ähnliche Spielstärke“ zählt die Wertung mit Mut-Bonus: Sieg 2, Remis 1, gegen Stärkere je 100 Elo +1 beim Sieg und +½ beim Remis (höchstens +3 / +1½). Alternativ klassisch 1 – ½ – 0. Ein bereits vorhandener Name wird über den allgemeinen Spieler-QR abgelehnt. Wer sich abgemeldet hat, rausgeworfen wurde oder ein neues Handy nutzt, bekommt von der Leitung unter „Spieler und Einstellungen“ einen persönlichen QR-Login. Er gilt einmal und 24 Stunden und beendet alle bisherigen Anmeldungen dieses Spielers. „Rauswerfen“ meldet einen angemeldeten Spieler ab und setzt ihn auf abwesend.

Zusammenfassung.md, Rangliste.csv und Urkunden.pdf werden in den eigenen Dateien der Leitung unter Schachtrainer/Turniere/JJJJ-MM-TT_HH_MM_Titel_Dokumente gespeichert. Datum und Uhrzeit stammen vom Beginn der ersten Runde (Berliner Zeit). Gespeichert wird bei der Siegerehrung, vor dem Löschen des Turniers und über „In Nextcloud sichern“. Erneutes Speichern ersetzt die Dateien. Wer schon gespielt hat, kann nicht entfernt, nur abwesend gemeldet werden. Das Schweizer System vermeidet Wiederholungen, solange die Suche eine passende Paarung findet. Die Funktion ist in der Nextcloud-App verfügbar. Die separate Engine hat keine Turnierverwaltung.

## Zusätzliche Prüfungen

Nach dem Bauen und der Installation der Testabhängigkeiten im Repository ausführen.

    php tests/tournament.php
    php tests/tournament-archive.php
    node tests/tournament-dom.cjs

Der QR-Generator in src/vendor/qrcode.js ist qrcode-generator 1.4.4 von Kazuhiko Arase (MIT) aus der bisherigen Turnierseite. Der Lizenzhinweis bleibt im erzeugten HTML erhalten.
