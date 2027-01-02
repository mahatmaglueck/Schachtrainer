/* Kleine Fassungen der Bilder für die kleinen Kacheln auf „Heute“: img/hero/klein/. Nach neuen oder geänderten Bildern einmal
   laufen lassen, danach python3 src/build.py. Fehlt eine Vorschau oder ist sie veraltet, nimmt die App das große Bild.

   CHROMIUM_PATH=… node tools/vorschau.cjs */
const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto'),
  { chromium } = require('../tests/node_modules/playwright');
const von = path.join(__dirname, '../img/hero'),
  nach = path.join(von, 'klein'),
  liste = path.join(nach, 'quellen.json');
// Kacheln sind am Handy rund 114 Punkte breit und hoch. Szenen reichen damit auch für dreifache Auflösung, Gesichter sind im Original nicht größer.
const breite = n => (n.startsWith('p-') ? 240 : 470);
(async () => {
  const alt = fs.existsSync(liste) ? JSON.parse(fs.readFileSync(liste, 'utf8')) : {},
    neu = {};
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }),
    page = await browser.newPage();
  let n = 0;
  for (const f of fs.readdirSync(von).filter(f => f.endsWith('.jpg')).sort()) {
    const name = f.slice(0, -4),
      roh = fs.readFileSync(path.join(von, f)),
      sha = crypto.createHash('sha1').update(roh).digest('hex').slice(0, 12),
      ziel = path.join(nach, f);
    neu[name] = sha;
    if (alt[name] === sha && fs.existsSync(ziel)) continue;
    const url = await page.evaluate(
      async ([src, w]) => {
        const i = new Image();
        i.src = src;
        await i.decode();
        const c = document.createElement('canvas'),
          k = Math.min(1, w / i.width);
        c.width = Math.round(i.width * k);
        c.height = Math.round(i.height * k);
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(i, 0, 0, c.width, c.height);
        return c.toDataURL('image/jpeg', 0.66);
      },
      ['data:image/jpeg;base64,' + roh.toString('base64'), breite(name)],
    );
    fs.writeFileSync(ziel, Buffer.from(url.split(',')[1], 'base64'));
    n++;
  }
  for (const f of fs.readdirSync(nach)) if (f.endsWith('.jpg') && !neu[f.slice(0, -4)]) fs.unlinkSync(path.join(nach, f));
  fs.writeFileSync(liste, JSON.stringify(neu, null, 1) + '\n');
  await browser.close();
  console.log(n + ' Vorschaubilder neu, ' + Object.keys(neu).length + ' insgesamt');
})();
