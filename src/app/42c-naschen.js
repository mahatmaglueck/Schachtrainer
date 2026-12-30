/* ================= Naschspiele: Figuren sammeln Apfelkuchen und Gummibärchen =================
   Sieben Minispiele auf demselben Brett wie die anderen (43-minispiele.js ruft hier an, wenn MG[id].na gesetzt ist).
   Regeln, Namen, Aufstellungen und Bilder sind eigene. naGame spielt die Rolle von chess.js, weil Naschereien weder Farbe noch König haben:
   Ein Stück beendet den Zug wie eine geschlagene Figur, Könige dürfen sich nicht berühren, Schach gibt es nicht.
   solo: allein, möglichst wenige Züge. own: jeder nur seine Sorte, die fremde versperrt den Weg. Sonst gewinnt, wer mehr nascht. */
const NA_SOLO = [
  ['r', 3],
  ['b', 3],
  ['q', 4],
  ['r', 5],
  ['n', 2],
  ['k', 3],
  ['b', 5],
  ['q', 6],
  ['n', 4],
  ['r', 7],
];
const NA = {
  kuchen: { solo: true, treat: 'kuchen', figs: ['wr'] },
  baeren: { w: [['n', 'b1']], b: [['n', 'g8']], pairs: 4, treat: 'baer', figs: ['wn'] },
  koenig: { w: [['k', 'e1']], b: [['k', 'd8']], pairs: 4, treat: 'baer', figs: ['wk'] },
  meins: { w: [['k', 'e1']], b: [['k', 'd8']], pairs: 4, own: true, treat: 'baer', figs: ['wk', 'bk'] },
  turm: { w: [['r', 'a1']], b: [['r', 'h8']], pairs: 4, treat: 'baer', figs: ['wr'] },
  dame: { w: [['q', 'd1']], b: [['q', 'e8']], pairs: 5, treat: 'baer', figs: ['wq'] },
  zwei: {
    w: [
      ['r', 'a1'],
      ['r', 'h1'],
    ],
    b: [['q', 'd8']],
    pairs: 6,
    treat: 'baer',
    figs: ['wr', 'bq'],
  },
};
const naCh = {
    kuchen: 'dorf',
    baeren: 'dorf',
    koenig: 'dorf',
    meins: 'bruecke',
    turm: 'bruecke',
    dame: 'festung',
    zwei: 'festung',
  },
  naOpp = { kuchen: 'erna', baeren: 'lotte', koenig: 'lotte', meins: 'ben', turm: 'ben', dame: 'mira', zwei: 'mira' };
const NA_GAMES = Object.fromEntries(
  Object.entries(NA).map(([id, na]) => [
    id,
    {
      na,
      ico: 'star',
      ch: naCh[id],
      opp: naOpp[id],
      t: 'na.' + id + '.t',
      line: 'na.' + id + '.line',
      place: ['Bauernhain', 'Bauernhain'],
      story: ['na.' + id + '.story'],
      task: 'na.' + id + '.r',
      tip: 'na.' + id + '.tip',
      r: 'na.' + id + '.r',
      tips: ['na.' + id + '.tip', na.own ? 'na.tip.block' : 'na.tip.count', na.solo ? 'na.tip.back' : 'na.tip.safe'],
    },
  ]),
);
// Felder als Zahlen 0–63, a8 = 0. Richtungen als [Spalte, Reihe].
const naSq = k => (8 - k[1]) * 8 + k.charCodeAt(0) - 97,
  naKey = q => 'abcdefgh'[q & 7] + (8 - (q >> 3));
const NA_LINE = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ],
  NA_DIAG = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  NA_DIR = {
    r: NA_LINE,
    b: NA_DIAG,
    q: [...NA_LINE, ...NA_DIAG],
    k: [...NA_LINE, ...NA_DIAG],
    n: [
      [1, 2],
      [2, 1],
      [-1, 2],
      [-2, 1],
      [1, -2],
      [2, -1],
      [-1, -2],
      [-2, -1],
    ],
  };
// Ziele einer Figur. at(q): undefined leer, 'x' versperrt, sonst betretbar und dort ist Schluss.
function naReach(type, q, at) {
  const out = [],
    slide = 'rbq'.includes(type);
  for (const [dx, dy] of NA_DIR[type])
    for (let x = (q & 7) + dx, y = (q >> 3) + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) {
      const t = y * 8 + x,
        v = at(t);
      if (v === 'x') break;
      out.push(t);
      if (v !== undefined || !slide) break;
    }
  return out;
}
const naNear = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3))) < 2;
function naGame(set) {
  const S = {
      own: !!set.own,
      solo: !!set.solo,
      turn: 'w',
      men: set.men.map(m => ({ ...m })),
      food: new Map(set.food),
      score: { w: 0, b: 0 },
      quiet: 0,
    },
    hist = [];
  const total = { w: 0, b: 0, all: S.food.size };
  for (const c of S.food.values()) if (total[c] !== undefined) total[c]++;
  const man = q => S.men.find(m => m.q === q),
    foe = c => (c === 'w' ? 'b' : 'w');
  function moves(c = S.turn) {
    const out = [];
    for (const m of S.men)
      if (m.c === c)
        for (const t of naReach(m.t, m.q, q => {
          const x = man(q);
          if (x) return x.c === c || x.t === 'k' ? 'x' : x.c;
          const f = S.food.get(q);
          return f === undefined ? undefined : S.own && f !== c ? 'x' : 'f';
        })) {
          if (m.t === 'k' && S.men.some(x => x.t === 'k' && x.c !== c && naNear(x.q, t))) continue;
          const hit = man(t);
          out.push({
            color: c,
            piece: m.t,
            from: naKey(m.q),
            to: naKey(t),
            flags: hit || S.food.has(t) ? 'c' : 'n',
            san: (m.t === 'n' ? 'N' : m.t.toUpperCase()) + (hit || S.food.has(t) ? 'x' : '') + naKey(t),
            ...(hit ? { captured: hit.t } : {}),
            ...(S.food.has(t) ? { ate: S.food.get(t) } : {}),
          });
        }
    return out;
  }
  function move(x) {
    const mv = moves().find(m => m.from === x.from && m.to === x.to);
    if (!mv) return null;
    const q = naSq(mv.from),
      t = naSq(mv.to),
      old = { quiet: S.quiet, men: S.men.map(m => ({ ...m })), food: mv.ate };
    if (mv.captured) S.men = S.men.filter(m => m.q !== t);
    man(q).q = t;
    if (mv.ate !== undefined) {
      S.food.delete(t);
      S.score[mv.color]++;
    }
    S.quiet = mv.ate !== undefined || mv.captured ? 0 : S.quiet + 1;
    if (!S.solo) S.turn = foe(S.turn);
    hist.push([mv, old]);
    return mv;
  }
  function undo() {
    const e = hist.pop();
    if (!e) return null;
    const [mv, old] = e;
    S.men = old.men;
    S.quiet = old.quiet;
    if (mv.ate !== undefined) {
      S.food.set(naSq(mv.to), old.food);
      S.score[mv.color]--;
    }
    S.turn = mv.color;
    return mv;
  }
  const more = () => (S.score.w > S.score.b ? 'w' : S.score.b > S.score.w ? 'b' : 'd');
  // 'w' | 'b' | 'd' | null. Wer keine Figur mehr hat, verliert. Uneinholbar vorn ist gewonnen. Nach 20 Zügen ohne Bissen wird gezählt.
  function result() {
    if (S.solo) return S.food.size ? null : 'w';
    for (const c of ['w', 'b']) if (!S.men.some(m => m.c === c)) return foe(c);
    if (S.own) {
      for (const c of ['w', 'b']) if (S.score[c] === total[c]) return c;
      return S.quiet >= 20 || !moves().length ? more() : null;
    }
    if (S.score.w * 2 > total.all) return 'w';
    if (S.score.b * 2 > total.all) return 'b';
    return !S.food.size || S.quiet >= 20 || !moves().length ? more() : null;
  }
  return {
    na: S,
    total,
    moves: () => moves(),
    move,
    undo,
    result,
    turn: () => S.turn,
    in_check: () => false,
    in_checkmate: () => false,
    get: k => {
      const m = man(naSq(k));
      return m ? { type: m.t, color: m.c } : null;
    },
    history: o => hist.map(([m]) => (o?.verbose ? m : m.san)),
    fen: () => {
      let f = '';
      for (let y = 0; y < 8; y++) {
        let n = 0;
        for (let x = 0; x < 8; x++) {
          const m = man(y * 8 + x);
          if (m) {
            f += (n || '') + (m.c === 'w' ? m.t.toUpperCase() : m.t);
            n = 0;
          } else n++;
        }
        f += (n || '') + (y < 7 ? '/' : '');
      }
      return f + ' ' + S.turn + ' - - 0 ' + (hist.length + 1);
    },
  };
}
/* ---------- Aufstellungen ---------- */
// Kürzester Weg für das Sammeln allein: Breitensuche über Feld und noch liegende Stücke. null, wenn es nicht geht.
function naPar(type, start, food) {
  let row = [[start, (1 << food.length) - 1]],
    n = 0;
  const seen = new Set([start * 256 + row[0][1]]);
  while (row.length && n < 16) {
    const next = [];
    for (const [q, left] of row) {
      if (!left) return n;
      for (const t of naReach(type, q, s => {
        const i = food.indexOf(s);
        return i >= 0 && (left >> i) & 1 ? 'f' : undefined;
      })) {
        const i = food.indexOf(t),
          l = i >= 0 ? left & ~(1 << i) : left,
          k = t * 256 + l;
        if (!seen.has(k)) {
          seen.add(k);
          next.push([t, l]);
        }
      }
    }
    row = next;
    n++;
  }
  return null;
}
const naPick = L => L[Math.floor(Math.random() * L.length)];
function naSoloSet(step) {
  const [t, n] = NA_SOLO[Math.min(NA_SOLO.length, Math.max(1, step)) - 1];
  // Es soll etwas zu überlegen geben: mindestens ein Zug mehr als Stücke. Klappt das nicht, zählt der beste Versuch.
  let best = null;
  for (let k = 0; k < 60; k++) {
    const q = t === 'k' ? naPick([27, 28, 35, 36]) : Math.floor(Math.random() * 64),
      all = [...Array(64).keys()].filter(
        s => s !== q && (t !== 'b' || ((s & 7) + (s >> 3) - (q & 7) - (q >> 3)) % 2 === 0),
      ),
      food = [];
    while (food.length < n) food.push(...all.splice(Math.floor(Math.random() * all.length), 1));
    const par = naPar(t, q, food);
    if (par === null || par > n * 3) continue;
    if (!best || (par > best.par && best.par <= n))
      best = { solo: true, par, men: [{ t, c: 'w', q }], food: food.map(s => [s, 'f']) };
    if (best.par > n) break;
  }
  return best;
}
function naDuelSet(id) {
  const d = NA[id],
    men = [...d.w.map(([t, k]) => ({ t, c: 'w', q: naSq(k) })), ...d.b.map(([t, k]) => ({ t, c: 'b', q: naSq(k) }))];
  for (let k = 0; ; k++) {
    const free = [...Array(64).keys()].filter(q => q > 7 && q < 56 && !men.some(m => naNear(m.q, q))),
      food = [];
    // Beide haben denselben Weg: Jedes Stück hat sein Gegenüber am Brettmittelpunkt, bei zwei Türmen gegen die Dame an der Mittellinie.
    while (food.length < d.pairs * 2) {
      const q = free.splice(Math.floor(Math.random() * free.length), 1)[0],
        r = id === 'zwei' ? q ^ 7 : 63 - q,
        i = free.indexOf(r);
      if (i < 0) continue;
      free.splice(i, 1);
      food.push([q, d.own ? 'w' : 'f'], [r, d.own ? 'b' : 'f']);
    }
    const set = { own: !!d.own, men, food };
    // Niemand schlägt oder nascht schon im ersten Zug, sonst entscheidet der Anzug.
    const g = naGame(set);
    if (g.moves().every(m => m.flags === 'n')) return set;
    // Bei der Dame passt nur etwa jede sechzehnte Aufstellung. Nach 2000 Versuchen ist das kein Pech mehr.
    if (k > 2000) return set;
  }
}
const naSet = (id, step) =>
  KN[id] ? knSet(id, step) : !NA[id] ? reSet(id, step) : NA[id].solo ? naSoloSet(step) : naDuelSet(id);
/* ---------- Gegner: Suche wie bei den anderen Minispielen, dieselben sechs Stufen (MG_LV) ---------- */
const NA_V = { r: 260, q: 420, n: 900, k: 0 },
  naDeep = [1, 2, 3, 4, 5, 6];
function naBrain(g, stop) {
  const S = g.na,
    me = S.turn;
  let nodes = 0;
  const val = () => {
    if (S.kind) {
      const v = reVal[S.kind](S, g);
      return me === 'w' ? v : -v;
    }
    let v = S.own ? 0 : (S.score.w - S.score.b) * 100;
    if (S.own) v = (S.score.w / g.total.w - S.score.b / g.total.b) * 400;
    // Material und Nähe zum nächsten Stück. Nähe zählt wenig, sonst läuft die Figur im Kreis.
    for (const m of S.men) {
      let near = 9;
      for (const [q, c] of S.food)
        if (!S.own || c === m.c)
          near = Math.min(near, Math.max(Math.abs((q & 7) - (m.q & 7)), Math.abs((q >> 3) - (m.q >> 3))));
      v += (m.c === 'w' ? 1 : -1) * (NA_V[m.t] - near * 3);
    }
    return me === 'w' ? v : -v;
  };
  const look = (deep, a, b) => {
    if (!(++nodes & 127) && performance.now() > stop) throw naBrain;
    const r = g.result();
    if (r) return r === 'd' ? 0 : (r === me ? 1 : -1) * (1e5 + deep);
    if (!deep) return val();
    const mine = S.turn === me;
    let best = mine ? -Infinity : Infinity;
    for (const m of g.moves().sort((x, y) => (y.flags === 'c') - (x.flags === 'c'))) {
      g.move(m);
      const v = look(deep - 1, a, b);
      g.undo();
      if (mine) {
        if (v > best) best = v;
        if (v > a) a = v;
      } else {
        if (v < best) best = v;
        if (v < b) b = v;
      }
      if (a >= b) break;
    }
    return best;
  };
  return (m, deep) => {
    const n = g.history().length;
    g.move(m);
    try {
      return look(deep - 1, -Infinity, Infinity);
    } finally {
      while (g.history().length > n) g.undo();
    }
  };
}
function naBot(g, lvl) {
  const all = g.moves();
  if (!all.length) return null;
  lvl = Math.min(MG_LV.length, Math.max(1, lvl));
  if (g.na.kind === 'lauf') return reRace(g, lvl);
  let i = Math.floor(lvl) - 1 + (Math.random() < lvl % 1 ? 1 : 0),
    L = MG_LV[i];
  if (L.slip && Math.random() < L.slip) L = MG_LV[(i = 0)];
  const rate = naBrain(g, performance.now() + MG_MS);
  let sc = all.map(m => ({ m, v: 0 }));
  for (let deep = 1; deep <= naDeep[i]; deep++)
    try {
      sc = sc.map(x => ({ m: x.m, v: rate(x.m, deep) })).sort((a, b) => b.v - a.v);
      if (Math.abs(sc[0].v) > 9e4) break;
    } catch (e) {
      if (e !== naBrain) throw e;
      break;
    }
  const top = sc.filter(x => x.v >= sc[0].v - L.off / 12);
  return naPick(top).m;
}
/* ---------- Anzeige ---------- */
const NA_COL = ['rot', 'gelb', 'gruen', 'orange'];
function naMarks(S) {
  if (S.g.na.kind) return (KN[S.id] ? knMarks : reMarks)(S);
  const m = {},
    d = NA[S.id];
  for (const [q, c] of S.g.na.food)
    m[naKey(q)] =
      'naT na-' +
      (d.treat === 'kuchen' ? 'kuchen' : c === 'w' ? 'gelb' : c === 'b' ? 'rot' : NA_COL[(q * 7 + (q >> 3)) % 4]);
  return m;
}
// Sterne: allein 3 auf dem kürzesten Weg, 2 mit höchstens zwei Zügen mehr. Gegen jemanden 2 bei deutlichem Vorsprung, 3 davon ab 900 Elo.
const naLead = g => {
  const s = g.na;
  return !g.na.men.some(m => m.c === 'b') || s.score.w >= s.score.b + 2;
};
function naStars(S, c) {
  return KN[S.id]
    ? knStars(S)
    : S.g.na.kind && !S.g.na.solo
      ? c.elo >= 900
        ? 3
        : 2
      : S.g.na.solo
        ? S.mine <= S.set.par
          ? 3
          : S.mine <= S.set.par + 2
            ? 2
            : 1
        : naLead(S.g)
          ? c.elo >= 900
            ? 3
            : 2
          : 1;
}
function naScore(S) {
  const g = S.g,
    s = g.na;
  if (s.kind) return (KN[S.id] ? knScore : reScore)(S);
  return s.solo
    ? T('na.left', { n: s.food.size, m: S.mine })
    : s.own
      ? T('na.own', { a: g.total.w - s.score.w, n: mgChar().n, b: g.total.b - s.score.b })
      : T('na.score', { a: s.score.w, n: mgChar().n, b: s.score.b, r: s.food.size });
}
// Nach dem eigenen Zug: Steht eine Figur dort, wo der Gegner sie schlagen kann, sagt es der Trainer. Genau das üben diese Spiele.
function naTip(S, mv) {
  const g = S.g;
  if (g.na.solo || g.na.turn !== 'b') return '';
  const hit = g.moves().find(m => m.captured && (!g.na.kind || m.captured !== 'p'));
  return hit ? T('na.warn', { s: hit.to, n: mgChar().n }) : '';
}
const naWonSolo = (S, stars) =>
  stars === 3 ? T('na.best', { n: S.mine }) : T('na.solved', { n: S.mine, m: S.set.par });
function naWon(S, stars) {
  const s = S.g.na;
  if (KN[S.id]) return T('kn.won.' + S.id, { m: S.mine });
  if (s.kind) return reWon(S, stars);
  if (s.solo) return naWonSolo(S, stars);
  return (
    (!s.men.some(m => m.c === 'b')
      ? T('na.took', { n: mgChar().n })
      : s.own
        ? T('na.first')
        : T('na.more', { a: s.score.w, b: s.score.b })) +
    (stars === 1 ? ' ' + T('na.star2') : stars === 2 ? ' ' + T('na.star3') : '')
  );
}
const naLost = S =>
  KN[S.id]
    ? T('kn.lost.' + S.id, { n: S.g.left() })
    : S.g.na.kind
      ? reLost(S)
      : !S.g.na.men.some(m => m.c === 'w')
        ? T('na.caught', { n: mgChar().n })
        : T('na.lost', { n: mgChar().n });
/* ---------- Der Trainer schlägt das passende Spiel vor ----------
   Grundsatz (lp.rule) → Spiel, das genau das übt. Nur Spiele, die auf der Reise schon offen sind. */
const NA_RULE = {
  1: ['turm', 'baeren'],
  2: ['baeren', 'turm'],
  6: ['dame', 'baeren'],
  9: ['koenig'],
  11: ['baeren', 'kuchen'],
  12: ['zwei', 'turm', 'baeren'],
};
const naFor = i => (NA_RULE[i] || []).find(id => mgOpen(id)) || null;
// Passt ein offener Grundsatz aus den eigenen Partien zu diesem Spiel? Dann verbindet der Trainer am Ende beides.
const naRule = id => grOpen().find(i => NA_RULE[i]?.includes(id) && grState().r[i].x?.[0]) ?? null;
function naBridge(S) {
  const i = (S.bridge = naRule(S.id));
  if (i == null) return '';
  const x = grState().r[i].x[0];
  return ' ' + T('na.bridge', { n: x.opp, s: grSay(i, x) });
}
// Vom Spiel direkt an die eigene Stellung. Zurück führt zur Seite des Grundsatzes.
function naOwn() {
  const i = MGS.bridge;
  if (i == null) return;
  TR.back = { td: 'lpStart', y: 0, gr: i };
  grStart(i, grState().r[i].x[0]);
}
// Liegt auf dem Zielfeld ein Stück, oder hat der letzte Zug es eben genommen?
const naBite = (from, to) => {
  const S = MGS.g?.na,
    h = S && MGS.g.history({ verbose: true }).at(-1);
  return !!S && (S.food.has(naSq(to)) || (h?.from === from && h.to === to && h.ate !== undefined));
};
// Einsteiger: bis etwa 1000 Elo, auch ohne belegte Stärke
const NA_EASY = () =>
  ((typeof strategyElo === 'function' ? strategyElo() : null) ?? hjEloShown() ?? lpLoad().probe?.level ?? 0) < 1000;
const naArt = id => ({ bild: MG[id].na.treat, figs: MG[id].na.figs });
// Vom Training aus gestartet, führt „Zurück“ dorthin, nicht in die Reise.
function naPlay(id, from) {
  mgStart(id, from);
}
