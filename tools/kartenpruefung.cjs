/* Letzter Schritt für die eigenen Lernkarten: Was fachlich nicht stimmt, wird ersetzt. Platz und ID bleiben, gute Karten bleiben unverändert.
   Entwicklung (15) und Eröffnungsplan (39): Der verlangte Springerzug darf höchstens einen halben Bauern schlechter sein als der beste Zug.
   Die Werte stehen in data/karten-pruefung.json, gemessen von Stockfish mit Tiefe 18 (node tools/kartenpruefung.cjs --messen).
   Opposition (31): Genau ein Königszug hält das Ergebnis, und danach stehen sich die Könige gegenüber. Ausgerechnet mit der Endspieltabelle der App.
   Bauer schlägt (4): Der Bauer muss danach durchkommen, sonst wäre Vorrücken oft besser. Dafür rückt nur der eigene König.
   Mattdrohung (21) und Remis (47): Jeder Zug zählt, der die Aufgabe erfüllt. */
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  { Chess } = require('../src/vendor/chess.js');
const root = path.join(__dirname, '..'),
  FILE = path.join(root, 'data/karten-pruefung.json');
const LIMIT = 50;
const tabelle = {};
vm.runInNewContext(
  fs.readFileSync(path.join(root, 'src/app/13a-endspiel-tabelle.js'), 'utf8') + ';this.etLook = etLook;',
  tabelle,
);
const uci = m => m.from + m.to + (m.promotion || '');
const zug = (g, u) => g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
const ort = fen => fen.split(' ').slice(0, 4).join(' ');
const nach = row => {
  const g = new Chess(row[1]);
  if (!zug(g, row[2].split(' ')[0])) throw Error(row[0]);
  return g;
};
const farbtausch = fen => {
  const [b, t] = fen.split(' ');
  const tausch = c => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
  return (
    b
      .split('/')
      .reverse()
      .map(r => [...r].map(tausch).join(''))
      .join('/') +
    ' ' +
    (t === 'w' ? 'b' : 'w') +
    ' - - 0 1'
  );
};
// König und Bauer gegen König: Gewinnt die Seite mit dem Bauern?
function gewinnt(fen) {
  const b = fen.split(' ')[0];
  if (!/p/i.test(b)) return false;
  return tabelle.etLook(/P/.test(b) ? fen : farbtausch(fen)).n !== null;
}
function danach(g, m) {
  g.move(m);
  const fen = g.fen();
  g.undo();
  return fen;
}
// Springer von der Grundreihe nach c oder f, ohne dass ein Bauer ihn dort schlägt (dieselbe Regel wie in unterricht.cjs)
function entwicklung(g) {
  const grund = g.turn() === 'w' ? '1' : '8',
    ziel = grund === '1' ? '3' : '6',
    bauer = grund === '1' ? '4' : '5';
  return g
    .moves({ verbose: true })
    .filter(
      m =>
        m.piece === 'n' &&
        m.from[1] === grund &&
        'bg'.includes(m.from[0]) &&
        'cf'.includes(m.to[0]) &&
        m.to[1] === ziel &&
        !m.captured &&
        !g.SQUARES.some(t => {
          const x = g.get(t);
          return (
            x?.type === 'p' &&
            x.color !== g.turn() &&
            t[1] === bauer &&
            Math.abs(t.charCodeAt(0) - m.to.charCodeAt(0)) === 1
          );
        }),
    );
}
function stellungen() {
  const out = [],
    seen = new Set();
  for (const group of require('../src/openings.json'))
    for (const line of group.lines) {
      const g = new Chess();
      for (const u of line.uci.slice(0, 16)) {
        const fen = g.fen();
        if (!zug(g, u)) break;
        if (g.in_check()) continue;
        const moves = entwicklung(g).map(uci),
          brett = fen.split(' ')[0];
        if (!moves.length || seen.has(brett)) continue;
        seen.add(brett);
        out.push({ fen, pre: u, danach: g.fen(), moves });
      }
    }
  return out;
}
const oppositionTreu = m => {
  const [a, b] = [m.K, m.k];
  return (
    (a[0] === b[0] && Math.abs(a[1] - b[1]) === 2) ||
    (a[1] === b[1] && Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) === 2)
  );
};
function koenige(fen) {
  const g = new Chess(fen);
  return {
    K: g.SQUARES.find(s => g.get(s)?.type === 'k' && g.get(s).color === 'w'),
    k: g.SQUARES.find(s => g.get(s)?.type === 'k' && g.get(s).color === 'b'),
  };
}
// Alle Stellungen mit genau einem richtigen Königszug, der die Opposition nimmt. Abwechselnd gewinnen und Remis halten, je Farbe.
function opposition() {
  const arten = { sieg: [], remis: [] },
    felder = new Chess().SQUARES;
  for (const p of felder.filter(s => /[b-g][2-5]/.test(s)))
    for (const K of felder)
      for (const k of felder)
        for (const seite of ['w', 'b']) {
          const g = new Chess();
          g.clear();
          if (new Set([p, K, k]).size < 3) continue;
          if (
            Math.max(Math.abs(K.charCodeAt(0) - k.charCodeAt(0)), Math.abs(K[1] - k[1])) !== 3 &&
            Math.max(Math.abs(K.charCodeAt(0) - k.charCodeAt(0)), Math.abs(K[1] - k[1])) !== 2
          )
            continue;
          g.put({ type: 'k', color: 'w' }, K);
          g.put({ type: 'k', color: 'b' }, k);
          g.put({ type: 'p', color: 'w' }, p);
          const fen = g.fen().replace(' w ', ' ' + seite + ' ');
          if (!g.load(fen) || g.in_check()) continue;
          const alle = g.moves({ verbose: true }),
            soll = seite === 'w';
          if (gewinnt(fen) !== soll || alle.length < 4) continue;
          const gut = alle.filter(m => gewinnt(danach(g, m)) === soll);
          if (gut.length !== 1 || gut[0].piece !== 'k' || gut[0].captured) continue;
          if (!oppositionTreu(koenige(danach(g, gut[0])))) continue;
          // Der Zug davor: ein Königszug der anderen Seite, kein Schach
          const andere = seite === 'w' ? 'b' : 'w',
            von = seite === 'w' ? k : K;
          let pre = null;
          for (const s of felder) {
            if (Math.max(Math.abs(s.charCodeAt(0) - von.charCodeAt(0)), Math.abs(s[1] - von[1])) !== 1 || g.get(s))
              continue;
            const v = new Chess(fen);
            v.remove(von);
            v.put({ type: 'k', color: andere }, s);
            const vor = v.fen().replace(` ${seite} `, ` ${andere} `);
            const h = new Chess();
            if (!h.load(vor) || h.in_check()) continue;
            const x = new Chess(vor.replace(` ${andere} `, ` ${seite} `));
            if (x.in_check() || !zug(h, s + von)) continue;
            if (ort(h.fen()) !== ort(fen)) continue;
            pre = { fen: vor, u: s + von };
            break;
          }
          if (pre) arten[soll ? 'sieg' : 'remis'].push([pre.fen, pre.u + ' ' + uci(gut[0])]);
        }
  // Gut verteilt statt lauter Nachbarstellungen
  const auswahl = (liste, n) => Array.from({ length: n }, (_, i) => liste[Math.floor(((i + 0.5) * liste.length) / n)]);
  const a = auswahl(arten.sieg, 15),
    b = auswahl(arten.remis, 15);
  return a.flatMap((x, i) => [x, b[i]]);
}
const zugVon = row => ({ from: row[2].split(' ')[1].slice(0, 2), to: row[2].split(' ')[1].slice(2, 4) });
// Dieselbe Bauernaufgabe, aber mit dem eigenen König nahe genug, dass der Bauer nach dem Schlagen gewinnt
function naeher(row, seen) {
  const [brett, t] = row[1].split(' '),
    farbe = t === 'w' ? 'b' : 'w',
    leer = new Chess(row[1]),
    alt = leer.SQUARES.find(s => leer.get(s)?.type === 'k' && leer.get(s).color === farbe);
  leer.remove(alt);
  for (const s of leer.SQUARES) {
    if (leer.get(s)) continue;
    leer.put({ type: 'k', color: farbe }, s);
    const fen = leer.fen();
    leer.remove(s);
    const andere = new Chess(fen.replace(` ${t} `, ` ${farbe} `));
    if (seen.has(fen.split(' ')[0]) || new Chess(fen).in_check() || andere.in_check()) continue;
    const g = new Chess(fen);
    if (!zug(g, row[2].split(' ')[0]) || g.in_check()) continue;
    const m = g.moves({ verbose: true }).filter(x => x.captured);
    if (m.length !== 1 || uci(m[0]) !== row[2].split(' ')[1] || !gewinnt(danach(g, m[0]))) continue;
    seen.add(fen.split(' ')[0]);
    row[1] = fen;
    return;
  }
  throw Error('Kein Platz für den König: ' + brett);
}
const spiegeln = s => s.replace(/[a-h][1-8]/g, f => f[0] + (9 - f[1]));
function pruefen(deck) {
  const werte = require(FILE),
    gut = (fen, u) => (werte[ort(fen) + ' ' + u] ?? Infinity) <= LIMIT;
  const seen = new Set(
    Object.values(deck)
      .flat()
      .map(x => x[1].split(' ')[0]),
  );
  const vorrat = stellungen().filter(x => !seen.has(x.fen.split(' ')[0]) && x.moves.some(u => gut(x.danach, u)));
  for (const id of [15, 39])
    for (const row of deck[id]) {
      if (row[4] !== 'develop' && row[4] !== 'plan') continue;
      let fen = nach(row).fen(),
        pre = row[2].split(' ')[0],
        answers = row[5].filter(u => gut(fen, u));
      if (!answers.length) {
        const neu = vorrat.shift();
        if (!neu) throw Error('Zu wenige geprüfte Eröffnungsstellungen');
        row[1] = neu.fen;
        pre = neu.pre;
        answers = neu.moves.filter(u => gut(neu.danach, u));
      }
      row[2] = pre + ' ' + answers[0];
      row[5] = answers;
    }
  for (const row of deck[4]) if (row[4] === 'take' && !gewinnt(danach(nach(row), zugVon(row)))) naeher(row, seen);
  opposition().forEach(([fen, line], i) => {
    const row = deck[31][i],
      dreh = i % 4 > 1;
    row[1] = dreh ? farbtausch(fen) : fen;
    row[2] = dreh ? spiegeln(line) : line;
  });
  for (const row of deck[21]) {
    if (!row[0].startsWith('drill-')) continue;
    const g = nach(row);
    row[4] = '';
    row[5] = g
      .moves({ verbose: true })
      .filter(m => !new Chess(danach(g, m)).moves().some(s => s.endsWith('#')))
      .map(uci);
  }
  for (const row of deck[47]) {
    if (!row[0].startsWith('drill-')) continue;
    const g = nach(row);
    row[4] = '';
    row[5] = g
      .moves({ verbose: true })
      .filter(m => !gewinnt(danach(g, m)))
      .map(uci);
  }
}
module.exports = { pruefen, nach, zugVon, gewinnt, danach, koenige, oppositionTreu, stellungen, ort, uci, LIMIT, FILE };

// Neu messen, wenn sich src/openings.json geändert hat. Sechs Rechenwege nebeneinander, gut eine Minute.
if (require.main === module) {
  const { spawn } = require('node:child_process'),
    offen = stellungen(),
    werte = {};
  const rechner = async () => {
    const kind = spawn(process.execPath, [path.join(root, 'js/stockfish-19-lite-single.js')]);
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
    const wert = async (fen, u) => {
      const l = await frag('position fen ' + fen + '\ngo depth 18' + (u ? ' searchmoves ' + u : ''), /^bestmove/);
      const m = l.map(x => x.match(/ score (cp|mate) (-?\d+) nodes .*? pv (\S+)/)).filter(Boolean).at(-1);
      return { u: m[3], n: m[1] === 'mate' ? Math.sign(m[2]) * 1e5 : +m[2] };
    };
    await frag('uci', /^uciok/);
    for (let x = offen.shift(); x; x = offen.shift()) {
      const best = await wert(x.danach);
      for (const u of x.moves)
        werte[ort(x.danach) + ' ' + u] = u === best.u ? 0 : Math.max(0, best.n - (await wert(x.danach, u)).n);
    }
    kind.kill();
  };
  Promise.all(Array.from({ length: 6 }, rechner)).then(() => {
    const sortiert = Object.fromEntries(Object.entries(werte).sort(([a], [b]) => (a < b ? -1 : 1)));
    fs.writeFileSync(FILE, JSON.stringify(sortiert, null, 0).replaceAll(',"', ',\n"') + '\n');
    console.log(Object.keys(werte).length + ' Züge gemessen');
  });
}
