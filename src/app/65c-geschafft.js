/* ================= Das hast du geschafft =================
   Oben im eigenen Profil: die letzten sieben Tage und höchstens vier Fakten, ab dem ersten Trainingstag.
   Nur Belegtes, nie eine Null und nie ein Minus. Was fehlt oder schwerfällt, steht darunter in „Üben“ und „Verlauf“. */
const GROW_MAX = 4;
// Selbst gezeigt: in der Lernprobe oder in einer Übung allein gelöst. Was die Probe nur ableitet, zählt nicht.
const growShown = rec => !!rec && ((rec.probe && rec.placed) || (rec.attempts || []).some(a => a.ok));
function growFacts(now = Date.now()) {
  const s = lpLoad(),
    out = [],
    add = (id, n, t, sub) => out.push({ id, n: String(n), t, sub }),
    since = Math.max(now - 7 * 864e5, HJ.s.rst || 0);
  const alone = tdEvents().items.filter(
    e => e.t >= since && ((e.kind === 'tac' && e.result === 'clean') || (e.kind === 'lp' && e.grade === 3)),
  ).length;
  if (alone) add('alone', alone, T(alone === 1 ? 'grow.alone1' : 'grow.alone'), T('grow.week'));
  // Die schwersten Themen zuerst, sie sagen am meisten.
  const skills = LP_SKILLS.map((k, i) => ({ k, i }))
    .filter(({ i }) => growShown(s.skills[i + 1]))
    .sort((a, b) => b.k.stage - a.k.stage || b.i - a.i);
  if (skills.length)
    add(
      'skills',
      skills.length,
      T(skills.length === 1 ? 'grow.skills1' : 'grow.skills'),
      skills
        .slice(0, 2)
        .map(({ k }) => T(k.label))
        .join(' · '),
    );
  const foes = Object.entries(HJ.s.opp || {})
    .filter(([, r]) => r?.w > 0)
    .map(([id]) => spOpp(id)?.n)
    .filter(Boolean);
  if (foes.length)
    add(
      'foes',
      foes.length,
      T(foes.length === 1 ? 'grow.foes1' : 'grow.foes'),
      foes.slice(0, 3).join(', ') + (foes.length > 3 ? ' …' : ''),
    );
  const h = (HJ.s.eloH || []).filter(x => Number.isFinite(x?.r) && Number.isFinite(x.t)),
    first = h[0],
    games = HJ.s.eloN || 0;
  const gain = h.length > 2 && Number.isFinite(first.d) ? Math.round((HJ.s.elo || 0) - (first.r - first.d)) : 0;
  if (gain > 0)
    add(
      'elo',
      '+' + gain,
      T('grow.elo'),
      T('grow.since', {
        d: new Date(first.t).toLocaleDateString(LANG === 'zh' ? 'zh-CN' : LANG || 'de', {
          day: 'numeric',
          month: 'long',
        }),
      }),
    );
  else if (games)
    add('games', games, T(games === 1 ? 'grow.games1' : 'grow.games'), hjEloShown() ? 'Elo ' + hjEloShown() : '');
  const chapters = HCH.filter(hjChDone);
  if (chapters.length)
    add('story', chapters.length, T(chapters.length === 1 ? 'grow.story1' : 'grow.story'), HL(chapters.at(-1), 't'));
  return out.slice(0, GROW_MAX);
}
function prGrow() {
  const today = trainingDay(Date.now()),
    days = trainingHistory(today),
    facts = growFacts();
  const week = Array.from({ length: 7 }, (_, i) => days[today - i]).filter(Boolean).length;
  const say = week
    ? T(week === 1 ? 'grow.day1' : 'grow.days', { n: week })
    : Object.keys(days).length
      ? T('grow.back')
      : T('grow.start');
  return `<section class="prGrow" aria-labelledby="growH"><h3 id="growH">${esc(T(facts.length || Object.keys(days).length ? 'grow.title' : 'prof.emptyTitle'))}</h3>
 <button type="button" class="growWeek" id="growWeek" aria-label="${esc(say + ' ' + T('class.calendar'))}"><span class="growSay">${esc(say)} ${icon('chevron', 'tdRight')}</span><span class="trWeek" aria-hidden="true">${trainingWeek(today, days)}</span></button>
 ${facts.length ? `<dl>${facts.map(f => `<div data-grow="${f.id}"><dt>${esc(f.t)}</dt><dd><b>${esc(f.n)}</b>${f.sub ? `<small>${esc(f.sub)}</small>` : ''}</dd></div>`).join('')}</dl>` : ''}</section>`;
}
function prGrowBind(el) {
  const b = el.querySelector('#growWeek');
  if (b)
    b.onclick = () =>
      trainingCalendar(hjPage('classYear', esc(T('class.calendar')), trainingHero(), null, T('pr.title')));
}
