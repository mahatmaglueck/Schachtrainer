/* ================= Knobeln =================
   Vier Denkaufgaben allein auf dem Brett, über dieselben Haken wie Rennen und Jagen (42d-rennen.js).
   suche: versteckte Figuren finden, jedes angetippte Feld verrät, wie viele es angreifen · frieden: Figuren aufstellen, die einander
   nicht angreifen · wache: mit wenigen Figuren jedes Feld bewachen · reise: mit dem Springer jedes Feld genau einmal betreten.
   Die drei ersten spielt man durch Antippen (tap), nicht durch Ziehen. Alte Denkaufgaben, eigene Texte, Bilder und Reihenfolge. */
const KN = {
  suche: { kind: 'suche', solo: true, tap: true, figs: ['wr'], ch: 'dorf', opp: 'erna' },
  reise: { kind: 'reise', solo: true, figs: ['wn'], ch: 'bruecke', opp: 'erna' },
  frieden: { kind: 'frieden', solo: true, tap: true, figs: ['wq'], ch: 'festung', opp: 'erna' },
  wache: { kind: 'wache', solo: true, tap: true, figs: ['wr', 'wb'], ch: 'festung', opp: 'erna' },
};
// box wie in RE_STEPS. n: so viele Figuren gehören aufs Brett. par: so viele Fragen brauchen gute Sucher. hole: Felder, die fehlen.
const KN_STEPS = {
  suche: [
    { p: 'r', box: [2, 2, 4, 4], par: 4 },
    { p: 'b', box: [2, 2, 4, 4], par: 5 },
    { p: 'n', box: [2, 2, 5, 4], par: 6 },
    { p: 'r', box: [1, 1, 6, 6], par: 5 },
    { p: 'q', box: [1, 1, 6, 6], par: 5 },
    { p: 'rb', box: [2, 1, 5, 5], par: 8 },
    { p: 'rn', box: [1, 1, 6, 5], par: 9 },
    { p: 'qn', box: [1, 1, 6, 6], par: 10 },
    { p: 'rbn', box: [1, 1, 6, 6], par: 12 },
    { p: 'qrn', box: [0, 0, 8, 8], par: 13 },
  ],
  reise: [
    { box: [2, 2, 3, 3], hole: [[1, 1]], at: [0, 2] },
    { box: [2, 2, 4, 3], at: [0, 2] },
    {
      box: [2, 2, 4, 4],
      hole: [
        [0, 0],
        [3, 0],
      ],
      at: null,
    },
    { box: [2, 1, 4, 5], at: null },
    { box: [1, 1, 5, 5], at: [0, 4] },
    { box: [1, 2, 7, 3], at: null },
    { box: [1, 1, 5, 6], at: [0, 5] },
    { box: [1, 1, 6, 6], at: [0, 5] },
  ],
  frieden: [
    { t: 'r', n: 4, box: [2, 2, 4, 4] },
    { t: 'q', n: 4, box: [2, 2, 4, 4] },
    { t: 'k', n: 4, box: [2, 2, 4, 4] },
    { t: 'q', n: 5, box: [1, 1, 5, 5] },
    { t: 'b', n: 6, box: [2, 2, 4, 4] },
    { t: 'n', n: 8, box: [2, 2, 4, 4] },
    { t: 'q', n: 6, box: [1, 1, 6, 6] },
    { t: 'k', n: 9, box: [1, 1, 5, 5] },
    { t: 'q', n: 7, box: [0, 0, 7, 7] },
    { t: 'q', n: 8, box: [0, 0, 8, 8] },
  ],
  wache: [
    { t: 'k', n: 1, box: [2, 2, 3, 3] },
    { t: 'q', n: 2, box: [2, 2, 4, 4] },
    { t: 'r', n: 4, box: [2, 2, 4, 4] },
    { t: 'k', n: 4, box: [1, 1, 5, 5] },
    { t: 'b', n: 4, box: [2, 2, 4, 4] },
    { t: 'q', n: 3, box: [1, 1, 5, 5] },
    { t: 'n', n: 4, box: [2, 2, 4, 4] },
    { t: 'k', n: 4, box: [1, 1, 6, 6] },
    { t: 'q', n: 3, box: [1, 1, 6, 6] },
    { t: 'q', n: 5, box: [0, 0, 8, 8] },
  ],
};
function knSet(id, step) {
  const L = KN_STEPS[id],
    d = L[Math.min(L.length, Math.max(1, step)) - 1],
    F = reIn(d.box),
    [x, y, w] = d.box,
    at = ([a, b]) => (y + b) * 8 + x + a;
  if (id === 'suche')
    return {
      kind: id,
      solo: true,
      box: d.box,
      par: d.par,
      men: [],
      hid: reMix(F)
        .slice(0, d.p.length)
        .map((q, i) => ({ q, c: 'b', t: d.p[i] })),
    };
  if (id !== 'reise') return { kind: id, solo: true, box: d.box, par: d.n, t: d.t, n: d.n, men: [] };
  const hole = (d.hole || []).map(at),
    free = F.filter(q => !hole.includes(q));
  // Ein Startfeld, von dem es wirklich einen Weg über alle Felder gibt
  const q = d.at ? at(d.at) : reMix(free).find(s => knTour(s, free));
  return { kind: id, solo: true, box: d.box, hole, par: free.length - 1, tries: 0, men: [{ q, c: 'w', t: 'n' }] };
}
// Springerweg über alle Felder: immer zuerst dorthin, wo es am wenigsten weitergeht (Warnsdorf), mit Zurückgehen
function knTour(start, free) {
  const all = new Set(free);
  let n = 0;
  const go = (q, left) => {
    if (!left.size) return [q];
    if (++n > 20000) return null;
    const L = naReach('n', q, () => undefined)
      .filter(t => left.has(t))
      .map(t => [t, naReach('n', t, () => undefined).filter(s => left.has(s)).length])
      .sort((a, b) => a[1] - b[1]);
    for (const [t] of L) {
      const r = new Set(left);
      r.delete(t);
      const way = go(t, r);
      if (way) return [q, ...way];
    }
    return null;
  };
  all.delete(start);
  return go(start, all);
}
function knGame(set) {
  const F = reIn(set.box).filter(q => !(set.hole || []).includes(q)),
    S = {
      kind: set.kind,
      solo: true,
      turn: 'w',
      men: set.men.map(m => ({ ...m })),
      wall: new Set([...Array(64).keys()].filter(q => !F.includes(q))),
      home: [],
      food: new Map(),
      score: { w: 0, b: 0 },
      quiet: 0,
      hid: (set.hid || []).map(m => ({ ...m })),
      asked: new Map(),
      t: set.t,
      n: set.n,
    },
    hist = [];
  const man = q => S.men.find(m => m.q === q),
    reach = (m, at = man) => naReach(m.t, m.q, q => (S.wall.has(q) ? 'x' : at(q) ? 'f' : undefined));
  const seen = () => new Set(S.men.flatMap(m => reach(m))),
    clash = () => S.men.filter(m => S.men.some(o => o !== m && reach(o).includes(m.q)));
  const open = () => F.filter(q => !man(q) && !seen().has(q));
  function tap(k) {
    const q = naSq(k);
    if (!F.includes(q)) return null;
    if (S.kind === 'suche') {
      if (S.asked.has(q) || man(q)) return null;
      const i = S.hid.findIndex(m => m.q === q),
        all = S.men.concat(S.hid),
        at = s => all.find(m => m.q === s);
      if (i >= 0) {
        S.men.push(S.hid.splice(i, 1)[0]);
        return { hit: true };
      }
      const n = all.filter(m => reach(m, at).includes(q)).length;
      S.asked.set(q, n);
      return { n };
    }
    const m = man(q);
    if (m) {
      S.men = S.men.filter(x => x !== m);
      return { off: true };
    }
    if (S.men.length >= S.n) return { full: true };
    S.men.push({ q, c: 'w', t: S.t });
    return { on: true };
  }
  const moves = () =>
    S.kind !== 'reise'
      ? []
      : reach(S.men[0])
          .filter(q => !S.asked.has(q))
          .map(q => ({
            color: 'w',
            piece: 'n',
            from: naKey(S.men[0].q),
            to: naKey(q),
            flags: 'n',
            san: 'N' + naKey(q),
          }));
  function move(x) {
    const mv = moves().find(m => m.from === x.from && m.to === x.to);
    if (!mv) return null;
    S.asked.set(S.men[0].q, 1);
    S.men[0].q = naSq(mv.to);
    hist.push(mv);
    return mv;
  }
  const left = () =>
    S.kind === 'suche'
      ? S.hid.length
      : S.kind === 'reise'
        ? F.length - 1 - S.asked.size
        : S.kind === 'wache'
          ? open().length
          : S.n - S.men.length;
  function result() {
    if (S.kind === 'suche') return S.hid.length ? null : 'w';
    if (S.kind === 'reise') return !left() ? 'w' : moves().length ? null : 'b';
    if (S.men.length < S.n) return null;
    return S.kind === 'wache' ? (open().length ? null : 'w') : clash().length ? null : 'w';
  }
  return {
    na: S,
    total: { all: 0 },
    left,
    tap,
    moves,
    move,
    clash,
    open,
    result,
    free: F,
    turn: () => 'w',
    in_check: () => false,
    in_checkmate: () => false,
    undo: () => null,
    get: k => {
      const m = man(naSq(k));
      return m ? { type: m.t, color: m.c } : null;
    },
    history: o => hist.map(m => (o?.verbose ? m : m.san)),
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
      return f + ' w - - 0 1';
    },
  };
}

const KN_IDS = Object.keys(KN);
Object.assign(
  RE_GAMES,
  Object.fromEntries(
    KN_IDS.map(id => [
      id,
      {
        na: { ...KN[id], treat: 'ziel' },
        ico: 'star',
        ch: KN[id].ch,
        opp: 'erna',
        t: 'kn.' + id + '.t',
        line: 'kn.' + id + '.line',
        place: ['Bauernhain', 'Bauernhain'],
        story: ['kn.' + id + '.story'],
        task: 'mini.' + id,
        tip: 'kn.' + id + '.tip',
        r: 'kn.' + id + '.r',
        tips: ['kn.' + id + '.tip'],
      },
    ]),
  ),
);
// Der Auftrag nennt, worum es in dieser Stufe geht: „Turm, Springer“ oder „5 Figuren: Dame“
const knAsk = S => {
  const s = S.set,
    l = s.hid ? s.hid.map(m => m.t) : [s.t];
  return T('kn.' + S.id + '.r', {
    k: s.n || l.length,
    l: s.kind === 'reise' ? '' : l.map(t => T('kn.p.' + t)).join(', '),
  });
};
function knMarks(S) {
  const m = {},
    G = S.g,
    g = G.na,
    bad = g.kind === 'frieden' ? G.clash() : [],
    open = g.kind === 'wache' && g.men.length ? G.open() : [];
  for (const q of g.wall) m[naKey(q)] = 'naT re-aus';
  for (const [q, n] of g.asked) m[naKey(q)] = g.kind === 'reise' ? 'naT kn-spur' : 'naT kn-n' + Math.min(4, n);
  for (const x of bad) m[naKey(x.q)] = 'naT kn-streit';
  for (const q of open) m[naKey(q)] = 'naT kn-offen';
  return m;
}
function knScore(S) {
  const G = S.g,
    g = G.na;
  if (g.kind === 'suche') return T('kn.suche.s', { n: G.left(), m: S.mine });
  if (g.kind === 'reise') return T('kn.reise.s', { n: G.left() });
  return T('kn.' + g.kind + '.s', {
    n: g.n - g.men.length,
    m: g.kind === 'wache' ? G.open().length : G.clash().length,
  });
}
// Antippen statt ziehen. Wegnehmen kostet nichts, Fragen und Aufstellen zählen.
function knTap(k) {
  const S = MGS,
    r = S.g.tap(k);
  if (!r) return;
  if (r.full) mgCo(T('kn.full'));
  else if (!r.off) {
    S.mine++;
    if (S.mine % 4 === 0) mgCo(T('kn.' + S.id + '.tip'));
  }
  if (S.g.result() === 'w') mgEnd('w', { to: k });
  else draw();
}
const knStars = S =>
  S.id === 'reise'
    ? S.set.tries
      ? S.set.tries < 3
        ? 2
        : 1
      : 3
    : S.mine <= S.set.par
      ? 3
      : S.mine <= S.set.par + 4
        ? 2
        : 1;
