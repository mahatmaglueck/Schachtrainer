/* Ordnet alle mitgelieferten Aufgaben nach Bauernstruktur ein, mit derselben Erkennung wie die App (bsFind in src/app/66b-bauern.js).
   Gezählt wird die Stellung, die man sieht, also nach dem ersten Zug des Gegners.
   data/stellungsindex.json: lp = Lernkarten {Struktur: [[Thema, Platz im Stapel], …]}, tac = Taktik {Struktur: [Kennung, …]}.
   Neu schreiben: node tools/stellungsindex.cjs --schreiben. Nötig, wenn sich Aufgaben, Karten oder die Erkennung ändern. */
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  { Chess } = require('../src/vendor/chess.js');
const ROOT = path.join(__dirname, '..'),
  FILE = path.join(ROOT, 'data/stellungsindex.json'),
  json = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
function app() {
  const ctx = { Chess, REP: [], T: k => k };
  for (const f of ['66b-bauern', '58d-index']) vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/app', f + '.js'), 'utf8'), ctx);
  return ctx;
}
function sicht(fen, moves) {
  const g = new Chess(fen),
    u = moves.split(' ')[0];
  g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
  return g.fen();
}
function index() {
  const { bsFind } = app(),
    lp = {},
    tac = {};
  for (const [id, L] of Object.entries(json('learning-deck.json')))
    L.forEach((r, i) => {
      const s = bsFind(sicht(r[1], r[2]));
      if (s) (lp[s.k] ||= []).push([+id, i]);
    });
  const da = new Set();
  for (const r of [...json('puzzles.json'), ...json('puzzles-lang.json')]) {
    const s = !da.has(r[0]) && bsFind(sicht(r[1], r[2]));
    da.add(r[0]);
    if (s) (tac[s.k] ||= []).push(r[0]);
  }
  const ordnen = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
  return { lp: ordnen(lp), tac: ordnen(tac) };
}
module.exports = { app, index, sicht, FILE };
if (require.main === module) {
  const x = index();
  if (process.argv.includes('--schreiben')) fs.writeFileSync(FILE, JSON.stringify(x) + '\n');
  for (const [k, o] of Object.entries(x)) console.log(k, Object.entries(o).map(([s, L]) => s + ' ' + L.length).join(', '));
}
