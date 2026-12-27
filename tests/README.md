# tests · automatische Prüfungen

<!-- Weg -->
[Schachtrainer](../README.md)

| Ordner | Was |
|---|---|
| [appstore/](appstore/README.md) | Prüfregeln des Nextcloud App Stores |
| [geschichten/](geschichten/README.md) | Mustergeschichte für die Tests |
<!-- /Weg -->

- **Sinn:** Prüft Logik, Oberfläche, Übersetzungen, Design und Installation. Kein App-Code.
- **Liest aus:** [src/](../src/README.md), [js/](../js/README.md), [templates/](../templates/README.md), [lib/](../lib/README.md), [data/](../data/README.md), [l10n/](../l10n/README.md), [docs/](../docs/README.md) und [tools/](../tools/README.md).
- **Genutzt von:** [.github/workflows/check.yml](../.github/workflows/check.yml) bei jedem Push und vor jedem Release. [echte-nextcloud.sh](echte-nextcloud.sh) läuft über [nextcloud.yml](../.github/workflows/nextcloud.yml).
- **Regel:** Tests nicht abschwächen, keine Ausnahmelisten. Zu jeder Regel gehört eine Gegenprobe. Wird nicht mit der App ausgeliefert. Browsertests brauchen "npm ci --prefix tests".
