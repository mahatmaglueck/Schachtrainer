/* Kurze Entscheidungen am Hauptbrett. Keine Taktikwertung oder künstlichen Partiedaten. */
const STUDY_BANK = {
  take: ['6k1/8/n7/8/8/8/8/R5K1 w', 'a1a6', 'take'],
  hold: ['6k1/1p6/n7/8/8/8/8/R5K1 w', 'a1a6', 'hold', 'b7a6'],
  mate: ['7k/8/5KQ1/8/8/8/8/8 w', 'g6g7', 'mate'],
  takeB: ['6kr/8/8/8/8/7B/8/6K1 b', 'h8h3', 'take'],
  holdB: ['6kr/8/8/8/8/7B/6P1/6K1 b', 'h8h3', 'hold', 'g2h3'],
  mateB: ['8/8/8/8/8/1qk5/8/K7 b', 'b3b2', 'mate'],
  takeC: ['6k1/8/3n4/8/8/8/8/3R2K1 w', 'd1d6', 'take'],
  holdC: ['6k1/4p3/3n4/8/8/8/8/3R2K1 w', 'd1d6', 'hold', 'e7d6'],
  mateC: ['k7/8/1QK5/8/8/8/8/8 w', 'b6b7', 'mate'],
  takeD: ['1k2r3/8/8/8/8/4B3/8/1K6 b', 'e8e3', 'take'],
  holdD: ['1k2r3/8/8/8/8/4B3/3P4/1K6 b', 'e8e3', 'hold', 'd2e3'],
  mateD: ['8/8/8/8/8/5kq1/8/7K b', 'g3g2', 'mate'],
  takeE: ['1kr5/8/8/8/8/2N5/8/6K1 b', 'c8c3', 'take'],
  holdE: ['1kr5/8/8/8/8/2N5/1P6/6K1 b', 'c8c3', 'hold', 'b2c3'],
  mateE: ['8/8/8/8/8/5k2/4q3/7K b', 'e2g2', 'mate'],
  takeF: ['6k1/8/1n6/8/8/8/8/1R4K1 w', 'b1b6', 'take'],
  holdF: ['6k1/2p5/1n6/8/8/8/8/1R4K1 w', 'b1b6', 'hold', 'c7b6'],
  mateF: ['7k/4Q3/5K2/8/8/8/8/8 w', 'e7g7', 'mate'],
  takeG: ['1k1r4/8/8/8/8/3N4/8/6K1 b', 'd8d3', 'take'],
  holdG: ['1k1r4/8/8/8/8/3N4/4P3/6K1 b', 'd8d3', 'hold', 'e2d3'],
  mateG: ['8/8/8/8/8/2k5/3q4/K7 b', 'd2b2', 'mate'],
  takeH: ['1k6/8/5b2/8/8/8/8/1K3R2 w', 'f1f6', 'take'],
  holdH: ['1k6/4p3/5b2/8/8/8/8/1K3R2 w', 'f1f6', 'hold', 'e7f6'],
  mateH: ['k7/3Q4/2K5/8/8/8/8/8 w', 'd7b7', 'mate'],
  save: ['6k1/1p6/R7/8/8/8/8/6K1 w', 'a6b6', 'save'],
  promote: ['k7/4P3/4K3/8/8/8/8/8 w', 'e7e8q', 'promote'],
  defend: ['r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b', 'g7g6', 'defend'],
  finish: ['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w', 'h5f7', 'mate'],
  // Prüfungsvarianten (1.63.0). Eine Liste statt eines Zugs ist eine feste Folge mit Gegenzug.
  saveB: ['7k/8/8/8/r7/1P6/8/7K b', 'a4a2', 'save'],
  promote2: ['k7/2K5/4P3/8/8/8/8/8 w', ['e6e7', 'a8a7', 'e7e8q'], 'promote'],
  promote2B: ['8/8/8/8/8/4p3/2k5/K7 b', ['e3e2', 'a1a2', 'e2e1q'], 'promote'],
  take2: ['6k1/8/8/8/8/8/2b5/2R3K1 w', 'c1c2', 'take'],
  hold2: ['6k1/8/8/8/8/3p4/2b5/2R3K1 w', 'c1c2', 'hold', 'd3c2'],
  defend2: ['6k1/5ppp/8/8/8/8/5PPP/4R1K1 b', 'h7h6', 'defend'],
  finish2: ['6k1/5ppp/8/8/8/8/5PPP/4R1K1 w', 'e1e8', 'mate'],
  // 1.68.0: schwierigere Entscheidungen mit plausibler Ablenkung, je Motiv in beiden Farben.
  // Gedecktes Ziel, aber günstiger Tausch: Turm gegen Dame.
  tradeW: ['6k1/1p6/q7/8/8/8/8/R5K1 w', 'a1a6', 'take', 'b7a6'],
  tradeB: ['6kr/8/8/8/8/7Q/6P1/6K1 b', 'h8h3', 'take', 'g2h3'],
  // Scheinbar freie Figur, doch der Schlag gibt die Grundreihe frei: Matt.
  tabooW: ['3r2k1/5ppp/8/8/8/n7/5PPP/R5K1 w', 'a1a3', 'hold', 'd8d1'],
  tabooB: ['r5k1/5ppp/N7/8/8/8/5PPP/3R2K1 b', 'a8a6', 'hold', 'd1d8'],
  // Matt statt Figurengewinn: Die freie Figur in der Ecke lenkt ab.
  mateXW: ['6k1/5ppp/8/8/8/8/5PPP/n2R2K1 w', 'd1d8', 'mate'],
  mateXB: ['N2r2k1/5ppp/8/8/8/8/5PPP/6K1 b', 'd8d1', 'mate'],
  // Mehrzügige Aufgaben für die späteren Trainerprüfungen, aus der Aufgabensammlung von Lichess (CC0), dort mit eindeutiger Lösung.
  forkW: ['8/R7/4ppk1/4q1p1/8/4Q1Pp/5P1K/5r2 w', ['e3d3', 'f6f5', 'd3f1'], 'win2'],
  forkB: ['8/R1P3p1/5k1p/5p2/3K4/P1nN2P1/4rP1P/8 b', ['c3b5', 'd4c5', 'b5a7'], 'win2'],
  twoW: ['6k1/5RP1/5K1p/8/6r1/8/8/8 w', ['f7f8', 'g8h7', 'f8h8'], 'mate2'],
  twoB: ['8/4R3/8/P5N1/4p3/4k1P1/r3n1KP/8 b', ['e2f4', 'g2f1', 'a2a1'], 'mate2'],
  skewW: ['2B5/p7/1p5p/2pk4/4bP2/2p3P1/PP2K3/8 w', ['c8b7', 'd5c4', 'b7e4'], 'win2'],
  skewB: ['8/7R/4kp1p/5n1P/2N3K1/7r/1P6/8 b', ['h3h4', 'g4f3', 'h4c4'], 'win2'],
  openW: ['2k5/1p2p2p/1qp3pn/1N6/P7/7P/1QP2PPK/3r4 w', ['b5d6', 'd1d6', 'b2b6'], 'win2'],
  openB: ['8/5p2/P5k1/3NP1p1/2N3P1/7P/2K1n2r/8 b', ['e2f4', 'c2b3', 'f4d5'], 'win2'],
  threeW: ['6Q1/8/3p4/4qppk/8/1P6/5PK1/8 w', ['g8h7', 'h5g4', 'h7h3', 'g4f4', 'h3f3'], 'mate3'],
  threeB: ['Q7/1Q6/5ppk/2q4p/7P/6P1/5nB1/6K1 b', ['f2g4', 'g1h1', 'c5c1', 'g2f1', 'c1f1'], 'mate3'],
};
// Stufen: 1 freie Figur finden, 2 Deckung prüfen, 3 Abtausch bewerten, 4 Gegenantwort berechnen, 5 vollständige Stellung (Paket B).
// Je Motiv eine Folge von Stufenlisten. Ohne Eintrag gilt die Grundstufe des Motivs.
const STUDY_TIERS = {
  take: [
    ['take', 'takeB', 'takeC', 'takeD', 'takeE', 'takeF', 'takeG', 'takeH'],
    ['tradeW', 'tradeB'],
  ],
  hold: [
    ['hold', 'holdB', 'holdC', 'holdD', 'holdE', 'holdF', 'holdG', 'holdH'],
    ['tabooW', 'tabooB'],
  ],
  mate: [
    ['mate', 'mateB', 'mateC', 'mateD', 'mateE', 'mateF', 'mateG', 'mateH'],
    ['mateXW', 'mateXB'],
  ],
};
const STUDY_META = {
  tradeW: { lvl: 3, trade: 1 },
  tradeB: { lvl: 3, trade: 1 },
  tabooW: { lvl: 4, taboo: 1 },
  tabooB: { lvl: 4, taboo: 1 },
  mateXW: { lvl: 3, lure: 'd1a1' },
  mateXB: { lvl: 3, lure: 'd8a8' },
};
function studyLevel(id) {
  const m = STUDY_META[id];
  if (m) return m.lvl;
  const g = STUDY_BANK[id]?.[2];
  return g === 'hold' ? 2 : 1;
}
const STUDY_SET = { intro: ['take', 'hold', 'mate'], later: ['holdB', 'mateB', 'takeB'], hoe1: ['hold', 'finish'] };
// Trainerprüfungen: drei Aufgaben zu dem, was auf der Reise bis dahin dran war, mit steigender Schwierigkeit (docs/didaktik.md).
// Mindestens zwei Varianten mit stabiler ID. Ein neuer Versuch nimmt die nächste Variante.
const STUDY_EXAM = {
  erna: [
    ['erna-1', ['save', 'takeB', 'mateC']],
    ['erna-2', ['saveB', 'takeE', 'mateD']],
  ],
  theo: [
    ['theo-1', ['holdD', 'defend2', 'promote2']],
    ['theo-2', ['holdF', 'defend', 'promote2B']],
  ],
  fridolin: [
    ['fridolin-1', ['tabooW', 'forkW', 'twoB']],
    ['fridolin-2', ['tabooB', 'forkB', 'twoW']],
  ],
  irina: [
    ['irina-1', ['skewW', 'openB', 'threeW']],
    ['irina-2', ['skewB', 'openW', 'threeB']],
  ],
};
const STUDY_LABEL = { finish2: 'learn.mate.any' };
function studyVariant(kind) {
  const list = STUDY_EXAM[kind],
    seen = (HJ.s.exVar ||= {}),
    i = list.findIndex(v => v[0] === seen[kind]);
  const v = list[(i + 1) % list.length];
  seen[kind] = v[0];
  return v;
}
// Vergleichsstellung in der anderen Farbe. Nur als freiwillige Zusatzaufgabe nach der Grundrunde.
const STUDY_MIRROR = {};
for (const goal of ['take', 'hold', 'mate'])
  for (const [w, b] of [
    ['', 'B'],
    ['C', 'D'],
    ['F', 'E'],
    ['H', 'G'],
  ]) {
    STUDY_MIRROR[goal + w] = goal + b;
    STUDY_MIRROR[goal + b] = goal + w;
  }
for (const [a, b] of [
  ['tradeW', 'tradeB'],
  ['tabooW', 'tabooB'],
  ['mateXW', 'mateXB'],
]) {
  STUDY_MIRROR[a] = b;
  STUDY_MIRROR[b] = a;
}
let STUDY;
function studyStart(kind, entry, review, fromReminder = false) {
  HJ.train = null;
  hjBackHide();
  const v = !entry && STUDY_EXAM[kind] ? studyVariant(kind) : null;
  const base = review
    ? [review]
    : entry
      ? [kind]
      : kind === 'open'
        ? openRound()
        : kind === 'due' || kind === 'free'
          ? studyRoundIds()
          : [...(v ? v[1] : STUDY_SET[kind])];
  if (kind === 'later' || (kind === 'intro' && HJ.s.study?.intro < hjToday()))
    for (let i = 0; i < base.length; i++) base[i] = studyFresh(base[i]);
  if (['intro', 'later', 'due', 'free'].includes(kind)) (HJ.s.study ||= {}).side = STUDY_BANK[base[0]][0].slice(-1);
  STUDY = {
    kind,
    entry,
    fromReminder,
    variant: v ? v[0] : null,
    base,
    ids: base,
    extra: [],
    res: [],
    phase: 'base',
    i: 0,
    retry: false,
  };
  setView('study');
  window.scrollTo(0, 0);
}
function studyLoad() {
  const s = STUDY,
    id = s.ids[s.i],
    [fen, mv, goal, reply] = s.entry
      ? [s.entry.fen, s.entry.line, id]
      : OPEN[id]
        ? [OPEN[id].pre, 'a1a1', 'open']
        : STUDY_BANK[id];
  const line = Array.isArray(mv) ? mv : null,
    move = line ? line[0] : mv;
  // help, tried und shown gelten nur für diese Stellung. Die Prüfungsrunde steht getrennt in s.res.
  Object.assign(s, {
    id,
    move,
    line,
    goal,
    reply,
    newTransfer: false,
    step: 0,
    g: OPEN[id] ? openBoard(id) : new Chess(s.entry ? fen : fen + ' - - 0 1'),
    theme: OPEN[id]?.theme || null,
    wrong: false,
    helped: false,
    why: null,
    help: false,
    tried: false,
    shown: false,
    misses: 0,
    tip: 0,
    note: '',
    err: null,
    follow: false,
    g0: null,
    alt: false,
    show: false,
    done: false,
    actual: null,
  });
  s.reportFen = s.g.fen();
  s.position = thinkFen(s.reportFen);
  if (!s.entry) {
    const log = (HJ.s.study ||= {});
    if (STUDY_MIRROR[id]) {
      const last = (log.last ||= {});
      last[id] = hjToday();
    }
    s.firstView = !studySeen(log, s.position);
    if (s.firstView) {
      const seen = (log.seen ||= {});
      seen[s.position] = hjToday();
    }
    if (s.firstView || STUDY_MIRROR[id]) hjSave();
  }
  s.plan = goal === 'open' ? { tips: [], sol: '' } : studyPlan();
  s.explain = !s.entry && !thinkState(goal).off;
  flip = s.g.turn() === 'b';
  sel = null;
  hintSq = null;
  draw();
}
const studyMove = u => u.slice(0, 2) + ' → ' + u.slice(2, 4);
const STUDY_SQ = [...'abcdefgh'].flatMap(f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r));
// Greift die Figur auf sq das Feld to an? skip gilt als leer (die ziehende Figur).
function studyHits(g, sq, to, skip) {
  const p = g.get(sq);
  if (!p || sq === to) return false;
  const f = c => c.charCodeAt(0) - 97,
    dx = f(to) - f(sq),
    dy = +to[1] - +sq[1],
    ax = Math.abs(dx),
    ay = Math.abs(dy);
  if (p.type === 'k') return Math.max(ax, ay) === 1;
  if (p.type === 'n') return ax * ay === 2;
  if (p.type === 'p') return ax === 1 && dy === (p.color === 'w' ? 1 : -1);
  const line = !dx || !dy,
    diag = ax === ay;
  if (!((p.type === 'q' && (line || diag)) || (p.type === 'r' && line) || (p.type === 'b' && diag))) return false;
  for (let i = 1; i < Math.max(ax, ay); i++) {
    const q = String.fromCharCode(97 + f(sq) + Math.sign(dx) * i) + (+sq[1] + Math.sign(dy) * i);
    if (q !== skip && g.get(q)) return false;
  }
  return true;
}
function studyBetween(a, b) {
  const f = c => c.charCodeAt(0) - 97,
    dx = f(b) - f(a),
    dy = +b[1] - +a[1],
    n = Math.max(Math.abs(dx), Math.abs(dy));
  if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return [];
  return Array.from(
    { length: Math.max(0, n - 1) },
    (_, i) => String.fromCharCode(97 + f(a) + Math.sign(dx) * (i + 1)) + (+a[1] + Math.sign(dy) * (i + 1)),
  );
}
function studyFind(g, test) {
  return STUDY_SQ.filter(sq => {
    const p = g.get(sq);
    return p && test(p, sq);
  });
}
// Gestufte Hinweise. Jede Aussage wird aus der aktuellen Stellung abgeleitet.
function studyPlan() {
  const s = STUDY,
    g = s.g,
    from = s.move.slice(0, 2),
    to = s.move.slice(2, 4),
    p = g.get(from);
  if (!p) return { tips: [], sol: '' };
  if (['take', 'hold'].includes(s.goal))
    return { tips: [T('think.erna'), T('lesson.square', { sq: from })], sol: studySuccess(s) };
  const me = p.color,
    foe = me === 'w' ? 'b' : 'w',
    m = studyMove(s.move);
  const tryTip = T({ q: 'learn.tip.try.q', r: 'learn.tip.try.r', p: 'learn.tip.try.p' }[p.type] || 'learn.tip.try', {
    sq: from,
  });
  if (s.entry || (s.line && s.step)) return { tips: [tryTip], sol: T('learn.sol.next', { m }) };
  if (s.goal === 'mate') {
    const prot = studyFind(g, (q, sq) => q.color === me && sq !== from && studyHits(g, sq, to, from))[0],
      pt = prot && g.get(prot).type;
    const k = studyFind(g, q => q.type === 'k' && q.color === foe)[0],
      own = k && STUDY_SQ.some(x => studyHits(g, k, x) && g.get(x)?.color === foe);
    const cover =
      pt === 'k' || pt === 'b'
        ? T('learn.tip.cover.' + pt, { sq: prot })
        : prot
          ? T('learn.tip.cover', { sq: to })
          : own
            ? T('learn.tip.block')
            : '';
    return {
      tips: [T('learn.tip.flight.' + foe), ...(cover ? [cover] : []), tryTip],
      sol:
        p.type === 'q' && (pt === 'k' || pt === 'b')
          ? T('learn.sol.mate.' + pt + '.' + foe, { to })
          : T('learn.sol.mate', { m }),
    };
  }
  if (s.goal === 'save') {
    const att = studyFind(g, (q, sq) => q.color === foe && studyHits(g, sq, from))[0];
    return {
      tips: [T('learn.tip.attacker', { sq: from }), ...(att ? [T('learn.tip.reach', { sq: att })] : []), tryTip],
      sol: att ? T('learn.sol.save', { m, sq: att }) : T('learn.sol.next', { m }),
    };
  }
  if (s.goal === 'promote') {
    const fin = s.line ? s.line[s.line.length - 1] : s.move;
    return {
      tips: [T('learn.tip.promo'), T('learn.tip.king', { sq: fin.slice(2, 4) }), tryTip],
      sol: T('learn.sol.promote', { m: studyMove(fin) }),
    };
  }
  if (s.goal === 'defend') {
    // Die Drohung ist ein Matt in einem Zug. Der Musterzug verstellt den Weg oder schafft ein Fluchtfeld.
    const t = new Chess(g.fen()),
      u = t.fen().split(' ');
    u[1] = foe;
    u[3] = '-';
    t.load(u.join(' '));
    const hit = t.moves({ verbose: true }).find(x => {
      const b = new Chess(t.fen());
      b.move(x.san);
      return b.in_checkmate();
    });
    if (hit && studyBetween(hit.from, hit.to).join() === to)
      return {
        tips: [T('learn.tip.threat', { sq: hit.from }), T('learn.tip.between', { a: hit.from, b: hit.to }), tryTip],
        sol: T('learn.sol.defend', { m, sq: hit.to }),
      };
    if (hit && p.type === 'p')
      return {
        tips: [T('learn.tip.threat', { sq: hit.from }), T('learn.tip.luft'), tryTip],
        sol: T('learn.sol.luft', { m }),
      };
    return { tips: [tryTip], sol: T('learn.sol.next', { m }) };
  }
  if (['win2', 'mate2', 'mate3'].includes(s.goal))
    return { tips: [tacNudge(g, s.move), tryTip], sol: T('learn.sol.next', { m }) };
  return { tips: [tryTip], sol: T('learn.sol.next', { m }) };
}
// Nur die gerade geprüfte Entscheidung erklären. Die Stellung bleibt bis zur eigenen Lösung unverändert.
function studyMistake(s, u, choice) {
  const n = ++s.misses,
    t = (choice ? s.move : u).slice(2, 4);
  const x = u === 'pass' ? null : errExplain(s.g, u);
  s.err = x?.line || null;
  if (choice) {
    // Hinweise nur zum tatsächlich möglichen Gegenzug: Rückschlag, Matt oder keiner.
    const a = new Chess(s.g.fen());
    mvUci(a, s.move);
    const val = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 },
      rec = a
        .moves({ verbose: true })
        .filter(m => m.to === t)
        .sort((x, y) => val[x.piece] - val[y.piece])[0];
    const mate = a.moves({ verbose: true }).find(m => {
      const c = new Chess(a.fen());
      c.move(m.san);
      return c.in_checkmate();
    });
    const r = mate || rec;
    s.err = r ? [s.move, r.from + r.to + (r.promotion || '')] : null;
    if (STUDY_META[s.id]?.trade) return n === 1 ? T('why.count') : T('why.trade', { d: rec.from });
    if (mate) return n === 1 ? T('think.q5') : T('why.mate', { m: studyMove(mate.from + mate.to) });
    if (n === 1) return T('why.reply', { t });
    if (rec)
      return n === 2 && rec.piece === 'p' ? T('why.pawn', { t }) : T('err.cover.' + rec.piece, { d: rec.from, t });
    return T('err.free', { t });
  } else if (x) {
    return n === 1 ? T('why.attack', { t }) : x.text;
  } else if (!s.entry && s.plan.tips.length > 1) {
    // Die letzte Stufe (ziehende Figur) bleibt dem ausdrücklich angeforderten Tipp vorbehalten.
    return s.plan.tips[Math.min(n - 1, s.plan.tips.length - 2)];
  }
  return T('learn.wrong') + ' ' + mentorCue(studyCoach().id);
}
function studySuccess(s) {
  const m = studyMove(s.actual || s.move);
  if (s.alt) return m + ' · ' + T('err.altmate');
  if (s.goal === 'hold' && !STUDY_META[s.id]?.taboo && !s.help && s.g.get(s.reply.slice(0, 2))?.type === 'p')
    return T('learn.keep', { d: s.reply.slice(0, 2), t: s.move.slice(2, 4) });
  if (s.goal === 'hold')
    return (
      studyMove(s.move) + ' · ' + studyMove(s.reply) + ' · ' + T(STUDY_META[s.id]?.taboo ? 'learn.taboo' : 'learn.hold')
    );
  if (s.goal === 'take')
    return STUDY_META[s.id]?.trade
      ? m + ' · ' + studyMove(s.reply) + ' · ' + T('learn.trade')
      : m + ' · ' + T('learn.take');
  if (s.entry) return m + ' · ' + (s.goal === 'game' ? trRaw('Matt!') : T('learn.' + s.goal));
  if (s.goal === 'save' || s.goal === 'defend') {
    if (s.actual === s.move) return s.plan.sol;
    return T(s.goal === 'save' ? 'why.safe' : 'why.defend', { m });
  }
  if (s.goal === 'promote') return T('learn.sol.promote', { m });
  if (s.goal === 'mate') return s.plan.sol;
  if (s.goal === 'win2') return m + ' · ' + T('learn.won2');
  if (['mate2', 'mate3'].includes(s.goal)) return m + ' · ' + trRaw('Matt!');
  return m + ' · ' + T('learn.' + s.goal);
}
function studyCoach() {
  const id = exDef(STUDY.kind)?.by || (STUDY.kind === 'hoe1' ? 'fridolin' : null);
  return id ? exCo(id) : coach();
}
function studyCard() {
  const s = STUDY,
    choice = ['take', 'hold'].includes(s.goal),
    extra = s.phase === 'extra',
    plan = s.plan;
  // Ab zwei Spalten stehen Mentor, Frage, Hilfe, Aktion und Rückmeldung rechts als eine Gruppe.
  let co = $('studyco');
  if (!co) {
    co = document.createElement('div');
    co.id = 'studyco';
    co.className = 'studyCo';
    $('olabel').parentElement.insertBefore(co, $('olabel').parentElement.firstChild);
  }
  {
    const c = studyCoach();
    co.innerHTML = `<span class="studyAv" aria-hidden="true"></span><b>${esc(c.n)}</b>`;
    hjAvEl(co.firstChild, c.id);
    const mood =
      s.shown || (s.tip && !s.done)
        ? 'nachdenklich'
        : s.done
          ? s.help
            ? 'stolz'
            : 'begeistert'
          : s.help
            ? 'besorgt'
            : '';
    if (mood)
      co.firstChild.style.backgroundImage =
        'url(' + HJ_IMG + 'p-' + c.id + '-' + mood + '.jpg),' + co.firstChild.style.backgroundImage;
  }
  if (s.goal === 'open') {
    $('oprogtx').textContent = s.i + 1 + ' / ' + s.ids.length;
    $('otrack').replaceChildren();
    $('onum').textContent = '';
    $('oside').textContent = trRaw(flip ? 'Schwarz' : 'Weiß');
    return openCard(s);
  }
  const exam = exDef(s.kind),
    practice = exam && (s.help || s.res.some(r => r.help));
  $('otitle').textContent = exam
    ? T(practice ? 'exam.practice' : 'exam.title')
    : s.entry
      ? T('learn.' + s.kind)
      : s.kind === 'hoe1'
        ? T('learn.examples')
        : s.kind === 'review'
          ? T('train.repeat')
          : T('learn.title');
  $('oprogtx').textContent = (extra ? T('learn.extra') + ' · ' : '') + (s.i + 1) + ' / ' + s.ids.length;
  $('otrack').replaceChildren();
  $('onum').textContent = '';
  $('olabel').textContent = s.done
    ? s.shown
      ? T('learn.shown')
      : s.help
        ? trRaw('Gelöst – mit Hilfe.')
        : T('learn.clean')
    : T(choice ? (STUDY_META[s.id]?.trade ? 'learn.ask.trade' : 'learn.ask') : STUDY_LABEL[s.id] || 'learn.' + s.goal);
  $('oside').textContent = trRaw(flip ? 'Schwarz' : 'Weiß');
  const ot = $('otext');
  if (s.follow) return studyPreview(s);
  if (s.shown) ot.textContent = plan.sol;
  else if (s.done) {
    ot.textContent = studySuccess(s);
    if (s.returned && !s.newTransfer) {
      const note = document.createElement('p');
      note.className = 'hint';
      note.textContent = T('path.return');
      ot.append(note);
    }
    if (s.newTransfer) {
      const proof = document.createElement('p');
      proof.className = 'hint';
      proof.textContent = T('skill.' + s.goal) + ' · ' + T('mentor.transfer');
      ot.append(proof);
    }
  } else if (s.note) {
    ot.textContent = s.note;
    if (s.err) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn studyFollow';
      b.textContent = T('err.follow');
      b.onclick = studyFollow;
      const p = document.createElement('p');
      p.append(b);
      ot.append(p);
    }
  } else {
    ot.innerHTML = thinkHTML(s.g, studyCoach().id);
    const u = document.createElement('small');
    if (!exam) {
      u.textContent = T('learn.unrated');
      ot.append(u);
    }
  }
  if (exam) {
    const info = document.createElement('p');
    info.className = 'hint';
    info.textContent = T(practice ? 'exam.again' : 'exam.rule');
    if (practice || !s.done) ot.append(info);
  }
  if (s.done && s.kind === 'retry' && s.again != null) {
    const p = document.createElement('p');
    p.className = 'hint';
    p.id = 'againNext';
    p.textContent = s.again ? T(s.again === 1 ? 'again.tomorrow' : 'again.next', { n: s.again }) : T('again.done');
    ot.append(p);
  }
  if (s.done && !exam) lpReport(ot, s.reportFen, s.actual || s.move);
  if (s.done && s.shown && !s.entry) {
    const p = document.createElement('p');
    p.className = 'hint';
    p.textContent = T('skill.round');
    ot.append(p);
    extRow('', T('skill.retry'), 'b');
    $('prepa').classList.add('hide');
    return;
  }
  const offer = studyOffer();
  if (offer) {
    const q = document.createElement('p');
    q.className = 'studyOffer';
    q.textContent = T('learn.extra.' + offer);
    $('otext').append(q);
  }
  const last = s.i + 1 === s.ids.length;
  if (!s.done) {
    {
      extRow(trRaw('Tipp'), T('learn.showsol'), 'none');
      $('prepa').classList.toggle('hide', s.tip >= plan.tips.length);
      $('prepb').classList.toggle('hide', !s.tip);
    }
  } else if (offer) {
    extRow(T('learn.extra.go'), trainingEnd().t, 'a');
  } else {
    extRow(
      '',
      last
        ? exDef(s.kind)
          ? s.retry
            ? T('learn.test')
            : exCo(s.kind).n
          : s.kind === 'hoe1'
            ? trRaw('Reise')
            : s.kind === 'retry' && studyAgainDue().length && !trainingOn()
              ? T('train.next')
              : trainingEnd().t
        : T('train.next'),
      'b',
    );
    $('prepa').classList.add('hide');
  }
  $('prepa').disabled = $('prepb').disabled = false;
}
// Nach der Grundrunde: Farbe der angebotenen Vergleichsstellung, sonst ''.
function studyOffer() {
  const s = STUDY;
  if (!s.done || s.phase !== 'base' || s.i + 1 !== s.base.length || !s.extra.length) return '';
  return STUDY_BANK[s.extra[0]][0].split(' ')[1];
}
function studyTap(n) {
  if (STUDY.done || STUDY.follow) return;
  const pick = extSel(n);
  if (pick) studyAnswer(pick.u);
}
function studyTip() {
  const s = STUDY,
    plan = s.plan;
  if (s.done || s.follow || s.tip >= plan.tips.length) return;
  // Der erste Tipp beendet den selbstständigen Versuch. Kein Brettzug, keine Wertung.
  s.help = true;
  if (!s.entry) thinkOn();
  // Eine bereits sichtbare Leitfrage nicht unmittelbar als Tipp wiederholen.
  while (s.tip + 1 < plan.tips.length && s.note === plan.tips[s.tip]) s.tip++;
  s.err = null;
  s.note = plan.tips[s.tip++];
  hintSq = s.tip === plan.tips.length ? s.move.slice(0, 2) : null;
  draw();
}
function studyShow() {
  const s = STUDY;
  if (s.done) return;
  s.help = s.shown = true;
  s.actual = s.move;
  hintSq = null;
  sel = null;
  if (s.goal === 'hold') {
    const m = s.g.moves({ verbose: true }).find(x => studyOk(x.from + x.to));
    if (m) {
      s.actual = m.from + m.to;
      mvUci(s.g, s.actual);
    }
  } else for (const u of s.line ? s.line.slice(s.step) : [s.move]) mvUci(s.g, u);
  studyFinish();
}
function studyAnswer(u) {
  const s = STUDY;
  if (s.goal === 'open') return openAnswer(u);
  if (s.done) return;
  sel = null;
  const choice = ['take', 'hold'].includes(s.goal);
  if (s.goal === 'take' && u !== 'pass' && u !== s.move) {
    const t = s.g.get(s.move.slice(2, 4))?.type;
    s.err = null;
    s.note = T(t === 'b' ? 'learn.decide.b' : t === 'q' ? 'learn.decide.q' : 'learn.decide.n');
    draw();
    return;
  }
  s.tried = true;
  s.err = null;
  const final = !s.line || s.step + 1 >= s.line.length,
    ok = final ? studyOk(u) : u === s.move;
  if (!ok) {
    // Erst die übersehene Wirkung benennen, dann einen neuen Versuch zulassen.
    if (!s.help && !s.entry) {
      thinkCount(false);
      hjSave();
    }
    s.help = true;
    hintSq = null;
    s.note = studyMistake(s, u, choice);
    if (u !== 'pass') boardNo($('board'), u.slice(2, 4));
    draw();
    return;
  }
  hintSq = null;
  s.actual = u;
  if (u !== 'pass') {
    mvUci(s.g, u);
    s.alt = s.goal === 'mate' && u !== s.move;
  }
  if (u !== 'pass') boardYes($('board'), u.slice(2, 4), !final ? '' : s.help ? 'done' : 'star');
  if (!final) {
    mvUci(s.g, s.line[s.step + 1]);
    s.step += 2;
    s.move = s.line[s.step];
    s.actual = null;
    s.tip = 0;
    s.misses = 0;
    s.note = '';
    s.plan = studyPlan();
    draw();
    return;
  }
  studyFinish();
}
// Zielprüfung der letzten Entscheidung. Alle erlaubten Antworten zählen, nicht nur der Musterzug.
function studyOk(u) {
  const s = STUDY;
  if (s.goal === 'hold') {
    if (u === 'pass') return true; // gespeicherte Altversuche
    if (u === s.move) return false;
    const g = new Chess(s.g.fen()),
      m = mvUci(g, u);
    return (
      !!m &&
      m.from === s.move.slice(0, 2) &&
      !g.moves({ verbose: true }).some(x => x.to === m.to || x.san.endsWith('#'))
    );
  }
  if (u === 'pass') return false;
  const a = new Chess(s.g.fen()),
    m = mvUci(a, u);
  if (!m) return false;
  if (['mate', 'mate2', 'mate3'].includes(s.goal)) return a.in_checkmate();
  if (s.goal === 'save') return m.from === s.move.slice(0, 2) && !a.moves({ verbose: true }).some(x => x.to === m.to);
  if (s.goal === 'defend') {
    // Geprüfte Alternativen dieser beiden Stellungen. Dg5 und Dh4 verlieren die Dame.
    const allowed = {
      defend: ['g7g6', 'd8e7', 'd8f6', 'g8h6', 'd7d5', 'e8e7'],
      defend2: ['f7f5', 'f7f6', 'g7g5', 'g7g6', 'g8f8', 'h7h5', 'h7h6'],
    };
    return !!allowed[s.id]?.includes(u) && !a.moves().some(x => x.endsWith('#'));
  }
  return u === s.move;
}
function studyPreview(s) {
  const moves = s.g.history({ verbose: true }),
    last = moves[moves.length - 1],
    prev = moves[moves.length - 2];
  $('otitle').textContent = T('follow.title');
  $('oside').textContent = '';
  $('olabel').textContent = s.g.in_checkmate()
    ? T('open.good.mate', { m: studyMove(s.err[s.err.length - 1]) })
    : last?.captured && prev?.to === last.to
      ? T('follow.capture', { sq: last.to })
      : s.note || T('learn.shown');
  $('otext').textContent = s.err.map(studyMove).join(' · ');
  extRow('', T('err.back'), 'b');
  $('prepa').classList.add('hide');
  $('prepa').disabled = $('prepb').disabled = false;
}
function studyFollow() {
  // Nur legale Züge aus der Bibliothek, keine Wertung. Danach zurück zur Ausgangsstellung.
  const s = STUDY,
    g = new Chess(s.g.fen());
  if (!s.err || !s.err.every(u => mvUci(g, u))) return;
  s.g0 = s.g;
  s.g = g;
  s.follow = true;
  sel = null;
  draw();
}
function studyFinish() {
  const s = STUDY;
  if (s.done) return;
  s.done = true;
  hintSq = null;
  if (s.goal === 'open' && s.kind === 'chain') {
    chainDone(s);
    draw();
    return;
  }
  if (s.goal === 'open') {
    const log = (HJ.s.study ||= {}),
      r = ((log.mixed ||= {})[s.id] ||= {}),
      today = hjToday();
    // Späterer Erfolg getrennt von der ersten Entscheidung; ohne Hilfe nur, wenn auch kein Fehlversuch vorlag.
    r.solved = today;
    if (!s.help && !s.wrong) r.solo = today;
    s.res[s.i] = { id: s.id, help: s.help || s.wrong, shown: false, tried: true };
    if (s.i + 1 === s.base.length) studyRound(log, today);
    hjSave();
    draw();
    return;
  }
  // Eine Vorführung beendet nur die Anzeige. Erst die eigene richtige Antwort schließt ab.
  if (s.shown) {
    draw();
    return;
  }
  try {
    if (!s.entry && !s.help) thinkCount(true, s.goal, s.position);
  } catch (e) {
    stErr(e);
  }
  if (s.entry) {
    if (s.kind === 'retry') s.again = studyAgainDone(s.entry.id, !s.help && !s.wrong && !s.misses);
    draw();
    return;
  }
  const log = (HJ.s.study ||= {}),
    today = hjToday();
  if (s.help && s.tried && STUDY_MIRROR[s.id] && s.phase === 'base')
    (log.review ||= {})[s.goal] = { id: s.id, day: today };
  if (!s.tried) {
    hjSave();
    draw();
    return;
  }
  if (s.phase === 'extra') {
    (log.extra ||= {})[s.id] ||= today;
    hjSave();
    draw();
    return;
  }
  const practised = (log.practised ||= {});
  practised[s.goal] = today;
  if (s.phase === 'base') studySchedule(s, log, today);
  s.res[s.i] = { id: s.id, help: s.help, shown: s.shown, tried: s.tried };
  if (!s.help) {
    const first = (log.clean ||= {});
    if (
      s.firstView &&
      log.seen?.[s.position] === today &&
      Object.keys(first).some(k => STUDY_BANK[k]?.[2] === s.goal && studyPosition(k) !== s.position && first[k] < today)
    ) {
      const repeated = (log.repeated ||= {}),
        transfer = (log.transfer ||= {});
      s.newTransfer = !transfer[s.goal] && STUDY_GOALS.includes(s.goal);
      repeated[s.goal] = today;
      transfer[s.goal] = today;
    }
    first[s.id] ||= today;
    if (
      log.review?.[s.goal] &&
      (s.kind === 'review' || log.review[s.goal].id === s.id || (s.firstView && log.review[s.goal].day < today))
    )
      delete log.review[s.goal];
  } else if (['intro', 'later'].includes(s.kind)) {
    const other = STUDY_MIRROR[s.id];
    if (other && !s.base.includes(other) && !s.extra.includes(other)) s.extra.push(other);
  }
  if (s.i + 1 === s.base.length) studyRound(log, today);
  hjSave();
  draw();
}
// Abschluss der Grundrunde: Prüfungsregel, Reiseschritt und genau eine Übung pro Runde und Tag.
function studyRound(log, today) {
  const s = STUDY,
    active = s.base.every((_, i) => s.res[i]?.tried),
    solo = active && s.res.every(r => !r.help);
  if (exDef(s.kind)) {
    s.retry = !solo;
    if (solo && exReady(s.kind)) {
      exState()[s.kind] = 'ok';
      hjToast(exCo(s.kind).n + ' · ' + T('learn.clean'));
    }
  } else if (!active) return;
  else if (s.kind === 'hoe1') {
    const a = hjActive();
    if (a?.k === 'hoe1') {
      log.examples = today;
      hjDone(a, 20);
    }
  } else if (s.kind !== 'review') log[s.kind] ||= today;
  if (!active) return;
  if (s.kind === 'review') {
    // Ein selbst bearbeiteter Wiedereinstieg beendet die Pause, ohne eine
    // ganze Lernrunde oder eine Prüfung gutzuschreiben.
    if (s.fromReminder && log.reminderDay !== today) {
      log.reminderDay = today;
      trainingRecord();
      hjTick();
      s.returned = true;
    }
    return;
  }
  const unit = (log.unit ||= {});
  if (unit[s.kind] === today) return;
  unit[s.kind] = today;
  trainingRecord();
  hjTick();
  tdEvent('study', { set: s.kind });
}
function studyA() {
  const s = STUDY;
  if (s.follow) return;
  if (!s.done) return s.goal === 'open' ? openHelp() : studyTip();
  if (studyOffer()) {
    s.phase = 'extra';
    s.ids = s.extra;
    s.i = 0;
    return studyLoad();
  }
}
function studyNext() {
  const s = STUDY;
  if (s.follow) {
    s.g = s.g0;
    s.g0 = null;
    s.follow = false;
    draw();
    return;
  }
  if (!s.done) return s.goal === 'open' ? undefined : studyShow();
  if (s.shown && !s.entry) {
    studyLoad();
    s.help = true;
    draw();
    return;
  }
  if (s.kind === 'chain') return chainEnd(s).go();
  if (studyOffer()) return trainingEnd().go();
  if (s.i + 1 < s.ids.length) {
    s.i++;
    return studyLoad();
  }
  if (exDef(s.kind)) {
    if (s.retry) return studyStart(s.kind);
    goTab('train');
    return openCoaches();
  }
  if (s.kind === 'hoe1') return goTab('held');
  if (s.kind === 'retry' && studyAgainDue().length && !trainingOn()) return studyAgainStart();
  trainingEnd().go();
}
function studySet() {
  // Fällige Motive zuerst, sonst eine freiwillige Runde. Die Tageszahl entscheidet nichts mehr.
  const log = HJ.s.study;
  if (!log?.intro) return 'intro';
  return studyDue().length ? 'due' : 'free';
}

// Ein konkreter Spielzug, keine Aussage über die allgemeine Spielstärke.
function studyGame(g, my) {
  const log = HJ.s.study;
  if (!log || !Object.keys(log.clean || {}).some(k => STUDY_BANK[k]?.[2] === 'mate') || !g.in_checkmate()) return;
  const moves = g.history({ verbose: true }),
    last = moves.pop();
  if (last?.color !== my || last.piece !== 'q') return;
  const copy = new Chess(g.header().FEN || START_FEN);
  for (const m of moves) if (!copy.move(m)) return;
  const fen = copy.fen();
  if (copy.move(last) && copy.fen() === g.fen()) log.game = { fen, line: [last.from + last.to], day: hjToday() };
}
/* Misslungene oder nur mit Hilfe gelöste Taktikaufgaben kommen nach 1, 3 und 7 Tagen wieder, ohne Wertung (HJ.s.study.again).
   Dreimal allein gelöst: erledigt. Mit Hilfe: am nächsten Tag von vorn. Früher gab es nur einen Platz (study.retry), er zieht mit ein. */
const AGAIN_DAYS = [1, 3, 7],
  AGAIN_MAX = 40;
function studyAgain() {
  const log = (HJ.s.study ||= {}),
    old = log.retry,
    Q = (log.again ||= {});
  if (old) {
    if (old.id && !Q[old.id]) Q[old.id] = { id: old.id, fen: old.fen, line: old.line, s: 0, next: hjToday() };
    delete log.retry;
  }
  return Q;
}
const studyAgainDue = () =>
  Object.values(studyAgain())
    .filter(x => x?.fen && Array.isArray(x.line) && x.next <= hjToday())
    .sort((a, b) => a.next.localeCompare(b.next));
function studyAgainStart() {
  const x = studyAgainDue()[0];
  if (x) studyStart('retry', x);
}
function studyAgainDone(id, clean) {
  const Q = studyAgain(),
    x = Q[id];
  if (!x) return null;
  x.s = clean ? x.s + 1 : 0;
  const days = AGAIN_DAYS[x.s] || 0;
  if (days) x.next = hjToday(-days);
  else delete Q[id];
  tdEvent('again', { puzzle: id, ok: clean });
  hjSave();
  return days;
}
function studyRemember(p) {
  if (!p.id || !p.moves || !p.fen || p.moves.length > 1024) return;
  const g = new Chess(p.fen),
    line = p.moves.trim().split(/\s+/);
  if (!mvUci(g, line.shift()) || !line.length || line.length % 2 !== 1) return;
  const fen = g.fen();
  if (!line.every(u => mvUci(g, u))) return;
  const Q = studyAgain(),
    all = Object.keys(Q);
  // Voll: Die am längsten gemerkte macht Platz.
  if (!Q[p.id] && all.length >= AGAIN_MAX) delete Q[all[0]];
  Q[p.id] = { id: p.id, fen, line, s: 0, next: hjToday(-AGAIN_DAYS[0]) };
}
function studyPosition(id) {
  return STUDY_BANK[id]?.[0] + ' - -';
}
function studySeen(log, pos) {
  if (log.seen?.[pos]) return true;
  // Ältere Spielstände kennen nur abgeschlossene Serien und einzelne Ergebnisse.
  return Object.keys(STUDY_BANK).some(
    id =>
      studyPosition(id) === pos &&
      (log.clean?.[id] ||
        log.extra?.[id] ||
        (log.intro && STUDY_SET.intro.includes(id)) ||
        (log.later && STUDY_SET.later.includes(id))),
  );
}
function studyFresh(id) {
  const log = HJ.s.study || {},
    goal = STUDY_BANK[id][2];
  const side = STUDY_BANK[id][0].slice(-1);
  const pool = Object.keys(STUDY_MIRROR).filter(
    k => STUDY_BANK[k][2] === goal && STUDY_BANK[k][0].endsWith(side) && studyLevel(k) <= 2,
  );
  if (!studySeen(log, studyPosition(id))) return id;
  return (
    pool.find(k => !studySeen(log, studyPosition(k))) ||
    pool.sort((a, b) => (log.last?.[a] || '').localeCompare(log.last?.[b] || ''))[0] ||
    id
  );
}
function studyExtras(extras) {
  for (const [goal, r] of Object.entries(HJ.s.study?.review || {})) {
    if (!STUDY_MIRROR[r.id]) continue;
    const next = studyFresh(STUDY_MIRROR[r.id]);
    const id = r.day < hjToday() && !studySeen(HJ.s.study, studyPosition(next)) ? next : r.id;
    extras.push({
      id: 'study-' + goal,
      art: biPuzzle(null, BI_GOAL[goal] || { ic: 'target' }),
      t: T('skill.' + goal),
      why: T('reason.due.help', { goal: T('skill.' + goal) }),
      r: T('tr.last', { d: trDay(r.day) }),
      go: () => studyStart('review', null, id),
    });
  }
  const again = studyAgainDue();
  if (again.length)
    extras.push({
      id: 'study-retry',
      why: T('again.why'),
      art: trFen(again[0].fen),
      t: T('learn.retry'),
      r: T(again.length === 1 ? 'again.due1' : 'again.due', { n: again.length }),
      hot: true,
      go: studyAgainStart,
    });
  for (const kind of ['game']) {
    const entry = HJ.s.study?.[kind];
    if (!entry) continue;
    extras.push({
      id: 'study-' + kind,
      art: trFen(entry.fen),
      t: T('learn.' + kind),
      r: entry.day ? T('tr.last', { d: trDay(entry.day) }) : '',
      go: () => studyStart(kind, entry),
    });
  }
}

// Die Mentorzeile gehört nur zur Lernprobe.
{
  const e0 = extEnter;
  extEnter = function (m) {
    const r = e0.apply(this, arguments);
    if (m !== 'study') $('studyco')?.remove();
    return r;
  };
}

// Profilaussagen bleiben auf die drei tatsächlich geprüften Motive beschränkt.
// Je Aussage: Nachweis (ohne Hilfe, neue Stellung), Stichprobe (Zahl der Stellungen) und Zeitraum.
function studyProfile(grouped = false) {
  const log = HJ.s?.study;
  if (!log) return grouped ? { solo: '', practice: '' } : '';
  const rows = [],
    practice = [],
    day = d => {
      try {
        return chainDay(d);
      } catch (e) {
        return d;
      }
    };
  for (const goal of ['take', 'hold', 'mate']) {
    const ids = Object.keys(log.clean || {}).filter(k => STUDY_BANK[k]?.[2] === goal);
    if (!ids.length && !log.practised?.[goal]) continue;
    const label = log.transfer?.[goal] ? 'skill.transfer' : ids.length ? 'learn.clean' : 'skill.practice';
    const days = ids.map(k => log.clean[k]).sort(),
      n = new Set(ids.map(studyPosition)).size;
    const proof = ids.length
      ? T('prof.proof', { n, a: day(days[0]), b: day(days[days.length - 1]) })
      : T('prof.practised', { d: day(log.practised[goal]) });
    const solid = n >= 3 && new Set(days).size >= 2;
    const group = ids.length ? rows : practice;
    group.push(
      `<li data-goal="${goal}"><b>${esc(T('skill.' + goal))}</b> · ${esc(T(label))}${solid ? ' · ' + esc(T('prof.solid')) : ''}<small>${esc(proof)}</small></li>`,
    );
  }
  const solo = Object.values(log.mixed || {})
    .filter(r => r.solo)
    .map(r => r.solo)
    .sort();
  if (solo.length)
    rows.push(
      `<li data-goal="open"><b>${esc(T('open.tile'))}</b> · ${esc(T('learn.clean'))}<small>${esc(T('prof.proof', { n: solo.length, a: day(solo[0]), b: day(solo[solo.length - 1]) }))}</small></li>`,
    );
  if (log.game)
    rows.push(
      `<li data-goal="game"><b>${esc(T('skill.used'))}</b><small>${esc(T('prof.game', { d: day(log.game.day) }))}</small><button class="btn" type="button" id="studyGameReplay">${esc(T('learn.game'))}</button></li>`,
    );
  const list = items => (items.length ? `<ul class="tvSkillList">${items.join('')}</ul>` : '');
  const groups = { solo: list(rows), practice: list(practice) };
  return grouped ? groups : groups.solo + groups.practice;
}
