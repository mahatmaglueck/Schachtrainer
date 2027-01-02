/* ================= Lernen → Endspiele ================= */
// min und max: für welche Spielstärke der Tagesplan die Stellung vorschlägt. Frei üben kann man immer alle.
const ENDG = [
  {
    id: 'kqk',
    max: 1200,
    t: 'Dame gegen König',
    fen: '8/8/8/4k3/8/8/8/4K2Q w - - 0 1',
    goal: 'mate',
    lim: 20,
    more: ['8/8/3k4/8/8/8/1Q6/K7 w - - 0 1', '8/8/8/8/3k4/8/7Q/6K1 w - - 0 1', '8/8/8/2k5/8/8/3Q4/7K w - - 0 1'],
  },
  {
    id: 'krk',
    max: 1500,
    t: 'Turm gegen König',
    fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
    goal: 'mate',
    lim: 30,
    more: ['3k4/8/8/8/8/8/R7/4K3 w - - 0 1', '8/8/3k4/8/8/8/8/1K5R w - - 0 1', '8/8/8/8/4k3/8/R7/7K w - - 0 1'],
  },
  {
    id: 'krrk',
    max: 1200,
    t: 'Zwei Türme: Treppenmatt',
    fen: '8/8/3k4/8/8/8/8/R3K2R w - - 0 1',
    goal: 'mate',
    lim: 12,
    more: ['8/8/8/3k4/8/8/8/RR2K3 w - - 0 1', '8/8/4k3/8/8/1R6/R7/6K1 w - - 0 1', '8/8/8/2k5/8/8/6RR/4K3 w - - 0 1'],
  },
  {
    id: 'kpk',
    min: 700,
    max: 1900,
    t: 'Bauer durchbringen',
    fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    goal: 'promote',
    lim: 20,
    more: ['6k1/8/6K1/6P1/8/8/8/8 w - - 0 1', '8/2k5/8/2K5/8/2P5/8/8 w - - 0 1', '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1'],
  },
  {
    id: 'kpkd',
    min: 800,
    max: 2000,
    t: 'Remis halten (König gegen Bauer)',
    fen: '4k3/8/8/4K3/4P3/8/8/8 b - - 0 1',
    goal: 'draw',
    lim: 30,
    more: ['5k2/8/8/5K2/5P2/8/8/8 b - - 0 1', '8/8/3k4/3P4/3K4/8/8/8 b - - 0 1', '8/2k5/2P5/2K5/8/8/8/8 b - - 0 1'],
  },
  {
    id: 'lucena',
    min: 1300,
    t: 'Lucena-Stellung',
    fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
    goal: 'promote',
    lim: 20,
    more: [
      '4k1K1/6P1/8/8/8/8/7r/5R2 w - - 0 1',
      '3K4/3P1k2/8/8/8/8/2r5/4R3 w - - 0 1',
      '2K5/2P1k3/8/8/8/8/1r6/3R4 w - - 0 1',
    ],
  },
  {
    id: 'philidor',
    min: 1300,
    t: 'Philidor-Stellung',
    fen: '4k3/8/r7/4PK2/8/8/8/7R b - - 0 1',
    goal: 'draw',
    lim: 30,
    more: ['4k3/8/8/4PK2/8/8/r7/7R b - - 0 1', '3k4/8/7r/3PK3/8/8/8/R7 b - - 0 1', '2k5/8/8/1KP5/8/8/7r/R7 b - - 0 1'],
  },
  // Aus docs/schachwissen.md, Themen 1 bis 8. Gewonnen wird immer mit Weiß, Remis hält Schwarz, deshalb sind manche Stellungen gespiegelt.
  {
    id: 'zwei',
    min: 900,
    t: 'Ein Bauer hält zwei',
    fen: '8/p7/8/5k2/P7/5K2/1P6/8 b - - 0 1',
    goal: 'draw',
    lim: 20,
    more: [
      '8/7p/8/3k4/7P/3K4/6P1/8 b - - 0 1',
      '8/p7/8/6k1/P7/6K1/1P6/8 b - - 0 1',
      '8/7p/8/2k5/7P/2K5/6P1/8 b - - 0 1',
    ],
  },
  {
    id: 'ecke',
    min: 900,
    t: 'Der falsche Läufer',
    fen: '8/4k3/8/5K2/8/3B4/7P/8 b - - 0 1',
    goal: 'draw',
    lim: 20,
    more: ['8/8/5k2/8/5K2/3B4/7P/8 b - - 0 1', '8/8/2k5/8/2K5/4B3/P7/8 b - - 0 1', '8/5k2/8/5K1P/8/3B4/8/8 b - - 0 1'],
  },
  {
    id: 'lauf',
    min: 1000,
    t: 'Wettlauf der Bauern',
    fen: '8/p5kp/8/1P6/8/1K6/P7/8 w - - 0 1',
    goal: 'promote',
    lim: 12,
    more: [
      '8/6k1/1p6/P7/7p/1K6/8/8 w - - 0 1',
      '8/pk5p/8/6P1/8/6K1/7P/8 w - - 0 1',
      '8/1k6/6p1/7P/p7/6K1/8/8 w - - 0 1',
    ],
  },
  {
    id: 'bruch',
    min: 1100,
    t: 'Durchbruch',
    fen: '8/ppp4k/8/PPP5/8/8/8/7K w - - 0 1',
    goal: 'promote',
    lim: 12,
    more: [
      '8/k4ppp/8/5PPP/8/8/8/K7 w - - 0 1',
      '8/1ppp3k/8/1PPP4/8/8/8/7K w - - 0 1',
      '8/k3ppp1/8/4PPP1/8/8/8/K7 w - - 0 1',
    ],
  },
  {
    id: 'fern',
    min: 1200,
    t: 'Opposition aus der Ferne',
    fen: '4k3/8/8/1p5p/1P5P/8/8/4K3 w - - 0 1',
    goal: 'promote',
    lim: 40,
    more: [
      '8/8/5k2/1p5p/1P2K2P/8/8/8 w - - 0 1',
      '3k4/8/8/p5p1/P5P1/8/8/3K4 w - - 0 1',
      '3k4/8/8/1p5p/1P5P/8/4K3/8 w - - 0 1',
    ],
  },
  {
    id: 'tempo',
    min: 1300,
    t: 'Ein Zug in Reserve',
    fen: '6k1/7p/7K/7P/8/8/6P1/8 w - - 0 1',
    goal: 'promote',
    lim: 15,
    more: ['7k/7p/7K/7P/8/8/6P1/8 w - - 0 1', '1k6/p7/K7/P7/8/8/1P6/8 w - - 0 1', 'k7/p7/K7/P7/8/8/1P6/8 w - - 0 1'],
  },
  {
    id: 'halt',
    min: 1400,
    t: 'Opposition rettet Remis',
    fen: '8/6k1/4Kp2/8/4P1P1/8/8/8 b - - 0 1',
    goal: 'draw',
    lim: 30,
    more: [
      '3K4/6k1/5p2/8/4P1P1/8/8/8 b - - 0 1',
      '8/1k6/2pK4/8/1P1P4/8/8/8 b - - 0 1',
      '4K3/1k6/2p5/8/1P1P4/8/8/8 b - - 0 1',
    ],
  },
];
const EG = {
  i: +ls.get('ot-egi', '0') || 0,
  v: 0,
  tip: 0,
  way: false,
  g: new Chess(),
  state: 'idle',
  hinted: false,
  msg: '',
  arrow: null,
  my: 'w',
  plies: 0,
};
function egRes() {
  try {
    return JSON.parse(ls.get('ot-endg', '{}')) || {};
  } catch (e) {
    return {};
  }
}
function endOpen() {
  extEnter('endg');
  if (timedEnd) return timedOpen();
  renderEnd();
  endStart();
}
function renderEnd() {
  const R = egRes();
  $('endbody').innerHTML =
    `<div class="charlist">` +
    ENDG.map((e, i) => {
      const r = R[e.id];
      return `<button class="chr eg${i == EG.i ? ' on' : ''}" data-i="${i}"><span class="ce">${r ? `<span class="chkd" data-ui="background" style="--ui-background:${r.help ? ART.gold : ART.success}">${icon('check')}</span>` : '♜'}</span><span><b>${esc(e.t)}</b><small>Ziel: ${e.goal == 'mate' ? `Matt in höchstens ${e.lim} Zügen` : e.goal == 'promote' ? 'Bauer umwandeln' : `Remis halten (${e.lim} Züge)`} · du spielst ${e.fen.split(' ')[1] == 'w' ? 'Weiß' : 'Schwarz'}</small></span></button>`;
    }).join('') +
    `</div>`;
  $('endbody')
    .querySelectorAll('.eg')
    .forEach(
      b =>
        (b.onclick = () => {
          ksZu();
          EG.i = +b.dataset.i;
          ls.set('ot-egi', String(EG.i));
          renderEnd();
          endStart();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }),
    );
}
// Jede gelöste Stellung macht der nächsten Platz. „Neu starten“ bleibt bei derselben.
const endList = e => [e.fen, ...(e.more || [])];
function endStart(v = egRes()[ENDG[EG.i].id]?.v || 0) {
  const e = ENDG[EG.i],
    all = endList(e);
  EG.v = v % all.length;
  EG.g = new Chess(all[EG.v]);
  EG.decision = null;
  EG.my = EG.g.turn();
  EG.state = 'try';
  EG.hinted = false;
  EG.tip = 0;
  EG.top = -1;
  EG.msg = '';
  EG.arrow = null;
  EG.plies = 0;
  flip = EG.my == 'b';
  boardClear();
  draw();
}
function endArrows() {
  return EG.arrow ? [['b', EG.arrow.slice(0, 4)]] : [];
}
// Zurücknehmen geht, solange der eigene Zug der letzte ist.
const endCanBack = () => ['miss', 'lost'].includes(EG.state) && EG.g.history({ verbose: true }).at(-1)?.color === EG.my;
function endWay(e) {
  const now = ['try', 'think'].includes(EG.state) ? endStep(e.id, EG.g) : null;
  return `<ol class="endWay">${[0, 1, 2].map(i => `<li${i === now ? ' aria-current="step"' : ''}>${esc(endStepText(e.id, i))}</li>`).join('')}</ol>`;
}
function endCard() {
  if (timedEnd) return timedCard();
  const e = ENDG[EG.i],
    n = Math.min(e.lim, Math.ceil(EG.plies / 2)),
    live = ['try', 'think'].includes(EG.state);
  $('otitle').textContent = trRaw(e.t);
  $('oprogtx').textContent = live ? T('end.count', { a: n, b: e.lim }) : '';
  $('otrack').innerHTML = '';
  $('onum').textContent = '';
  $('olabel').textContent =
    EG.state == 'win'
      ? '✓ Geschafft!'
      : EG.state == 'lost'
        ? 'Nicht geschafft'
        : e.goal == 'mate'
          ? 'Setz matt'
          : e.goal == 'promote'
            ? 'Wandle den Bauern um'
            : 'Halte Remis';
  $('oside').textContent = EG.my == 'w' ? 'du Weiß' : 'du Schwarz';
  const t = `<span class="thinkQ" data-say role="status">${lehrSie(EG.msg || esc(T('end.' + e.id + '.q')))}</span>`;
  $('otext').innerHTML = coOnL()
    ? coBubHTML(t, EG.state == 'win' ? 'praise' : ['lost', 'miss'].includes(EG.state) ? 'crit' : '')
    : t;
  ksNeu('weg');
  const back = endCanBack(),
    next = EG.state === 'win';
  extRow(
    back ? trRaw('Zurücknehmen') : EG.tip === 2 ? trRaw('Lösung') : EG.tip === 1 ? T('lesson.piece') : 'Tipp',
    next ? trainingOn()?.t || T('end.next') : 'Neu starten',
    back ? 'a' : next ? 'b' : '',
  );
  $('prepa').classList.toggle('hide', !live && !back);
  $('prepa').disabled = EG.state === 'think';
}
function endFinish(ok, t) {
  if (ok) tdEvent('end', { id: ENDG[EG.i].id });
  if (MEHR.da) ixEnde(ok);
  try {
    if (!EG.hinted) thinkCount(ok, thinkKey(), EG.decision);
    hjSave();
  } catch (e) {
    stErr(e);
  }
  EG.state = ok ? 'win' : 'lost';
  EG.msg = t;
  {
    const m = EG.g.history({ verbose: true }).at(-1);
    if (ok && m?.color === EG.my) boardYes($('board'), m.to, EG.hinted ? 'done' : 'star');
  }
  coFly(ok ? 'begeistert' : 'besorgt', lastTo(EG.g), {
    text: String(t || '')
      .replace(/<[^>]+>/g, '')
      .slice(0, 40),
  });
  if (ok) {
    try {
      hjCount('end', { id: ENDG[EG.i].id, help: !!EG.hinted });
    } catch (e) {
      stErr(e);
    }
    try {
      const hs = hjTrainSay('end');
      if (hs) EG.msg += ' ' + hs;
    } catch (e) {
      stErr(e);
    }
    const R = egRes(),
      e = ENDG[EG.i],
      prev = R[e.id];
    R[e.id] = { ...ST_LEARNING.endgameRecord(prev, EG.hinted, hjToday()), v: (EG.v + 1) % endList(e).length };
    ls.set('ot-endg', JSON.stringify(R));
    try {
      stPush('endg');
    } catch (x) {}
    renderEnd();
  }
  draw();
}
function endCheck() {
  const e = ENDG[EG.i],
    g = EG.g;
  if (g.in_checkmate()) {
    if (g.turn() != EG.my) {
      endFinish(true, e.goal == 'draw' ? 'Matt – das ist mehr als Remis!' : 'Matt!');
    } else endFinish(false, 'Du bist matt.');
    return true;
  }
  if (g.in_draw() || g.in_stalemate() || g.insufficient_material() || g.in_threefold_repetition()) {
    endFinish(
      e.goal == 'draw',
      e.goal == 'draw'
        ? 'Remis – gut verteidigt!'
        : g.in_stalemate()
          ? 'Patt! Der König hatte kein Feld mehr.'
          : 'Remis – das reicht hier nicht.',
    );
    return true;
  }
  const h = g.history({ verbose: true }),
    last = h[h.length - 1];
  if (last && last.flags.includes('p')) {
    const mine = last.color == EG.my;
    if (e.goal == 'promote' && mine) {
      endFinish(true, T('learn.promoted'));
      return true;
    }
    // Eine eigene neue Dame, die nicht gleich geschlagen wird, ist mehr als Remis.
    const sicher = !g.moves({ verbose: true }).some(m => m.to === last.to);
    if (e.goal == 'draw' && mine && sicher) {
      endFinish(true, T('learn.promoted'));
      return true;
    }
    if (e.goal == 'draw' && !mine && sicher) {
      endFinish(false, 'Der Bauer ist durch.');
      return true;
    }
  }
  if (Math.ceil(EG.plies / 2) >= e.lim && g.turn() == EG.my) {
    endFinish(e.goal == 'draw', e.goal == 'draw' ? T('learn.held', { n: e.lim }) : 'Zu viele Züge gebraucht.');
    return true;
  }
  return false;
}
async function endTap(n) {
  if (timedEnd) return timedTap(n);
  if (EG.state != 'try') return;
  const r = extSel(n);
  if (!r) return;
  const e = ENDG[EG.i],
    step = endStep(e.id, EG.g);
  EG.decision = EG.g.fen();
  const m = mvUci(EG.g, r.u);
  EG.plies++;
  EG.arrow = null;
  boardClear();
  EG.tip = 0;
  EG.msg = '';
  if (endCheck()) return;
  EG.top = Math.max(EG.top, endStep(e.id, EG.g) ?? -1);
  EG.state = 'think';
  draw();
  const e0 = EG.g,
    f0 = e0.fen();
  // Ausgerechnet steht die Antwort sofort fest. Eine kurze Pause lässt den eigenen Zug erst ankommen.
  const [a] = await Promise.all([endEval(f0, 500), new Promise(r => setTimeout(r, 250))]),
    reply = a?.src === 'exakt' ? (a.mate != null && endDefend(f0)) || (await evalPos(f0, 500))?.best : a?.best;
  if (EG.g !== e0 || mode != 'endg') return;
  // Verschenkt: sofort sagen, nicht erst nach zwanzig Zügen. Der eigene Zug steht noch und lässt sich zurücknehmen.
  if (endSpoiled(e.goal, EG.my, a)) {
    EG.state = 'miss';
    if (MEHR.da) ixEnde(false);
    EG.hinted = true;
    boardNo($('board'), m.to);
    EG.msg =
      '<strong>' +
      esc(T(e.goal === 'draw' ? 'end.missdraw' : 'end.misswin', { m: de(m.san) })) +
      '</strong> ' +
      esc(endStepText(e.id, step));
    draw();
    return;
  }
  if (reply) {
    mvUci(EG.g, reply);
    EG.plies++;
  }
  EG.state = 'try';
  if (!endCheck()) draw();
}
function endBack() {
  EG.g.undo();
  EG.plies--;
  EG.state = 'try';
  EG.tip = 0;
  EG.msg = '';
  EG.hinted = true;
  boardClear();
  draw();
}
async function endA() {
  if (endCanBack()) return endBack();
  if (EG.state != 'try') return;
  const e = ENDG[EG.i],
    g = EG.g,
    step = endStep(e.id, g);
  // Erster Tipp: der Schritt. Er gehört zum Unterricht und zählt nicht als Hilfe.
  if (!EG.tip && step != null) {
    EG.tip = 1;
    EG.msg = esc(endStepText(e.id, step));
    draw();
    return;
  }
  EG.hinted = true;
  thinkOn();
  if (EG.tip < 2) {
    EG.state = 'think';
    draw();
    const hit = await endPlanMove(e.id, g, e.goal, EG.my, EG.top),
      u = hit?.u;
    if (EG.g !== g || mode != 'endg') return;
    EG.state = 'try';
    EG.plan = hit;
    if (!u) {
      EG.msg = 'Kein Tipp verfügbar.';
      draw();
      return;
    }
    EG.tip = 2;
    hintSq = u.slice(0, 2);
    EG.msg = esc(T('end.piece'));
    draw();
    return;
  }
  EG.tip = 3;
  EG.arrow = EG.plan.u;
  EG.msg = esc(T(EG.plan.plan ? 'end.show' : 'end.best', { m: de(uciSan(g, EG.plan.u)) }));
  draw();
}
function endB() {
  if (timedEnd) return timedStop();
  const on = EG.state === 'win' && trainingOn();
  if (on) return on.go();
  endStart(EG.state === 'win' ? undefined : EG.v);
}

/* ---------- Eröffnungen im Listen-Stil (wie Taktik/Endspiele) ---------- */
/* Short opening lessons share their progress across mentors. */
const olT = (de, en) => (HJ_DE() ? de : trRaw(de));
function olActive() {
  return OTRAIN && OTRAIN.name === line.name && OTRAIN.side === side && ['learn', 'drill'].includes(mode)
    ? OTRAIN
    : null;
}
function olLimit() {
  const o = olActive();
  const n = o ? ST_LEARNING.limit(line, side, o.count) : line.san.length;
  // Wer nach dem Abschnitt weiterspielt, sieht nur, was schon gezogen ist.
  return o?.frei ? Math.max(n, ply) : n;
}
// Bis hierhin darf gezogen werden.
const olEnde = () => (olActive()?.frei ? line.san.length : olLimit());
/* Nach dem Abschnitt bleibt das Brett offen (Wunsch von René, 28.12.2026). frei: bis = eigene Züge bis zum Ende des nächsten Abschnitts,
   sauber = bisher ohne Fehler und Tipp, knopf = der goldene Knopf ist da, wort = was der Trainer dazu sagt.
   Wer die neuen Züge allein findet, hat den nächsten Abschnitt geschafft. Ein falscher Versuch zählt nicht, der Zug war noch nicht dran. */
function olFrei(o, sauber) {
  const bis = ST_LEARNING.sections(line, side).find(n => n > o.count);
  o.frei = bis ? { bis, sauber, knopf: true, wort: '' } : null;
}
function olFreiGut(o) {
  const f = o.frei;
  f.knopf = false;
  f.wort = f.sauber ? T('ol.known') : vlPick(coach(), 'pr');
  if (o.solved.size < f.bis) return;
  if (f.sauber) {
    const m = lmGet(),
      rec = ST_LEARNING.record(m[line.name], line, side, f.bis, 'recall', { errors: 0, hints: 0 }, Date.now());
    m[line.name] = rec.entry;
    ls.set('ot-lm', JSON.stringify(m));
    stPush('lm');
    TV.sk = null;
    tdEvent('opening', { name: o.name, side: o.side, count: f.bis, stage: 'recall', passed: true });
    o.feedback = T('ol.got', { n: f.bis });
  }
  o.count = f.bis;
  olFrei(o, f.sauber);
}
function olFreiFalsch(o, von, nach) {
  const f = o.frei;
  f.knopf = true;
  f.sauber = false;
  f.wort = lehrSie(olWarum(line, ply, von + nach));
}
// Der eigene Zug stimmt, kommt in dieser Variante aber erst später.
function olSpaeter(l, i, u) {
  const figur = k => new Chess(lineFullFen(l, k)).get(u.slice(0, 2))?.type,
    k = l.uci.findIndex((x, k) => k > i && (k - i) % 2 === 0 && x.slice(0, 4) === u.slice(0, 4));
  return k > 0 && figur(k) === figur(i);
}
// Warum der Zug u an der Stelle i dieser Variante nicht passt
function olWarum(l, i, u) {
  const pos = lineFullFen(l, i),
    nachZug = u => {
      const g = new Chess(pos),
        m = mvUci(g, u);
      return { g, m };
    },
    { g, m } = nachZug(u),
    soll = nachZug(l.uci[i]);
  // Steht der Zug in einer anderen Eröffnung an derselben Stelle, ist er gut, nur hier nicht dran.
  const auch = DATA.some(d => d.lines.some(x => x.uci[i]?.slice(0, 4) === u.slice(0, 4) && x.fen[i] === l.fen[i]));
  return openMate(g)
    ? T('ol.mate', { m: de(m.san) })
    : olSpaeter(l, i, u)
      ? T('ol.later', { m: de(m.san) })
      : auch
        ? T('ol.also', { m: de(soll.m.san) })
        : openWorst(g).loss > openWorst(soll.g).loss
          ? T('ol.loses', { m: de(m.san) })
          : T('ol.other', { m: de(m.san) });
}
// Die nächste Lektion dieser Eröffnung, auch wenn der Lernplan heute keine mehr vorsieht
function olFolge(o) {
  const s = ST_LEARNING.state(lmGet()[line.name], line, side, o.frei.bis),
    hilfe = (ST_LEARNING.profiles[o.mentor] || ST_LEARNING.profiles.erna).guided;
  return {
    rep: o.rep,
    count: o.frei.bis,
    stage: !s.seen ? 'see' : hilfe && !s.guided ? 'guide' : 'recall',
    review: false,
    mentor: o.mentor,
    name: o.name,
    side: o.side,
  };
}
function olSpec(only, mentor = coach().id, daily = false) {
  const x = daily
    ? ST_LEARNING.dailyOpening(REP, lmGet(), mentor, Date.now())
    : ST_LEARNING.next(REP, lmGet(), mentor, Date.now(), only);
  return x ? Object.assign({}, x, { mentor, name: REP[x.rep].line.name, side: REP[x.rep].side }) : null;
}
function olStage(o) {
  return o.review
    ? olT('Wiederholen', 'Review')
    : o.stage === 'see'
      ? olT('Kennenlernen', 'Discover')
      : o.stage === 'guide'
        ? olT('Mit Hilfe üben', 'Guided practice')
        : olT('Selbstständig spielen', 'Recall');
}
function olTitle(o) {
  return olStage(o) + ': ' + trRaw(o.name);
}
function olDetail(o) {
  return (
    trRaw(o.side === 'b' ? 'Schwarz' : 'Weiß') +
    ' · ' +
    olT('Die ersten {n} eigenen Züge', 'Your first {n} moves').replace('{n}', o.count) +
    ' · ' +
    (o.stage === 'see'
      ? olT('Zug für Zug mit Erklärung', 'Step by step with explanations')
      : o.stage === 'guide'
        ? olT('Hinweise erlaubt', 'Hints welcome')
        : olT('ohne Fehler und ohne Hinweise', 'without mistakes or hints'))
  );
}
function olStart(spec, story) {
  ksZu();
  guard(() => {
    const r = REP[spec.rep];
    if (!r) return;
    if (!story) {
      HJ.train = null;
      hjBackHide();
    }
    if (view !== 'auto') setView('auto');
    W = r.w;
    line = r.line;
    side = r.side;
    $('rep').value = String(spec.rep);
    ls.set('ot-rep', String(spec.rep));
    OTRAIN = Object.assign({}, spec, {
      name: line.name,
      side,
      count: Math.min(spec.count, ST_LEARNING.ownCount(line, side)),
      visited: new Set(),
      solved: new Set(),
      hinted: new Set(),
      mistakes: {},
      done: false,
      frei: null,
    });
    flip = side === 'b';
    info();
    setMode(spec.stage === 'see' ? 'learn' : 'drill', true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
function olStatus() {
  const o = olActive();
  $('grid').classList.toggle('ol-active', !!o);
  const testing = !!o && o.stage === 'recall' && !o.done;
  $('grid').classList.toggle('ol-test', testing);
  const el = $('openingLesson');
  if (!o) {
    el.classList.add('hide');
    return;
  }
  // Der Trainer sagt in seiner Blase unter den Kreisen, worum es geht. Was man tun kann, steht im Band (o.taten).
  // Beim selbstständigen Spielen gibt es nur eine Blase, die sprechende (pop). Sonst steckte sie am Handy unter dem Rand.
  el.classList.toggle('hide', testing);
  // Vorgelesen wird, was der Trainer sagt. Stufe, Abschnitt und Termin stehen nur da.
  el.innerHTML = coBubHTML('<p class="olStufe" data-still></p><p class="olWort"></p>');
  el.firstElementChild.id = 'olBlase';
  o.taten = [];
  const [b, p] = el.querySelectorAll('.cotx>p');
  const dazu = t => p.insertAdjacentHTML('beforeend', `<span data-still> ${esc(t)}</span>`);
  b.textContent =
    olStage(o) + ' · ' + olT('Die ersten {n} eigenen Züge', 'Your first {n} moves').replace('{n}', o.count);
  p.textContent =
    o.frei?.wort || lehrSie(o.feedback || (o.stage === 'recall' ? '' : T('ol.start.' + o.stage))) || olDetail(o);
  if (o.stage === 'guide' && !o.done && myDrill()) {
    const u = line.uci[ply];
    if (!hintSq) hintSq = u.slice(0, 2);
    o.hinted.add(ply);
    b.textContent += ' · ' + u.slice(0, 2) + ' → ' + u.slice(2, 4);
  }
  const button = (label, fn, cls = 'btn pri') =>
    o.taten.push({ k: 'ol' + o.taten.length, gold: cls !== 'btn', ic: 'forward', t: label, f: fn });
  if (!o.done && o.stage === 'see' && ply === olLimit()) {
    const gap = Array.from({ length: ply }, (_, i) => i).find(i => !o.visited.has(i));
    if (gap != null)
      button(olT('Fehlende Züge ansehen', 'View skipped moves'), () => {
        ply = gap;
        draw();
      });
  }
  // Wer selbst weiterzieht, braucht den Knopf nicht. Nach einem falschen Zug ist er wieder da.
  if (o.done && o.frei?.knopf !== false) {
    const mission = hjMis('line');
    const next =
      mission?.task.count && o.stage === 'see'
        ? { ...o, stage: 'recall' }
        : olSpec(o.rep, o.mentor) || (o.frei && olFolge(o));
    // Aus dem Tagesplan geht der Plan vor, der nächste Lernschritt bleibt daneben.
    const on = o.passed && trainingOn();
    if (on) button(on.t, on.go);
    if (!o.passed) button(olT('Abschnitt wiederholen', 'Retry section'), () => olStart(o, !!HJ.train));
    else if (next)
      button(
        next.count > o.count
          ? T(next.count > o.count + 1 ? 'ol.on' : 'ol.on1', { a: o.count + 1, b: next.count })
          : olT('Nächster Lernschritt', 'Next learning step') + ' · ' + olStage(next),
        () => olStart(next, !!mission),
        on ? 'btn' : undefined,
      );
    else {
      const s = ST_LEARNING.segment(lmGet()[o.name], o.side, o.count);
      if (s && s.due)
        dazu(
          olT('Wiederholen', 'Review') +
            ' · ' +
            new Date(s.due).toLocaleDateString(LANG, { day: 'numeric', month: 'short' }),
        );
      if (!on) {
        // Die Eröffnung sitzt fürs Erste. Der Lernpfad sagt, was darauf aufbaut.
        const way = lwSteps(o.rep),
          step = way[0].done && way.find(lwOpenStep);
        if (step) {
          dazu(T('lw.after', { o: trRaw(o.name) }));
          button(step.h + ': ' + step.t, () => {
            if (step.k !== 'plan') return lwGo(step);
            TR.back = { td: 'lernpfad', y: 0, lw: o.rep };
            goTab('train');
            step.go(trRaw(o.name));
          });
        }
        const home = trainingHome();
        button(home.t, home.go, step ? 'btn' : undefined);
      }
    }
  }
}
function olLearnEnd() {
  const o = olActive();
  if (!o || o.stage !== 'see' || o.done) return;
  o.visited.add(ply);
  const n = olLimit();
  if (ply !== n || Array.from({ length: n + 1 }, (_, i) => i).some(i => !o.visited.has(i))) return;
  olFinish();
}
// Nur abgeschlossene Versuche derselben Variante, Farbe und Abschnittslänge vergleichen.
function olReview(o, previous) {
  if (o.stage !== 'recall') return '';
  if (o.passed) return previous?.passed === false ? T('lesson.improved') : '';
  const candidates = Object.keys(o.mistakes)
    .map(Number)
    .filter(
      i => Number.isInteger(i) && i >= 0 && i < olLimit() && i % 2 === (o.side === 'b' ? 1 : 0) && o.mistakes[i] > 0,
    );
  const repeated = i => o.mistakes[i] > 1 || previous?.mistakes?.[i] > 0;
  const i = candidates.find(repeated) ?? candidates[0];
  if (i === undefined) return o.hinted.size ? T('lesson.hint') : '';
  return T(repeated(i) ? 'lesson.repeat' : 'lesson.retry', { n: Math.floor(i / 2) + 1, move: de(line.san[i]) });
}
function olFinish() {
  const o = olActive();
  if (!o || o.done) return;
  if (o.stage !== 'see' && o.solved.size < o.count) return;
  const m = lmGet(),
    result = { errors: errs, hints: o.hinted.size, mistakes: o.mistakes };
  const previous = ST_LEARNING.segment(m[line.name], side, o.count)
    ?.attempts?.filter(a => a.stage === 'recall')
    .at(-1);
  const rec = ST_LEARNING.record(m[line.name], line, side, o.count, o.stage, result, Date.now());
  m[line.name] = rec.entry;
  o.done = true;
  o.passed = rec.passed;
  o.feedback =
    olReview(o, previous) ||
    (rec.passed
      ? o.stage === 'see'
        ? olT('Angesehen. Als Nächstes probierst du es selbst.', 'Viewed. Next, try it yourself.')
        : o.stage === 'guide'
          ? olT(
              'Mit Unterstützung geschafft. Das zählt als Fortschritt.',
              'Completed with support. That counts as progress.',
            )
          : olT(
              'Selbstständig geschafft. Wir wiederholen mit Abstand.',
              'Completed independently. We will review after a break.',
            )
      : olT(
          'Geschafft mit Unterstützung. Für den selbstständigen Nachweis versuche diesen Abschnitt erneut — dein Fortschritt bleibt erhalten.',
          'Completed with support. Try this section again for independent recall — your progress is kept.',
        ));
  ls.set('ot-lm', JSON.stringify(m));
  stPush('lm');
  TV.sk = null;
  tdEvent('opening', {
    name: o.name,
    side: o.side,
    count: o.count,
    stage: o.stage,
    passed: rec.passed,
    p: Object.keys(o.mistakes)[0],
  });
  if (rec.passed) hjCount('line');
  if (o.stage !== 'see') {
    olFrei(o, rec.passed);
    if (o.frei && rec.passed && !olReview(o, previous)) o.feedback = lehrSie(T('ol.free'));
    // Kurz danach antwortet der Gegner, dann ist man wieder am Zug.
    if (o.frei) {
      const id = reqId;
      busy = true;
      setTimeout(() => {
        if (reqId !== id) return;
        busy = false;
        autoDrill();
      }, 900);
    }
  }
  olNextPaint();
  olStatus();
  msg('');
}
function olLegacyResult(clean) {
  const m = lmGet(),
    old = m[line.name] || {},
    now = Date.now();
  let e = old;
  // Keep full attempt histories only for scheduled repertoire lines (200 kB state limit).
  if (!REP.some(r => r.line === line && r.side === side)) {
    e = { ...old, updated: now, clean: !!old.clean || clean, learning: old.learning || {} };
  } else
    ST_LEARNING.sections(line, side).forEach(count => {
      const r = ST_LEARNING.record(e, line, side, count, 'recall', { errors: errs, hints: openingHints }, now);
      e = r.entry;
      tdEvent('opening', { name: line.name, side, count, stage: 'recall', passed: r.passed });
    });
  e.n = (old.n || 0) + 1;
  m[line.name] = e;
  ls.set('ot-lm', JSON.stringify(m));
  TV.sk = null;
  stPush('lm');
}
function olProgress(e, r) {
  const ss = ST_LEARNING.sections(r.line, r.side),
    a = ss.map(n => ST_LEARNING.state(e, r.line, r.side, n)),
    seen = a.filter(s => s.seen).length,
    guided = a.filter(s => s.guided).length,
    master = a.filter(s => (s.days || []).length >= 2).length;
  return olT(
    'Abschnitte: {s} angesehen · {g} geübt · {m}/{n} gefestigt',
    'Sections: {s} viewed · {g} practised · {m}/{n} retained',
  )
    .replace('{s}', seen)
    .replace('{g}', guided)
    .replace('{m}', master)
    .replace('{n}', ss.length);
}
function olDueEntry(e) {
  return !!(
    e &&
    e.learning &&
    Object.values(e.learning).some(s => s.days && s.days.length && s.due && s.due <= Date.now())
  );
}

function lmGet() {
  try {
    return JSON.parse(ls.get('ot-lm', '{}')) || {};
  } catch (e) {
    return {};
  }
}
let lastDone = '';
/* Wiederholung nach Vergessenskurve */
const DAY = 86400000;
function srsDue(e) {
  return olDueEntry(e);
}
function srsLbl(e) {
  if (!e) return T('srs.new');
  if (!e.learning) return olT('Frühere Übung gespeichert', 'Previous practice saved');
  if (srsDue(e)) return T('srs.due');
  const times = Object.values(e.learning)
    .filter(s => s.days && s.days.length && s.due)
    .map(s => s.due);
  if (!times.length) return olT('Gelerntes weiterüben', 'Continue learning');
  const d = Math.ceil((Math.min(...times) - Date.now()) / DAY);
  return d <= 1 ? T('srs.tom') : T('srs.in', { n: d });
}
function srsCount() {
  return new Set(ST_LEARNING.reviews(REP, lmGet(), Date.now()).map(x => x.rep)).size;
}
function lineDone(clean) {
  const key = reqId + '|' + line.name;
  if (lastDone == key) return;
  lastDone = key;
  olLegacyResult(clean);
  try {
    hjCount('line', { help: !clean });
  } catch (e) {
    stErr(e);
  }
  olNextPaint();
}

// Der goldene Knopf neben den Kreisen: die nächste Lektion.
function olNextPaint() {
  const next = olSpec(),
    bt = $('olNext');
  bt.classList.toggle('hide', !next);
  if (next) {
    bt.textContent = olStage(next) + ' · ' + trRaw(next.name);
    bt.onclick = () => olStart(next);
  }
}
