# img/hero/klein · Vorschaubilder (erzeugt)

<!-- Weg -->
[Schachtrainer](../../../README.md) › [img](../../README.md) › [hero](../README.md)
<!-- /Weg -->

- **Sinn:** Dieselben Bilder wie im Ordner darüber, nur klein. Die Kacheln auf „Heute“ laden am Handy diese statt der großen.
- **Liest aus:** img/hero/*.jpg über tools/vorschau.cjs. In quellen.json steht, zu welchem Stand des großen Bilds eine Vorschau gehört.
- **Regel:** Hier nichts von Hand ändern. Nach neuen Bildern `node tools/vorschau.cjs`, dann python3 src/build.py. Fehlt eine Vorschau oder ist sie veraltet, nimmt die App das große Bild.
