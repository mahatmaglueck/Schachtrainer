# Geschichten zum Nachladen

Hier liegen neue Blätter für Gustavs Narrenkalender, die **ohne App-Update** erscheinen. Je Geschichte ein Ordner, der so heißt wie ihre Kennung
(3 bis 10 kleine Buchstaben). Ein vollständiges Beispiel ist `tests/geschichten/muster/geschichte.json`.

```
geschichten/markt/
  geschichte.json    Texte in allen elf Sprachen und die Angaben unten
  markt1.jpg         Bild je Abschnitt, 1000 × 667, höchstens 400 KB
  markt2.jpg
  p-hugo.jpg         nur bei einer neuen Figur: ihr Porträt
  sprechliste.txt    freiwillig: wer sagt was, wie in tools/stimmen/sprechliste.txt
```

## Von der Idee bis zum Schüler

1. Ordner anlegen und prüfen: `python3 tools/geschichten/paket.py` nennt jeden Mangel beim Namen.
2. Mit Sprechliste: Actions → **Aufnahme** mit den Abschnitten starten, zum Beispiel `markt1 markt2`. Die Aufnahmen landen wie alle in `audio/de/`.
3. Pull Request, mergen.
4. Actions → **Geschichten** → Run workflow. Das packt, unterschreibt und veröffentlicht beim Release `geschichten`.
5. In jeder Nextcloud steht die Geschichte unter Einstellungen → Schachtrainer → „Neue Geschichten“. Einer lädt sie, danach haben sie alle.

Eine Geschichte berichtigen geht genauso. Dort steht dann „Aktualisieren“.

## Angaben

| Feld | Bedeutung |
|---|---|
| `date`, `days` | Beginn als `MM-TT` und wie viele Tage sie offen bleibt (3 bis 31), jedes Jahr wieder |
| `icon`, `colors` | Zeichen für Kachel und Sticker, zwei Farbnamen aus `src/app/00-art.js` |
| `steps` | 2 bis 4 Abschnitte. Der letzte ist ein Duell und bringt den Sticker, davor wird geübt |
| `mentor` | `gustav`, `erna`, `theo`, `fridolin` oder `irina` |
| `task` | `tactics` (`n`, `themes`), `opening` (`n`), `ending` (`n`, `ending`) oder `duel` (`bot`, `need`: `win`, `play`, `face`) |
| `cond` | Duellregel: `caps`, `ncaps`, `castle`, `kingRest`, `out`, `promo`, `minMoves`, `maxMoves`. `say` erklärt sie vorher, `rule` erinnert danach |
| `talk` | Sprüche des Gegners am Brett: `start`, `win`, `lose` |
| `figure` | Neue Figur mit Name, Stärke und Eröffnungen. Sie spielt wie alle anderen |

## Was nicht geht

Ein Paket enthält nur Inhalte, nie Programm. Neue Duellregeln, Aufgabenarten oder Kapitel der Hauptgeschichte brauchen ein App-Update.
Der Server prüft vor dem Laden die Unterschrift (`data/geschichten.pem`, derselbe Schlüssel wie beim App-Paket) und jede einzelne Angabe
(`lib/Service/StoryFormat.php`). Kommt dort etwas Neues dazu, steigt `LEVEL`. Ältere Apps zeigen die Geschichte dann mit „Braucht ein Update der App“.
