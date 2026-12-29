/* Prüft die Stellungen zu den Grundsätzen (data/grundsaetze.json) mit Stockfish, Tiefe 16. Aufruf: node tools/grundsaetze.cjs [Grundsatz …]
   Herkunft: Partiestellungen aus data/puzzles.json und Partien, die Stockfish aus unseren Eröffnungen (src/openings.json) gegen sich
   gespielt hat. Das Quadrat (21) kommt aus der Endspieltabelle, dort hält genau die Antwort das Remis.
   Verlangt wird: Jede Antwort ist fast so gut wie der beste Zug, und jeder andere gute Zug, der zur Frage passt, steht auch in der Liste. */
const { spawn } = require('node:child_process'),
  path = require('node:path'),
  { Chess } = require('../src/vendor/chess.js'),
  R = require('./grundsaetze-regeln.cjs'),
  D = require('../data/grundsaetze.json');
const NUR = process.argv.slice(2);
const offen = Object.entries(D)
  .filter(([i]) => !NUR.length || NUR.includes(i))
  .flatMap(([i, L]) => L.map(x => [+i, ...x]));
const zug = (g, u) => g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
const uci = m => m.from + m.to + (m.promotion || '');
// Gewinnaussicht von -1 bis 1, damit ein Bauer in einer gewonnenen Stellung weniger zählt als in einer ausgeglichenen
const wert = (k, n) => (k === 'mate' ? Math.sign(n) : 2 / (1 + Math.exp(-0.00368208 * n)) - 1);
const fehler = [];
async function rechner() {
  const kind = spawn(process.execPath, [path.join(__dirname, '../js/stockfish-19-lite-single.js')]);
  let zeilen = [],
    muster = null,
    fertig = null;
  require('node:readline')
    .createInterface({ input: kind.stdout })
    .on('line', l => {
      zeilen.push(l);
      if (muster?.test(l)) {
        muster = null;
        fertig(zeilen);
      }
    });
  const frag = (text, m) =>
    new Promise(r => {
      zeilen = [];
      muster = m;
      fertig = r;
      kind.stdin.write(text + '\n');
    });
  await frag('uci', /^uciok/);
  for (let x = offen.shift(); x; x = offen.shift()) {
    const [i, k, fen, moves, answers] = x,
      g = new Chess(fen),
      pre = zug(g, moves.split(' ')[0]),
      alle = g.moves({ verbose: true });
    const l = await frag(
      `setoption name MultiPV value ${Math.min(alle.length, answers.length + 5)}\nposition fen ${g.fen()}\ngo depth 16`,
      /^bestmove/,
    );
    const w = {};
    for (const z of l) {
      const m = z.match(/ multipv (\d+) score (cp|mate) (-?\d+) nodes .* pv (\S+)/);
      if (m) w[m[1]] = [m[4], wert(m[2], +m[3])];
    }
    const werte = Object.fromEntries(Object.values(w)),
      best = Math.max(...Object.values(werte));
    const passt = u => {
      const h = new Chess(g.fen()),
        m = zug(h, u);
      // Beim Mattsetzen zählt nur das Matt selbst, nicht der Umweg.
      if (i === 10 && k[0] === 'x') return h.in_checkmate();
      if (k[0] === 'x' || !R[i].rule) return true;
      return !!R[i].rule(m, g, h, pre);
    };
    const schwach = answers.filter(u => !(u in werte) || best - werte[u] > 0.2),
      fehlt = Object.keys(werte).filter(u => best - werte[u] <= 0.06 && !answers.includes(u) && passt(u));
    if (schwach.length || fehlt.length) fehler.push(`${i} ${k}: schwach ${schwach} · fehlt ${fehlt} · ${g.fen()}`);
  }
  kind.kill();
}
Promise.all(Array.from({ length: 6 }, rechner)).then(() => {
  console.log(fehler.sort().join('\n') || 'Alle Stellungen halten');
  process.exitCode = fehler.length ? 1 : 0;
});
