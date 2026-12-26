# lib/Migration · Änderungen an der Datenbank

<!-- Weg -->
[Schachtrainer](../../README.md) › [lib](../README.md)
<!-- /Weg -->

- **Sinn:** Je Änderung eine Datei VersionXXXX. Keine Fachlogik.
- **Liest aus:** der vorhandenen Datenbank.
- **Genutzt von:** Nextcloud bei Installation und "occ upgrade".
- **Regel:** Bestehende Dateien nie ändern oder löschen. Immer eine neue Datei anlegen.
