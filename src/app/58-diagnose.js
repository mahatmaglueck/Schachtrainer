/* Motive aus legal nachgespielten Varianten, unabhängig von der alten Fehlerstatistik. */
function lpRays(g, s) {
  const p = g.get(s),
    out = [];
  if (!p) return out;
  for (let x = -2; x <= 2; x++)
    for (let y = -2; y <= 2; y++) {
      const d = Math.abs(x * y);
      if (
        !(p.type === 'n'
          ? d === 2
          : p.type === 'p'
            ? d === 1 && y === (p.color === 'w' ? 1 : -1)
            : Math.max(Math.abs(x), Math.abs(y)) === 1 && (p.type !== 'r' || !d) && (p.type !== 'b' || d))
      )
        continue;
      const ray = [];
      for (let i = 1; i <= 8; i++) {
        const t = String.fromCharCode(s.charCodeAt(0) + x * i) + (+s[1] + y * i);
        if (!/^[a-h][1-8]$/.test(t)) break;
        const q = g.get(t);
        if (q) ray.push({ ...q, s: t });
        if (ray.length === 2 || 'pnk'.includes(p.type)) break;
      }
      if (ray.length) out.push(ray);
    }
  return out;
}
function lpMotif(fen, a) {
  const u = a?.best;
  if (!u || a.pv?.[0] !== u) return 0;
  const g = new Chess(fen),
    m = mvUci(g, u);
  if (!m) return 0;
  const squares = g.SQUARES,
    king = squares.find(t => g.get(t)?.type === 'k' && g.get(t).color === g.turn());
  if (!king) return 0;
  if (g.in_checkmate())
    return 'rq'.includes(m.piece) && king[1] === m.to[1] && king[1] === (g.turn() === 'w' ? '1' : '8') ? 19 : 9;
  if (m.flags.includes('k') || m.flags.includes('q')) return 10;
  if (m.flags.includes('e')) return 11;
  if (m.promotion) return 12;
  if (Math.abs(a.mate) === 2 && a.pv.length >= 3) {
    const copy = new Chess(g.fen());
    if (mvUci(copy, a.pv[1]) && mvUci(copy, a.pv[2]) && copy.in_checkmate()) return 20;
  }
  const val = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 },
    rays = lpRays(g, m.to).filter(([q]) => q.color === g.turn());
  if (rays.filter(([q]) => val[q.type] >= 3).length >= 2) return m.piece === 'n' ? 16 : 17;
  if ('rbq'.includes(m.piece))
    for (const [q, r] of rays) {
      if (!r || r.color !== q.color) continue;
      if (r.type === 'k') return 18;
      if (val[q.type] > val[r.type] && val[r.type] >= 3) return 26;
    }
  if (m.captured && m.captured !== 'p' && !g.moves({ verbose: true }).some(v => v.to === m.to)) return 8;
  const before = new Chess(fen);
  for (const t of squares) {
    const q = g.get(t);
    if (t === m.to || q?.color !== m.color || !'rbq'.includes(q.type)) continue;
    const old = lpRays(before, t).map(([v]) => v.s);
    if (lpRays(g, t).some(([v]) => v.color === g.turn() && val[v.type] >= 3 && !old.includes(v.s))) return 27;
  }
  if (!g.in_check() && rays.some(([q]) => val[q.type] >= 3 && q.type !== 'k' && !g.moves({ square: q.s }).length))
    return 29;
  if (g.in_check() && !g.moves({ square: king }).length && Math.abs(a.mate) > 2) return 38;
  return 0;
}
function lpAnalyse(v, mine) {
  const events = [],
    base = Number(v.headers?.TimeControl?.split('+')[0]),
    sign = v.my === 'w' ? 1 : -1;
  const score = a => (a.mate ? Math.sign(a.mate) * 10000 : a.cp);
  let moves = 0;
  v.cls.forEach((c, i) => {
    const a = v.an[i],
      b = v.an[i + 1];
    if (
      !mine(i) ||
      !c ||
      c.unsure ||
      ![a, b].every(x => x && (x.depth >= 10 || x.src === 'Regel') && Number.isFinite(score(x)))
    )
      return;
    moves++;
    const loss = Math.max(0, Math.round((score(a) - score(b)) * sign)),
      bad = loss >= 150;
    let id = bad ? lpMotif(v.fens[i + 1], b) : 0;
    if (bad && a.mate * sign > 0 && !(b.mate * sign > 0)) id = lpMotif(v.fens[i], a) || id;
    if (!id && (bad || v.uci[i] === a.best)) id = lpMotif(v.fens[i], a);
    if (!id && !bad) return;
    const clk = v.clockData?.[i - 2];
    events.push({ id, ply: i, loss, pressure: base > 0 && Number.isFinite(clk) ? Number(clk < base * 0.1) : null });
  });
  return { v: 1, moves, events };
}
function lpGames() {
  return (TV.data?.games || [])
    .filter(g => g.summary?.mot2?.v === 1 && g.played_at && g.summary.mot2.moves)
    .sort((a, b) => b.played_at - a.played_at);
}
function lpNeeds() {
  const stats = new Map(),
    games = lpGames()
      .filter(g => Date.now() - g.played_at * 1000 <= 28 * 86400000)
      .slice(0, 30);
  if (games.length < 3) return [];
  for (const g of games)
    for (const e of g.summary.mot2.events) {
      if (!e.id || e.loss < 150) continue;
      if (!stats.has(e.id)) stats.set(e.id, { ...e, game: g.id, games: new Set(), n: 0, low: 0 });
      const row = stats.get(e.id);
      row.games.add(g.id);
      row.n++;
      row.low += e.pressure === 1 ? 1 : 0;
    }
  return [...stats.values()]
    .filter(r => r.games.size >= 2)
    .sort((a, b) => b.games.size - a.games.size || b.n - a.n)
    .slice(0, 3);
}
function lpProfile() {
  const errors = lpGames()
    .slice(0, 30)
    .flatMap(g => g.summary.mot2.events)
    .filter(e => e.loss >= 150 && [0, 1].includes(e.pressure));
  const clock = errors.length
    ? '<p>' + esc(T('lp.timegame', { a: errors.filter(e => e.pressure).length, b: errors.length })) + '</p>'
    : '';
  return (
    clock +
    lpNeeds()
      .map(
        r =>
          '<p><button class="btn" type="button" data-lpg="' +
          Number(r.game) +
          '" data-ply="' +
          r.ply +
          '">' +
          esc(T(LP_SKILLS[r.id - 1].label)) +
          ' · ' +
          esc(T('lp.cases', { n: r.n, g: r.games.size })) +
          (r.low ? ' · ⏱ ' + r.low : '') +
          '</button></p>',
      )
      .join('')
  );
}
function lpBind(el) {
  el.querySelectorAll('[data-lpg]').forEach(
    b =>
      (b.onclick = async () => {
        const id = Number(b.dataset.lpg);
        await pvAnalyse(id);
        if (Number(GV.srvId) === id && GV.uci[Number(b.dataset.ply)]) goMove(Number(b.dataset.ply));
      }),
  );
}
let lpAsked = null;
function lpAsk(el) {
  const key = GV.id + '-' + P.k;
  if (lpAsked === key) return;
  const box = document.createElement('details'),
    head = document.createElement('summary');
  head.textContent = T('lp.why');
  box.append(head);
  for (const k of ['miss', 'calc', 'rush', 'rule', 'other', 'skip']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn sm';
    b.textContent = k === 'skip' ? trRaw('Überspringen') : T('lp.' + k);
    b.onclick = () => {
      lpAsked = key;
      if (k !== 'skip') ls.set('ot-lp-cause', JSON.stringify({ game: GV.id, ply: P.k, k, at: Date.now() }));
      box.remove();
    };
    box.append(b);
  }
  el.append(box);
}
