/* ================= Alle Weltmeister =================
   Die Großmeisterliste der FIDE kennt nur, wen sie heute führt. Fischer, Tal oder Capablanca fehlen dort. Hier stehen alle Weltmeister
   (lib/Service/Champions.php) mit ihren WM-Partien, zum Nachspielen. Nachbauen lassen sich nur die zehn aus WC_DUEL.
   „Du spielst wie …“ ist ein Link zu dem, dessen Stil deinem am nächsten kommt. Nur Name und Zahl, keine Erklärung. */
const CHP = {
  at: 0,
  wait: null,
  list: WC_ALL.map(c => ({ id: c.id, n: c.n, y: c.y, games: 0 })),
  me: null,
  need: 20,
  games: new Map(),
};
function chpLoad() {
  if (!window.__SERVER || typeof api !== 'function') return Promise.resolve();
  if (Date.now() - CHP.at > 3e5) {
    CHP.at = Date.now();
    CHP.wait = api('/api/champions')
      .then(d => {
        if (Array.isArray(d?.list)) Object.assign(CHP, { list: d.list, me: d.me, need: d.need });
      })
      .catch(stErr);
  }
  return CHP.wait;
}
// Zeichnet nach, wenn die Liste neu geladen wurde, sonst nichts.
function chpFresh(done) {
  const at = CHP.at,
    w = chpLoad();
  if (CHP.at !== at) w.then(done);
}
const chpOf = id => CHP.list.find(c => c.id === id);
const chpBot = id => pfBot({ site: 'wm', name: id });
const chpFacts = c => [T('chp.since', { y: c.y }), c.games ? gmCount(c.games) : ''].filter(Boolean).join(' · ');
// Suche nach Namen, ohne Eingabe alle
const chpRows = q => {
  const words = pfFold(q)
    .split(/[\s,]+/)
    .filter(Boolean);
  return CHP.list
    .filter(c => words.every(w => pfFold(c.n).includes(w)))
    .map(c => ({ chp: c, name: c.id, real: c.n, rating: chpFacts(c) }));
};
const chpRow = r =>
  `<div class="trow pfrow"><span class="tgh"><b>${esc(r.real)}</b><small>${esc(r.rating)}</small></span><button type="button" class="btn" data-chp="${r.chp.id}" aria-label="${esc(T('pr.title') + ': ' + r.real)}">${esc(T('pr.title'))}</button></div>`;
const chpBind = el => el.querySelectorAll('[data-chp]').forEach(b => (b.onclick = () => cpOpen('wc:' + b.dataset.chp)));

/* Alle Weltmeister als Kacheln, der jüngste zuerst. Wer kein Bild hat, bekommt die Krone. */
function chpPage(back = trFrom()) {
  const w = hjPage('chpW', esc(T('chp.title')), '<ul class="tdShelf tdAll"></ul>', null, back),
    paint = () => {
      const L = [...CHP.list].sort((a, b) => b.y - a.y);
      w.querySelector('.tdAll').innerHTML = L.map(c =>
        tdCard({ id: 'chp-' + c.id, art: wcArt(c.id), t: c.n, r: String(c.y) }),
      ).join('');
      w.querySelectorAll('[data-td]').forEach(b => (b.onclick = () => cpOpen('wc:' + b.dataset.td.slice(4))));
    };
  paint();
  chpFresh(() => w.isConnected && paint());
  return w;
}

/* Hintergrund im Profil: erst der Held der Geschichte, später die Welt des Weltmeisters. Bilder: inhalte/weltmeister/ */
const chpScene = id => (id && BILD_WM.includes(id) ? 'wm-' + id : 'bru1');
/* Kachel im Profil, sie führt zum Weltmeister. Bis zur zwanzigsten Partie steht da, wie viele noch fehlen. */
function chpCard(like, mine) {
  const c = like?.id && chpOf(like.id);
  if (c) {
    const pct = like.pct + ' %',
      pic = BILD_WM.includes(c.id);
    return [
      [
        'like',
        T(mine ? 'chp.like' : 'chp.other'),
        esc(c.n),
        pic ? pct + ' · ' + wcShort(c.id) : c.n,
        pic ? { scene: 'wm-' + c.id } : { ic: 'crown', n: pct },
        null,
        () => cpOpen('wc:' + c.id),
      ],
    ];
  }
  if (!mine || !like?.games || like.games >= CHP.need || CHP.list.filter(x => x.games >= 10).length < 4) return [];
  return [
    [
      'like',
      T('chp.like'),
      `<p>${esc(T('hm.wait', { n: CHP.need - like.games }))}</p>`,
      T('pr.games'),
      { ic: 'crown', n: like.games + ' / ' + CHP.need },
    ],
  ];
}

/* ---------- Seite eines Weltmeisters ---------- */
function chpData(key) {
  const c = chpOf(key.slice(3));
  if (!c) return null;
  const b = chpBot(c.id),
    ready = b?.status === 'ready',
    acts = [];
  const duel = wcNow()?.id === c.id;
  if (duel || ready) acts.push(['play', T('pr.play'), true]);
  if (WC_DUEL.some(x => x.id === c.id) && c.games >= 10 && (!b || b.status === 'error'))
    acts.push(['chpbuild', T('find.build'), !duel]);
  return {
    key,
    id: c.id,
    kind: 'wc',
    n: c.n,
    sub: T('chp.since', { y: c.y }),
    // Wer dich gerade herausfordert, spielt mit angepasster Stärke.
    elo: duel ? spOpp(key).elo : 0,
    pic: '',
    face: icon('crown'),
    scene: BILD_WM.includes(c.id) ? 'wm-' + c.id : '',
    tags: [],
    games: c.games,
    state: b && !ready && b.status !== 'error' ? spBotState(b) : '',
    c: duel ? spOpp(key) : ready ? allOpp().find(x => x.id === 'b' + b.id) : undefined,
    source: c.games ? { n: 'PGN Mentor' } : null,
    acts,
    real: !!b || acts.length > 0,
  };
}
// Die Stellung nach zwölf Halbzügen zeigt, was eröffnet wurde.
function chpArt(g) {
  try {
    const b = new Chess();
    let m;
    for (const s of g.s.split(' ').slice(0, 12)) m = b.move(s);
    return { fen: b.fen(), last: m.from + m.to, flip: g.me === 'b' };
  } catch (e) {
    return { ic: 'swords' };
  }
}
const chpScore = g => (g.r === '1/2-1/2' ? 'mt.draw' : (g.r === '1-0') === (g.me === 'w') ? 'mt.won' : 'mt.lost');
/* Wunsch von René, 27.12.2026: erst der Überblick, darunter je Wettkampf eine Reihe mit allen Partien. Die Überschrift nennt
   Gegner und Jahr, der neueste Wettkampf steht oben. Ein Turnier hat viele Gegner, dort steht der Name auf der Kachel. */
const chpName = m => (m.vs ? T('mt.vs', { n: vbName(m.vs) }) : T('wm.tour', { n: m.p })) + ' · ' + m.y;
const chpNo = g => (/^\d+$/.test(g.n) ? T('wm.game', { n: g.n }) : vbName(g.me === 'w' ? g.b : g.w));
// Gewonnen, Remis oder Verloren: dieselben Partien quer durch alle Jahre
const chpEvent = (id, k) => ({
  id: 'chp-' + id + k,
  chp: id,
  title: k ? T(k) : chpOf(id).n,
  facts: chpOf(id).n,
  games: CHP.games.get(id).games.filter(g => chpScore(g) === k),
});
function chpBody(D) {
  const d = CHP.games.get(D.id),
    L = d?.games || [];
  return {
    over:
      (D.games ? '' : `<p class="hint">${esc(T('gm.nogames'))}</p>`) +
      (D.state ? `<p class="hint" role="status">${esc(D.state)}</p>` : ''),
    cards: prCardList(
      ['mt.won', 'mt.draw', 'mt.lost'].map(k => {
        const n = L.filter(g => chpScore(g) === k).length;
        return [
          k,
          T(k),
          n ? '1' : '',
          Math.round((100 * n) / L.length) + ' %',
          { n },
          null,
          () => wmOpen(chpEvent(D.id, k)),
        ];
      }),
    ),
    games: '',
    rows: (d?.matches || []).map(m => ({
      id: 'M' + m.id,
      t: chpName(m),
      note: m.pts ? m.pts.map(wmPts).join(' : ') : '',
      items: L.flatMap((g, i) =>
        g.m === m.id
          ? {
              id: 'chp-' + i,
              attr: `data-chpgame="${i}"`,
              art: { later: 1 },
              t: m.vs ? chpNo(g) : vbName(g.me === 'w' ? g.b : g.w),
              r: T(chpScore(g)),
            }
          : [],
      ),
    })),
  };
}
// Kasparow hat fast zweihundert Partien. Ein Brett entsteht erst, wenn seine Kachel ins Bild kommt.
function chpArts(w, id) {
  const L = CHP.games.get(id)?.games,
    draw = b => (b.querySelector('.tdArt').outerHTML = tdArt(chpArt(L[+b.dataset.chpgame]))),
    tiles = w.querySelectorAll('[data-chpgame]');
  if (!window.IntersectionObserver) return tiles.forEach(draw);
  const see = new IntersectionObserver(
    seen => {
      for (const { target, isIntersecting } of seen)
        if (isIntersecting) {
          see.unobserve(target);
          draw(target);
        }
    },
    { rootMargin: '300px' },
  );
  tiles.forEach(b => see.observe(b));
}
async function chpOpen(id) {
  // Ob es den Bot schon gibt, weiß die Liste der Gegner.
  if (!SP.bots?.length) loadBots();
  if (CHP.games.has(id) || !chpOf(id)?.games) return;
  try {
    CHP.games.set(id, await api('/api/champions/' + id));
    prPaint('wc:' + id);
  } catch (e) {
    stErr(e);
  }
}
async function chpBuild(D) {
  // Der Stand steht auf der Seite. Eine Meldung gibt es nur, wenn es nicht geklappt hat.
  if (!(await makeBot('wm', wcShort(D.id)))) hjToast($('bmsg').textContent, '', 1);
}
function chpTick() {
  if (prKey?.startsWith('wc:')) prPaint(prKey);
}
