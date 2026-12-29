// Der Einstieg bleibt Bestandteil der Aufgabe, unabhängig von der sichtbaren Registerkarte.
const LESSON_TOPICS = {
  erna: [1, 4, 8, 9],
  gustav: [7, 8, 13, 9],
  theo: [14, 16, 19, 22],
  fridolin: [43, 36, 20, 21],
  irina: [45, 30, 46, 48],
};
function lessonTopics() {
  const ids = LESSON_TOPICS[tdMethod().id] || LESSON_TOPICS.erna;
  return ids.filter(id => LP_DECK[id]?.length);
}
const lessonCards = () => lessonWahl().go();
/* Was als Nächstes drankommt, wenn nichts fällig ist. Kachel und Start fragen dieselbe Stelle, deshalb stimmt das Bild. */
function lessonWahl() {
  const s = lpLoad(),
    task = tdPlan().tasks.find(t => t.action === 'lp' && !t.done);
  if (task?.probe) return { t: T('lp.probe'), go: () => trainingLaunch(task) };
  const repeat = Object.entries(s.lessons || {})
    .filter(([k, v]) => /^capture-[01]$/.test(k) && v.next <= hjToday())
    .sort((a, b) => a[1].next.localeCompare(b[1].next))[0];
  if (repeat) return { t: T('class.capture'), go: () => lessonCapture(0, Number(repeat[0].slice(-1))) };
  const ids = lessonTopics(),
    due = Object.values(s.cards)
      .filter(c => c.next <= hjToday() && ids.includes(c.id))
      .sort((a, b) => a.next.localeCompare(b.next))[0];
  const own = chainCur();
  if (own && chainNext(own) === 'cmp') return { t: T('chain.title.' + own.t), go: () => chainRun('cmp') };
  const position = own && chainCheck(own, own.color);
  if (position && ['orig', 'rep', 'again'].includes(chainNext(own))) {
    const id = { hang: 8, mate: 9, mated: 21 }[own.t] || 43,
      moves = own.pre + ' ' + own.best;
    return {
      art: artRow([0, own.fen, moves]),
      t: T('chain.title.' + own.t),
      go: () =>
        lessonStart({
          id: 'own-' + own.game + '-' + position.fen().split(' ')[5],
          fen: own.fen,
          moves,
          lp: {
            id,
            privateCard: true,
            chain: { sig: HJ.s.chain.cur, step: chainNext(own) },
            source:
              T('chain.source', { d: new Date(own.at * 1000).toLocaleDateString(LANG) }) +
              ' · #' +
              own.game +
              ' · ' +
              T('mt.card.move', { n: position.fen().split(' ')[5] }),
            mine: own.mine,
            number: 1,
            total: 1,
          },
        }),
    };
  }
  if (task) {
    const c = task.cards?.[task.solved || 0] || task.cards?.[0];
    return { ...(c ? lessonZeile(c) : {}), go: () => trainingLaunch(task) };
  }
  // Weiterzählen erst beim Start, nicht schon beim Ansehen der Kachel
  const weiter = f => () => {
    const x = lpLoad();
    x.mix = (x.mix || 0) + 1;
    f?.(x);
    lpStore(x);
  };
  // Jede zweite freie Karte ist ein Grundsatz.
  if ((s.mix || 0) % 2) {
    const i = lessonRule();
    return {
      ...lessonBild({ id: 'regel', i }),
      go: () => {
        weiter()();
        lpExample(i);
      },
    };
  }
  // Neue Strategiekarten wechseln sich mit den übrigen Lernkarten ab.
  const strategy = strategyPick();
  if (strategy && (strategy.review || !((s.turn || 0) % 2)))
    return {
      ...lessonStrategie(strategy),
      go: () => {
        weiter(x => (x.turn = (x.turn || 0) + 1))();
        trainingLaunch({ action: 'lp', go: () => strategyStart() });
      },
    };
  const dreh = weiter(x => {
    if (strategy) x.turn++;
    if (x.personal?.length && !due) x.cursor = (x.cursor || 0) + 1;
  });
  if (!due && s.personal?.length && !((s.cursor || 0) % 2)) {
    const card = s.personal[((s.cursor || 0) / 2) % s.personal.length];
    return {
      art: artRow([0, card.fen, card.moves]),
      t: lessonTitle(card),
      go: () => {
        dreh();
        lessonStart(card);
      },
    };
  }
  const id = due?.id || ids.find(id => lpRefresh(s.skills[id])) || ids.find(id => !lpReady(s.skills[id])) || ids[0];
  return {
    ...lessonZeile({ id, key: lpFreeRows(id)[0]?.[0] }),
    go: () => {
      dreh();
      lpFree(id);
    },
  };
}
function lessonRule() {
  const s = lpLoad(),
    i = s.ruleIndex || 0,
    own = grOpen()[0];
  // Ein Grundsatz aus den eigenen Partien geht vor.
  if (own != null) return own;
  const due = Object.keys(s.rules || {})
    .filter(k => +k >= 0 && +k < 22 && s.rules[k].next <= hjToday())
    .sort((a, b) => s.rules[a].next.localeCompare(s.rules[b].next));
  if (due.length) return +due[0];
  const start = { erna: 2, gustav: 1, theo: 3, fridolin: 12, irina: 17 }[tdMethod().id] || 0;
  return (start + i) % 22;
}
function lessonStart(p) {
  TC.mt = null;
  tacLeer();
  soPlay({ ...p, review: 1, themes_de: [lessonTitle(p)] });
}
function lessonTitle(p) {
  const c = p.lp;
  if (c.privateCard && c.title) return c.title;
  if (c.capture) return T('class.capture');
  // Themen mit Leiter nennen die Zugzahl, das Wort „Beispiel“ weicht dafür (59b-zugtiefe.js).
  if (c.free) return (lpTiefe(c.id, c.key) && ztZeigen() ? '' : T('class.example') + ' · ') + lpTitel(c);
  if (c.probe) return T('lp.probe') + ' · ' + c.number;
  if (c.rule != null && !c.pace) return T('lp.rule' + c.rule);
  return (c.pace ? T('lp.rush') + ' · ' : '') + lpTitel(c);
}
// Dieselbe Auswahl für Vorschau und Start: zuerst eine noch unbekannte Stellung.
function lessonPick(id) {
  const s = lpLoad(),
    avoid = new Set(
      [
        ...(s.probe?.cards || []),
        ...(JSON.parse(ls.get('ot-today', 'null'))?.tasks || []).flatMap(t => t.cards || []),
      ].map(c => c.key),
    );
  const pool = LP_DECK[id].filter(r => lpActive(id, r) && !avoid.has(r[0]));
  return pool.find(r => !s.familiar?.[r[0]]) || pool[0] || null;
}
function lessonTravel(id, pace = 0) {
  const pick = lessonPick(id);
  if (!pick) return;
  const [key, fen, moves, rating, kind, answers] = pick;
  lessonStart({ id: key, fen, moves, rating, lp: { travel: true, id, pace, kind, answers, number: 1, total: 1 } });
}
// Frei üben unter Trainieren, ohne Wertung: vier Themen der Lehrperson, Zeitdruck, Endspiel mit Uhr, Vorgaben.
// Reihe auf „Trainieren“: Endspiele zu den Partiephasen, Figuren, Strategie und Rechnen zu den Regeln, alles andere ist Taktik.
const lessonRow = k =>
  /^end\.|^strategy\.transition/.test(k)
    ? 'phases'
    : /^(piece|strategy|file|calc|pawn)\.|^safety\.trade/.test(k)
      ? 'rules'
      : 'tactics';
// Freie Übungen ohne Wertung, jede bei ihrem Thema
function lessonFree() {
  const ids = lessonTopics(),
    speed = ids.at(-1),
    seconds = speed === 9 ? 10 : 30;
  const out = [];
  for (const id of ids) {
    const pick = lessonPick(id),
      label = LP_SKILLS[id - 1].label;
    if (!pick) continue;
    const u = pick[2].split(' ')[0],
      flip = pick[1].split(' ')[1] === 'w';
    out.push({
      id: 'trip-' + id,
      row: lessonRow(LP_SKILLS[id - 1].id),
      art: BI_MOVE[id]
        ? biPuzzle([BI_MOVE[id][0]], { dir: BI_MOVE[id][1] })
        : { fen: tdFen(pick[1], [u]), flip, last: u, zoom: 1 },
      t: T(label),
      tk: label === 'skill.safety.hanging' ? T('kz.loose') : '',
      r: T('jr.unrated'),
      go: () => lessonTravel(id),
    });
  }
  // Unter Zeitdruck keine Vorschau der Stellung, sonst ließe sich in Ruhe vorausdenken.
  if (lessonPick(speed))
    out.push({
      id: 'speed',
      row: 'tactics',
      art: { ic: 'clock' },
      t: T('lp.rush'),
      r: T(LP_SKILLS[speed - 1].label) + ' · ' + seconds + ' s',
      k: seconds + ' s',
      go: () => lessonTravel(speed, seconds),
    });
  return out.concat(
    [timedTile()]
      .flat()
      .filter(Boolean)
      .map(x => ({ ...x, row: 'phases' })),
    vgCards().map(x => ({ ...x, row: 'odds' })),
  );
}
function lessonCapture(index = 0, review = null) {
  // ... b5 greift den Turm an. Nur in der zweiten Stellung deckt b7 den Springer.
  const advanced = ['theo', 'fridolin', 'irina'].includes(tdMethod().id);
  const pair = [
    ['6k1/8/np6/8/R7/8/8/6K1 b - - 0 1', 'b6b5', 'a4a6', 'take'],
    ['6k1/1p6/np6/8/R7/8/8/6K1 b - - 0 1', 'b6b5', 'a4a3', 'hold', 'b7a6'],
    ['6k1/1p6/qp6/8/R7/8/8/6K1 b - - 0 1', 'b6b5', 'a4a6', 'trade', 'b7a6'],
    ['6k1/8/8/7r/8/6PB/6P1/6K1 w - - 0 1', 'g3g4', 'h5h4', 'hold', 'g2h3'],
    ['1k6/1p5p/n7/8/R7/8/8/1R4K1 b - - 0 1', 'h7h6', 'a4a6', 'pin'],
  ];
  const order = review !== null ? [review] : advanced ? [1, 2, 4, 3] : [0, 1, 3],
    n = order[index];
  const [fen, pre, move, capture, reply] = pair[n];
  lessonStart({
    id: 'capture-' + n,
    fen,
    moves: pre + ' ' + move,
    lp: { id: 14, pair: n, capture, reply, mixed: advanced, number: index + 1, total: order.length },
  });
}
function lessonNextLabel(c) {
  if (c.travel) return T('train.back');
  if (c.number < c.total) return T('class.again');
  if (TDL.run) return trainingEnd().t;
  return T(c.mixed ? 'open.tile' : 'train.back');
}
function lessonTry(u, m, g, c) {
  if (!m) return;
  const take = u === TC.sol[1],
    safe = m.piece === 'r' && !m.captured && !g.moves({ verbose: true }).some(x => x.to === m.to);
  if (c.capture === 'hold' ? safe : take) {
    c.played = de(m.san);
    mvUci(TC.g, u);
    if (c.capture === 'trade') mvUci(TC.g, c.reply);
    TC.step = TC.sol.length;
    boardClear();
    tacDone(true);
    return;
  }
  TC.help = true;
  const rec = g.moves({ verbose: true }).find(x => x.to === m.to && x.captured === 'r');
  if (rec) {
    c.tryLine = de(m.san) + ' ' + de(rec.san);
    TC.msg = esc(c.tryLine + ' · ' + T('class.loss'));
    TC.busy = true;
    mvUci(TC.g, u);
    mvUci(TC.g, rec.from + rec.to);
    const serial = TC.request;
    setTimeout(() => {
      if (serial !== TC.request || TC.p?.lp !== c) return;
      TC.g.undo();
      TC.g.undo();
      TC.busy = false;
      if (mode === 'tactic') draw();
    }, 1800);
  } else (boardNo($('board'), m.to), (TC.msg = esc(T('class.rook') + ' · ' + T('think.' + tdMethod().id))));
  draw();
}
function lessonNote() {
  if (bdToggle('classNote')) return;
  const key = TC.p.fen.split(' ').slice(0, 4).join(' ') + ' ' + TC.sol[0];
  const dlg = bdPanel(
    'classNote',
    esc(T('mx.notes')),
    '<textarea rows="5" maxlength="600" aria-label="' +
      esc(T('mx.notes')) +
      '"></textarea><button type="button" class="btn pri" data-save>' +
      esc(T('tour.save')) +
      '</button>',
    save,
  );
  const field = dlg.querySelector('textarea');
  field.value = lpLoad().notes?.[key] || '';
  dlg.querySelector('[data-save]').onclick = dlg.__close;
  // Jedes Schließen sichert, auch „Weiter“ und der Wechsel des Bereichs. Hier unten geht sonst schnell Text verloren.
  function save() {
    const s = lpLoad();
    if ((s.notes?.[key] || '') === field.value.trim()) return;
    s.notes ||= {};
    if (field.value.trim()) s.notes[key] = field.value.trim();
    else delete s.notes[key];
    lpStore(s);
  }
  field.focus({ preventScroll: true });
}

// Importformat: eine Aufgabe mit gegnerischem Vorzug und einer legalen Antwortfolge.
// Freitext wird ausschließlich als Text ausgegeben. Kein fremder Auswertungsstatus.
function lessonParse(raw) {
  const { fen, moves, title, question, explanation, source, skill } = JSON.parse(raw);
  const g = new Chess();
  if (typeof fen !== 'string' || fen.length > 100 || !g.validate_fen(fen).valid || !g.load(fen)) return null;
  const board = fen.split(' ')[0],
    ranks = board.split('/');
  if (
    (board.match(/k/g) || []).length !== 1 ||
    (board.match(/K/g) || []).length !== 1 ||
    /[pP]/.test(ranks[0] + ranks[7])
  )
    return null;
  if (thinkTurn(g, g.turn() === 'w' ? 'b' : 'w').in_check()) return null;
  if (![title, question, explanation, source].every(x => typeof x === 'string' && x.trim() && x.length <= 300))
    return null;
  const id = LP_SKILLS.findIndex(s => s.id === skill) + 1;
  if (!id || typeof moves !== 'string' || moves.length > 90) return null;
  const line = moves.split(' ');
  if (
    !line.length ||
    line.length % 2 ||
    !line.every(u => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u) && !g.game_over() && mvUci(g, u))
  )
    return null;
  const start = new Chess(fen);
  mvUci(start, line[0]);
  return {
    id: 'private-' + thinkFen(start.fen()),
    fen,
    moves,
    lp: { id, privateCard: true, source, title, question, explanation, number: 1, total: 1 },
  };
}
function lessonTimer(c) {
  clearTimeout(TC.lessonTick);
  const label = $('olabel'),
    base = label.textContent,
    serial = TC.request;
  function tick() {
    if (mode !== 'tactic' || TC.request !== serial || TC.p?.lp !== c || TC.state !== 'try') return;
    const left = Math.max(0, c.pace - Math.floor((Date.now() - TC.t0) / 1000));
    label.textContent = base + ' · ' + left + ' s';
    if (left) TC.lessonTick = setTimeout(tick, 1000);
  }
  tick();
}
