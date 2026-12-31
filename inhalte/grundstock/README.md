# inhalte/grundstock · was einmal verbunden ist, bleibt

<!-- Weg -->
[Schachtrainer](../../README.md) › [Inhalte](../README.md)
<!-- /Weg -->

- **Sinn:** Ist eine Stellung einmal mit Wissen, einer Lernkarte oder einer Aufgabe verbunden, wird sie nicht mehr gelöscht (Regel von René, #347).
- **[verzeichnis.txt](verzeichnis.txt):** jede verbundene Stellung mit Bestand, Platz und Fingerabdruck. Wächst nur.
- **[abgelegt.json](abgelegt.json):** was fachlich nicht stimmt und deshalb nicht mehr geübt wird, mit Inhalt, Grund, Version und Nachfolger.
- **Erzeugt von:** [tools/grundstock.cjs](../../tools/grundstock.cjs). Nie von Hand ändern.
- **Neue Stellungen:** `node tools/grundstock.cjs --schreiben`
- **Eine Stellung ist falsch:** ersetzen, dann `node tools/grundstock.cjs --ablegen "Grund"`, noch vor dem Commit. Der Grund muss auch in einem Jahr verständlich sein.
- **Geprüft von:** [tests/grundstock.test.cjs](../../tests/grundstock.test.cjs). Der Test wird rot, sobald etwas fehlt, ausgetauscht oder aus dem Verzeichnis genommen wurde.
