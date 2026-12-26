# Figuren

<!-- Weg -->
[Schachtrainer](../../README.md) › [Inhalte](../README.md)

| Figur | Elo | Geschichten |
|---|---|---|
| [Ben](ben/README.md) | 900 | 5 |
| [Oma Erna](erna/README.md) |  | 15 |
| [Erzähler](erzaehler/README.md) |  | 52 |
| [Fridolin](fridolin/README.md) |  | 5 |
| [Frostine](frostine/README.md) | 1100 | 1 |
| [Gustav](gustav/README.md) |  | 10 |
| [Du](held/README.md) |  | 0 |
| [Irina](irina/README.md) |  | 2 |
| [Kai](kai/README.md) | 1500 | 3 |
| [Gaukler Kasimir](kasimir/README.md) | 1000 | 2 |
| [Käpt’n Krummbein](krummbein/README.md) | 1150 | 1 |
| [Lotte](lotte/README.md) | 600 | 6 |
| [Mira](mira/README.md) | 1200 | 4 |
| [Pullunder-Paul](paul/README.md) | 900 | 1 |
| [Theo](theo/README.md) |  | 7 |
| [Turmalin](turmalin/README.md) | 2400 | 2 |
| [Vera](vera/README.md) | 1900 | 4 |
<!-- /Weg -->

Ein Ordner je Figur: alle Bilder, die Stimme und eine Stimmprobe. Klick auf einen Ordner zeigt den Steckbrief.

| Datei | Inhalt |
|---|---|
| `figur.json` | Name, Aussehen, genaue Beschreibung für die Bild-KI (`bild_ki`, englisch), Kennung im Code, ElevenLabs-Stimme mit Beschreibung |
| `portrait.jpg` | Standardbild, quadratisch, mindestens 256 Pixel |
| `stolz.jpg`, `jubel.jpg` … | Stimmungen. Lehrpersonen: begeistert, besorgt, nachdenklich, stolz. Gegner: jubel, matt, mut, schreck |
| `stimmprobe.mp3` | So klingt die Figur |
| `README.md` | Steckbrief, wird erzeugt |

**Bild austauschen:** Datei im Ordner ersetzen, dann `python3 src/build.py`. Der Build kopiert nach `img/hero/`, wo die App liest.

**Stimme austauschen:** `voice_id` und `beschreibung` in `figur.json` ändern, alte `stimmprobe.mp3` löschen, Workflow „Aufnahme“ für jede Sprache starten. Alle Sätze der Figur werden neu aufgenommen, das kostet Guthaben.

**Neue Figur:** Ordner mit `figur.json` und `portrait.jpg` anlegen. Der Ordnername ist auch der Name in `sprecher.txt` bei den Geschichten.

Was die Figuren sagen, steht in [`stimmen/`](../../stimmen/README.md). Szenenbilder liegen bei ihrer [Geschichte](../geschichten/README.md).
