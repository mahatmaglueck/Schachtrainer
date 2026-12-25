/* ================= Zweiter Weg an einem starken Gegner vorbei =================
   Die Reise verlangt Siege gegen Gegner bis 1900 Elo. Wer nach drei ernsthaften Partien nicht gewonnen hat, kann statt dessen zeigen,
   dass er das Spiel dieses Gegners verstanden hat: fünf Aufgaben auf der eigenen Stärke, vier davon ohne Hilfe (docs/didaktik.md).
   Das Kapitel geht dann ohne Sterne weiter. Ein späterer Sieg zählt voll und ersetzt den Eintrag. */
const WAY = {
  tries: 3,
  moves: 10,
  cards: 5,
  pass: 4,
  // Fähigkeiten aus LP_SKILLS, die dieser Gegner prüft
  ids: { bru2: [8, 13, 21], fes2: [14, 22, 23], gew2: [16, 18, 17], hoe2: [8, 21, 14], weg2: [15, 30, 25] },
};
const wayTries = s => HJ.s.tries?.[s.k] || 0;
const wayOpen = s => !!WAY.ids[s.k] && !HJ.s.done[s.k] && wayTries(s) >= WAY.tries;
// Zählt nur Partien, in denen man wirklich gespielt hat.
function wayCount(s, g, my) {
  if (!WAY.ids[s.k] || HJ.s.done[s.k] || g.history({ verbose: true }).filter(m => m.color === my).length < WAY.moves)
    return false;
  const T = (HJ.s.tries ||= {});
  T[s.k] = (T[s.k] || 0) + 1;
  return T[s.k] === WAY.tries;
}
// Neue Karten zuerst, möglichst nah an der eigenen Stärke, reihum aus allen Themen
function wayCards(s) {
  const st = lpLoad(),
    elo = strategyElo() ?? st.probe?.level ?? HJ.s.elo ?? 800,
    day = hjToday();
  const pools = WAY.ids[s.k].map(id =>
    LP_DECK[id]
      .filter(r => lpActive(id, r))
      .map(r => ({
        id,
        key: r[0],
        free: true,
        old: st.cards[r[0]]?.day === day ? 2 : st.cards[r[0]] ? 1 : 0,
        d: Math.abs(r[3] - elo),
      }))
      .sort((a, b) => a.old - b.old || a.d - b.d),
  );
  const out = [];
  for (let i = 0; out.length < WAY.cards && i < 30; i++) {
    const c = pools[i % pools.length].shift();
    if (c && !out.some(x => x.key === c.key)) out.push({ id: c.id, key: c.key, free: true });
  }
  return out;
}
function wayStart(k) {
  const s = hjStep(k);
  if (!s || !wayOpen(s)) return;
  const cards = wayCards(s);
  lpFreeRound = { cards, target: cards.length, solved: 0, way: k, solo: 0, seen: false };
  trainingLaunch({ action: 'lp', go: () => lpLaunch(lpFreeRound) });
}
// Nach jeder Aufgabe der Runde. Eine angesehene Lösung kommt noch einmal, zählt dann aber nicht mehr als allein gelöst.
function wayNext() {
  const r = lpFreeRound;
  if (TC.state === 'show') {
    r.seen = true;
    return lpLaunch(r);
  }
  if (TC.lpOutcome === 'ok' && !r.seen) r.solo++;
  r.solved++;
  r.seen = false;
  if (r.solved < r.target) return lpLaunch(r);
  const s = hjStep(r.way),
    ok = r.solo >= WAY.pass,
    n = r.solo,
    m = r.target;
  lpFreeRound = null;
  // Titel und Erfolg gibt es weiterhin nur für den Sieg.
  if (ok) {
    const title = HJ.s.title;
    (HJ.s.way ||= {})[s.k] = hjToday();
    hjDone(s, 40);
    HJ.s.title = title;
    hjSave();
  }
  hjStory(s.ch);
  if (!ok) hjToast(T('way.fail', { a: n, b: m, c: WAY.pass }), '');
}
