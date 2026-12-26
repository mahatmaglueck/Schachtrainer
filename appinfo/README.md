# appinfo · Ausweis der App für Nextcloud

<!-- Weg -->
[Schachtrainer](../README.md)
<!-- /Weg -->

- **Sinn:** Nur info.xml mit Name, Version, Hintergrunddiensten und Einstellungsseiten. Kein Programmcode.
- **Liest aus:** [screenshots/](../screenshots/README.md) (Bildadressen für den App Store).
- **Genutzt von:** Nextcloud, App Store, [.github/workflows/](../.github/workflows/README.md), [tools/update.sh](../tools/update.sh), [tests/version_test.py](../tests/version_test.py).
- **Regel:** Ordnername und Ort sind von Nextcloud vorgegeben. Version immer zusammen mit [engine/appinfo/info.xml](../engine/appinfo/info.xml) erhöhen (App-Version und Image-Tag). Routen stehen in [lib/Controller/](../lib/Controller/README.md).
