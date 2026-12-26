# tools/baukasten · Design-Vorlagen mit Bild und Code

<!-- Weg -->
[Schachtrainer](../../README.md) › [tools](../README.md)
<!-- /Weg -->

- **Sinn:** Alle Bausteine der App zum Ansehen, Ändern und Kopieren, erst allgemein, dann je Seite. Fertig zum Öffnen im Browser: [tools/baukasten.html](../baukasten.html).
- **Inhalte:** [bausteine.json](bausteine.json) nennt jeden Baustein, wofür er da ist und seine Regeln. [vorlage.html](vorlage.html) ist die Seite drumherum.
- **Liest aus:** der laufenden App. `node tests/baukasten.cjs --schreiben` holt HTML und Stile neu ([tests/baukasten.cjs](../../tests/baukasten.cjs)).
- **Genutzt von:** [tests/baukasten-browser.cjs](../../tests/baukasten-browser.cjs). Er warnt, wenn die App anders aussieht als der Baukasten.
- **Regel:** Verbindlich bleibt das [Designhandbuch](../../docs/design.md). Der Baukasten zeigt es an Beispielen.
