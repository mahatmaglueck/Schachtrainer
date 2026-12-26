# tests/appstore · Prüfregeln des Nextcloud App Stores

<!-- Weg -->
[Schachtrainer](../../README.md) › [tests](../README.md)
<!-- /Weg -->

- **Sinn:** Kopie der offiziellen Regeln für `info.xml`: [info.xsd](info.xsd) und [pre.xslt](pre.xslt). Fremdcode aus [nextcloud/appstore](https://github.com/nextcloud/appstore) (AGPL-3.0), dort `nextcloudappstore/api/v1/release/info.xsd` und `pre-info.xslt`. Der Store wandelt die `info.xml` erst mit der XSLT um und prüft sie dann gegen das Schema, die Prüfung hier macht dasselbe.
- **Genutzt von:** [.github/workflows/check.yml](../../.github/workflows/check.yml).
- **Regel:** Nicht bearbeiten. Lehnt der Store ein Paket ab, beide Dateien dort neu holen.
