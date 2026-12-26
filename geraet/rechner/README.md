# geraet/rechner · Hülle für Windows, Mac und Steam

<!-- Weg -->
[Schachtrainer](../../README.md) › [geraet](../README.md)
<!-- /Weg -->

`main.js` zeigt `geraet/www` in einem Fenster. Die Seite hat keinen Zugriff auf Dateien oder auf Node, fremde Links öffnen sich im normalen Browser. `packen.mjs` macht daraus die fertige App, mit derselben Versionsnummer wie die Nextcloud-App.

- Selbst bauen: `python3 geraet/bauen.py`, dann hier `npm ci` und `node packen.mjs`. Das Ergebnis liegt in `fertig/`.
- `Schachtrainer --probe` startet unsichtbar, spielt gegen einen Bot, speichert und meldet `PROBE PASS`.
- Chrome bringt für Bluetooth ein Auswahlfenster mit, Electron nicht. `brettAuswahl` nimmt das einzige gefundene Brett oder fragt nach.
