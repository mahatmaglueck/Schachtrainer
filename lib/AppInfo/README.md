# lib/AppInfo · Startpunkt des Backends

<!-- Weg -->
[Schachtrainer](../../README.md) › [lib](../README.md)
<!-- /Weg -->

- **Sinn:** [Application.php](Application.php) meldet Dienste und Ereignisse bei Nextcloud an. Keine Fachlogik.
- **Liest aus:** [lib/Listener/](../Listener/README.md), [lib/Notification/](../Notification/README.md), [lib/Reference/](../Reference/README.md).
- **Genutzt von:** Nextcloud beim Laden der App.
- **Regel:** Kurz halten. Hier steht auch die App-Kennung (APP_ID).
