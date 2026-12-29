/* Ganze Partien ziehen, damit Züge einer Partie zusammenbleiben. */
function lpCompare(games, id, start) {
  const groups = new Map(),
    seen = new Set();
  for (const g of games) {
    if (
      !['lichess', 'chesscom', 'trainer'].includes(g.source) ||
      !['w', 'b'].includes(g.my_color) ||
      !['1-0', '0-1', '1/2-1/2'].includes(g.result) ||
      !g.time_control ||
      g.time_control === '-' ||
      g.played_at * 1000 > Date.now()
    )
      continue;
    const key = g.source + ' ' + g.time_control,
      unique = key + ' ' + g.played_at + ' ' + g.my_color;
    if (seen.has(unique)) continue;
    seen.add(unique);
    if (!groups.has(key)) groups.set(key, [[], []]);
    const part = groups.get(key)[Number(g.played_at * 1000 >= start)];
    if (part.length >= 30) continue;
    const m = g.summary.mot2,
      events = m.events.filter(e => e.id === id);
    part.push({ n: m.moves, bad: events.filter(e => e.loss >= 150).length, chances: events.length });
  }
  const sum = (a, k) => a.reduce((n, x) => n + x[k], 0);
  const score = pair => Math.min(...pair.map(a => Math.min(a.length / 10, sum(a, 'n') / 600)));
  const [group, pair] = [...groups].sort((a, b) => score(b[1]) - score(a[1]))[0] || ['', [[], []]];
  const n = pair.map(a => sum(a, 'n')),
    count = pair.map(a => a.length);
  if (score(pair) < 1) return { n, count, group };
  const opportunities = pair.map(a => sum(a, 'chances'));
  const success = opportunities[1] - sum(pair[1], 'bad');
  const result = { group, n, count, opportunities, success, chances: opportunities[1], transfer: false };
  if (pair.some((a, i) => opportunities[i] < 5 || a.filter(x => x.chances).length < 3)) return result;
  const rate = a => (100 * sum(a, 'bad')) / sum(a, 'chances');
  let seed = 127;
  function draw(a) {
    let moves = 0,
      bad = 0;
    for (let i = 0; i < a.length; i++) {
      seed = (seed * 16807) % 2147483647;
      const x = a[Math.floor((seed * a.length) / 2147483647)];
      moves += x.chances;
      bad += x.bad;
    }
    return moves ? (100 * bad) / moves : null;
  }
  const [before, after] = pair,
    diffs = [];
  for (let i = 0; i < 5000; i++) {
    const a = draw(before),
      b = draw(after);
    if (a != null && b != null) diffs.push(b - a);
  }
  if (diffs.length < 4000) return result;
  diffs.sort((a, b) => a - b);
  const low = diffs[Math.floor(0.025 * diffs.length)],
    high = diffs[Math.floor(0.975 * diffs.length)];
  return {
    ...result,
    before: rate(before),
    after: rate(after),
    low,
    high,
    transfer: success >= 0.8 * result.chances && high < 0,
  };
}
// Nur Motive mit einem Ereignis in lpMotif auswerten.
function lpMeasurable(id) {
  return [8, 9, 10, 11, 12, 16, 17, 18, 19, 20, 26, 27, 29, 38].includes(id);
}
function lpGains() {
  const s = lpLoad(),
    games = lpGames();
  const summary = s.summary;
  const result =
    summary?.day === hjToday() && summary.n
      ? '<p class="tvPartNote" id="lpRecap"><b>' +
        esc(T('class.cards')) +
        '</b> · ' +
        esc(T('lp.round', { a: summary.ok, b: summary.n, c: summary.n - summary.ok })) +
        '</p>'
      : '';
  const weit = rtWeite();
  return (
    (weit
      ? `<p class="tvPartNote" id="rtBild">${esc(weit === 1 ? T('rt.bild1') : T('rt.bild', { n: weit }))}</p>`
      : '') +
    result +
    Object.entries(s.skills)
      .filter(([id, x]) => LP_SKILLS[id - 1] && (x.start || x.placed))
      .map(([id, x]) => {
        const skill = LP_SKILLS[id - 1],
          r = x.start && lpMeasurable(+id) ? lpCompare(games, +id, x.start) : null;
        const detail = !x.start
          ? ''
          : !r
            ? T('lp.measured')
            : !r.opportunities
              ? T('lp.few', { a: r.n[0], b: r.n[1], g: r.count[0], h: r.count[1] })
              : T('lp.chances', { a: r.opportunities[0], b: r.chances, n: r.success }) +
                (r.transfer ? ' · ' + T('lp.better') : '');
        const history = x.recent || x.attempts.map(y => y.ok);
        return (
          '<p class="tvPartNote"><b>' +
          esc(T(skill.label)) +
          '</b> · ' +
          esc(T(lpStatus(x))) +
          (x.stufe ? ' · ' + esc(ztZuege(lpStufe(s, +id))) : '') +
          (history.length
            ? ' · ' + esc(T('audit.result.ok') + ' ' + history.filter(Boolean).length + '/' + history.length)
            : '') +
          (detail ? '<br>' + esc((r?.group ? r.group + ' · ' : '') + detail) : '') +
          '</p>'
        );
      })
      .join('')
  );
}
