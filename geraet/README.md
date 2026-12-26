# geraet · Schachtrainer ohne Server

<!-- Weg -->
[Schachtrainer](../README.md)

| Ordner | Was |
|---|---|
| [handy/](handy/README.md) | Hülle für Android und iOS |
| [rechner/](rechner/README.md) | Hülle für Windows, Mac und Steam |
<!-- /Weg -->

Aus diesem Ordner entstehen die eigenständigen Apps für Android, Windows, Mac, Steam, iPhone und iPad ([Roadmap](https://github.com/mahatmaglueck/Schachtrainer/issues/196)). Die App selbst ist dieselbe wie in der Nextcloud. Neu ist nur, wer ihre Anfragen beantwortet.

| Teil | Aufgabe |
|---|---|
| `geraet.js` | Antwortet im Gerät auf alles, was sonst der Server unter `api/…` beantwortet, und speichert in IndexedDB |
| `bauen.py` | Stellt alle Dateien nach `geraet/www` zusammen (nicht im Repository) |
| `rechner/` | Hülle für Windows, Mac und Steam mit Electron |
| `handy/` | Hülle für Android und iOS mit Capacitor |

- Neue Serverwege brauchen eine Antwort in `geraet.js`. Fehlt sie, meldet die App dort „Dafür braucht der Schachtrainer eine Nextcloud“.
- `window.__GERAET` sagt der App, dass sie ohne Nextcloud läuft. Diese Abfrage nur benutzen, wo etwas ohne Server ins Leere führen würde (`mtOK`).
- Geprüft wird mit `tests/geraet-browser.cjs`. [Apps](../.github/workflows/apps.yml) baut Testfassungen und startet die Rechner-Apps einmal wirklich.
