# lib/BackgroundJob · Aufgaben im Hintergrund

<!-- Weg -->
[Schachtrainer](../../README.md) › [lib](../README.md)
<!-- /Weg -->

- **Sinn:** Partien auswerten und an die Reise erinnern. Keine Schnittstellen für den Browser.
- **Liest aus:** [lib/Service/](../Service/README.md).
- **Genutzt von:** Nextcloud-Cron, angemeldet in [appinfo/info.xml](../../appinfo/info.xml).
- **Regel:** Kurze Laufzeit je Durchgang, Ruhezeiten der Benutzer beachten.
