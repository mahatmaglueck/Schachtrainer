/* Ordnet alle mitgelieferten Aufgaben nach Bauernstruktur ein, mit derselben Erkennung wie die App (ixFind in src/app/58d-index.js).
   Gezählt wird die Stellung, die man sieht, also nach dem ersten Zug des Gegners.
   data/stellungsindex.json: lp = Lernkarten {Struktur: [[Thema, Platz im Stapel], …]}, tac = Taktik {Struktur: [Kennung, …]},
   nm = Taktik {Thema aus docs/schachwissen.md: [Kennung, …]} (ixName in src/app/58g-namen.js).
   Neu schreiben: node tools/stellungsindex.cjs --schreiben. Nötig, wenn sich Aufgaben, Karten oder die Erkennung ändern. */
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  { Chess } = require('../src/vendor/chess.js');
const ROOT = path.join(__dirname, '..'),
  FILE = path.join(ROOT, 'data/stellungsindex.json'),
  json = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
function app() {
  const ctx = { Chess, REP: [], T: k => k },
    lies = f => fs.readFileSync(path.join(ROOT, 'src/app', f + '.js'), 'utf8');
  // Aus den großen Dateien nur, was die Erkennung braucht
  for (const [f, re] of [
    ['07-reiter', /^function mvUci[\s\S]*?^}/m],
    ['50-study', /^const STUDY_SQ = .*$/m],
    ['50-study', /^function studyHits[\s\S]*?^}/m],
    ['50-study', /^function studyBetween[\s\S]*?^}/m],
    ['50-study', /^function studyFind[\s\S]*?^}/m],
  ])
    vm.runInNewContext(lies(f).match(re)[0], ctx);
  for (const f of ['66b-bauern', '58d-index', '58g-namen']) vm.runInNewContext(lies(f), ctx);
  return ctx;
}
function zug(fen, moves) {
  const g = new Chess(fen),
    u = moves.split(' ')[0],
    m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
  return { fen: g.fen(), m };
}
const sicht = (fen, moves) => zug(fen, moves).fen;
function index() {
  const { ixFind, ixName } = app(),
    lp = {},
    tac = {},
    nm = {};
  for (const [id, L] of Object.entries(json('learning-deck.json')))
    L.forEach((r, i) => {
      const s = ixFind(sicht(r[1], r[2]));
      if (s) (lp[s.k] ||= []).push([+id, i]);
    });
  const da = new Set();
  for (const r of [...json('puzzles.json'), ...json('puzzles-lang.json')]) {
    if (da.has(r[0])) continue;
    da.add(r[0]);
    const { fen, m } = zug(r[1], r[2]),
      s = ixFind(fen),
      n = ixName(fen, r[2].split(' ').slice(1), m);
    if (s) (tac[s.k] ||= []).push(r[0]);
    if (n) (nm[n] ||= []).push(r[0]);
  }
  const ordnen = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
  return { lp: ordnen(lp), tac: ordnen(tac), nm: ordnen(nm) };
}
module.exports = { app, index, sicht, FILE };
if (require.main === module) {
  const x = index();
  if (process.argv.includes('--schreiben')) fs.writeFileSync(FILE, JSON.stringify(x) + '\n');
  for (const [k, o] of Object.entries(x)) console.log(k, Object.entries(o).map(([s, L]) => s + ' ' + L.length).join(', '));
}
