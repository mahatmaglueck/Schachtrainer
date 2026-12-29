/* ================= Was geschafft ist =================
   Im eigenen Profil: die Woche direkt unter dem Banner und höchstens vier Kacheln unter „Dein Weg“, ab dem ersten Trainingstag.
   Nur Belegtes, nie eine Null und nie ein Minus. Was fehlt oder schwerfällt, steht im Verlauf hinter der Woche. */
const GROW_MAX = 4;
// Selbst gezeigt: in der Lernprobe oder in einer Übung allein gelöst. Was die Probe nur ableitet, zählt nicht.
const growShown = rec => !!rec && ((rec.probe && rec.placed) || (rec.attempts || []).some(a => a.ok));
function growFacts(now = Date.now()) {
  const s = lpLoad(),
    out = [],
    add = (id, n, sub, body) => out.push({ id, n: String(n), sub, body }),
    since = Math.max(now - 7 * 864e5, HJ.s.rst || 0);
  const alone = tdEvents().items.filter(
    e => e.t >= since && ((e.kind === 'tac' && e.result === 'clean') || (e.kind === 'lp' && e.grade === 3)),
  ).length;
  if (alone) add('alone', alone, T('gk.week'));
  // Die schwersten Themen zuerst, sie sagen am meisten.
  const skills = LP_SKILLS.map((k, i) => ({ k, i }))
    .filter(({ i }) => growShown(s.skills[i + 1]))
    .sort((a, b) => b.k.stage - a.k.stage || b.i - a.i);
  if (skills.length) add('skills', skills.length, T('gk.shown'), prList(skills.map(({ k }) => T(k.label))));
  const foes = Object.entries(HJ.s.opp || {})
    .filter(([, r]) => r?.w > 0)
    .map(([id, r]) => [spOpp(id)?.n, r])
    .filter(x => x[0]);
  if (foes.length)
    add('foes', foes.length, T('gk.rivals'), foes.map(([n, r]) => prRow(n, r.w + ' : ' + (r.l || 0))).join(''));
  const h = (HJ.s.eloH || []).filter(x => Number.isFinite(x?.r) && Number.isFinite(x.t)),
    first = h[0],
    games = HJ.s.eloN || 0;
  const gain = h.length > 2 && Number.isFinite(first.d) ? Math.round((HJ.s.elo || 0) - (first.r - first.d)) : 0;
  if (gain > 0)
    add(
      'elo',
      '+' + gain,
      T('gk.since', {
        d: new Date(first.t).toLocaleDateString(LANG === 'zh' ? 'zh-CN' : LANG || 'de', {
          day: 'numeric',
          month: 'short',
        }),
      }),
    );
  else if (games) add('games', games, T('gk.rated'));
  const chapters = HCH.filter(hjChDone);
  if (chapters.length) add('story', chapters.length, T('tab.hero'));
  return out.slice(0, GROW_MAX);
}
// Eine Kachel je Angabe, zuerst was sich gerade bewegt.
const GROW_TILE = {
  alone: ['check', () => prMineCard('course')],
  elo: ['chart', () => prMineCard('strength')],
  foes: ['sword'],
  skills: ['book'],
  games: ['archive', () => goPartien()],
  story: ['map', () => goTab('held')],
};
function growTiles() {
  const facts = growFacts();
  return Object.keys(GROW_TILE)
    .map(id => facts.find(f => f.id === id))
    .filter(Boolean)
    .map(f => [
      'g-' + f.id,
      T('gk.' + f.id),
      f.body || '1',
      f.sub,
      { ic: GROW_TILE[f.id][0], n: f.n },
      null,
      GROW_TILE[f.id][1],
    ]);
}
// Die Woche steht immer direkt unter dem Banner, auch ohne einen einzigen Übungstag. Ein Tipp öffnet Kalender und Verlauf.
function prWoche() {
  const today = trainingDay(Date.now()),
    days = trainingHistory(today);
  const week = Array.from({ length: 7 }, (_, i) => days[today - i]).filter(Boolean).length;
  const say = week
    ? T(week === 1 ? 'grow.day1' : 'grow.days', { n: week })
    : Object.keys(days).length
      ? T('grow.back')
      : T('grow.start');
  return `<section class="prGrow"><button type="button" class="growWeek" id="growWeek" data-prcard="course" aria-label="${esc(say + ' ' + T('pr.course'))}"><span class="growSay">${esc(say)} ${icon('chevron', 'tdRight')}</span><span class="trWeek" aria-hidden="true">${trainingWeek(today, days)}</span></button></section>`;
}
