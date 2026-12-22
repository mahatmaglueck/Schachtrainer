APPINFO - Ausweis der App für Nextcloud
Sinn: Nur info.xml mit Name, Version, Hintergrunddiensten und Einstellungsseiten. Kein Programmcode.
Liest aus: screenshots/ (Bildadressen für den App Store).
Genutzt von: Nextcloud, App Store, .github/workflows/, tools/update.sh, tests/version_test.py.
Regel: Ordnername und Ort sind von Nextcloud vorgegeben. Version immer zusammen mit
engine/appinfo/info.xml erhöhen (App-Version und Image-Tag). Routen stehen in lib/Controller/.
