# lib · Backend in PHP

<!-- Weg -->
[Schachtrainer](../README.md)

| Ordner | Was |
|---|---|
| [AppInfo/](AppInfo/README.md) | Startpunkt des Backends |
| [BackgroundJob/](BackgroundJob/README.md) | Aufgaben im Hintergrund |
| [Controller/](Controller/README.md) | Schnittstellen und Seiten |
| [Dav/](Dav/README.md) | Turniertermine im Nextcloud-Kalender |
| [Listener/](Listener/README.md) | Reaktion auf Nextcloud-Ereignisse |
| [Migration/](Migration/README.md) | Änderungen an der Datenbank |
| [Notification/](Notification/README.md) | Texte der Benachrichtigungen |
| [Reference/](Reference/README.md) | Vorschau für Partie-Links |
| [Service/](Service/README.md) | Fachlogik des Backends |
| [Settings/](Settings/README.md) | Einstellungsseiten in Nextcloud |
<!-- /Weg -->

- **Sinn:** Schnittstellen, Datenbank, Hintergrunddienste, Benachrichtigungen. Kein HTML, keine Lerntexte.
- **Liest aus:** [data/puzzles.json](../data/puzzles.json), [l10n/texts.csv](../l10n/texts.csv), [templates/](../templates/README.md). Spricht mit [engine/](../engine/README.md) über HTTP.
- **Genutzt von:** Nextcloud und der Oberfläche (js/st-app.js über /api/...).
- **Regel:** Ordnername und Namensraum sind von Nextcloud vorgegeben. Controller nehmen an, Service rechnet. Datenbank nur über eine neue Datei in [Migration/](Migration/README.md) ändern, alte Migrationen nie anfassen.
