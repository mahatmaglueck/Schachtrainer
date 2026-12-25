/* Dieselben Werte speisen die Kacheln und die Sammlung unter Trophäen.
   Bei Partien gilt dasselbe Fenster wie bei tvSkills. Fehlende Analysen
   und kurze Phasen werden nicht als fehlerfreie Partien gewertet. */
function tvLearningGoals() {
  const rows = (TV.data?.games || [])
    .filter(g => g.summary)
    .slice(0, 30)
    .map(g => g.summary);
  const lm = lmGet(),
    end = egRes();
  const recalled = REP.reduce(
    (total, r) =>
      total +
      ST_LEARNING.sections(r.line, r.side).filter(
        n => ST_LEARNING.state(lm[r.line.name], r.line, r.side, n).days?.length,
      ).length,
    0,
  );
  const goals = [];
  function add(cat, key, symbol, value, targets, minimum = 0) {
    const id = cat + '-' + key;
    const level = targets.filter(t => value >= t).length;
    const saved = HJ.s.learningCrests?.[id];
    const best = Number.isInteger(saved) && saved <= 3 ? Math.max(level, saved) : level;
    goals.push({ id, cat, title: T('skill.' + key), symbol, value, targets, minimum, best });
  }
  for (const [cat, phase, symbol] of [
    ['open', 'o', 'book'],
    ['mid', 'm', 'swords'],
    ['end', 'e', 'king'],
  ]) {
    const games = rows.map(s => s.ph?.[phase]).filter(p => p?.[3] >= 5 && Number.isFinite(p[0]));
    add(cat, 'ph', symbol, games.length ? games.filter(p => p[0] === 0).length : null, [1, 5, 15], 5);
    if (cat === 'mid') {
      const rated = games.filter(p => Number.isFinite(p[1]));
      add(
        cat,
        'midClean',
        'target',
        rated.length ? rated.filter(p => p[0] === 0 && p[1] === 0).length : null,
        [1, 3, 10],
        5,
      );
    }
  }
  add('open', 'recall', 'knight', recalled, [1, 4, 10]);
  add('end', 'drill', 'rook', ENDG.filter(e => end[e.id]?.help === false).length, [1, 3, ENDG.length]);
  add('tac', 'themes', 'puzzle', HJ_MOT.filter(([k]) => hjThN(k) > 0).length, [2, 6, 10]);
  add('tac', 'own', 'undo', HJ.s.cnt?.own || 0, [1, 5, 20]);
  for (const [key, symbol] of [
    ['hang', 'shield'],
    ['mated', 'castle'],
  ]) {
    const games = rows.filter(
      s => Number.isFinite(s.mot?.[key]) && ['o', 'm', 'e'].reduce((n, k) => n + (s.ph?.[k]?.[3] || 0), 0) >= 10,
    );
    add('safe', key, symbol, games.length ? games.filter(s => s.mot[key] === 0).length : null, [1, 5, 15], 10);
  }
  return goals;
}

function tvRecordCrests(goals) {
  const earned = goals.filter(g => g.best > (HJ.s.learningCrests?.[g.id] || 0));
  if (!earned.length) return;
  HJ.s.learningCrests ??= {};
  for (const g of earned) HJ.s.learningCrests[g.id] = g.best;
  hjSave();
}
const TV_METALS = ['', 'bronze', 'silver', 'gold'];
function tvMetal(level) {
  return level ? T('skill.' + TV_METALS[level]) : '';
}
function tvLearningCrest(g) {
  const colors = [
    [ART.grey59, ART.grey34],
    [ART.amber63, ART.amber32],
    [ART.sky80, ART.sky39],
    [ART.amber69, ART.amber34],
  ];
  return hjCrest({ symbol: g.symbol, col: colors[g.best], ok: true }, true);
}
function tvGoalCard(g, detail = false) {
  const next = g.targets[g.best] ?? g.targets[2];
  const pct = Math.min(100, (100 * (g.value || 0)) / next);
  const caption = g.best === 3 ? tvMetal(3) : T('skill.next', { n: next - (g.value || 0), tier: tvMetal(g.best + 1) });
  const current = g.best && g.best < 3 ? tvMetal(g.best) + ' · ' : '';
  const levels = g.targets
    .map((n, i) => `<span class="${i < g.best ? 'earned' : ''}">${esc(tvMetal(i + 1))} <b>${n}</b></span>`)
    .join('');
  const body = `${tvLearningCrest(g)}<span class="tvrx"><span class="tvrh"><b>${esc(g.title)}</b><span>${g.value ?? '–'}${g.best < 3 ? ' / ' + next : ''}</span></span>
 <span class="goalTrack"><i data-ui="width" style="--ui-width:${pct}%"></i></span>
 <small>${esc(current + caption)}</small>${g.minimum ? `<small>${esc(T('skill.window', { n: g.minimum }))}</small>` : ''}
 ${detail ? `<span class="goalLevels">${levels}</span>` : ''}</span>`;
  return detail
    ? `<div class="tvr tvrt goalCard">${body}</div>`
    : `<button type="button" class="tvr tvrt goalCard" data-goal="${g.id}">${body}</button>`;
}
function tvCrestCollection(selected) {
  const goals = tvLearningGoals();
  const cats = selected ? [selected] : TVK;
  const html = cats
    .map(
      k => `<h4 class="ach-h">${esc(T('tv.net.' + k))}</h4>
  <div class="goalGroup">${goals
    .filter(g => g.cat === k)
    .map(g => tvGoalCard(g, true))
    .join('')}</div>`,
    )
    .join('');
  hjPage('learningW', esc(T('skill.title')), `<p class="hint">${esc(T('skill.best'))}</p>${html}`);
}
