/* ================= Rennen und Jagen =================
   Acht Minispiele mit normalen Figurenzügen, aber eigenem Ziel. Sie laufen über dieselben Haken wie die Naschspiele (42c-naschen.js):
   MG[id].na beschreibt das Spiel, kind sagt, welche Regeln gelten. Regeln sind frei, Namen, Texte, Aufstellungen und Bilder eigene.
   Gegeneinander: lauf (Königsrennen), herde (acht Bauern gegen Turm), jagd (zwei Türme gegen acht Bauern), schafe, kaefig (Dame gegen König).
   Allein: mauer (Fahnen hinter Mauern holen), platz (Figuren heimbringen), tausch (zwei Seiten wechseln die Plätze). */
const RE = {
  lauf: { kind: 'lauf', figs: ['wk', 'bk'], ch: 'dorf', opp: 'lotte' },
  kaefig: { kind: 'kaefig', figs: ['wq', 'bk'], ch: 'dorf', opp: 'lotte' },
  mauer: { kind: 'mauer', solo: true, figs: ['wr'], ch: 'dorf', opp: 'erna' },
  herde: { kind: 'herde', figs: ['wp', 'br'], ch: 'bruecke', opp: 'ben' },
  schafe: { kind: 'schafe', figs: ['wp', 'bk'], ch: 'bruecke', opp: 'ben' },
  platz: { kind: 'platz', solo: true, figs: ['wn'], ch: 'bruecke', opp: 'erna' },
  jagd: { kind: 'jagd', figs: ['wr', 'bp'], ch: 'festung', opp: 'mira' },
  tausch: { kind: 'tausch', solo: true, figs: ['wn', 'bn'], ch: 'festung', opp: 'erna' },
};
const reY = q => q >> 3,
  RE_QUIET = 60;
// men: {q,t,c}. wall: gesperrte Felder. home: Ziel je Figur (platz, tausch). s und f ziehen nur ein Feld schräg, s nur vorwärts.
function reGame(set) {
  const S = {
      kind: set.kind,
      solo: !!set.solo,
      turn: 'w',
      men: set.men.map(m => ({ ...m })),
      wall: new Set(set.wall || []),
      home: set.home || [],
      food: new Map(set.food || []),
      score: { w: 0, b: 0 },
      quiet: 0,
    },
    hist = [];
  const total = { w: 0, b: 0, all: S.food.size },
    man = q => S.men.find(m => m.q === q),
    foe = c => (c === 'w' ? 'b' : 'w');
  const hit = (q, c) =>
    S.men.some(
      m =>
        m.c === c &&
        m.t !== 'k' &&
        naReach(m.t, m.q, s =>
          S.wall.has(s) ? 'x' : s !== q && man(s) && !(man(s).t === 'k' && man(s).c !== c) ? 'x' : undefined,
        ).includes(q),
    );
  function to(m) {
    const free = q => !man(q) && !S.wall.has(q),
      x = m.q & 7,
      y = m.q >> 3;
    if (m.t === 'p') {
      const d = m.c === 'w' ? -1 : 1,
        out = [],
        on = (X, Y) => (X >= 0 && X < 8 && Y >= 0 && Y < 8 ? Y * 8 + X : -1);
      const a = on(x, y + d);
      if (a >= 0 && free(a)) {
        out.push(a);
        const b = on(x, y + 2 * d);
        if (y === (m.c === 'w' ? 6 : 1) && free(b)) out.push(b);
      }
      for (const X of [x - 1, x + 1]) {
        const t = on(X, y + d);
        if (t >= 0 && man(t)?.c === foe(m.c)) out.push(t);
      }
      return out;
    }
    if (m.t === 's' || m.t === 'f')
      return NA_DIAG.filter(([, dy]) => m.t === 'f' || dy === (m.c === 'w' ? -1 : 1))
        .map(([dx, dy]) => [x + dx, y + dy])
        .filter(([X, Y]) => X >= 0 && X < 8 && Y >= 0 && Y < 8 && free(Y * 8 + X))
        .map(([X, Y]) => Y * 8 + X);
    return naReach(m.t, m.q, q => {
      if (S.wall.has(q)) return 'x';
      const o = man(q);
      if (o) return S.solo || o.c === m.c || o.t === 'k' ? 'x' : o.c;
      return S.food.has(q) ? 'f' : undefined;
    }).filter(
      q =>
        m.t !== 'k' || S.solo || (!S.men.some(o => o.t === 'k' && o.c !== m.c && naNear(o.q, q)) && !hit(q, foe(m.c))),
    );
  }
  function moves(c = S.turn) {
    const out = [];
    for (const m of S.men)
      if (S.solo || m.c === c)
        for (const t of to(m)) {
          const o = man(t),
            eat = S.food.has(t);
          out.push({
            color: c,
            piece: m.t,
            from: naKey(m.q),
            to: naKey(t),
            flags: o || eat ? 'c' : 'n',
            san: ({ p: '', s: '', f: '' }[m.t] ?? m.t.toUpperCase()) + (o || eat ? 'x' : '') + naKey(t),
            ...(o ? { captured: o.t } : {}),
            ...(eat ? { ate: S.food.get(t) } : {}),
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
      S.score.w++;
    }
    S.quiet = mv.captured || 'ps'.includes(mv.piece) ? 0 : S.quiet + 1;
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
      S.score.w--;
    }
    S.turn = mv.color;
    return mv;
  }
  const left = () =>
    S.home.length
      ? S.home.filter(h => {
          const m = man(h.q);
          return !m || m.t !== h.t || m.c !== h.c;
        }).length
      : S.food.size;
  // 'w' | 'b' | 'd' | null
  function result() {
    if (S.solo) return left() ? null : 'w';
    const of = (t, c) => S.men.filter(m => m.t === t && m.c === c),
      stuck = () => !moves().length;
    if (S.kind === 'lauf') {
      for (const m of S.men) if (reY(m.q) === (m.c === 'w' ? 0 : 7)) return m.c;
      return stuck() ? foe(S.turn) : S.quiet >= RE_QUIET ? 'd' : null;
    }
    if (S.kind === 'kaefig') {
      if (!of('q', 'w').length || reY(of('k', 'b')[0].q) === 7) return 'b';
      return S.turn === 'b' && stuck() ? 'w' : S.quiet >= RE_QUIET ? 'd' : null;
    }
    if (S.kind === 'herde') {
      if (of('p', 'w').some(m => reY(m.q) === 0)) return 'w';
      if (!of('p', 'w').length) return 'b';
      return stuck() ? 'b' : S.quiet >= RE_QUIET ? 'd' : null;
    }
    if (S.kind === 'jagd') {
      if (of('p', 'b').some(m => reY(m.q) === 7) || !of('r', 'w').length) return 'b';
      if (!of('p', 'b').length) return 'w';
      return stuck() ? 'w' : S.quiet >= RE_QUIET ? 'd' : null;
    }
    // schafe: Der Wolf ist vorbei, sobald kein Schaf mehr unter ihm steht. Ohne Zug hat er verloren.
    const wolf = of('f', 'b')[0];
    if (!of('s', 'w').some(m => reY(m.q) > reY(wolf.q))) return 'b';
    return stuck() ? foe(S.turn) : null;
  }
  return {
    na: S,
    total,
    left,
    moves: () => moves(),
    move,
    undo,
    result,
    turn: () => S.turn,
    in_check: () => false,
    in_checkmate: () => false,
    get: k => {
      const m = man(naSq(k));
      return m ? { type: { s: 'p', f: 'k' }[m.t] || m.t, color: m.c } : null;
    },
    history: o => hist.map(([m]) => (o?.verbose ? m : m.san)),
    fen: () => {
      let f = '';
      for (let y = 0; y < 8; y++) {
        let n = 0;
        for (let x = 0; x < 8; x++) {
          const m = man(y * 8 + x);
          if (m) {
            const t = { s: 'p', f: 'k' }[m.t] || m.t;
            f += (n || '') + (m.c === 'w' ? t.toUpperCase() : t);
            n = 0;
          } else n++;
        }
        f += (n || '') + (y < 7 ? '/' : '');
      }
      return f + ' ' + (S.solo ? 'w' : S.turn) + ' - - 0 ' + (hist.length + 1);
    },
  };
}
/* ---------- Aufstellungen ---------- */
const reMen = o => Object.entries(o).flatMap(([k, v]) => v.split(' ').map(q => ({ c: k[0], t: k[1], q: naSq(q) })));
const RE_LAUF = ['a2b8', 'a2c8', 'a2d8', 'a2b7', 'a2c7', 'b2c8', 'b2d8', 'b2d7', 'c2d8', 'b2b7'].map(x => [
  x.slice(0, 2),
  x.slice(2),
]);
const RE_START = {
  // Durchgerechnet: Weiß kann hier immer gewinnen, aber nur geradeaus zu laufen verliert gegen gutes Spiel.
  lauf: () => {
    const [w, b] = naPick(RE_LAUF),
      turn = Math.random() < 0.5 ? q => q ^ 7 : q => q;
    return {
      men: [
        { c: 'w', t: 'k', q: turn(naSq(w)) },
        { c: 'b', t: 'k', q: turn(naSq(b)) },
      ],
    };
  },
  kaefig: () => ({ men: reMen({ wq: 'a1', bk: 'e8' }) }),
  // Versetzte Bauern: Gegen den stärksten Turm gewinnt man so etwa jede dritte Partie, in einer Reihe keine.
  herde: () => ({ men: reMen({ wp: 'a3 b2 c3 d2 e3 f2 g3 h2', br: 'h8' }) }),
  jagd: () => ({ men: reMen({ wr: 'a1 h1', bp: 'a7 b7 c7 d7 e7 f7 g7 h7' }) }),
  schafe: () => ({ men: reMen({ ws: 'b2 d2 f2 h2', bf: 'e7' }) }),
};
/* ---------- Bewertung für den Gegner, aus Sicht von Weiß ---------- */
const reVal = {
  lauf: S => {
    const k = c => S.men.find(m => m.c === c),
      w = reY(k('w').q),
      b = 7 - reY(k('b').q);
    return (b - w) * 40 + (S.turn === 'w' ? 20 : -20);
  },
  kaefig: (S, g) => {
    const k = S.men.find(m => m.t === 'k');
    return -reY(k.q) * 30 - (S.turn === 'b' ? g.moves().length * 12 : 0) - (S.men.length < 2 ? 1e4 : 0);
  },
  herde: S => S.men.reduce((v, m) => v + (m.t === 'p' ? 30 + (6 - reY(m.q)) ** 2 * 6 : 0), 0) - 260,
  jagd: S =>
    -S.men.reduce((v, m) => v + (m.t === 'p' ? 30 + (reY(m.q) - 1) ** 2 * 6 : 0), 0) +
    S.men.filter(m => m.t === 'r').length * 150,
  schafe: (S, g) => {
    const w = S.men.find(m => m.t === 'f'),
      s = S.men.filter(m => m.t === 's').map(m => reY(m.q));
    return -reY(w.q) * 25 - (Math.max(...s) - Math.min(...s)) * 18 - (S.turn === 'b' ? g.moves().length * 8 : 0);
  },
};

/* ---------- Königsrennen: vollständig ausgerechnet, wie die einfachen Endspiele ---------- */
let RE_TAB = null;
function reTable() {
  if (RE_TAB) return RE_TAB;
  const V = new Int8Array(8192),
    D = new Int16Array(8192),
    id = (w, b, t) => (w * 64 + b) * 2 + t,
    go = [...Array(64).keys()].map(q => naReach('k', q, () => undefined));
  for (let w = 0; w < 64; w++)
    for (let b = 0; b < 64; b++)
      for (const t of [0, 1])
        if (naNear(w, b)) V[id(w, b, t)] = 9;
        else if (reY(w) === 0) V[id(w, b, t)] = 1;
        else if (reY(b) === 7) V[id(w, b, t)] = -1;
  for (let more = true, n = 1; more; n++) {
    more = false;
    for (let w = 0; w < 64; w++)
      for (let b = 0; b < 64; b++)
        for (const t of [0, 1]) {
          const i = id(w, b, t);
          if (V[i]) continue;
          const me = t ? -1 : 1,
            L = t
              ? go[b].filter(q => !naNear(w, q)).map(q => id(w, q, 0))
              : go[w].filter(q => !naNear(q, b)).map(q => id(q, b, 1));
          if (L.some(k => V[k] === me)) V[i] = me;
          else if (L.every(k => V[k] === -me)) V[i] = -me;
          else continue;
          D[i] = n;
          more = true;
        }
  }
  return (RE_TAB = { v: (w, b, t) => V[id(w, b, t)], d: (w, b, t) => D[id(w, b, t)] });
}
// Je Stufe öfter der beste Zug, sonst einfach geradeaus
const RE_SURE = [0.15, 0.35, 0.55, 0.75, 0.9, 1];
function reRace(g, lvl) {
  const T = reTable(),
    S = g.na,
    me = S.turn,
    k = c => S.men.find(m => m.c === c).q,
    all = g.moves(),
    x = me === 'w' ? 1 : -1,
    i = Math.min(5, Math.max(0, lvl - 1)),
    sure = RE_SURE[Math.floor(i)] + (RE_SURE[Math.ceil(i)] - RE_SURE[Math.floor(i)]) * (i % 1);
  const rate = m => {
    const q = naSq(m.to),
      v = x * (me === 'w' ? T.v(q, k('b'), 1) : T.v(k('w'), q, 0)),
      d = me === 'w' ? T.d(q, k('b'), 1) : T.d(k('w'), q, 0);
    return v > 0 ? 1000 - d : v < 0 ? d - 1000 : 0;
  };
  const by = Math.random() < sure ? rate : m => -x * reY(naSq(m.to)),
    top = Math.max(...all.map(by));
  return naPick(all.filter(m => by(m) === top));
}
/* ---------- Allein: Aufgaben mit ausgerechnetem kürzestem Weg ----------
   box: Spielfeld [Spalte, Reihe von oben, Breite, Höhe], alles andere ist Mauer. Schritte werden Stufe um Stufe länger. */
const RE_STEPS = {
  mauer: [
    { t: 'r', n: 2, wall: 6, par: [4, 6] },
    { t: 'k', n: 2, wall: 8, par: [6, 9] },
    { t: 'b', n: 2, wall: 6, par: [4, 7] },
    { t: 'q', n: 3, wall: 10, par: [5, 7] },
    { t: 'n', n: 2, wall: 8, par: [5, 8] },
    { t: 'r', n: 3, wall: 10, par: [6, 9] },
    { t: 'k', n: 3, wall: 12, par: [9, 13] },
    { t: 'b', n: 3, wall: 9, par: [7, 10] },
    { t: 'n', n: 3, wall: 10, par: [8, 12] },
    { t: 'r', n: 4, wall: 14, par: [9, 13] },
  ],
  platz: [
    { p: 'r', box: [2, 2, 4, 4], par: [2, 3] },
    { p: 'rb', box: [2, 2, 4, 3], par: [3, 5] },
    { p: 'nr', box: [2, 2, 4, 3], par: [4, 6] },
    { p: 'nn', box: [2, 2, 4, 3], par: [5, 7] },
    { p: 'rbn', box: [2, 2, 4, 3], par: [5, 7] },
    { p: 'krb', box: [2, 2, 3, 3], par: [6, 9] },
    { p: 'nbr', box: [2, 2, 3, 3], par: [7, 10] },
    { p: 'nnr', box: [2, 2, 3, 3], par: [7, 8] },
    { p: 'krn', box: [2, 2, 3, 3], par: [8, 9] },
    { p: 'qrn', box: [2, 2, 3, 3], par: [8, 10] },
  ],
  tausch: [
    { p: 'r', box: [2, 2, 2, 3] },
    { p: 'q', box: [2, 2, 2, 3] },
    { p: 'n', box: [2, 2, 3, 3] },
    { p: 'rr', box: [2, 2, 3, 3] },
    { p: 'rb', box: [2, 2, 3, 3] },
    { p: 'bb', box: [2, 1, 4, 4] },
    { p: 'nr', box: [2, 2, 3, 3] },
    { p: 'rn', box: [2, 1, 3, 4] },
    { p: 'nn', box: [2, 1, 3, 4] },
    { p: 'nn', box: [2, 2, 3, 3] },
  ],
};
const reBox = ([x, y, w, h]) =>
    [...Array(64).keys()].filter(q => (q & 7) < x || (q & 7) >= x + w || q >> 3 < y || q >> 3 >= y + h),
  reIn = ([x, y, w, h]) => [...Array(w * h).keys()].map(i => (y + Math.floor(i / w)) * 8 + x + (i % w));
// Breitensuche über alle Figuren und noch stehenden Fahnen. Gleiche Figuren sind austauschbar. null: nicht lösbar oder länger als max.
function rePar(set, max = 18) {
  const wall = new Set(set.wall),
    food = (set.food || []).map(f => f[0]),
    kind = set.men.map(m => m.c + m.t),
    home = set.home || [];
  const done = (P, left) => !left && home.every(h => P.some((q, i) => q === h.q && kind[i] === h.c + h.t)),
    key = (P, left) =>
      P.map((q, i) => kind[i] + q)
        .sort()
        .join() +
      '|' +
      left;
  let row = [[set.men.map(m => m.q), (1 << food.length) - 1]];
  const seen = new Set([key(...row[0])]);
  for (let n = 0; row.length && n <= max; n++) {
    const next = [];
    for (const [P, left] of row) {
      if (done(P, left)) return n;
      for (let i = 0; i < P.length; i++)
        for (const t of naReach(set.men[i].t, P[i], q =>
          wall.has(q) || P.includes(q) ? 'x' : food.some((f, j) => f === q && (left >> j) & 1) ? 'f' : undefined,
        )) {
          const j = food.indexOf(t),
            l = j >= 0 ? left & ~(1 << j) : left,
            N = P.slice();
          N[i] = t;
          const k = key(N, l);
          if (!seen.has(k)) {
            seen.add(k);
            next.push([N, l]);
          }
        }
      if (seen.size > 60000) return null;
    }
    row = next;
  }
  return null;
}
const reMix = L => {
  const o = L.slice();
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [o[i], o[j]] = [o[j], o[i]];
  }
  return o;
};
function reSolo(id, step) {
  const L = RE_STEPS[id],
    d = L[Math.min(L.length, Math.max(1, step)) - 1];
  let best = null;
  // Auf schweren Stufen passt nur etwa jeder hundertste Wurf. Mehr als einen Zug daneben gibt es nicht, dann wird weiter gewürfelt.
  for (let k = 0; k < (id === 'tausch' ? 1 : 80) || (k < 400 && best?.off > 1); k++) {
    let set;
    if (id === 'mauer') {
      const Q = reMix([...Array(64).keys()]),
        q = Q.shift(),
        same = s => d.t !== 'b' || ((s & 7) + (s >> 3) - (q & 7) - (q >> 3)) % 2 === 0,
        food = Q.filter(same).slice(0, d.n);
      set = {
        men: [{ c: 'w', t: d.t, q }],
        food: food.map(s => [s, 'f']),
        wall: Q.filter(s => !food.includes(s)).slice(0, d.wall),
      };
    } else {
      const F = reIn(d.box),
        w = d.box[2],
        T = [...d.p];
      if (id === 'tausch') {
        const a = F.slice(-w),
          b = F.slice(0, w),
          at = T.length === 1 ? [w >> 1] : [0, w - 1],
          up = T.map((t, i) => ({ t, q: a[at[i]] })),
          dn = T.map((t, i) => ({ t, q: b[at[i]] }));
        set = {
          men: [...up.map(m => ({ c: 'w', ...m })), ...dn.map(m => ({ c: 'b', ...m }))],
          home: [...dn.map(m => ({ c: 'w', ...m })), ...up.map(m => ({ c: 'b', ...m }))],
        };
      } else {
        const A = reMix(F),
          B = reMix(F);
        set = { men: T.map((t, i) => ({ c: 'w', t, q: A[i] })), home: T.map((t, i) => ({ c: 'w', t, q: B[i] })) };
        if (T.some((t, i) => t === 'b' && ((A[i] & 7) + (A[i] >> 3) + (B[i] & 7) + (B[i] >> 3)) % 2)) continue;
      }
      set.wall = reBox(d.box);
    }
    const par = rePar(set, 20);
    if (par === null) continue;
    const [lo, hi] = d.par || [1, 20],
      off = par < lo ? lo - par : par > hi ? par - hi : 0;
    if (!best || off < best.off) best = { kind: id, solo: true, par, off, ...set };
    if (!off) break;
  }
  return best;
}
const reSet = (id, step) => (RE[id].solo ? reSolo(id, step) : { kind: id, ...RE_START[id]() });

/* ---------- In die Liste der Minispiele ---------- */
const RE_IDS = Object.keys(RE);
Object.assign(NA_RULE, { 9: ['koenig', 'lauf'], 10: ['kaefig'], 20: ['herde'], 21: ['lauf'] });
const RE_GAMES = Object.fromEntries(
  RE_IDS.map(id => [
    id,
    {
      na: { ...RE[id], treat: 'ziel' },
      ico: 'star',
      ch: RE[id].ch,
      opp: RE[id].opp,
      t: 're.' + id + '.t',
      line: 're.' + id + '.line',
      place: ['Bauernhain', 'Bauernhain'],
      story: [RE[id].solo ? 're.story1' : 're.story2'],
      task: 're.' + id + '.r',
      tip: 're.' + id + '.tip',
      r: 're.' + id + '.r',
      tips: ['re.' + id + '.tip', RE[id].solo ? 'na.tip.back' : 're.tip.think'],
    },
  ]),
);
/* ---------- Anzeige ---------- */
function reMarks(S) {
  const m = {},
    g = S.g.na;
  for (const q of g.wall) m[naKey(q)] = g.home.length ? 'naT re-aus' : 'naT re-mauer';
  for (const q of g.food.keys()) m[naKey(q)] = 'naT re-fahne';
  for (const h of g.home) {
    const here = g.men.find(x => x.q === h.q);
    m[naKey(h.q)] = 'naT re-heim re-' + h.c + h.t + (here && here.t === h.t && here.c === h.c ? ' re-da' : '');
  }
  const row = (y, c) => {
    for (let x = 0; x < 8; x++) if (!m[naKey(y * 8 + x)]) m[naKey(y * 8 + x)] = 'naT re-ziel' + c;
  };
  if (['lauf', 'herde'].includes(g.kind)) row(0, '');
  if (g.kind === 'jagd' || g.kind === 'kaefig') row(7, ' re-fremd');
  return m;
}
function reScore(S) {
  const g = S.g.na,
    n = (t, c) => g.men.filter(m => m.t === t && m.c === c),
    k = c => n('k', c)[0];
  if (g.solo) return T(g.home.length ? 're.left' : 'na.left', { n: S.g.left(), m: S.mine });
  if (g.kind === 'lauf') return T('re.lauf.s', { a: reY(k('w').q), n: mgChar().n, b: 7 - reY(k('b').q) });
  if (g.kind === 'kaefig') return T('re.kaefig.s', { b: 7 - reY(k('b').q) });
  if (g.kind === 'herde')
    return T('re.pawns', { n: n('p', 'w').length, m: Math.min(...n('p', 'w').map(m => reY(m.q)), 6) });
  if (g.kind === 'jagd')
    return T('re.pawns', { n: n('p', 'b').length, m: Math.min(...n('p', 'b').map(m => 7 - reY(m.q)), 6) });
  return T('re.schafe.s', { n: S.mine });
}
const reWon = (S, stars) =>
  S.g.na.solo ? naWonSolo(S, stars) : T('re.won.' + S.g.na.kind) + (stars === 2 ? ' ' + T('na.star3') : '');
const reLost = S => T('re.lost.' + S.g.na.kind, { n: mgChar().n });
