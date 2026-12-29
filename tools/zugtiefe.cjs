/* Zugtiefe der Lernkarten: beim wievielten eigenen Zug der Gewinn wirklich kommt. Die Länge der Lösung allein genügt nicht, oft wird danach nur aufgeräumt.
   learning_deck.cjs hängt damit die Karten aus data/zugtiefe.json („neu“) an und schreibt dort zu jedem Thema mit Leiter die Tiefe jeder Karte
   („tiefe“, eine Ziffer je Karte in der Reihenfolge des Stapels) und die Stufen („leiter“) hinein.
   Neue Karten suchen: node tools/zugtiefe.cjs --suchen, danach node tools/learning_deck.cjs. Gesucht wird in den mitgelieferten Aufgaben.
   Stockfish rechnet jede nach (Tiefe 18): Der erste Zug ist der beste, und jeder andere ist deutlich schlechter. Einen kürzeren Weg gibt es damit nicht. */
const fs = require('node:fs'),
  path = require('node:path'),
  { Chess } = require('../src/vendor/chess.js');
const ROOT = path.join(__dirname, '..'),
  FILE = path.join(ROOT, 'data/zugtiefe.json');
/* Themen mit Leiter. Ohne Leiter bleiben: einzelne Figurenzüge, Rochade, en passant und Entwicklung (es geht um einen Zug), Matt in eins, zwei und drei
   (die Zugzahl ist das Thema) sowie Endspiele und Strategie (dort zählt der Plan, nicht die Länge einer Zugfolge). */
const THEMEN = [8, 12, 13, 14, 16, 17, 18, 19, 25, 26, 27, 28, 29, 33, 34, 35, 36, 41, 42, 43, 44];
const MIN = 3,
  MAX = 7;
const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const zug = (g, u) => g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
const gewinn = m => (m.captured ? WERT[m.captured] : 0) + (m.promotion ? WERT[m.promotion] - 1 : 0);
/* Der Verlauf einer Lösung: je eigenem Zug der Vorsprung nach der Antwort, dazu ob dort eine ungedeckte Figur fällt */
function verlauf(fen, moves) {
  const g = new Chess(fen),
    L = moves.split(' '),
    out = [];
  let vorher = zug(g, L[0]),
    netto = 0;
  for (let i = 1; i < L.length; i += 2) {
    const m = zug(g, L[i]);
    if (!m) return null;
    const vor = netto;
    netto += gewinn(m);
    const lose =
      !!m.captured &&
      m.captured !== 'p' &&
      !(vorher.captured && vorher.to === m.to) &&
      !g.moves({ verbose: true }).some(x => x.to === m.to);
    const eigen = netto;
    if (L[i + 1]) {
      vorher = zug(g, L[i + 1]);
      if (!vorher) return null;
      netto -= gewinn(vorher);
    }
    out.push({ vor, eigen, netto, lose });
  }
  return { zuege: out, matt: g.in_checkmate(), g };
}
function tiefe(row) {
  const v = verlauf(row[1], row[2]);
  if (!v) throw Error(row[0]);
  const n = v.zuege.length;
  if (v.matt) return n;
  for (let k = 0; k < n; k++) if (v.zuege.slice(k).every(z => z.netto >= 1)) return k + 1;
  return n;
}
/* Leiter eines Themas: die Stufen in Folge, zu denen es mindestens drei Karten gibt. Unter zwei Stufen ist es keine. */
function stufen(ziffern) {
  const n = k => [...ziffern].filter(z => +z === k).length,
    out = [];
  for (let k = 1; k <= MAX; k++) {
    if (n(k) >= MIN) out.push(k);
    else if (out.length) break;
  }
  return out.length > 1 ? [out[0], out.at(-1)] : null;
}
const lies = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { neu: {} });
function anhaengen(deck) {
  for (const [id, rows] of Object.entries(lies().neu)) deck[id].push(...rows);
}
function schreiben(deck, neu = lies().neu) {
  const tiefen = {},
    leiter = {};
  for (const id of THEMEN) {
    const z = deck[id].map(r => Math.min(9, tiefe(r))).join(''),
      l = stufen(z);
    if (l) [tiefen[id], leiter[id]] = [z, l];
  }
  const zeilen = o => Object.entries(o).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v));
  fs.writeFileSync(
    FILE,
    `{"leiter":{${zeilen(leiter)}},\n"tiefe":{\n${zeilen(tiefen).join(',\n')}\n},\n"neu":{\n${Object.entries(neu)
      .map(([k, v]) => `${JSON.stringify(k)}:[\n${v.map(r => JSON.stringify(r)).join(',\n')}\n]`)
      .join(',\n')}\n}}\n`,
  );
  return leiter;
}
module.exports = { tiefe, stufen, anhaengen, schreiben, verlauf, THEMEN, MAX };

/* Suchen: je Thema und Stufe ab 4 die leichtesten passenden Aufgaben */
async function suchen() {
  const lesen = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8')),
    skills = lesen('skills.json'),
    alt = new Set(
      Object.values(lies().neu)
        .flat()
        .map(r => r[0]),
    ),
    deck = lesen('learning-deck.json'),
    pool = [...lesen('puzzles.json'), ...lesen('puzzles-lang.json')].sort((a, b) => a[3] - b[3] || (a[0] < b[0] ? -1 : 1));
  const gesperrt = new Set(
    fs
      .readFileSync(path.join(ROOT, 'lib/Service/Puzzles.php'), 'utf8')
      .split('private const RESERVED = [')[1]
      .split('];')[0]
      .match(/[a-zA-Z0-9]{5}/g),
  );
  for (const id in deck) deck[id] = deck[id].filter(r => !alt.has(r[0]));
  const benutzt = new Set(
    Object.values(deck)
      .flat()
      .map(r => r[0]),
  );
  const soll = (id, n) => (id === 8 ? (n < 6 ? 14 : 8) : 6),
    neu = {},
    offen = [];
  const passt = (id, tags) => {
    const t = skills[id - 1].themes;
    return t.length && t.some(x => tags.split(' ').includes(x));
  };
  // Jede Aufgabe ab vier eigenen Zügen gehört zu höchstens einem Thema. „Ungedeckte Figur“ wählt zuerst und endet dort, wo die Figur fällt.
  const kand = {};
  for (const [pid, fen, moves, rating, tags] of pool) {
    if (gesperrt.has(pid) || benutzt.has(pid) || moves.split(' ').length < 4) continue;
    const v = verlauf(fen, moves);
    if (!v) continue;
    // Vorher darf nichts gewonnen sein, sonst käme der Gewinn früher.
    const k = v.zuege.findIndex(z => z.vor > 0 || (z.lose && z.eigen >= 2)),
      z = v.zuege[k];
    if (k >= 1 && k < MAX && z.vor <= 0 && !/mateIn/.test(tags))
      ((kand[8] ||= {})[k + 1] ||= []).push([pid, fen, moves.split(' ').slice(0, 2 * k + 2).join(' '), rating]);
    const n = tiefe([pid, fen, moves]);
    if (n < 4 || n > MAX) continue;
    const springer = new Chess(fen);
    zug(springer, moves.split(' ')[0]);
    const figur = springer.get(moves.split(' ')[1].slice(0, 2)).type;
    for (const id of THEMEN)
      if (id !== 8 && passt(id, tags) && !(id === 16 && figur !== 'n') && !(id === 17 && figur === 'n'))
        ((kand[id] ||= {})[n] ||= []).push([pid, fen, moves, rating]);
  }
  // Seltene Themen zuerst, damit für sie etwas übrig bleibt
  const vergeben = new Set(),
    plan = [];
  const liste = Object.entries(kand)
    .flatMap(([id, o]) => Object.entries(o).map(([n, a]) => ({ id: +id, n: +n, a })))
    .sort((a, b) => (b.id === 8) - (a.id === 8) || b.n - a.n || a.a.length - b.a.length);
  for (const x of liste) {
    const da = deck[x.id].filter(r => tiefe(r) === x.n).length,
      will = Math.max(0, soll(x.id, x.n) - da);
    x.will = will;
    x.nimm = x.a.filter(r => !vergeben.has(r[0])).slice(0, will * 2 + 2);
    x.nimm.forEach(r => vergeben.add(r[0]));
    if (will) plan.push(x);
  }
  offen.push(...plan.flatMap(x => x.nimm.map(r => ({ x, r }))));
  const summe = offen.length;
  const wp = (k, n) => (k === 'mate' ? Math.sign(n) : 2 / (1 + Math.exp(-0.00368208 * n)) - 1);
  const arbeiter = async () => {
    const kind = require('node:child_process').spawn(process.execPath, [path.join(ROOT, 'js/stockfish-19-lite-single.js')]);
    let zeilen = [],
      muster,
      fertig;
    require('node:readline')
      .createInterface({ input: kind.stdout })
      .on('line', l => {
        zeilen.push(l);
        if (muster?.test(l)) {
          muster = null;
          fertig(zeilen);
        }
      });
    const frag = (t, m) =>
      new Promise(r => {
        zeilen = [];
        muster = m;
        fertig = r;
        kind.stdin.write(t + '\n');
      });
    await frag('uci', /^uciok/);
    for (let o = offen.shift(); o; o = offen.shift()) {
      const g = new Chess(o.r[1]),
        L = o.r[2].split(' ');
      zug(g, L[0]);
      const w = {};
      for (const l of await frag(`setoption name MultiPV value 2\nposition fen ${g.fen()}\ngo depth 18`, /^bestmove/)) {
        const m = l.match(/ multipv (\d) score (cp|mate) (-?\d+) .* pv (\S+)/);
        if (m && !/bound/.test(l)) w[m[1]] = [m[4], wp(m[2], +m[3])];
      }
      o.gut = w[1]?.[0] === L[1] && (!w[2] || w[1][1] - w[2][1] >= 0.2);
    }
    kind.kill();
  };
  const alle = [...offen];
  await Promise.all(Array.from({ length: 6 }, arbeiter));
  for (const { x, r, gut } of alle) if (gut && (x.ok = (x.ok || 0) + 1) <= x.will) (neu[x.id] ||= []).push(r);
  for (const id in neu) neu[id].sort((a, b) => tiefe(a) - tiefe(b) || a[3] - b[3]);
  console.log(alle.filter(o => o.gut).length + ' von ' + summe + ' halten');
  for (const id in neu) deck[id].push(...neu[id]);
  schreiben(deck, neu);
}
if (require.main === module && process.argv[2] === '--suchen') suchen();
