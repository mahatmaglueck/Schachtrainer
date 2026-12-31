/* ================= Bauernstrukturen: der Plan fürs Mittelspiel =================
   Zwölf Strukturen in drei Stufen, die aus den Eröffnungen der App entstehen. bsFind erkennt sie nach denselben Regeln wie structure in
   engine/app/gm.py (gemeinsam geprüft mit tests/bauern-fixture.json). side ist, wem die Struktur gehört: der Isolani, die hängenden
   Bauern, der Minderheitsangriff, das starke Feld, der Raum. Zahlen und Partien kommen aus Großmeisterpartien, sonst fehlen sie. */
const BS = [
  // lv: 1 zum Einstieg, 2 für Fortgeschrittene, 3 anspruchsvoll · o: Eröffnung, falls sie nicht zum Repertoire (rep) gehört
  { k: 'ital', lv: 1, fen: 'r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/2B1P3/2PP1N2/PP1N1PPP/R1BQ1RK1', rep: 0, skill: 15 },
  {
    k: 'symm',
    lv: 1,
    fen: 'r1bq1rk1/ppp1nppp/2nb4/3p4/3P4/2PB1N2/PP2NPPP/R1BQ1RK1',
    o: 'Russisch (Petrow)',
    skill: 30,
  },
  {
    k: 'chain',
    lv: 1,
    fen: 'r1b1kbnr/pp3ppp/1qn1p3/2ppP3/3P4/2P2N2/PP2BPPP/RNBQK2R',
    o: 'Französisch (Winawer)',
    skill: 38,
  },
  { k: 'iso', lv: 2, fen: 'r1bq1rk1/pp2bppp/2n1pn2/8/3P4/2NB1N2/PP3PPP/R1BQ1RK1', rep: 0, skill: 30 },
  { k: 'hole', lv: 3, fen: 'rn1q1rk1/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/R3KB1R', rep: 1, skill: 45 },
  { k: 'block', lv: 2, fen: 'r1bq1rk1/ppp1n1pp/3p1n2/3Ppp2/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1', rep: 2, skill: 45 },
  { k: 'carls', lv: 2, fen: 'r1bq1rk1/pp1nbppp/2p2n2/3p2B1/3P4/2NBP3/PPQ2PPP/R3K1NR', rep: 3, skill: 45 },
  { k: 'hang', lv: 3, fen: 'r2q1rk1/pb1nbppp/5n1p/2pp4/7B/2N1PN2/PP2BPPP/R2Q1RK1', rep: 3, skill: 30 },
  {
    k: 'wall',
    lv: 2,
    fen: 'r1bq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1',
    o: 'Holländisch-Aufbau',
    skill: 38,
  },
  { k: 'caro', lv: 2, fen: 'r2q1rk1/pp1nbppp/2p1pn2/8/2PP4/5N1P/PP2QPP1/R1BR2K1', o: 'Caro-Kann', skill: 45 },
  {
    k: 'maro',
    lv: 3,
    fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/2PNP3/2N1B3/PP2BPPP/R2QK2R',
    o: 'Symmetrie-Variante',
    skill: 45,
  },
  {
    k: 'igel',
    lv: 3,
    fen: 'r2q1rk1/1b1nbppp/pp1ppn2/8/2PNP3/1PN1B3/P3BPPP/R2Q1RK1',
    o: 'Symmetrie-Variante',
    skill: 45,
  },
].sort((a, b) => a.lv - b.lv);
// Schwache Bauern (s: 1), gefüllt in 66g-bauernplan.js. Dieselbe Seite, aber ohne Großmeisterpartien und ohne Abfrage.
const BSW = [];
const BS_HELD = 10;
function bsFind(fen) {
  const own = new Set(),
    foe = new Set();
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, y) => {
      let x = 0;
      for (const c of row)
        if (+c) x += +c;
        else {
          if (c === 'P') own.add('abcdefgh'[x] + (8 - y));
          if (c === 'p') foe.add('abcdefgh'[x] + (8 - y));
          x++;
        }
    });
  const flip = s => new Set([...s].map(q => q[0] + (9 - q[1])));
  for (const [side, a, b] of [
    ['w', own, foe],
    ['b', flip(foe), flip(own)],
  ]) {
    const on = (s, f) => [...s].some(q => q[0] === f);
    if (a.has('e4') && a.has('d5') && b.has('e5') && b.has('d6')) return { k: 'block', side };
    if (a.has('e4') && !on(a, 'd') && b.has('e5') && b.has('d6') && !on(b, 'c')) return { k: 'hole', side };
    if (
      a.has('d4') &&
      (a.has('e3') || a.has('e2')) &&
      !on(a, 'c') &&
      b.has('d5') &&
      (b.has('c6') || b.has('c7')) &&
      !on(b, 'e')
    )
      return { k: 'carls', side };
    if (a.has('c4') && a.has('d4') && !on(a, 'b') && !on(a, 'e') && !on(b, 'c') && !on(b, 'd'))
      return { k: 'hang', side };
    if (
      a.has('d4') &&
      !on(a, 'c') &&
      !on(a, 'e') &&
      !on(b, 'd') &&
      (b.has('e6') || b.has('e7') || b.has('c6') || b.has('c7'))
    )
      return { k: 'iso', side };
  }
  // Die übrigen erst danach, damit die ersten fünf bleiben, was sie waren. Der Igel steht der Maroczy-Zange gegenüber und ist genauer.
  for (const [side, a, b] of [
    ['w', own, foe],
    ['b', flip(foe), flip(own)],
  ]) {
    const on = (s, f) => [...s].some(q => q[0] === f);
    if (a.has('a3') && a.has('b3') && a.has('d3') && a.has('e3') && !on(a, 'c') && b.has('c5') && !on(b, 'd'))
      return { k: 'igel', side };
  }
  for (const [side, a, b] of [
    ['w', own, foe],
    ['b', flip(foe), flip(own)],
  ]) {
    const on = (s, f) => [...s].some(q => q[0] === f);
    if (a.has('c4') && a.has('e4') && !on(a, 'd') && !on(b, 'c') && (b.has('d6') || b.has('d7')))
      return { k: 'maro', side };
    if (a.has('d4') && a.has('e5') && b.has('d5') && b.has('e6')) return { k: 'chain', side };
    if (a.has('d4') && a.has('e3') && a.has('f4') && b.has('d5')) return { k: 'wall', side };
    if (
      a.has('d4') &&
      !on(a, 'e') &&
      on(a, 'c') &&
      on(a, 'b') &&
      on(b, 'b') &&
      b.has('c6') &&
      b.has('e6') &&
      !on(b, 'd')
    )
      return { k: 'caro', side };
    if (a.has('d4') && a.has('c3') && !on(a, 'e') && b.has('d5') && !on(b, 'e') && (b.has('c6') || b.has('c7')))
      return { k: 'symm', side };
    if (a.has('e4') && a.has('d3') && a.has('c3') && b.has('e5') && b.has('d6')) return { k: 'ital', side };
  }
  return null;
}
// Die Struktur, die am längsten am Stück stand, mindestens zehn Halbzüge. Sonst null.
function bsLang(fens, find = bsFind) {
  let best = null,
    run = null;
  fens.slice(1).forEach((f, i) => {
    const s = find(f),
      id = s && s.k + s.side;
    if (run?.id === id && id) run.n++;
    else run = id ? { id, ...s, n: 1, ply: i + 1 } : null;
    if (run && run.n >= BS_HELD && (!best || run.n > best.n)) best = { ...run };
  });
  return best;
}
function bsHeld(g) {
  const x = new Chess(g.__start || START_FEN);
  return bsLang([
    '',
    ...g.history({ verbose: true }).map(m => {
      x.move(m);
      return x.fen();
    }),
  ]);
}
const bsOf = k => [...BS, ...BSW].find(b => b.k === k);
// Als Bild nur die Bauern: Genau darum geht es, und die Karte ist nicht zu verwechseln.
const bsArt = k => ({ fen: bsOf(k).fen.replace(/[^p\d/]/gi, '1') + ' w - - 0 1' });
// Nach der Partie merken, wie oft und mit welchem Ergebnis. Grundlage für „In deinen Botpartien“.
function bsCount(g, won) {
  const s = bsHeld(g);
  if (!s) return null;
  const c = ((HJ.s.bs ||= {})[s.k] ||= { n: 0, w: 0 });
  c.n++;
  if (won) c.w++;
  hjSave();
  return s;
}
const BS_GM = {};
async function bsLoad(k) {
  if (!window.__NC || typeof api !== 'function') return null;
  if (BS_GM[k]?.at > Date.now() - 36e5) return BS_GM[k];
  try {
    const r = await api('/api/gm/struct/' + k);
    return r?.n ? (BS_GM[k] = { ...r, at: Date.now() }) : null;
  } catch (e) {
    stErr(e);
    return null;
  }
}
const bsMine = k => {
  const c = HJ.s.bs?.[k],
    s = MEHR.da && ixMine(k);
  if (s) return s;
  return c ? T('bs.mine', { n: c.n, w: c.w }) : '';
};
function bsPage(back = T('sub.openings')) {
  const w = hjPage(
    'bsW',
    esc(T('bs.t')),
    `<p class="hint">${esc(T('bs.why'))}</p>${[1, 2, 3, ...BSW.slice(0, 1).map(b => b.lv)]
      .map(
        lv =>
          `<h3 class="bsLv">${esc(T('bs.l' + lv))}</h3><ul class="miList bsList">${[...BS, ...BSW]
            .filter(b => b.lv === lv)
            .map(
              b =>
                `<li>${tdArt(bsArt(b.k))}<div><h3>${esc(T('bs.' + b.k))}</h3>${b.s ? '' : `<small>${esc(T('bs.from', { o: trRaw(b.o || REP[b.rep].line.name) }))}</small>`}${bsMine(b.k) ? `<small>${esc(bsMine(b.k))}</small>` : ''}</div><button type="button" class="btn" data-bs="${b.k}" aria-label="${esc(T('bs.plan') + ': ' + T('bs.' + b.k))}">${esc(T('bs.plan'))}</button></li>`,
            )
            .join('')}</ul>`,
      )
      .join('')}`,
    null,
    back,
  );
  w.querySelectorAll('[data-bs]').forEach(b => (b.onclick = () => bsOpen(b.dataset.bs)));
}
/* Eine Struktur: Stellung, Kennzeichen, je ein Plan für beide Seiten, dann Bilanz und Partien. home: wohin eine nachgespielte Partie zurückführt, done: nach dem Schließen. */
async function bsOpen(k, { back = T('bs.t'), home = null, done = null } = {}) {
  const b = bsOf(k),
    hat = MEHR.da && ixHat(k);
  const box = (own, h) =>
    `<section class="bsPlan"><h3>${esc(h)}</h3><p>${esc(T('bs.' + k + (own ? '.own' : '.foe')))}</p></section>`;
  const w = hjPage(
    'bsOne',
    esc(T('bs.' + k)),
    `<div class="bsTop">${tdArt({ fen: b.fen + ' w - - 0 1' })}<div><p>${esc(T('bs.' + k + '.is'))}</p>${bsMine(k) ? `<small>${esc(bsMine(k))}</small>` : ''}</div></div>
 <div class="bsPlans">${box(true, T('bs.' + k + '.a'))}${box(false, T('bs.' + k + '.b'))}</div><div id="bsGm" aria-live="polite"></div>
 <button type="button" class="btn pri" id="bsGo">${esc(T(hat ? 'tr.practise' : 'bs.train', { t: T(LP_SKILLS[b.skill - 1].label) }))}</button>`,
    done,
    back,
  );
  w.querySelector('#bsGo').onclick = () => {
    pgClear();
    TR.back = { td: 'bauern', y: 0 };
    hat ? ixUeben(k) : trainingLaunch({ go: () => lpFree(b.skill, true) });
  };
  if (b.s) return;
  lwRead(k);
  const r = await bsLoad(k),
    el = w.querySelector('#bsGm');
  if (!r || !el?.isConnected) return;
  const pct = Math.round((r.won / r.n) * 100),
    draw = Math.round((r.drawn / r.n) * 100);
  el.innerHTML = `<p>${esc(T('bs.gm', { n: Number(r.n).toLocaleString(LANG || 'de'), a: T('bs.' + k + '.a'), w: pct, d: draw, l: 100 - pct - draw }))}</p><ul class="bsGames">${r.games.map((g, i) => `<li><button type="button" class="btn" data-bsg="${i}"><b>${esc(vbName(g.white) + ' – ' + vbName(g.black))}</b><small>${esc([g.result.replace(/1\/2/g, '½'), String(g.date || '').slice(0, 4), T('bs.won', { a: T('bs.' + k + (g.own ? '.a' : '.b')) })].filter(Boolean).join(' · '))}</small></button></li>`).join('')}</ul>`;
  el.querySelectorAll('[data-bsg]').forEach(x => (x.onclick = () => bsGame(r.games[+x.dataset.bsg], k, home)));
}
/* Abruf statt Haken: Ein gelesener Plan zählt erst, wenn man ihn an einem späteren Tag noch weiß. Gefragt wird nach 1, 7 und 21 Tagen,
   falsch beginnt von vorn. HJ.s.lq = {Struktur:{s:Stufe, next:Tag, day:Tag, ok:einmal gewusst}}, gelesen steht in HJ.s.lw. */
const LQ_GAPS = [1, 7, 21];
function lqOf(k) {
  const r = HJ.s.lw?.[k];
  return r ? HJ.s.lq?.[k] || { s: 0, next: studyAddDay(r, LQ_GAPS[0]) } : null;
}
const lqDue = k => {
  const q = lqOf(k);
  return !!q && q.s < LQ_GAPS.length && q.next <= hjToday();
};
function lqDone(k, ok) {
  const q = lqOf(k),
    s = ok ? q.s + 1 : 0;
  (HJ.s.lq ||= {})[k] = {
    s,
    next: studyAddDay(hjToday(), LQ_GAPS[Math.min(s, LQ_GAPS.length - 1)]),
    day: hjToday(),
    ok: !!q.ok || ok,
  };
  hjSave();
  if (MEHR.da) ixNotiz('struktur', ok, { bs: k });
}
// Drei Pläne, einer passt zur Stellung. Danach steht der richtige da, mit dem der Gegenseite.
function lqOpen(k, { back = T('bs.t'), done = null } = {}) {
  // Reihenfolge und falsche Pläne wechseln mit dem Tag, sonst merkt man sich nur den Platz.
  const b = bsOf(k),
    turn = +hjToday().slice(-2),
    rest = BS.map(x => x.k).filter(x => x !== k),
    opts = [rest[turn % rest.length], rest[(turn + 1) % rest.length]];
  opts.splice(turn % 3, 0, k);
  const w = hjPage(
    'bsAsk',
    esc(T('bs.' + k)),
    `<div class="bsTop">${tdArt({ fen: b.fen + ' w - - 0 1' })}<div><p>${esc(T('lq.ask'))}</p></div></div>
 <div class="bsPlans" id="lqList">${opts.map(o => `<button type="button" class="btn lqOpt" data-lq="${o}">${esc(T('bs.' + o + '.own'))}</button>`).join('')}</div><div id="lqSay" role="status"></div>`,
    done,
    back,
  );
  w.querySelectorAll('[data-lq]').forEach(
    x =>
      (x.onclick = () => {
        const ok = x.dataset.lq === k;
        lqDone(k, ok);
        w.querySelector('#lqList').remove();
        w.querySelector('#lqSay').innerHTML =
          `<p class="lwAll">${ok ? icon('check') + ' ' : ''}${esc(T(ok ? 'lq.yes' : 'lq.no'))}</p><div class="bsPlans">${[
            [1, '.a', '.own'],
            [0, '.b', '.foe'],
          ]
            .map(
              ([, h, t]) =>
                `<section class="bsPlan"><h3>${esc(T('bs.' + k + h))}</h3><p>${esc(T('bs.' + k + t))}</p></section>`,
            )
            .join('')}</div><button type="button" class="btn pri" id="lqGo">${esc(T('train.continue'))}</button>`;
        const go = w.querySelector('#lqGo');
        go.onclick = () => w.querySelector('.pgBack').click();
        go.focus({ preventScroll: true });
      }),
  );
}
async function bsGame(g, k, home) {
  try {
    const d = await api('/api/gm/game/' + g.id);
    pgClear();
    await gmPlay(d, {
      gid: g.id,
      side: g.own ? g.side : g.side === 'w' ? 'b' : 'w',
      label: home ? T('gmv.back') : T('bs.' + k),
      back:
        home ||
        (() => {
          TR.back = { td: 'bauern', y: 0 };
          goTab('train');
          bsOpen(k);
        }),
    });
  } catch (e) {
    stErr(e);
    hjToast(T('find.err'), '');
  }
}
