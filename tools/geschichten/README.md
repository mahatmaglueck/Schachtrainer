# tools/geschichten · Geschichten ohne App-Update packen

<!-- Weg -->
[Schachtrainer](../../README.md) › [tools](../README.md)
<!-- /Weg -->

- **Sinn:** [paket.py](paket.py) prüft Geschichten mit „ERSCHEINT: ohne App-Update“ und packt sie, [unterschreiben.sh](unterschreiben.sh) unterschreibt das Verzeichnis.
- **Liest aus:** [inhalte/geschichten/](../../inhalte/geschichten/README.md) und die [deutschen Stimmen](../../stimmen/de/README.md).
- **Genutzt von:** [geschichten.yml](../../.github/workflows/geschichten.yml) und [tests/geschichten_test.py](../../tests/geschichten_test.py). Der Server nimmt sie mit [StoryFormat.php](../../lib/Service/StoryFormat.php) an.
- **Regel:** Der Schlüssel zum Unterschreiben liegt nur als GitHub-Secret vor, nie als Datei.
