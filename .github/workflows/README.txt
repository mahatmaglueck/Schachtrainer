WORKFLOWS - Prüfung und Veröffentlichung
Sinn: check.yml prüft jeden Push. release.yml baut beide Apps, sobald ein Tag v* angelegt wird.
Liest aus: src/, tests/, tools/, appinfo/, engine/.
Genutzt von: GitHub Actions. release.yml ruft check.yml zuerst auf.
Regel: Neue Ordner, die die App zur Laufzeit braucht, in die cp-Zeile von release.yml aufnehmen
und ebenso in tools/update.sh. Schlüssel nur als GitHub-Secrets, nie als Datei.
