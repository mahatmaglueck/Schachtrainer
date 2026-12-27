/* Strategiekarten am Hauptbrett. STRATEGY_CARDS enthält nur Karten aus lernkarten/freigabe.txt.
   Auswahl und Abstände je Prinzip stehen in ST_LEARNING (src/learning.js). */
function strategyElo() {
  const known = hjRating();
  if (known) return known;
  return (HJ.s?.eloN || 0) >= 5 ? HJ.s.elo || null : null;
}
// Die Karten gibt es bisher nur auf Deutsch.
function strategyPick(skip = [], lang = LANG) {
  return lang === 'de'
    ? ST_LEARNING.strategyNext(STRATEGY_CARDS, lpLoad().strategy, hjToday(), strategyElo(), skip)
    : null;
}
// Wie viele Prinzipien heute wieder dran sind
function strategyDue() {
  const seen = [];
  for (let x; (x = strategyPick(seen)) && x.review;) seen.push(x.card.archetype_id);
  return seen.length;
}
function strategyStart(number = 1, total = 0, skip = []) {
  const next = strategyPick(skip);
  if (!next) return false;
  const c = next.card,
    answers = c.expected_moves.split(' ').filter(Boolean);
  if (!total) {
    const seen = [...skip, c.archetype_id];
    for (total = 1; total < 3; total++) {
      const more = strategyPick(seen);
      if (!more) break;
      seen.push(more.card.archetype_id);
    }
  }
  lessonStart({
    id: c.card_id,
    fen: c.fen,
    moves: c.moves,
    lp: {
      id: 1 + LP_SKILLS.findIndex(s => s.id === c.skill),
      privateCard: true,
      strategy: c,
      title: c.title,
      source: c.source,
      question: c.question,
      explanation: c.explanation,
      ...(answers.length > 1 ? { answers } : {}),
      skip: [...skip, c.archetype_id],
      number,
      total,
    },
  });
  return true;
}
const strategyField = () =>
  mode === 'tactic' && TC.state === 'try' && TC.p?.lp?.strategy?.question_type === 'feld_am_brett';
// Fehlertolerant: d5, D5, Sd5, Nd5, cxd5, Sc3-d5. Entscheidend ist das Zielfeld.
function notationSquare(raw) {
  const m = String(raw)
    .replace(/\s+/g, '')
    .match(/^[KDTLSQRBN]?[a-h]?[1-8]?[x:-]?([a-h][1-8])(?:=?[DTLSQRBN])?[+#]?[!?]*$/i);
  return m ? m[1].toLowerCase() : null;
}
// Kein bloßes „Falsch“: Feld markieren und begründen.
function strategyMiss() {
  const c = TC.p.lp.strategy;
  TC.help = true;
  TC.mark = TC.step > 1 ? TC.sol[TC.step].slice(2, 4) : c.expected_square;
  TC.msg = esc(T('strat.look', { sq: TC.mark }) + (TC.step > 1 ? '' : ' ' + c.hint_explanation));
  draw();
}
function strategySquare(n) {
  if (n !== TC.p.lp.strategy.expected_square) return strategyMiss();
  TC.step = TC.sol.length;
  tacDone(true);
  boardYes($('board'), n, TC.help || TC.hinted ? 'done' : 'star');
}
function strategyHint() {
  if (bdToggle('stratHint')) return;
  const c = TC.p.lp.strategy;
  const w = bdPanel(
    'stratHint',
    icon('bulb') + ' ' + esc(trRaw('Tipp')),
    '<p>' +
      esc(c.hint_question) +
      '</p><form class="tacAsk"><input required maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="' +
      esc(T('strat.field')) +
      '" placeholder="' +
      esc(T('strat.field')) +
      '"><button type="submit" class="btn pri">' +
      esc(T('strat.check')) +
      '</button></form><p class="hint" role="status"></p>',
    null,
    bdBoard,
  );
  const field = w.querySelector('input');
  w.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const sq = notationSquare(field.value);
    if (!sq) {
      w.querySelector('[role=status]').textContent = T('strat.format');
      field.select();
      return;
    }
    TC.hinted = true;
    TC.hintStage = 2;
    TC.mark = c.expected_square;
    TC.msg = esc(
      (sq === c.expected_square ? T('strat.right') : T('strat.look', { sq: c.expected_square })) +
        ' ' +
        c.hint_explanation,
    );
    w.__close();
    draw();
  };
  field.focus();
}
// Kreise und Pfeile nach der Lösung, vorher nur das Feld aus Tipp oder Fehlversuch.
function strategyMarks() {
  const c = TC.p?.lp?.strategy;
  if (!c) return [];
  const split = s => (s || '').split(' ').filter(Boolean);
  if (TC.done)
    return TC.vh && TC.vi < TC.vh.length
      ? []
      : [...split(c.highlight_squares).map(s => ['k', s]), ...split(c.plan_arrows).map(s => ['b', s])];
  return TC.mark ? [['k', TC.mark]] : [];
}
function strategyDone() {
  const c = TC.p.lp.strategy;
  return '<strong>' + esc(c.leitsatz) + '</strong><br>' + esc(c.explanation);
}
