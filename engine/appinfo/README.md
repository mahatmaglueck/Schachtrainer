# engine/appinfo · Ausweis der Engine-App

<!-- Weg -->
[Schachtrainer](../../README.md) › [engine](../README.md)
<!-- /Weg -->

- **Sinn:** Nur info.xml für Nextcloud und den App Store. Kein Code.
- **Liest aus:** nichts.
- **Genutzt von:** Nextcloud (AppAPI), App Store, [.github/workflows/](../../.github/workflows/README.md).
- **Regel:** Version und Image-Tag gleich mit [appinfo/info.xml](../../appinfo/info.xml). Jede Umgebungsvariable braucht eine Beschreibung, sonst lehnt der App Store das Paket ab.
