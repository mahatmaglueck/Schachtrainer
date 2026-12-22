ENGINE - zweite App "Schachtrainer Engine"
Sinn: Eigener Docker-Dienst mit Stockfish und Maia/lc0. Läuft als Nextcloud-ExApp oder eigenständig.
Liest aus: src/ (die Oberfläche in app/static/ entsteht mit src/build.py).
Genutzt von: lib/Service/Engine.php über HTTP. Der Schachtrainer läuft auch ohne diese App.
Regel: Version und Image-Tag müssen zur Haupt-App passen. .env und data/ nie einchecken.
Python-Code liegt in app/, die App-Beschreibung in appinfo/.
