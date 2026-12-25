/* ================= Weekly Mission, Errungenschaften ================= */
const WM_T = {
  hang: {
    ico: '🛡️',
    col: [ART.amber60b, ART.amber33],
    de: [
      'Figurenretter',
      'Rette {n}-mal eine angegriffene Figur.',
      'Letzte Woche hast du {c}-mal eine Figur hängen lassen.',
      'Typisch um {e}: Figuren bleiben ungedeckt stehen.',
    ],
    en: [
      'Piece Saver',
      'Save an attacked piece {n} times.',
      'Last week you left a piece hanging {c} times.',
      'Typical around {e}: pieces are left undefended.',
    ],
  },
  mated: {
    ico: '🏰',
    col: [ART.sky62, ART.sky29],
    de: [
      'Königswächter',
      'Wehre {n}-mal eine Mattdrohung ab.',
      'Letzte Woche hast du {c}-mal eine Mattdrohung übersehen.',
      'Typisch um {e}: Mattdrohungen werden übersehen.',
    ],
    en: [
      'King’s Guard',
      'Parry a mate threat {n} times.',
      'Last week you missed a mate threat {c} times.',
      'Typical around {e}: mate threats are missed.',
    ],
  },
  mate: {
    ico: '👑',
    col: [ART.amber55b, ART.amber27b],
    de: [
      'Mattjäger',
      'Setze {n}-mal matt.',
      'Letzte Woche hast du {c}-mal ein Matt verpasst.',
      'Typisch um {e}: Mattchancen werden nicht genutzt.',
    ],
    en: [
      'Mate Hunter',
      'Deliver mate {n} times.',
      'Last week you missed a mate {c} times.',
      'Typical around {e}: mating chances are missed.',
    ],
  },
  other: {
    ico: '⚔️',
    col: [ART.red59, ART.red28],
    de: [
      'Taktiker',
      'Schlage {n}-mal eine ungedeckte Figur.',
      'Letzte Woche hast du {c}-mal eine taktische Chance übersehen.',
      'Typisch um {e}: Geschenkte Figuren werden nicht genommen.',
    ],
    en: [
      'Tactician',
      'Win an undefended piece {n} times.',
      'Last week you missed a tactical chance {c} times.',
      'Typical around {e}: free pieces are not taken.',
    ],
  },
  dev: {
    ico: '🐎',
    col: [ART.amber56, ART.amber25],
    de: [
      'Entwickler',
      'Entwickle in {n} Partien bis zum 10. Zug mindestens drei Leichtfiguren.',
      'Letzte Woche kamen deine Figuren zu langsam ins Spiel.',
      'Typisch um {e}: Figuren bleiben zu lange zu Hause.',
    ],
    en: [
      'Developer',
      'In {n} games, develop at least three minor pieces by move 10.',
      'Last week your pieces came out too slowly.',
      'Typical around {e}: pieces stay home too long.',
    ],
  },
  castle: {
    ico: '🏯',
    col: [ART.blue66, ART.blue30],
    de: [
      'Burgherr',
      'Rochiere in {n} Partien spätestens im 12. Zug.',
      'Letzte Woche stand dein König zu lange in der Mitte.',
      'Typisch um {e}: Der König bleibt in der Mitte stehen.',
    ],
    en: [
      'Castle Lord',
      'Castle by move 12 in {n} games.',
      'Last week your king stayed in the centre too long.',
      'Typical around {e}: the king stays in the centre.',
    ],
  },
  fork: {
    ico: '🍴',
    col: [ART.teal57, ART.sky24],
    de: [
      'Gabelmeister',
      'Greife {n}-mal mit einem Zug zwei wertvolle Figuren gleichzeitig an.',
      'Letzte Woche hast du {c}-mal eine Doppeldrohung verpasst.',
      'Typisch um {e}: Doppelangriffe werden übersehen.',
    ],
    en: [
      'Fork Master',
      'Attack two valuable pieces with one move {n} times.',
      'Last week you missed a double attack {c} times.',
      'Typical around {e}: double attacks are overlooked.',
    ],
  },
  endg: {
    ico: '♚',
    col: [ART.sky62b, ART.sky29b],
    de: [
      'Endspiel-Profi',
      'Spiele {n} Endspiele zu Ende – in Partien oder im Endspiel-Training.',
      'Letzte Woche gingen Partien im Endspiel verloren.',
      'Typisch um {e}: Gute Stellungen werden im Endspiel verschenkt.',
    ],
    en: [
      'Endgame Pro',
      'Play {n} endgames to the end – in games or endgame training.',
      'Last week games slipped away in the endgame.',
      'Typical around {e}: good positions are thrown away in the endgame.',
    ],
  },
  clean: {
    ico: '✨',
    col: [ART.gold57, ART.gold24],
    de: [
      'Saubermann',
      'Spiele {n} Partien ohne eine Figur hängen zu lassen.',
      'Letzte Woche hast du {c}-mal eine Figur eingestellt.',
      'Typisch um {e}: Eine einzige eingestellte Figur entscheidet die Partie.',
    ],
    en: [
      'Clean Sheet',
      'Play {n} games without leaving a piece hanging.',
      'Last week you dropped a piece {c} times.',
      'Typical around {e}: a single dropped piece decides the game.',
    ],
  },
  play: {
    ico: '♟️',
    col: [ART.leaf61, ART.leaf29],
    de: [
      'Spieler',
      'Spiele {n} Partien zu Ende.',
      'Letzte Woche gab es kaum analysierte Partien – diese Woche wird gespielt.',
    ],
    en: ['Player', 'Finish {n} games.', 'Hardly any analysed games last week – this week is for playing.'],
  },
};
const wmL = (t, i) => (WM_T[t] || WM_T.play)[HJ_DE() ? 'de' : 'en'][i] || '';
/* Elo-Stufen mit typischen Fehlern */
const WM_BAND = [
  { max: 1000, t: ['hang', 'dev', 'castle', 'mated'] },
  { max: 1400, t: ['other', 'castle', 'fork', 'mate'] },
  { max: 1800, t: ['fork', 'clean', 'endg', 'other'] },
  { max: 9999, t: ['clean', 'endg', 'fork', 'mated'] },
];
function wmElo() {
  let e = 0;
  try {
    e = Math.max((HJ.s.eloN || 0) >= 3 ? HJ.s.elo || 0 : 0, hjRating() || 0);
  } catch (x) {}
  return e || (HJ.s && HJ.s.elo) || 800;
}
function wmBand() {
  const e = wmElo(),
    i = WM_BAND.findIndex(b => e < b.max);
  return Object.assign({ i, e }, WM_BAND[i]);
}
function wmWhy(M) {
  return M.c
    ? wmL(M.type, 2).replace('{c}', M.c)
    : (wmL(M.type, 3) || wmL(M.type, 2)).replace('{e}', Math.round(wmBand().e / 100) * 100).replace('{c}', M.c);
}
function wmWeek(ts) {
  const d = new Date(ts || Date.now());
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const w1 = new Date(d.getFullYear(), 0, 4);
  return { y: d.getFullYear(), w: 1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7) };
}
function wmKey(ts) {
  const k = wmWeek(ts);
  return k.y + '-W' + String(k.w).padStart(2, '0');
}
function wmStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}
/* Mission der Woche aus den Fehlern der letzten 7 Tage (Stockfish-Analyse der Partien) */
function wmEnsure() {
  const wk = wmKey();
  let M = HJ.s.wm;
  if (M && M.wk == wk && !(M.type == 'play' && !M.p && !M.v)) return M;
  if (M && M.wk == wk) HJ.s.wm = null;
  const D = TV.data;
  if (!D || !D.games) {
    if (M && M.wk == wk) HJ.s.wm = M;
    return M && M.wk == wk ? M : null;
  }
  const since = Date.now() - 7 * HJ_DAY,
    mot = { hang: 0, mated: 0, mate: 0, other: 0 };
  let g = 0;
  D.games.forEach(x => {
    if (!x.summary || !x.summary.mot || !x.played_at || x.played_at * 1000 < since) return;
    g++;
    for (const k in mot) mot[k] += x.summary.mot[k] || 0;
  });
  let type = 'play',
    c = 0;
  const top = Object.entries(mot).sort((a, b) => b[1] - a[1])[0],
    band = wmBand(),
    wn = +wk.split('-W')[1];
  if (g >= 2 && top[1] >= 2) {
    type = top[0];
    c = top[1];
    if (type == 'hang' && band.i >= 2) type = 'clean';
  } else if (g >= 1 || HJ.s.eloN > 0 || hjRating()) {
    const L = band.t,
      prev = HJ.s.wmPrev || '';
    type = L[wn % L.length];
    if (type == prev) type = L[(wn + 1) % L.length];
  }
  HJ.s.wmPrev = type;
  const target =
    { play: 3, dev: 3, castle: 3, clean: 3, endg: 4, fork: 5 }[type] ||
    Math.max(5, Math.min(12, Math.round((c || 4) * 1.2)));
  HJ.s.wm = { wk, type, c, target, p: 0, start: wmStart(), seen: [], done: false, txt: '', v: 2 };
  hjSave();
  wmAi();
  return HJ.s.wm;
}
/* Mit KI: Text im Ton des Trainers (sonst feste Vorlage) */
async function wmAi() {
  const M = HJ.s.wm;
  if (!M || M.txt || typeof SAMPLE != 'function') return;
  try {
    const c = coach();
    const r = await SAMPLE(
      [
        {
          role: 'user',
          content: `Du bist der Schachtrainer „${c.n}“ (${c.d}). Formuliere in höchstens zwei kurzen Sätzen auf ${LANG == 'de' ? 'Deutsch' : AILN[LANG] || 'Englisch'} die Wochenmission für deinen Schüler: ${wmWhy(M)} Aufgabe: ${wmL(M.type, 1).replace('{n}', M.target)} Sprich ihn direkt an, in deinem Ton, ohne Anführungszeichen.`,
        },
      ],
      { cache: false, modelTier: 'default' },
    );
    const t = ((r && r.text) || '').replace(/\s+/g, ' ').trim().slice(0, 260);
    if (t && HJ.s.wm === M) {
      M.txt = t;
      hjSave();
      if (view === 'heute') tdListPaint();
    }
  } catch (e) {
    stErr(e);
  }
}
function wmAdd(n, src) {
  const M = HJ.s.wm;
  if (!M || M.wk != wmKey() || M.done || !n) return;
  M.p = Math.min(M.target, M.p + n);
  if (M.p >= M.target) {
    M.done = true;
    (HJ.s.badges = HJ.s.badges || []).unshift({ wk: M.wk, type: M.type, ts: Date.now() });
    HJ.s.xp += 100;
    setTimeout(
      () =>
        hjToast(
          (HJ_DE() ? 'Weekly Mission geschafft – Wappen „' : 'Weekly mission complete – crest “') +
            wmL(M.type, 0) +
            (HJ_DE() ? '“ – KW ' : '” – W') +
            +M.wk.split('-W')[1],
          100,
        ),
      800,
    );
  }
  hjSave();
  if (view === 'heute') tdListPaint();
}
/* Ereignisse in einer Partie zählen – ohne Engine, nur mit den Schachregeln */
const WM_V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function wmFlip(g) {
  const f = g.fen().split(' ');
  f[1] = f[1] == 'w' ? 'b' : 'w';
  f[3] = '-';
  const t = new Chess();
  return t.load(f.join(' ')) ? t : null;
}
function wmHang(t, victim) {
  let h = 0;
  const seen = new Set();
  for (const m of t.moves({ verbose: true })) {
    if (!m.captured || m.captured == 'k' || m.color == victim || seen.has(m.to)) continue;
    const cv = WM_V[m.captured],
      av = WM_V[m.piece];
    if (cv < 3) continue;
    let bad = cv > av;
    if (!bad) {
      t.move(m);
      bad = !t.moves({ verbose: true }).some(x => x.to == m.to);
      t.undo();
    }
    if (bad) {
      seen.add(m.to);
      h++;
    }
  }
  return h;
}
function wmMateIn1(t) {
  for (const m of t.moves({ verbose: true })) {
    t.move(m);
    const x = t.in_checkmate();
    t.undo();
    if (x) return true;
  }
  return false;
}
function wmScan(moves, my, type) {
  if (['dev', 'castle', 'endg', 'fork', 'clean'].includes(type)) return wmScan2(moves, my, type);
  const g = new Chess();
  let n = 0,
    ply = 0;
  for (const u of moves) {
    const mv = typeof u == 'string' ? { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' } : u;
    const mine = g.turn() == my;
    if (mine && type != 'play') {
      if (type == 'hang') {
        const f = wmFlip(g),
          b = f ? wmHang(f, my === 'w' ? 'w' : 'b') : 0;
        const r = g.move(mv);
        if (!r) break;
        ply++;
        if (b > 0 && wmHang(g, my) < b) n++;
        continue;
      }
      if (type == 'mated') {
        const f = wmFlip(g),
          th = f ? wmMateIn1(f) : false;
        const r = g.move(mv);
        if (!r) break;
        ply++;
        if (th && !g.in_checkmate() && !wmMateIn1(g)) n++;
        continue;
      }
      if (type == 'other') {
        const opp = my == 'w' ? 'b' : 'w',
          f = g.fen();
        const r = g.move(mv);
        if (!r) break;
        ply++;
        if (r.captured && WM_V[r.captured] >= 3) {
          const cv = WM_V[r.captured],
            av = WM_V[r.piece];
          if (cv > av || !g.moves({ verbose: true }).some(x => x.to == r.to)) n++;
        }
        void f;
        void opp;
        continue;
      }
      if (type == 'mate') {
        const r = g.move(mv);
        if (!r) break;
        ply++;
        if (g.in_checkmate()) n++;
        continue;
      }
    }
    if (!g.move(mv)) break;
    ply++;
  }
  if (type == 'play') return ply >= 10 ? 1 : 0;
  return n;
}
function wmScan2(moves, my, type) {
  const g = new Chess(),
    mv = [];
  for (const u of moves) {
    const m = typeof u == 'string' ? { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' } : u;
    const r = g.move(m);
    if (!r) break;
    mv.push(r);
  }
  const mine = mv.filter(r => r.color == my);
  if (type == 'castle') return mine.slice(0, 12).some(r => r.flags.includes('k') || r.flags.includes('q')) ? 1 : 0;
  if (type == 'dev') {
    const home = my == 'w' ? ['b1', 'g1', 'c1', 'f1'] : ['b8', 'g8', 'c8', 'f8'],
      out = new Set();
    mine.slice(0, 10).forEach(r => {
      if (home.includes(r.from) && 'nb'.includes(r.piece)) out.add(r.from);
    });
    return out.size >= 3 ? 1 : 0;
  }
  if (type == 'endg') {
    const t = new Chess();
    let k = 0;
    for (const r of mv) {
      t.move(r);
      const b = t
        .board()
        .flat()
        .filter(x => x && x.type != 'p' && x.type != 'k');
      const big = b.reduce((a, x) => a + WM_V[x.type], 0);
      if (big <= 14) k++;
    }
    return k >= 10 ? 1 : 0;
  }
  if (type == 'fork') {
    const t = new Chess();
    let n = 0;
    for (const r of mv) {
      t.move(r);
      if (r.color != my) continue;
      const f = wmFlip(t);
      if (!f) continue;
      const tg = new Set();
      f.moves({ verbose: true }).forEach(x => {
        if (x.from == r.to && x.captured && (WM_V[x.captured] >= 3 || x.captured == 'k')) tg.add(x.to);
      });
      if (t.in_check() && tg.size >= 1) tg.add('K');
      if (tg.size >= 2) n++;
    }
    return n;
  }
  if (type == 'clean') {
    if (mv.length < 20) return 0;
    const t = new Chess();
    for (const r of mv) {
      const before = r.color == my ? wmHang(wmFlip(t) || t, my) : 0;
      t.move(r);
      if (r.color == my && wmHang(t, my) > before) return 0;
    }
    return 1;
  }
  return 0;
}
/* Ende einer Partie gegen einen Bot: Mission und Gegner-Statistik */
function wmGameEnd() {
  try {
    if (view != 'spiel' || !game) return;
    const h = game.history({ verbose: true });
    if (h.length < 4 || game.__oppStats) return;
    const M = wmEnsure();
    if (M) wmAdd(wmScan(h, side, M.type), 'game');
    const c = curChar();
    let res = PG.over && PG.over.res;
    if (!res) res = game.in_checkmate() ? (game.turn() == 'w' ? '0-1' : '1-0') : '1/2-1/2';
    const me = side == 'w' ? '1-0' : '0-1',
      O = (HJ.s.opp = HJ.s.opp || {}),
      o = O[c.id] || (O[c.id] = { w: 0, d: 0, l: 0, g: 0, acc: [], blun: 0, last: 0 });
    if (!hjEloRes()) return;
    recordEncounter(c, res === me, res === '1/2-1/2');
    o.acc ||= [];
    o.blun ||= 0;
    const s = CO.stats;
    if (coachOn() && s) {
      if (s.acc.length) o.acc = [...o.acc, Math.round(s.acc.reduce((a, b) => a + b, 0) / s.acc.length)].slice(-10);
      o.blun += s.blun || 0;
      o.cg = (o.cg || 0) + 1;
    }
    if (res == me) hjBest();
    hjSave();
  } catch (e) {
    stErr(e);
  }
}
/* Importierte Partien dieser Woche nachzählen */
async function wmScanImported() {
  const M = wmEnsure();
  if (!M || M.done || !TV.data || typeof api != 'function') return;
  const L = (TV.data.games || [])
    .filter(g => g.played_at && g.played_at * 1000 >= M.start && g.my_color && !M.seen.includes(g.id))
    .slice(0, 20);
  let n = 0;
  for (const g of L) {
    try {
      const d = await api('/api/games/' + g.id);
      M.seen.push(g.id);
      if (d && d.uci) n += wmScan(d.uci.split(' ').filter(Boolean), d.my_color || g.my_color, M.type);
    } catch (e) {
      stErr(e);
    }
  }
  if (L.length) {
    if (n) wmAdd(n, 'import');
    else hjSave();
  }
}
/* Puzzles zählen mit */
function wmPuzzle(own, t, themes) {
  const M = HJ.s.wm;
  if (!M || M.wk != wmKey()) return;
  if (own) {
    if (t == M.type) wmAdd(1, 'puzzle');
    return;
  }
  const th = String(themes || '').split(/[ ,]+/),
    map = {
      other: ['hangingPiece', 'trappedPiece', 'attraction', 'deflection'],
      fork: ['fork', 'doubleCheck'],
      mate: ['mateIn1', 'mateIn2', 'mateIn3', 'backRankMate'],
      mated: ['defensiveMove'],
      hang: ['defensiveMove'],
      clean: ['defensiveMove', 'hangingPiece'],
      endg: ['endgame', 'promotion'],
    };
  if (M.type == 'other' && !themes) wmAdd(1, 'puzzle');
  else if ((map[M.type] || []).some(x => th.includes(x))) wmAdd(1, 'puzzle');
}

/* ---------- Errungenschaften ---------- */
function hjBest() {
  const s = hjStreak();
  if (s > (HJ.s.bestStreak || 0)) HJ.s.bestStreak = s;
}
/* Taktik-Motive: lokal gezählt (ohne Hilfe gelöst) + Auswertung vom Server */
const HJ_MOT = [
  ['fork', 10, '🍴', ['Gabeln', 'forks'], 'Gabelmeister', 'Fork master'],
  ['pin', 10, '📌', ['Fesselungen', 'pins'], 'Fesselkünstler', 'Pin artist'],
  ['skewer', 10, '🗡️', ['Spieße', 'skewers'], 'Spießgeselle', 'Skewer expert'],
  ['discoveredAttack', 10, '💥', ['Abzüge', 'discovered attacks'], 'Abzugs-Ass', 'Discovery ace'],
  ['defensiveMove', 10, '🛡️', ['Verteidigungen', 'defences'], 'Gut gedeckt', 'Well defended'],
  [
    'hangingPiece',
    15,
    '🎣',
    ['hängende Figuren geschnappt', 'hanging pieces grabbed'],
    'Figurenfänger',
    'Piece catcher',
  ],
  ['sacrifice', 10, '🎁', ['Opfer', 'sacrifices'], 'Opfergabe – schlag dich selbst', 'Sacrifice master'],
  ['mateIn1', 25, '♚', ['Matt in 1', 'mates in 1'], 'Mattsetzer', 'Mate finder'],
  ['mateIn2', 10, '⚔️', ['Matt in 2', 'mates in 2'], 'Mattkombinierer', 'Mate combiner'],
  ['backRankMate', 5, '🧱', ['Grundreihenmatts', 'back-rank mates'], 'Grundreihen-Wächter', 'Back-rank guard'],
  ['promotion', 5, '👸', ['Umwandlungen', 'promotions'], 'Bauer wird Dame', 'Pawn to queen'],
  ['doubleCheck', 3, '⚡', ['Doppelschachs', 'double checks'], 'Doppelschlag', 'Double strike'],
];
function hjThN(k) {
  const a = (HJ.s.th || {})[k] || 0;
  let b = 0;
  try {
    const t = TV.data && TV.data.tac && TV.data.tac.themes && TV.data.tac.themes[k];
    b = t ? t.ok || 0 : 0;
  } catch (e) {
    stErr(e);
  }
  return Math.max(a, b);
}
function hjTh(themes) {
  if (!themes) return;
  HJ.s.th = HJ.s.th || {};
  String(themes)
    .split(/[ ,]+/)
    .forEach(t => {
      if (HJ_MOT.some(m => m[0] == t)) HJ.s.th[t] = (HJ.s.th[t] || 0) + 1;
    });
  hjSave();
}
/* ================= Errungenschaften: mehrfach freischaltbar, mit Erklärung ================= */
function hjAcc(k, n) {
  const S = HJ.s;
  S.ac = S.ac || {};
  S.ac[k] = (S.ac[k] || 0) + (n || 1);
  hjSave();
  clearTimeout(HJ.achT);
  HJ.achT = setTimeout(hjAchCheck, 600);
}
function hjAcN(k) {
  return (HJ.s.ac || {})[k] || 0;
}
// Mission und Elo melden dieselbe Partie. Den Ausgang genau einmal speichern.
function recordEncounter(c, won, draw) {
  if (game.__oppStats) return;
  game.__oppStats = true;
  const o = ((HJ.s.opp ||= {})[c.id] ||= {}),
    now = Date.now();
  const key = won ? 'w' : draw ? 'd' : 'l';
  if (won && !o.w) o.firstWin = now;
  if (draw && !o.d && !o.w && o.l >= 2) o.firstStand = now;
  o[key] = (Number(o[key]) || 0) + 1;
  o.g = (o.g || 0) + 1;
  o.last = now;
}
function hjGameAch(won, draw, c, R) {
  const hv = game.history({ verbose: true }),
    my = hv.filter(m => m.color == side),
    pl = hv.length;
  recordEncounter(c, won, draw);
  hjAcc(won ? 'win' : draw ? 'draw' : 'loss');
  if (won && c.elo - R >= 200) hjAcc('upset');
  if (won && pl <= 50) hjAcc('fast');
  if (pl >= 120) hjAcc('long');
  if (won && game.in_checkmate()) {
    const l = hv[hv.length - 1];
    if (l && l.color == side) hjAcc('mate_' + l.piece);
  }
  const pr = my.filter(m => m.flags.includes('p')).length;
  if (pr) hjAcc('promo', pr);
  if (my.slice(0, 12).some(m => m.flags.includes('k') || m.flags.includes('q'))) hjAcc('castle');
  try {
    if (pl >= 20 && wmScan2(hv, side, 'clean')) hjAcc('clean');
  } catch (e) {
    stErr(e);
  }
}
/* [id, Bereich, Zeichen, Farben, Titel de, Titel en, Erklärung de, Erklärung en, Schritt, Zählung] */
const HJ_RA = [
  [
    'line',
    'open',
    '📚',
    [ART.amber57b, ART.amber24],
    'Linienläufer',
    'Line runner',
    'Spiele Eröffnungs-Linien aus deinem Repertoire unter „Trainieren“ bis zum Ende durch. Alle 10 Linien gibt es eine Stufe mehr.',
    'Play repertoire lines to the end under “Learn”. Every 10 lines earns another level.',
    10,
    () => (HJ.s.cnt || {}).line || 0,
  ],
  [
    'castle',
    'open',
    '🏯',
    [ART.blue66, ART.blue30],
    'Burgherr',
    'Castle lord',
    'Rochiere in einer Partie spätestens im 12. Zug – so steht dein König früh sicher. Alle 5 Partien eine Stufe.',
    'Castle by move 12 in a game. Every 5 games a level.',
    5,
    () => hjAcN('castle'),
  ],
  [
    'konter',
    'mid',
    '↩️',
    [ART.red60, ART.red27],
    'Konterkönig',
    'Counter king',
    'Schlage sofort auf dem Feld zurück, auf dem der Gegner gerade geschlagen hat – das Brett wird rot. Alle 5 Konter eine Stufe.',
    'Recapture immediately on the square your opponent just captured on. Every 5 a level.',
    5,
    () => hjAcN('konter'),
  ],
  [
    'q_b',
    'mid',
    '❗',
    [ART.leaf57, ART.pine24],
    'Scharfschütze',
    'Sharpshooter',
    'Ein Schlag, den Stockfish mit „!“ bewertet: der beste Zug und deutlich besser als alles andere. Alle 10 eine Stufe.',
    'A capture Stockfish rates “!”. Every 10 a level.',
    10,
    () => hjAcN('q_b'),
  ],
  [
    'q_bb',
    'mid',
    '‼️',
    [ART.pine58, ART.teal17],
    'Geniestreich',
    'Stroke of genius',
    'Ein brillanter Schlag „!!“: Du gibst Material her und stehst trotzdem besser – oder setzt mit dem Schlag matt. Jeder einzelne zählt.',
    'A brilliant capture “!!”: you give up material and are still better. Every single one counts.',
    1,
    () => hjAcN('q_bb'),
  ],
  [
    'end',
    'end',
    '♜',
    [ART.sky62b, ART.sky29b],
    'Endspiel-Profi',
    'Endgame pro',
    'Spiele Endspiele im Training sauber zu Ende. Alle 10 eine Stufe.',
    'Finish endgame drills cleanly. Every 10 a level.',
    10,
    () => (HJ.s.cnt || {}).end || 0,
  ],
  [
    'promo',
    'end',
    '👸',
    [ART.amber55b, ART.amber24b],
    'Bauer wird Dame',
    'Pawn to queen',
    'Wandle in einer Partie einen Bauern um. Alle 3 Umwandlungen eine Stufe.',
    'Promote a pawn in a game. Every 3 a level.',
    3,
    () => hjAcN('promo'),
  ],
  [
    'tac',
    'tac',
    '🧩',
    [ART.teal57b, ART.teal24],
    'Rätselknacker',
    'Puzzle cracker',
    'Löse Taktik-Aufgaben. Alle 50 eine Stufe.',
    'Solve tactics puzzles. Every 50 a level.',
    50,
    () => ((HJ.s.cnt || {}).tac || 0) + ((HJ.s.cnt || {}).own || 0),
  ],
  [
    'daily',
    'tac',
    '🌅',
    [ART.amber57bb, ART.amber30],
    'Früher Vogel',
    'Early bird',
    'Löse das Tagesrätsel – für alle in deiner Cloud dasselbe. Alle 7 eine Stufe.',
    'Solve the daily puzzle. Every 7 a level.',
    7,
    () => hjAcN('daily'),
  ],
  [
    'clean',
    'safe',
    '✨',
    [ART.gold57, ART.gold24],
    'Saubere Weste',
    'Clean sheet',
    'Spiele eine Partie (ab 10 Zügen), ohne eine Figur hängen zu lassen. Alle 3 Partien eine Stufe.',
    'Play a game (10+ moves) without leaving a piece hanging. Every 3 a level.',
    3,
    () => hjAcN('clean'),
  ],
  [
    'q_xx',
    'safe',
    '🙈',
    [ART.grey64, ART.grey29],
    'Patzer-Sammler',
    'Blunder collector',
    'Jeder Meister hat gepatzt. Diese Errungenschaft zählt deine „??“-Schläge – nicht als Strafe, sondern als Beweis, dass du spielst. Alle 10 eine Stufe.',
    'Every master has blundered. Counts your “??” captures. Every 10 a level.',
    10,
    () => hjAcN('q_xx'),
  ],
  [
    'dramaLoss',
    'safe',
    '🎭',
    [ART.indigo56, ART.indigo22],
    'Drama-Queen',
    'Drama queen',
    'Deine Dame oder dein Turm ist in einer Drama-Szene gefallen. Leiden gehört dazu. Alle 3 eine Stufe.',
    'Your queen or rook fell in a drama scene. Every 3 a level.',
    3,
    () => hjAcN('dramaLoss'),
  ],
  [
    'dramaWin',
    'tac',
    '🗡️',
    [ART.pink58, ART.pink29],
    'Damenjäger',
    'Queen hunter',
    'Du hast dem Gegner mit einem starken Schlag die Dame abgenommen – er hat seine letzten Worte gesprochen. Jede zählt.',
    'You took the opponent’s queen with a strong capture. Each one counts.',
    1,
    () => hjAcN('dramaWin'),
  ],
  [
    'win',
    'game',
    '🏆',
    [ART.amber55b, ART.amber24b],
    'Sieger',
    'Winner',
    'Gewinne Partien gegen deine Gegner. Alle 10 Siege eine Stufe.',
    'Win games against your opponents. Every 10 wins a level.',
    10,
    () => hjAcN('win'),
  ],
  [
    'upset',
    'game',
    '🪨',
    [ART.amber60bb, ART.amber22],
    'Riesentöter',
    'Giant slayer',
    'Besiege einen Gegner, der mindestens 200 Elo stärker ist als du. Jeder Sieg zählt.',
    'Beat an opponent at least 200 Elo stronger. Each win counts.',
    1,
    () => hjAcN('upset'),
  ],
  [
    'draw',
    'game',
    '🤝',
    [ART.sky62b, ART.sky29b],
    'Friedensstifter',
    'Peacemaker',
    'Spiele Remis. Alle 5 eine Stufe.',
    'Draw games. Every 5 a level.',
    5,
    () => hjAcN('draw'),
  ],
  [
    'loss',
    'game',
    '🌱',
    [ART.lime55, ART.lime24],
    'Steh wieder auf',
    'Get back up',
    'Jede Niederlage ist eine Lektion. Alle 10 Niederlagen eine Stufe – Hauptsache, du spielst weiter.',
    'Every loss is a lesson. Every 10 a level.',
    10,
    () => hjAcN('loss'),
  ],
  [
    'fast',
    'game',
    '⚡',
    [ART.amber55bb, ART.amber28],
    'Blitzsieg',
    'Lightning win',
    'Gewinne in höchstens 25 Zügen. Alle 3 eine Stufe.',
    'Win in 25 moves or fewer. Every 3 a level.',
    3,
    () => hjAcN('fast'),
  ],
  [
    'long',
    'game',
    '🏃',
    [ART.blue66, ART.blue30],
    'Marathon',
    'Marathon',
    'Spiele eine Partie mit mindestens 60 Zügen. Alle 3 eine Stufe.',
    'Play a game of 60+ moves. Every 3 a level.',
    3,
    () => hjAcN('long'),
  ],
  [
    'mate_p',
    'game',
    '♟',
    [ART.grey68, ART.grey26b],
    'Bauernmatt',
    'Pawn mate',
    'Setze mit einem Bauernzug matt – selten und wunderschön.',
    'Deliver mate with a pawn move.',
    1,
    () => hjAcN('mate_p'),
  ],
  [
    'mate_n',
    'game',
    '♞',
    [ART.grey68, ART.grey26b],
    'Springermatt',
    'Knight mate',
    'Setze mit dem Springer matt.',
    'Deliver mate with a knight.',
    1,
    () => hjAcN('mate_n'),
  ],
  [
    'mate_b',
    'game',
    '♝',
    [ART.grey68, ART.grey26b],
    'Läufermatt',
    'Bishop mate',
    'Setze mit dem Läufer matt.',
    'Deliver mate with a bishop.',
    1,
    () => hjAcN('mate_b'),
  ],
  [
    'mate_r',
    'game',
    '♜',
    [ART.grey68, ART.grey26b],
    'Turmmatt',
    'Rook mate',
    'Setze mit dem Turm matt.',
    'Deliver mate with a rook.',
    1,
    () => hjAcN('mate_r'),
  ],
  [
    'mate_q',
    'game',
    '♛',
    [ART.grey68, ART.grey26b],
    'Damenmatt',
    'Queen mate',
    'Setze mit der Dame matt.',
    'Deliver mate with the queen.',
    1,
    () => hjAcN('mate_q'),
  ],
  [
    'mate_k',
    'game',
    '♚',
    [ART.amber55b, ART.amber24b],
    'Königsmatt',
    'King mate',
    'Setze matt, indem dein König zieht – eine echte Rarität (meist per Abzugsschach oder Rochade).',
    'Deliver mate with a king move – a real rarity.',
    1,
    () => hjAcN('mate_k'),
  ],
  [
    'share',
    'social',
    '✉️',
    [ART.amber57b, ART.amber24],
    'Rätselbote',
    'Puzzle messenger',
    'Schicke Freunden eine Stellung als „Löse meine Stellung“. Alle 5 eine Stufe.',
    'Send friends a “solve my position” puzzle. Every 5 a level.',
    5,
    () => hjAcN('share'),
  ],
  [
    'crest',
    'social',
    '🛡️',
    [ART.lime62, ART.lime24b],
    'Wappenträger',
    'Crest bearer',
    'Schaffe eine Weekly Mission – jede Woche gibt es ein neues Wappen.',
    'Complete a weekly mission – a new crest every week.',
    1,
    () => (HJ.s.badges || []).length,
  ],
];
const HJ_CAT = {
  open: ['Eröffnung', 'Opening'],
  mid: ['Mittelspiel', 'Middlegame'],
  end: ['Endspiel', 'Endgame'],
  tac: ['Taktik', 'Tactics'],
  safe: ['Sicherheit', 'Safety'],
  game: ['Partien', 'Games'],
  social: ['Gemeinsam', 'Together'],
  story: ['Reise und Meilensteine', 'Journey and milestones'],
  opp: ['Siege gegen Gegner', 'Wins against opponents'],
};
function hjAch() {
  const S = HJ.s,
    de = HJ_DE(),
    A = [];
  HJ_RA.forEach(([id, cat, ico, col, td, te, xd, xe, step, src]) => {
    const c = src() || 0,
      n = Math.floor(c / step);
    A.push({
      id,
      cat,
      ico,
      col,
      t: de ? td : te,
      info: de ? xd : xe,
      n,
      c,
      step,
      ok: n > 0,
      p: step > 1 ? (c % step) / step : 0,
      d: n
        ? step > 1
          ? `${c % step} / ${step} ${de ? 'zur nächsten Stufe' : 'to next level'}`
          : de
            ? 'erreicht'
            : 'earned'
        : step > 1
          ? `${c} / ${step}`
          : de
            ? 'noch offen'
            : 'not yet',
    });
  });
  HJ_MOT.forEach(([k, n, ico, dt, de1, en1]) => {
    const c = hjThN(k),
      t = Math.floor(c / n);
    A.push({
      id: 'mot_' + k,
      cat: 'tac',
      ico,
      t: de ? de1 : en1,
      info: de
        ? `Löse ${n} Aufgaben zum Motiv „${dt[0]}“ ohne Hilfe. Jede weitere ${n} gibt eine Stufe mehr.`
        : `Solve ${n} ${dt[1]} puzzles without help. Every ${n} more is another level.`,
      n: t,
      c,
      step: n,
      ok: t > 0,
      p: (c % n) / n,
      d: `${c % n} / ${n} ${de ? dt[0] : dt[1]}`,
      col: [ART.sky64, ART.sky25],
    });
  });
  HSTEPS.filter(s => s.reward && s.task.need != 'face').forEach(s => {
    const ch = HCH.find(c => c.id == s.ch);
    A.push({
      id: 'st_' + s.k,
      cat: 'story',
      ico: ch.ico,
      t: HL(s, 'reward'),
      info: (de ? 'Kapitel der Heldenreise: ' : 'Journey chapter: ') + HL(ch, 't'),
      d: HL(ch, 't'),
      ok: !!S.done[s.k] && !S.skip[s.k] && !S.way?.[s.k],
      n: S.done[s.k] && !S.skip[s.k] && !S.way?.[s.k] ? 1 : 0,
      col: [ART.amber57b, ART.amber24],
    });
  });
  A.push({
    id: 'master',
    cat: 'story',
    ico: '🏆',
    t: de ? 'Meister' : 'Master',
    info: de ? 'Besiege Turmalin im Turm oder spiele Remis gegen ihn.' : 'Beat or draw Turmalin.',
    d: de ? 'Turmalin geschlagen oder Remis' : 'Beat or drew Turmalin',
    ok: !!(S.res && ['win', 'draw'].includes(S.res.turm2)),
    n: S.res && ['win', 'draw'].includes(S.res.turm2) ? 1 : 0,
    col: [ART.amber55b, ART.amber24b],
  });
  const st = Math.max(S.bestStreak || 0, hjStreak());
  [
    [7, '🔥'],
    [30, '☄️'],
  ].forEach(([n, i]) =>
    A.push({
      id: 'streak' + n,
      cat: 'story',
      ico: i,
      t: de ? `${n} Tage Serie` : `${n}-day streak`,
      info: de
        ? `Schaffe dein Tagesziel (${HJ_GOAL} Aufgaben) an ${n} Tagen in Folge.`
        : `Reach your daily goal on ${n} days in a row.`,
      d: `${Math.min(st, n)} / ${n}`,
      ok: st >= n,
      n: st >= n ? 1 : 0,
      col: [ART.amber57bb, ART.amber30],
    }),
  );
  [
    [1000, '⭐'],
    [1500, '🌟'],
    [2000, '💫'],
  ].forEach(([n, i]) =>
    A.push({
      id: 'elo' + n,
      cat: 'story',
      ico: i,
      t: 'Elo ' + n,
      info: de
        ? `Erreiche ${n} Elo in Partien gegen deine Gegner in der App.`
        : `Reach ${n} Elo in games against the app's opponents.`,
      d: `${HJ.s.eloBest || HJ.s.elo || 0} / ${n}`,
      ok: (HJ.s.eloBest || 0) >= n,
      n: (HJ.s.eloBest || 0) >= n ? 1 : 0,
      col: [ART.blue69, ART.blue33],
    }),
  );
  CHARS.filter(c => !c.hid).forEach(c => {
    const o = (S.opp || {})[c.id],
      w = o ? o.w || 0 : 0;
    A.push({
      id: 'opp_' + c.id,
      cat: 'opp',
      av: c.id,
      ico: c.e,
      t: (de ? 'Sieg gegen ' : 'Win vs ') + c.n,
      info: de
        ? `Gewinne eine Partie gegen ${c.n} (≈ ${c.elo}). Jeder weitere Sieg zählt mit.`
        : `Win a game against ${c.n} (≈ ${c.elo}). Every further win counts.`,
      d: '≈ ' + c.elo,
      ok: w > 0,
      n: typeof w == 'number' ? w : w ? 1 : 0,
      col: [ART.amber60bb, ART.amber22],
    });
  });
  {
    const G = S.gt || {},
      w = Object.keys(G).filter(k => G[k].win);
    A.push({
      id: 'gtwin',
      cat: 'story',
      ico: '🎯',
      t: stT(['Gut vorbereitet', 'Well prepared']),
      info: stT([
        'Bereite dich mit dem Gegner-Training auf einen Gegner vor und gewinne danach gegen ihn.',
        'Prepare for an opponent with opponent training and then beat them.',
      ]),
      d: w.length ? w.map(k => (CHARS.find(c => c.id == k) || { n: k }).n).join(', ') : '–',
      ok: w.length > 0,
      n: w.length,
      col: [ART.sky60b, ART.sky29bb],
    });
  }
  if (typeof MG != 'undefined')
    MG_IDS.forEach(id => {
      const g = MG[id],
        o = (S.mg || {})[id] || {},
        w = o.w || 0,
        st = o.st || 0;
      A.push({
        id: 'mg_' + id,
        cat: 'story',
        ico: { bauern: '♟️', wuerfel: '✨', huegel: '👑', vorteil: '🎯', ueberleben: '🛡️' }[id] || '⭐',
        t: mgT(g.t),
        info: stT([
          'Gewinne das Minispiel „{t}“ auf deiner Reise. Drei Sterne gibt es für einen schnellen Sieg gegen einen Gegner ab 900.',
          'Win the mini game “{t}” on your journey. A quick win against an opponent rated 900+ earns three stars.',
        ]).replace('{t}', mgT(g.t)),
        d: '★'.repeat(st) + '☆'.repeat(3 - st),
        ok: w > 0,
        n: w,
        col: [ART.lime55, ART.lime24bb],
      });
    });
  return A;
}
function hjAchCheck() {
  const seen = (HJ.s.acSeen = HJ.s.acSeen || {}),
    de = HJ_DE();
  let first = !Object.keys(seen).length;
  hjAch().forEach(a => {
    const was = seen[a.id] || 0;
    if (a.n > was) {
      if (!first) hjToast('🏅 ' + (de ? 'Errungenschaft: ' : 'Achievement: ') + a.t + (a.n > 1 ? ' ×' + a.n : ''), '');
      seen[a.id] = a.n;
    }
  });
  hjSave();
}
function hjCrest(o, small) {
  const g = 'g' + Math.random().toString(36).slice(2, 8),
    c = o.ok ? o.col : [ART.grey54, ART.grey23];
  return `<svg viewBox="0 0 100 116" class="crest${o.ok ? '' : ' off'}${small ? ' sm' : ''}" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><path d="M50 4 L92 18 V58 C92 84 72 102 50 112 C28 102 8 84 8 58 V18 Z" fill="url(#${g})" stroke="var(--art-grey100a102)" stroke-width="2"/><path d="M50 12 L84 23 V58 C84 79 68 94 50 103 C32 94 16 79 16 58 V23 Z" fill="none" stroke="var(--art-grey100a51)" stroke-width="1.5"/>${o.wk ? `<rect x="14" y="80" width="72" height="16" rx="4" fill="var(--art-grey0a102)"/><text x="50" y="92" text-anchor="middle" font-size="${o.lbl ? 9 : 11}" font-weight="700" fill="var(--art-white)" font-family="system-ui">${o.lbl || (HJ_DE() ? 'KW ' : 'W') + +o.wk.split('-W')[1]}</text>` : ''}${(() => {
    const n = o.ok ? o.symbol || EMO[o.ico] || EMO[String(o.ico).replace(/\ufe0f/g, '')] : 'lock',
      y = o.wk ? 54 : 56;
    return n
      ? icIn(n, 50, y, 40)
      : `<text x="50" y="${o.wk ? 62 : 66}" text-anchor="middle" font-size="34" font-family="system-ui">${o.ico}</text>`;
  })()}</svg>`;
}
/* Abzeichen für Errungenschaften: Medaille mit Stufenring (Bronze ab 1, Silber ab 3, Gold ab 10), Bereichsfarbe und Linien-Icon */
function hjBadge(a, small) {
  const g = 'b' + Math.random().toString(36).slice(2, 8),
    n = a.n || 0,
    ok = n > 0,
    c = ok ? a.col : [ART.grey60, ART.grey29];
  const ring = !ok
    ? [ART.grey79, ART.grey56]
    : n >= 10
      ? [ART.gold72, ART.amber38]
      : n >= 3
        ? [ART.sky95, ART.grey64b]
        : [ART.amber72, ART.amber39];
  const ic = ok ? EMO[a.ico] || EMO[String(a.ico || '').replace(/️/g, '')] : 'lock';
  const inner =
    a.av && ok && HJ_PORT.includes(a.av)
      ? `<clipPath id="${g}c"><circle cx="50" cy="50" r="33"/></clipPath><image href="${hjPic('p-' + a.av)}" x="17" y="17" width="66" height="66" clip-path="url(#${g}c)" preserveAspectRatio="xMidYMid slice"/>`
      : ic
        ? icIn(ic, 50, 50, 38)
        : `<text x="50" y="62" text-anchor="middle" font-size="32" font-family="system-ui">${esc(String(a.ico || ''))}</text>`;
  return `<svg viewBox="0 0 100 100" class="medal${ok ? '' : ' off'}${small ? ' sm' : ''}" aria-hidden="true"><defs><linearGradient id="${g}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ring[0]}"/><stop offset="1" stop-color="${ring[1]}"/></linearGradient><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>
<circle cx="50" cy="50" r="47" fill="url(#${g}r)"/><circle cx="50" cy="50" r="40" fill="url(#${g})"/><circle cx="50" cy="50" r="36" fill="none" stroke="var(--art-grey100a56)" stroke-width="1.5"/>${inner}
${n > 1 ? `<g><circle cx="80" cy="80" r="15" fill="${ring[1]}" stroke="var(--art-white)" stroke-width="3"/><text x="80" y="85.5" text-anchor="middle" font-size="${n > 99 ? 11 : 15}" font-weight="700" fill="var(--art-white)" font-family="system-ui">${n > 99 ? '99+' : n}</text></g>` : ''}</svg>`;
}
/* ---------- Wochenziel auf „Heute“ (40b-heute-liste.js) ---------- */
function wmWeekStreak() {
  const B = (HJ.s.badges || []).map(b => b.wk);
  let n = 0,
    d = Date.now() - 7 * HJ_DAY;
  for (let k = 0; k < 60; k++) {
    const wk = wmKey(d);
    if (B.includes(wk)) {
      n++;
      d -= 7 * HJ_DAY;
    } else break;
  }
  if (HJ.s.wm && HJ.s.wm.done && B.includes(HJ.s.wm.wk)) n++;
  return n;
}
function wmMisHTML(M) {
  const left = Math.max(0, Math.ceil((M.start + 7 * HJ_DAY - Date.now()) / HJ_DAY)),
    pr = Math.round((M.p / M.target) * 100),
    co = coach(),
    ws = wmWeekStreak();
  return `<div class="cobub mini"><span class="coav"${hjAv(co.id)}>${co.e}</span><div class="cotx"><b>${esc(co.n)}</b><p>${esc(M.txt || wmWhy(M) + ' ' + wmL(M.type, 1).replace('{n}', M.target))}</p></div></div>
 <div class="hjpr" aria-hidden="true"><i data-ui="width" style="--ui-width:${pr}%"></i></div>
 <p class="hint">${esc([M.done ? stT(['Geschafft – Wappen erhalten!', 'Done – crest earned!']) : tdLeft(left), wmL(M.type, 0), ws ? stT(['Missionen in Folge', 'Missions in a row']) + ': ' + ws : ''].filter(Boolean).join(' · '))}</p>
 <p class="hint">${esc(stT(['zählt in Partien gegen Bots, importierten Partien und Puzzles', 'counts in bot games, imported games and puzzles']))}</p>`;
}
/* Gemeinsamer Dialog: Titel verknüpft, Fokus im Dialog geführt, Hintergrund gesperrt (inert),
   Escape schließt nur (bestätigt nie), beim Schließen zurück zum Auslöser – egal wie der Aufrufer ihn verbirgt. */
function hjModal(id, title, body, onDone) {
  let w = $(id);
  if (!w) {
    w = document.createElement('div');
    w.id = id;
    w.className = 'cedw';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    document.body.appendChild(w);
  }
  if (w.__done) w.__done();
  const opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
  w.setAttribute('aria-labelledby', id + '-t');
  w.innerHTML = `<div class="ced hjmod"><div class="ced-h"><b id="${id}-t">${title}</b><button class="btn" data-x="1" aria-label="${esc(HJT('close'))}">${icon('x')}</button></div><div class="ced-b">${body}</div></div>`;
  return hjBindDialog(w, opener, onDone);
}
function hjBindDialog(w, opener, onDone, dismiss = w.querySelector('[data-x]')) {
  const oldClick = w.onclick,
    oldDismiss = dismiss.onclick;
  // Der Figureneditor liegt in main. Nur Geschwister entlang des Pfads sperren,
  // sonst erbt der Dialog selbst inert. Vorherige Sperren bleiben erhalten.
  const others = [];
  // Ein darunter liegender Dialog kann diesen gesperrt haben, solange er versteckt war.
  w.inert = false;
  for (let node = w; node && node !== document.body; node = node.parentElement) {
    for (const el of node.parentElement.children) {
      if (el === node || el.inert) continue;
      others.push(el);
      el.inert = true;
    }
  }
  w.classList.remove('hide');
  document.body.classList.add('modal-on');
  let mo = null;
  const done = () => {
    if (!w.__done) return;
    w.__done = null;
    if (mo) mo.disconnect();
    others.forEach(el => (el.inert = false));
    if (!document.querySelector('.cedw:not(.hide)')) document.body.classList.remove('modal-on');
    w.onkeydown = null;
    w.onclick = oldClick;
    dismiss.onclick = oldDismiss;
    if (onDone) onDone();
    if (opener && opener.isConnected && !opener.closest('.hide'))
      try {
        opener.focus();
      } catch (e) {
        stErr(e);
      }
  };
  w.__done = done;
  const close = () => {
    w.classList.add('hide');
    done();
  };
  w.__close = close;
  try {
    mo = new MutationObserver(() => {
      if (w.classList.contains('hide')) done();
    });
    mo.observe(w, { attributes: true, attributeFilter: ['class'] });
  } catch (e) {
    stErr(e);
  }
  dismiss.onclick = close;
  w.onclick = e => {
    if (e.target === w) close();
  };
  w.onkeydown = e => {
    if (e.key == 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key != 'Tab') return;
    const f = [
      ...w.querySelectorAll('button,[href],summary,input,select,textarea,[tabindex]:not([tabindex="-1"])'),
    ].filter(x => !x.disabled && x.getClientRects().length);
    if (!f.length) return;
    const a = f[0],
      z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      z.focus();
    } else if (!e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    }
  };
  // Sicherer Startpunkt: Schließen. Aufrufer dürfen den Fokus gezielt auf eine neutrale Aktion setzen, nie auf eine Löschaktion.
  try {
    dismiss.focus({ preventScroll: true });
  } catch (e) {
    stErr(e);
  }
  return w;
}
function hjAchOpen() {
  const de = HJ_DE(),
    B = HJ.s.badges || [],
    A = hjAch();
  let b = `<h4 class="ach-h">${de ? 'Wappen der Weekly Missions' : 'Weekly mission crests'}</h4>`;
  b += B.length
    ? `<div class="achg">${B.map(x => {
        const T = WM_T[x.type] || WM_T.play;
        return `<div class="ach">${hjCrest({ ico: T.ico, col: T.col, ok: true, wk: x.wk, lbl: x.lbl })}<b>${esc(wmL(x.type, 0))}</b><small>${esc(x.lbl || x.wk.replace('-W', ' · ' + (de ? 'KW ' : 'W')))}</small></div>`;
      }).join('')}</div>`
    : `<p class="hint">${de ? 'Noch kein Wappen – schaffe deine erste Weekly Mission.' : 'No crest yet – complete your first weekly mission.'}</p>`;
  const tot = A.reduce((x, a) => x + (a.n || 0), 0);
  b =
    `<p class="hint">${de ? `${A.filter(a => a.ok).length} von ${A.length} freigeschaltet · insgesamt ${tot}-mal erreicht. Tippe auf eine Errungenschaft für die Erklärung.` : `${A.filter(a => a.ok).length} of ${A.length} unlocked · ${tot} times in total. Tap one for details.`}</p>` +
    b;
  const grp = (h, L) =>
    L.length
      ? `<h4 class="ach-h">${h} <small>${L.filter(x => x.ok).length} / ${L.length}</small></h4><div class="achg">${L.map(a => `<button class="ach${a.ok ? '' : ' off'}" data-ach="${esc(a.id)}"><span class="achc">${hjBadge(a)}</span><b>${esc(a.t)}</b>${a.step > 1 ? `<span class="achp"><i data-ui="width" style="--ui-width:${Math.round((a.p || 0) * 100)}%"></i></span>` : ''}<small>${esc(a.d || '')}</small></button>`).join('')}</div>`
      : '';
  ['open', 'mid', 'end', 'tac', 'safe', 'game', 'social', 'story', 'opp'].forEach(k => {
    b += grp(
      HJ_CAT[k][de ? 0 : 1],
      A.filter(a => a.cat == k),
    );
  });
  const w = hjPage('achw', de ? 'Errungenschaften' : 'Achievements', b);
  w.querySelectorAll('[data-ach]').forEach(
    el =>
      (el.onclick = () => {
        const a = A.find(x => x.id == el.dataset.ach);
        if (!a) return;
        const box = w.querySelector('.achdet') || document.createElement('div');
        box.className = 'achdet';
        box.innerHTML = `<div class="achdh"><span class="achc">${hjBadge(a)}</span><div><b>${esc(a.t)}</b><small>${a.n ? (de ? `${a.n}-mal erreicht` : `earned ${a.n}×`) : de ? 'noch nicht erreicht' : 'not yet earned'}${a.step > 1 ? ` · ${de ? 'Stufe alle' : 'level every'} ${a.step}` : ''}</small></div><button class="btn" data-cl="1" aria-label="close">${icon('x')}</button></div><p>${esc(a.info || a.d || '')}</p>${a.step > 1 ? `<div class="achp big"><i data-ui="width" style="--ui-width:${Math.round((a.p || 0) * 100)}%"></i></div><small>${esc(a.d)}</small>` : ''}`;
        const bd = w.querySelector('.ced-b');
        bd.insertBefore(box, bd.firstChild);
        box.querySelector('[data-cl]').onclick = () => box.remove();
        box.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
      }),
  );
}
