/* ================= Deine Fehler =================
   Alle ausgewerteten eigenen Partiefehler nach Art, mit Fortschritt. Die Stellungen liefert der Server (/api/mistakes),
   hier steht nur, was daraus wurde: HJ.s.mist = {ok:{Stellung:Tag}, tr:{Stellung:Tag}, r:{Art:Wertung}}. Dazu für den Tagesplan
   at:{Stellung:letzter Versuch}, re:{Stellung:nach einer Woche noch gewusst} und q:[die nächsten Stellungen], damit er ohne Netz auskommt.
   Behoben ist ein Fehler, wenn er allein und beim ersten Zug gelingt. Die Wertung bewegt nur der erste Versuch je Stellung,
   sonst stiege sie durch Auswendiglernen. */
const MIST_KINDS = ['hang', 'mate', 'mated', 'other'],
  MIST_MAX = 600;
const MISTS = { by: null, asked: 0, key: '' };
function mistKey(x) {
  let h = 2166136261;
  for (const c of x.fen.split(' ').slice(0, 2).join(' ') + x.pre) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}
function mistState() {
  const M = (HJ.s.mist ||= {});
  M.ok ||= {};
  M.tr ||= {};
  M.r ||= {};
  M.at ||= {};
  M.re ||= {};
  M.nix ||= {};
  M.q ||= [];
  return M;
}
// Grob geschätzt: Schläge und Schachs sieht man leichter als stille Züge, große Verluste leichter als kleine. 0 leicht bis 2 schwer.
function mistLevel(x) {
  const g = new Chess(x.fen);
  if (!mvUci(g, x.pre)) return 1;
  const m = mvUci(g, x.best);
  if (!m) return 1;
  return (m.captured || g.in_check() ? 0 : 1) + ((x.loss || 0) >= 20 ? 0 : 1);
}
// Offene zuerst, die leichteren vorn. Ist alles behoben, kommt alles noch einmal.
function mistSort(list) {
  const ok = mistState().ok,
    open = list.filter(x => !ok[mistKey(x)]);
  return (open.length ? open : list)
    .map((x, i) => [x, mistLevel(x), i])
    .sort((a, b) => a[1] - b[1] || a[2] - b[2])
    .map(x => x[0]);
}
function mistDone(x, result) {
  const M = mistState(),
    k = mistKey(x),
    day = hjToday();
  if (!M.tr[k]) {
    M.tr[k] = day;
    const base = (typeof strategyElo === 'function' ? strategyElo() : null) ?? hjEloShown() ?? 1000,
      rec = M.r[x.t];
    M.r[x.t] = {
      ...lpRating(
        rec || { r: base, rd: 200, sigma: 0.06 },
        Math.max(400, Math.min(2600, base + (mistLevel(x) - 1) * 200)),
        result === 'clean' ? 1 : result === 'clue' ? 0.5 : 0,
      ),
      n: (rec?.n || 0) + 1,
    };
  }
  if (result === 'clean') {
    if (M.ok[k] && M.ok[k] <= hjToday(MIST_AGAIN)) M.re[k] = day;
    M.ok[k] = day;
  } else {
    delete M.ok[k];
    delete M.re[k];
  }
  M.at[k] = day;
  for (const part of [M.ok, M.tr, M.at, M.re, M.nix]) {
    const old = Object.keys(part);
    if (old.length > MIST_MAX) for (const k of old.slice(0, old.length - MIST_MAX)) delete part[k];
  }
  hjSave();
}
// Übungen im Index (58e-uebungen.js) von zwei Geräten: nach Zeit, derselbe Eintrag zählt einmal.
function ixVereint(a, b) {
  const da = new Map([...(a || []), ...(b || [])].map(e => [[e.a, e.q, e.id, e.bs].join(), e]));
  return [...da.values()].sort((x, y) => x.a - y.a).slice(-150);
}
// Zwei Geräte: Behobenes und Versuchtes beider zählt, bei der Wertung die mit mehr Versuchen.
function mistMerge(a, b) {
  if (!a || !b) return a || b;
  const r = { ...a.r };
  for (const [k, x] of Object.entries(b.r || {})) if ((x?.n || 0) > (r[k]?.n || 0)) r[k] = x;
  const late = (x = {}, y = {}) => {
    const o = { ...x };
    for (const [k, d] of Object.entries(y)) if (!(o[k] >= d)) o[k] = d;
    return o;
  };
  return {
    ok: { ...b.ok, ...a.ok },
    tr: { ...b.tr, ...a.tr },
    r,
    at: late(a.at, b.at),
    re: { ...b.re, ...a.re },
    nix: { ...b.nix, ...a.nix },
    q: a.q?.length ? a.q : b.q || [],
  };
}
/* Eigene Fehler im Tagesplan: aus der Sammlung, aus den Grundsätzen der Botpartien und aus dem gemerkten Vorrat.
   Dran ist, was noch offen ist und heute nicht schon versucht wurde. Allein Gelöstes kommt nach einer Woche einmal wieder. */
const MIST_AGAIN = 7,
  MIST_KEEP = 20;
function mistPool() {
  const out = new Map(),
    nix = mistState().nix,
    add = x => {
      if (x?.fen && x.pre && x.best && x.mine) {
        const k = mistKey(x);
        if (!out.has(k) && !nix[k]) out.set(k, x);
      }
    };
  Object.values(MISTS.by || {})
    .flat()
    .forEach(add);
  Object.values(HJ.s?.gr?.r || {}).forEach(r => (r.x || []).forEach(add));
  mistState().q.forEach(add);
  return out;
}
const mistDay = x => x.day || (x.at ? hjDayOf(x.at * 1000) : '');
function mistDue() {
  if (!HJ.s) return [];
  const M = mistState(),
    today = hjToday(),
    week = hjToday(MIST_AGAIN),
    // Was zum Übungsbedarf passt, kommt zuerst (58e-uebungen.js).
    passt = MEHR.da ? ixPasst() : () => false;
  return [...mistPool()]
    .filter(([k]) => (M.ok[k] ? !M.re[k] && M.ok[k] <= week : M.at[k] !== today))
    .map(([k, x]) => [x, M.ok[k] ? 1 : 0, mistLevel(x), mistDay(x), passt(x) ? 0 : 1])
    .sort((a, b) => a[1] - b[1] || a[4] - b[4] || a[2] - b[2] || b[3].localeCompare(a[3]))
    .map(x => x[0]);
}
function mistKeep() {
  const M = mistState(),
    first = !M.q.length;
  M.q = [...mistPool()]
    .filter(([k]) => !M.re[k])
    .map(([, x]) => x)
    .sort(
      (a, b) =>
        (M.ok[mistKey(a)] ? 1 : 0) - (M.ok[mistKey(b)] ? 1 : 0) ||
        mistLevel(a) - mistLevel(b) ||
        mistDay(b).localeCompare(mistDay(a)),
    )
    .slice(0, MIST_KEEP)
    .map(x => ({
      fen: x.fen,
      pre: x.pre,
      best: x.best,
      mine: x.mine,
      reply: x.reply || '',
      t: x.t,
      loss: x.loss || 0,
      ply: x.ply,
      opp: x.opp || '?',
      day: mistDay(x),
      ...(x.game ? { game: x.game } : {}),
      ...(x.why ? { why: { c: x.why.s || x.why.c, bs: x.why.bs, z: x.why.z } } : {}),
      ...(x.ok ? { ok: 1, line: x.line } : {}),
    }));
  hjSave();
  // Beim allerersten Mal kommen die Fehler noch in den heutigen Plan, solange nichts davon begonnen ist.
  if (first && M.q.length)
    try {
      const P = JSON.parse(ls.get('ot-today', 'null'));
      if (P?.d === hjToday() && !P.tasks.some(t => t.done || t.solved || t.probe)) {
        ls.set('ot-today', 'null');
        if (view === 'heute') tdRender();
      }
    } catch (e) {
      stErr(e);
    }
}
// Der Filter beschreibt die frühere Partie, nicht die Aufgabe. Nur legale
// Schlagzüge ohne direkten Rückschlag auf eine Schwer- oder Leichtfigur zählen.
function ownLoose(fen, reply) {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(reply || '')) return false;
  const g = new Chess(fen),
    m = mvUci(g, reply);
  return !!(
    m &&
    m.captured &&
    'nbrq'.includes(m.captured) &&
    !g.moves({ verbose: true }).some(r => r.to === m.to && r.captured)
  );
}
// Der Server speichert die Zugfolge als Text, hier ist sie eine Liste.
const mistLine = x => (typeof x.line === 'string' ? { ...x, line: x.line.split(' ').filter(Boolean) } : x);
// Hält eine Lösung nicht, ist es keine Aufgabe mehr, auch nicht im Plan und auf anderen Geräten.
function mistWeg(x) {
  mistState().nix[mistKey(x)] = hjToday();
  for (const l of Object.values(MISTS.by || {})) {
    const i = l.findIndex(y => mistKey(y) === mistKey(x));
    if (i >= 0) l.splice(i, 1);
  }
  mistKeep();
}
// Einmal je Stand der Partien laden. Ohne Server oder bei einem Fehler bleibt die bisherige Karte.
async function mistLoad() {
  const key = (TV.data?.games || []).length + '/' + (TV.data?.games?.[0]?.id || '');
  if ((!window.__NC && !window.__SERVER) || typeof api !== 'function' || !TV.data?.games?.length || MISTS.asked === key)
    return;
  MISTS.asked = key;
  try {
    const lists = await Promise.all(MIST_KINDS.map(t => api('/api/mistakes?type=' + t + '&limit=60')));
    MISTS.by = Object.fromEntries(
      MIST_KINDS.map((t, i) => [
        t,
        Array.isArray(lists[i])
          ? lists[i]
              .filter(x => x?.fen && x.pre && x.best && !mistState().nix[mistKey(x)])
              .map(x => mistLine({ ...x, t }))
          : [],
      ]),
    );
    grFromGames();
    mistKeep();
    if (view === 'training') trRepaint();
    if (view === 'heute') tdListPaint();
  } catch (e) {
    MISTS.asked = '';
    stErr(e);
  }
}
// Aus dem Tagesplan: nur so viele, wie der Plan verspricht, gemischt nach Art. Danach geht der Plan weiter.
function mistPlan(t) {
  const list = mistDue().slice(0, Math.max(1, t.target - (t.solved || 0)));
  if (!list.length) return trainingHome().go();
  HJ.train = null;
  hjBackHide();
  TC.inject = null;
  TC.mt = null;
  tacLeer();
  TC.own = { t: list[0].t, list, i: 0, plan: true };
  ls.set('ot-lsub', 'taktik');
  if (view === 'taktik') tacOpen();
  else guard(() => setView('taktik'));
}
function mistGroups() {
  const ok = mistState().ok;
  return MIST_KINDS.map(t => {
    const list = MISTS.by?.[t] || [],
      done = list.filter(x => ok[mistKey(x)]).length;
    return { t, list, done, open: list.length - done, rec: mistState().r[t] };
  })
    .filter(g => g.list.length)
    .sort((a, b) => b.open - a.open || b.list.length - a.list.length);
}
const mistName = t => T('tv.l.mot.' + t);
// Die Karte in „Aus deinen Partien“, sobald es Stellungen gibt. Sonst null.
function mistCard() {
  const G = mistGroups();
  if (!G.length) return null;
  const all = G.reduce((s, g) => s + g.list.length, 0),
    done = G.reduce((s, g) => s + g.done, 0);
  return {
    art: biKraft(),
    done: done === all,
    t: T('mist.t'),
    r: T('mist.fixed', { n: done, m: all }),
    k: '',
    go: mistPage,
  };
}
function mistPage() {
  const G = mistGroups(),
    all = G.reduce((s, g) => s + g.list.length, 0),
    done = G.reduce((s, g) => s + g.done, 0),
    bar = (n, m) =>
      `<span class="miBar" aria-hidden="true"><i data-ui="width" style="--ui-width:${Math.round((n / m) * 100)}%"></i></span>`;
  const w = hjPage(
    'mistW',
    esc(T('mist.t')),
    `<div class="miAll"><b>${esc(T('mist.fixed', { n: done, m: all }))}</b>${bar(done, all)}<p>${esc(T('mist.why'))}</p></div>
 <ul class="miList">${G.map(
   (
     g,
     i,
   ) => `<li data-mist="${g.t}">${tdArt(biKraft(BI_MIST[g.t]))}<div><h3>${esc(mistName(g.t))}</h3><small>${esc(T('mist.fixed', { n: g.done, m: g.list.length }))}</small>${bar(g.done, g.list.length)}${g.rec?.n >= 5 ? `<small>${esc(T('mist.elo', { n: Math.round(g.rec.r / 10) * 10 }))}</small>` : ''}${grMost(g.list) != null ? `<small class="miGr">${esc(T('gr.most', { r: grText(grMost(g.list)) }))}</small>` : ''}</div>
 <button type="button" class="btn${!i && g.open ? ' pri' : ''}" data-mistgo="${g.t}">${esc(g.open ? T('tr.practise') : stT(['Nochmal', 'Again']))}</button></li>`,
 ).join('')}</ul>`,
    null,
    trFrom(),
  );
  w.querySelectorAll('[data-mistgo]').forEach(
    b =>
      (b.onclick = () => {
        TR.back = { td: 'mist', y: 0 };
        pgClear();
        TC.inject = null;
        TC.mt = null;
        trainingLaunch({ go: () => tvGo('mist:' + b.dataset.mistgo) });
      }),
  );
}
