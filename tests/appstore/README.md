Kopie der Prüfregeln des Nextcloud App Stores (github.com/nextcloud/appstore, AGPL-3.0),
`nextcloudappstore/api/v1/release/info.xsd` und `pre-info.xslt`.
Der Store wandelt die info.xml erst mit der XSLT um und prüft sie dann gegen das Schema – die Prüfung hier macht dasselbe.
Bei Ablehnungen durch den Store beide Dateien neu holen.
