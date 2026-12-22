LIB/SERVICE - Fachlogik des Backends
Sinn: Partien, Turniere, Aufgaben, Auswertung, Archiv, Engine-Anbindung. Kein HTML.
Liest aus: Datenbank, data/puzzles.json, l10n/texts.csv, engine/ über HTTP.
Genutzt von: lib/Controller/, lib/BackgroundJob/, lib/Notification/, lib/Reference/.
Regel: Eine Klasse je Aufgabe. Ohne Engine muss die App weiter funktionieren.
