# lib/Dav · Turniertermine im Nextcloud-Kalender

<!-- Weg -->
[Schachtrainer](../../README.md) › [lib](../README.md)
<!-- /Weg -->

- **Sinn:** Stellt Turniere mit Termin als eigenen Kalender „Schachturniere“ bereit, auch für Handys und Programme, die den Kalender abgleichen.
- **Liest aus:** [lib/Service/](../Service/README.md) (`CupDates.php`, dort entstehen Text und Zeiten).
- **Genutzt von:** Nextcloud Kalender und allem, was CalDAV spricht. Angemeldet in [appinfo/](../../appinfo/README.md) unter `sabre`.
- **Regel:** Nur lesen, nur der eigene Kalender der angemeldeten Person. In fremde oder eigene Kalender der Leute wird nie etwas geschrieben. Geht hier etwas schief, fehlt nur dieser Kalender, alle anderen bleiben erreichbar.
