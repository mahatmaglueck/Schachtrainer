# .github/workflows · Prüfung und Veröffentlichung

<!-- Weg -->
[Schachtrainer](../../README.md)
<!-- /Weg -->

- **Sinn:** [check.yml](check.yml) prüft jeden Push. [nextcloud.yml](nextcloud.yml) spielt das Paket in echte Nextclouds 30 bis 35 ein und benutzt es dort. [release.yml](release.yml) baut beide Apps, sobald ein Tag v* angelegt wird.
- **Liest aus:** [src/](../../src/README.md), [tests/](../../tests/README.md), [tools/](../../tools/README.md), [appinfo/](../../appinfo/README.md), [engine/](../../engine/README.md).
- **Genutzt von:** GitHub Actions. [release.yml](release.yml) ruft [check.yml](check.yml) zuerst auf.
- **Regel:** Neue Ordner, die die App zur Laufzeit braucht, in die cp-Zeile von [release.yml](release.yml) aufnehmen und ebenso in [tools/update.sh](../../tools/update.sh). Schlüssel nur als GitHub-Secrets, nie als Datei.
