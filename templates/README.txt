TEMPLATES - Seiten, die Nextcloud ausliefert
Sinn: Seitengerüste. Keine Programmlogik.
Von Hand: main.php, admin.php, personal.php.
Erzeugt aus src/: frame.html, turnier.html, watch.html, pgn.html.
Genutzt von: lib/Controller/ und lib/Settings/.
Regel: Die .html-Dateien nie direkt ändern, der nächste Build überschreibt sie.
