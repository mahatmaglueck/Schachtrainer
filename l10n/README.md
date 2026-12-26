# l10n · alle Texte in 11 Sprachen

<!-- Weg -->
[Schachtrainer](../README.md)
<!-- /Weg -->

- **Sinn:** [texts.csv](texts.csv) (Texte mit Schlüssel) und [ui.csv](ui.csv) (deutscher Text -> Übersetzung) sind die Quelle. Die .js- und .json-Dateien je Sprache sind das Format von Nextcloud.
- **Genutzt von:** [src/build.py](../src/build.py) (-> js/lang-*.js) und zur Laufzeit [lib/Service/Texts.php](../lib/Service/Texts.php) (texts.csv).
- **Regel:** Keine Sprache leer lassen, Platzhalter wie {n} in jeder Sprache gleich. Muss im Installationspaket liegen, sonst fehlen die Texte der Benachrichtigungen.
