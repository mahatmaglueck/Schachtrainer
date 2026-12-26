// Packt die Rechner-App für das System, auf dem es läuft. Version und Inhalt kommen aus der Nextcloud-App: eine Nummer für alles.
import { cpSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { packager } from '@electron/packager';

const hier = new URL('.', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'),
  version = readFileSync(hier + '../../appinfo/info.xml', 'utf8').match(/<version>([\d.]+)</)[1],
  quelle = hier + 'inhalt';
rmSync(quelle, { recursive: true, force: true });
mkdirSync(quelle);
cpSync(hier + '../www', quelle + '/www', { recursive: true });
for (const f of ['main.js', 'package.json']) cpSync(hier + f, quelle + '/' + f);
const [ordner] = await packager({
  dir: quelle,
  out: hier + 'fertig',
  overwrite: true,
  name: 'Schachtrainer',
  appVersion: version,
  appBundleId: 'io.github.mahatmaglueck.schachtrainer',
  appCategoryType: 'public.app-category.board-games',
  electronVersion: JSON.parse(readFileSync(hier + 'package.json', 'utf8')).devDependencies.electron,
  prune: false,
  asar: true,
  extendInfo: {
    NSBluetoothAlwaysUsageDescription: 'Der Schachtrainer verbindet sich mit deinem elektronischen Schachbrett.',
  },
});
console.log(ordner);
