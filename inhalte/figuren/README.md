# Figuren

Ein Ordner je Figur: alle Bilder, die Stimme und eine Stimmprobe. Klick auf einen Ordner zeigt den Steckbrief.

| Datei | Inhalt |
|---|---|
| `figur.json` | Name, Aussehen, Kennung im Code, ElevenLabs-Stimme mit Beschreibung |
| `portrait.jpg` | Standardbild, quadratisch, mindestens 256 Pixel |
| `stolz.jpg`, `jubel.jpg` … | Stimmungen. Lehrpersonen: begeistert, besorgt, nachdenklich, stolz. Gegner: jubel, matt, mut, schreck |
| `stimmprobe.mp3` | So klingt die Figur |
| `README.md` | Steckbrief, wird erzeugt |

**Bild austauschen:** Datei im Ordner ersetzen, dann `python3 src/build.py`. Der Build kopiert nach `img/hero/`, wo die App liest.

**Stimme austauschen:** `voice_id` und `beschreibung` in `figur.json` ändern, alte `stimmprobe.mp3` löschen, Workflow „Aufnahme“ mit „alles“ starten. Alle Sätze der Figur werden neu aufgenommen.

**Neue Figur:** Ordner mit `figur.json` und `portrait.jpg` anlegen. Der Ordnername ist auch der Name in `tools/stimmen/sprechliste.txt`.

Die vollständigen Szenen liegen in `audio/de/`, weil dort mehrere Figuren in einer Aufnahme sprechen. Questbilder: [`quests/`](../quests/).
