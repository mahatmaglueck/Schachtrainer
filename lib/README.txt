LIB - Backend in PHP
Sinn: Schnittstellen, Datenbank, Hintergrunddienste, Benachrichtigungen. Kein HTML, keine Lerntexte.
Liest aus: data/puzzles.json, l10n/texts.csv, templates/. Spricht mit engine/ über HTTP.
Genutzt von: Nextcloud und der Oberfläche (js/st-app.js über /api/...).
Regel: Ordnername und Namensraum sind von Nextcloud vorgegeben. Controller nehmen an, Service rechnet.
Datenbank nur über eine neue Datei in Migration/ ändern, alte Migrationen nie anfassen.
