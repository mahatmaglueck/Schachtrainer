# templates · Seiten, die Nextcloud ausliefert

<!-- Weg -->
[Schachtrainer](../README.md)
<!-- /Weg -->

- **Sinn:** Seitengerüste. Keine Programmlogik.
- **Von Hand:** [main.php](main.php), [admin.php](admin.php), [personal.php](personal.php). Erzeugt aus [src/](../src/README.md): [frame.html](frame.html), [turnier.html](turnier.html), [watch.html](watch.html), [pgn.html](pgn.html).
- **Genutzt von:** [lib/Controller/](../lib/Controller/README.md) und [lib/Settings/](../lib/Settings/README.md).
- **Regel:** Die .html-Dateien nie direkt ändern, der nächste Build überschreibt sie.
