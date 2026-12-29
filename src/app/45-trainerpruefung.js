/* ================= Trainer-Prüfungen: der alte Lehrer als Gegner =================
   Alternativ zum Duell genügt eine fehlerfreie Lernprobe am Hauptbrett.
   Gilt nur für Trainer, die beim Update noch gesperrt waren (bereits freigeschaltete bleiben: HJ.s.exam[id]='alt').
   Der Lehrer spielt auf deiner Elo – die Hürde ist der Aspekt, nicht die Spielstärke. Bei Gustav zählt das Ergebnis gar nicht (any).
   Nach drei Versuchen mit erfülltem Aspekt, aber ohne Sieg, reicht auch ein Remis. */
const EX_CHAIN = [
  {
    id: 'erna',
    by: 'gustav',
    a: 'safe',
    any: true,
    prep: 'taktik',
    t: ['Nichts stehen lassen', 'Leave nothing hanging'],
    r: [
      'Wer gewinnt, ist mir gleich. Lass nur keine Figur stehen, die der andere einfach nehmen kann. Ich höre jeden Zug.',
      'I don’t care who wins. Just don’t leave a piece where the other side can simply take it. I hear every move.',
    ],
    ok: [
      'Keine einzige Figur verschenkt. Geh zu Erna – sie wartet mit Apfelkuchen.',
      'Not a single piece given away. Go to Erna – she’s waiting with apple cake.',
    ],
  },
  {
    id: 'theo',
    by: 'erna',
    a: 'promo',
    prep: 'endspiel',
    t: ['Bauern führen', 'Lead your pawns'],
    r: [
      'Gewinn gegen mich, und zwar mit einer Umwandlung, Kind. Ein Bauer muss bis ganz nach hinten.',
      'Beat me, child – with a promotion. One pawn has to make it all the way.',
    ],
    ok: [
      'Fein gemacht, mein Schatz. Theo im Tal soll dich weiter schleifen.',
      'Well done, my dear. Theo in the valley shall polish you further.',
    ],
  },
  {
    id: 'fridolin',
    by: 'theo',
    a: 'clean',
    prep: 'taktik',
    t: ['Sauber spielen', 'Play clean'],
    r: [
      'Gewinn ohne einen einzigen Patzer. Ich prüfe danach jeden Zug.',
      'Win without a single blunder. I’ll check every move afterwards.',
    ],
    ok: [
      'Sauber. Kein Patzer. Fridolin in der Bibliothek wird zufrieden sein.',
      'Clean. No blunder. Fridolin in the library will be pleased.',
    ],
  },
  {
    id: 'irina',
    by: 'fridolin',
    a: 'book',
    prep: 'auto',
    t: ['Eröffnungstreue', 'True to the book'],
    r: [
      'Spielen Sie acht Züge lang eine bekannte Eröffnung sauber nach – und gewinnen Sie danach.',
      'Play a known opening cleanly for eight moves – and then win.',
    ],
    ok: [
      'Bemerkenswert. Gehen Sie zu Irina. Sie ist strenger als ich.',
      'Remarkable. Go to Irina. She is stricter than I am.',
    ],
  },
];
const exDef = id => EX_CHAIN.find(x => x.id == id);
const exCo = id => {
  const c = COACHES.find(x => x.id == id) || { id, n: id, e: '' };
  let n = c.n;
  try {
    n = trS(c.n) || c.n;
  } catch (e) {}
  return Object.assign({}, c, { n });
};
const EX = { on: false, x: null, checking: false };
/* Prüfungsgegner: verborgene Figuren in CHARS, damit Spiel, Elo und Gegnerkarte normal funktionieren */
EX_CHAIN.forEach(d => {
  const c = exCo(d.by);
  CHARS.push({
    id: 'ex_' + d.by,
    e: c.e,
    n: c.n,
    elo: 900,
    d: stT(d.t),
    ow: ['Italienisch', 'Damengambit'],
    ob: ['Caro-Kann', 'Französisch'],
    hid: true,
    exam: d.id,
  });
});
{
  const a0 = hjAv;
  hjAv = function (id) {
    return a0.call(this, typeof id == 'string' && id.startsWith('ex_') ? id.slice(3) : id);
  };
}
function exState() {
  const S = HJ.s || {};
  if (!S.exam) S.exam = {};
  const E = S.exam;
  if (!E.__init && EX.l0 && HJ.s) {
    E.__init = 1;
    EX_CHAIN.forEach(d => {
      if (!EX.l0(d.id)) E[d.id] = E[d.id] || 'alt';
    });
  }
  return E;
}
/* Sperre: Reise-Tor wie bisher UND bestandene Prüfung */
{
  const l0 = hjLocked;
  EX.l0 = l0;
  hjLocked = function (id) {
    if (!exDef(id)) return l0.apply(this, arguments);
    const E = exState(),
      r = l0.apply(this, arguments);
    // Beginnt die Reise von vorn, bleibt jeder Trainer, den du schon hast.
    if (r && HJ.s.ngp && E[id]) return false;
    if (r || !hjGateOn()) return r;
    return !E[id];
  };
}
const exGateOpen = id => !EX.l0(id);
const exPassed = id => !!exState()[id];
const exReady = id => exDef(id) && hjGateOn() && exGateOpen(id) && !exPassed(id);
function exTries(id) {
  const S = HJ.s;
  S.exTry = S.exTry || {};
  return (S.exTry[id] = S.exTry[id] || { n: 0, part: 0 });
}
function exStart(id) {
  const d = exDef(id);
  if (!exReady(id)) return;
  const c = CHARS.find(x => x.id == 'ex_' + d.by);
  c.elo = Math.max(400, Math.min(2200, Math.round((HJ.s.elo || 800) / 50) * 50));
  try {
    SAY_CHAR[c.id] = { start: [stT(d.r)] };
  } catch (e) {
    stErr(e);
  }
  spGuard(() => {
    EX.on = true;
    EX.x = id;
    SP.c = c.id;
    ls.set('ot-char', c.id);
    side = 'w';
    if (view != 'spiel') setView('spiel');
    setMode('play', true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
{
  const p0 = pop;
  pop = function () {
    const r = p0.apply(this, arguments);
    try {
      if (EX.on && view == 'spiel' && mode == 'play' && curChar().id.startsWith('ex_')) {
        const d = exDef(EX.x);
        $('otext').insertAdjacentHTML(
          'beforeend',
          `<p class="exst">${icon('target')} <b>${esc(stT(['Prüfung', 'Exam']))}:</b> ${esc(stT(d.t))}</p>`,
        );
      }
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
/* Bewertung nach der Partie */
async function exAspect(d, g, my) {
  const h = g.history({ verbose: true });
  // Zwanzig eigene Züge oder ein Sieg, sonst wäre schnelles Verlieren der bequemste Weg.
  if (d.a == 'safe') {
    if (h.length < 39 && !(g.in_checkmate() && g.turn() != my)) return false;
    try {
      const s = await tvQuick(trainerPgn(), my);
      return !!s && !s.mot.hang;
    } catch (e) {
      stErr(e);
      return false;
    }
  }
  if (d.a == 'promo') return h.some(m => m.color == my && m.promotion);
  if (d.a == 'book') {
    const op = detectOpening(
      START_FEN,
      h.map(m => m.from + m.to + (m.promotion || '')),
      {},
    );
    return !!op && op.len >= 16;
  }
  if (d.a == 'clean') {
    try {
      const s = await tvQuick(trainerPgn(), my);
      return !!s && !(s.blun || 0) && !(s.mmate || 0);
    } catch (e) {
      stErr(e);
      return false;
    }
  }
  return false;
}
{
  const ce = coEnd;
  coEnd = function () {
    const r = ce.apply(this, arguments);
    try {
      exAfter();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
async function exAfter() {
  if (!EX.on || view != 'spiel' || mode != 'play' || !game) return;
  const c = curChar();
  if (!c.id.startsWith('ex_')) return;
  const d = exDef(EX.x),
    res = hjEloRes();
  if (!d || !res) return;
  EX.on = false;
  const won = res == (side == 'w' ? '1-0' : '0-1'),
    draw = res == '1/2-1/2',
    T = exTries(d.id),
    old = exCo(d.by),
    nw = exCo(d.id);
  T.n++;
  if (d.a == 'clean' || d.a == 'safe') {
    coSay(stT(['{n} prüft deine Züge …', '{n} is checking your moves …']).replace('{n}', old.n), 'think', [], {
      force: true,
      by: old,
    });
  }
  const ok = await exAspect(d, game, side);
  if (ok && (d.any || won || (draw && T.part >= 3))) {
    exState()[d.id] = 'ok';
    HJ.s.xp = (HJ.s.xp || 0) + 50;
    hjSave();
    coSay(
      `${stT(d.ok)} ${stT(['Neuer Trainer: {n}.', 'New trainer: {n}.']).replace('{n}', nw.n)}`,
      'praise',
      [
        {
          t: stT(['{n} als Trainer wählen', 'Choose {n} as trainer']).replace('{n}', nw.n),
          pri: true,
          f: () => {
            CO.id = d.id;
            CO.on = true;
            ls.set('ot-coach', d.id);
            ls.set('ot-coach-on', '1');
            coSay(
              stT([
                '{n} schaut dir ab jetzt über die Schulter.',
                '{n} is watching over your shoulder from now on.',
              ]).replace('{n}', nw.n),
              '',
              [],
              { force: true },
            );
            coMenu();
          },
        },
      ],
      { force: true, by: old },
    );
    try {
      hjToast(
        stT(['Prüfung bestanden: {n} ist dein neuer Trainer', 'Exam passed: {n} is your new trainer']).replace(
          '{n}',
          nw.n,
        ),
        50,
      );
    } catch (e) {
      stErr(e);
    }
    return;
  }
  if (ok) T.part++;
  hjSave();
  const same = stT(['Achte noch einmal auf meine Bedingung: {a}', 'Mind my condition once more: {a}']).replace(
    '{a}',
    stT(d.r),
  );
  const again = { t: stT(['Nochmal antreten', 'Try again']), pri: true, f: () => exStart(d.id) },
    prep = d.prep ? [{ t: stT(['Vorbereiten', 'Prepare']), f: () => guard(() => setView(d.prep)) }] : [];
  const msg = ok
    ? T.part >= 3
      ? stT([
          'Den Teil hast du gemeistert, nur der Sieg fehlt. Beim nächsten Mal reicht mir auch ein Remis.',
          'You’ve mastered that part, only the win is missing. Next time a draw is enough for me.',
        ])
      : stT([
          'Fast! Den Aspekt hast du erfüllt – jetzt fehlt nur noch der Sieg.',
          'Almost! You met the requirement – now only the win is missing.',
        ])
    : d.any
      ? same
      : won
        ? stT([
            'Gewonnen, ja – aber nicht so, wie ich es verlangt habe: {a}',
            'You won, yes – but not the way I asked: {a}',
          ]).replace('{a}', stT(d.r))
        : stT([
            'Diesmal nicht. Schau dir die Partie an und versuch es nochmal.',
            'Not this time. Look at the game and try again.',
          ]);
  coSay(lehrSie(msg, d.by), '', [again, ...prep], { force: true, by: old });
}
/* Trainerliste: gesperrte Trainer zeigen die Prüfung, sobald das Reise-Tor offen ist */
{
  const r0 = renderCoaches;
  renderCoaches = function () {
    const r = r0.apply(this, arguments);
    try {
      exCoachList();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
function exCoachList() {
  const el = $('colist');
  if (!el) return;
  EX_CHAIN.forEach(d => {
    if (!exReady(d.id)) return;
    const i = COACHES.findIndex(c => c.id == d.id),
      row = el.children[i];
    if (!row) return;
    const tries = exTries(d.id),
      old = exCo(d.by);
    row.classList.remove('lockd');
    row.classList.add('exready');
    const box = document.createElement('div');
    box.className = 'exbox';
    box.innerHTML = `<p><b>${esc(stT(['Prüfung bei {n}', 'Exam with {n}']).replace('{n}', old.n))}</b></p><p>${esc(T('exam.about.' + d.id))}</p><details><summary>${esc(T('learn.duel'))} · ${esc(stT(d.t))}</summary><p>${esc(stT(d.r))}</p></details>${tries.n ? `<small>${esc(stT(['Versuche: {n}', 'Attempts: {n}']).replace('{n}', tries.n))}</small>` : ''}<div class="cobtns"><button class="btn pri" data-study>${esc(T('learn.test'))}</button><button class="btn" data-ex="${d.id}">${esc(T('learn.duel'))}</button></div>`;
    row.appendChild(box);
    box.querySelector('[data-study]').onclick = e => {
      e.stopPropagation();
      closeCoaches();
      studyStart(d.id);
    };
    box.querySelector('[data-ex]').onclick = e => {
      e.stopPropagation();
      closeCoaches();
      exStart(d.id);
    };
  });
}
/* Hinweis, sobald eine Prüfung neu möglich ist */
{
  const s0 = hjSave;
  hjSave = function () {
    const r = s0.apply(this, arguments);
    try {
      exAnnounce();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
function exAnnounce() {
  const E = exState();
  EX_CHAIN.forEach(d => {
    if (exReady(d.id) && !(E.ann || {})[d.id]) {
      E.ann = E.ann || {};
      E.ann[d.id] = 1;
      const old = exCo(d.by),
        nw = exCo(d.id);
      try {
        hjToast(
          stT([
            '{a} wartet auf dich – erst nach der Prüfung bei {b}. Trainer → {a}.',
            '{a} is waiting for you – after the exam with {b}. Trainer → {a}.',
          ])
            .replace(/\{a\}/g, nw.n)
            .replace('{b}', old.n),
        );
      } catch (e) {
        stErr(e);
      }
    }
  });
}
{
  const t0 = hjLockTx;
  hjLockTx = function (id) {
    try {
      if (exReady(id))
        return stT(['Erst nach der Prüfung bei {n}', 'Only after the exam with {n}']).replace(
          '{n}',
          exCo(exDef(id).by).n,
        );
    } catch (e) {
      stErr(e);
    }
    return t0.apply(this, arguments);
  };
}
