LIB/APPINFO - Startpunkt des Backends
Sinn: Application.php meldet Dienste und Ereignisse bei Nextcloud an. Keine Fachlogik.
Liest aus: lib/Listener/, lib/Notification/, lib/Reference/.
Genutzt von: Nextcloud beim Laden der App.
Regel: Kurz halten. Hier steht auch die App-Kennung (APP_ID).
