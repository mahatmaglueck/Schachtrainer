/* Der Grundstock bleibt (#347, Regel von René vom 31.12.2026): Ist eine Stellung einmal mit Wissen, einer Lernkarte oder einer Aufgabe
   verbunden, wird sie nicht mehr gelöscht. inhalte/grundstock/verzeichnis.txt führt jede mit Bestand, Platz und Fingerabdruck. Das Verzeichnis wächst nur.
   Was fachlich nicht stimmt, wird nicht mehr geübt, bleibt aber mit Grund in inhalte/grundstock/abgelegt.json.
   node tools/grundstock.cjs                      zeigt, was neu ist und was fehlt
   node tools/grundstock.cjs --schreiben          nimmt Neues auf
   node tools/grundstock.cjs --ablegen "Grund"    legt ab, was seit dem letzten Commit fehlt, und nimmt Neues auf
   node tools/grundstock.cjs --gegen <Stand>      prüft, dass seit diesem Stand niemand etwas aus dem Verzeichnis genommen hat */
const fs = require('node:fs'),
  path = require('node:path'),
  { createHash } = require('node:crypto'),
  { execFileSync } = require('node:child_process'),
  wissen = require('./schachwissen.cjs');
const ROOT = path.join(__dirname, '..'),
  LISTE = 'inhalte/grundstock/verzeichnis.txt',
  ABLAGE = 'inhalte/grundstock/abgelegt.json',
  FEN = /(?:[1-8pnbrqkPNBRQK]+\/){7}[1-8pnbrqkPNBRQK]+ [wb] (?:-|[KQkq]+) (?:-|[a-h][36]) \d+ \d+/g;
// Woher gelesen wird: der Ordner oder ein früherer Stand aus Git. Fehlt eine Datei, ist sie leer.
const ordner = {
  lies: f => (fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : ''),
  liste: d => fs.readdirSync(path.join(ROOT, d)).map(f => d + '/' + f),
};
const git = (...a) =>
  execFileSync('git', a, { cwd: ROOT, maxBuffer: 1e9, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
function stand(ref) {
  const da = new Set(git('ls-tree', '-r', '--name-only', ref).split('\n'));
  return {
    lies: f => (da.has(f) ? git('show', ref + ':' + f) : ''),
    liste: d => [...da].filter(f => path.posix.dirname(f) === d),
  };
}
const druck = x => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
/* Alle verbundenen Stellungen als Map: Zeile im Verzeichnis → Inhalt. Bei Lernkarten gehört der Platz dazu, weil der Lernstand daran hängt.
   Der Fingerabdruck deckt Stellung und Lösung ab: Auch eine geänderte Lösung ist eine Änderung, die einen Grund braucht. */
function sammeln(von = ordner) {
  const M = new Map(),
    json = f => JSON.parse(von.lies(f) || '[]'),
    dazu = (bestand, platz, ...inhalt) => M.set(`${bestand} ${platz} ${druck(inhalt)}`, inhalt);
  for (const [thema, L] of Object.entries(json('data/learning-deck.json')))
    L.forEach((r, i) => dazu('karte', `${thema}:${i}`, r[1], r[2]));
  for (const f of ['data/puzzles.json', 'data/puzzles-lang.json'])
    for (const r of json(f)) dazu('taktik', r[0], r[1], r[2]);
  for (const [k, L] of Object.entries(json('data/grundsaetze.json')))
    for (const r of L) dazu('grundsatz', `${k}:${r[0]}`, r[1], r[2]);
  for (const r of json('data/rettungen.json')) dazu('rettung', '-', r[0], r[1]);
  for (const t of wissen.lies(von.lies('docs/schachwissen.md')))
    for (const s of t.stellungen) dazu('wissen', t.nr, s.fen, s.richtig || '', s.falsch || '', s.ergebnis);
  for (const g of json('src/openings.json')) for (const l of g.lines) dazu('eroeffnung', g.key, l.uci);
  for (const fen of von.lies('inhalte/lernkarten/lernkarten_master.csv').match(FEN) || []) dazu('strategie', '-', fen);
  // Endspiele, Planfragen, Beispiele: jede Stellung, die im Code der App steht. In welcher Datei, ist gleich.
  for (const f of von.liste('src/app').filter(f => f.endsWith('.js')))
    for (const fen of von.lies(f).match(FEN) || [])
      if (fen.includes('k') && fen.split(' ')[0].includes('K')) dazu('app', '-', fen);
  return M;
}
const zeilen = (von = ordner) =>
  von
    .lies(LISTE)
    .split('\n')
    .filter(z => z && z[0] !== '#');
const abgelegt = (von = ordner) => JSON.parse(von.lies(ABLAGE) || '[]');
// Was im Verzeichnis steht, aber weder im Bestand noch in der Ablage ist, und was noch nicht im Verzeichnis steht
function vergleich(M, Z, A) {
  const da = new Set(Z),
    ab = new Set(A.map(a => a.zeile));
  return { fehlt: Z.filter(z => !M.has(z) && !ab.has(z)), neu: [...M.keys()].filter(z => !da.has(z)) };
}
// Verzeichnis und Ablage dürfen seit einem früheren Stand nur gewachsen sein
function geschrumpft(alt, neu = ordner) {
  const Z = new Set(zeilen(neu)),
    A = new Set(abgelegt(neu).map(a => JSON.stringify(a)));
  return [
    ...zeilen(alt).filter(z => !Z.has(z)),
    ...abgelegt(alt)
      .filter(a => !A.has(JSON.stringify(a)))
      .map(a => 'Ablage: ' + a.zeile),
  ];
}
// Wer jetzt an der Stelle steht. Nur Lernkarten haben einen festen Platz.
const nachfolger = (z, M) =>
  (z.startsWith('karte ') ? [...M.keys()].find(n => n.startsWith(z.split(' ').slice(0, 2).join(' ') + ' ')) : '') || '';
const version = () => /<version>([^<]+)/.exec(ordner.lies('appinfo/info.xml'))[1];
const KOPF =
  '# Verzeichnis aller verbundenen Stellungen: Bestand, Platz, Fingerabdruck. Wächst nur. Geschrieben von tools/grundstock.cjs\n';
const schreiben = (Z, A) => {
  fs.writeFileSync(path.join(ROOT, LISTE), KOPF + Z.join('\n') + '\n');
  fs.writeFileSync(path.join(ROOT, ABLAGE), '[\n' + A.map(a => JSON.stringify(a)).join(',\n') + '\n]\n');
};
module.exports = { sammeln, vergleich, geschrumpft, zeilen, abgelegt, nachfolger, schreiben, stand, ordner, druck };

if (require.main === module) {
  const [was, wert] = process.argv.slice(2),
    M = sammeln(),
    Z = zeilen(),
    A = abgelegt();
  let { fehlt, neu } = vergleich(M, Z, A);
  if (was === '--gegen') {
    const weg = geschrumpft(stand(wert));
    if (weg.length) console.log(`Aus dem Verzeichnis verschwunden (${weg.length}):\n` + weg.slice(0, 20).join('\n'));
    else console.log('Nichts verschwunden');
    process.exit(weg.length ? 1 : 0);
  }
  if (was === '--ablegen' && fehlt.length) {
    if (!wert || wert.length < 10)
      throw Error('Bitte einen Grund nennen, der auch in einem Jahr noch verständlich ist');
    const vorher = sammeln(stand('HEAD')),
      ohne = fehlt.filter(z => !vorher.has(z));
    if (ohne.length) throw Error('Im letzten Commit nicht zu finden: ' + ohne.slice(0, 5).join(', '));
    for (const z of fehlt)
      A.push({ zeile: z, inhalt: vorher.get(z), seit: version(), grund: wert, statt: nachfolger(z, M) });
    fehlt = [];
  }
  if (fehlt.length) {
    console.log(
      `Es fehlen ${fehlt.length} verbundene Stellungen. Zurückholen oder mit --ablegen "Grund" ablegen:\n` +
        fehlt.slice(0, 20).join('\n'),
    );
    process.exit(1);
  }
  if (was) schreiben([...Z, ...neu], A);
  console.log(`${Z.length} im Verzeichnis, ${neu.length} neu, ${A.length} abgelegt`);
}
