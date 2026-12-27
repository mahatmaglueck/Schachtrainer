/* Weltmeisterschaften: alle Partien seit 1886 zum Nachspielen. Der Server hat sie sich bei PGN Mentor geholt (lib/Service/WorldMatches.php),
   die Verwaltung löst das einmal aus. Gespielt wird wie bei jeder anderen Partie: mit Schlüsselstellen am Hauptbrett (gmPlay). */
const WM = { games: new Map(), shown: 40 };
// Vier Abschnitte. Die Jahre stehen als Überschrift, das braucht keine Übersetzung.
const WM_ERAS = [2006, 1993, 1948, 0];
const wmPts = n => (n % 1 ? (Math.floor(n) || '') + '½' : String(n));
const wmTitle = e => e.title || (e.two ? e.two.map(([n]) => vbName(n)).join(' – ') : T('wm.tour', { n: e.p }));
const wmFacts = e =>
  e.facts || [e.y, e.two ? e.two.map(([, n]) => wmPts(n)).join(' : ') : '', gmCount(e.g)].filter(Boolean).join(' · ');
async function wmPage(back = trFrom()) {
  const w = hjPage(
    'wmW',
    esc(T('wm.t')),
    `<p class="hint">${esc(T('wm.intro'))}</p><div id="wmList" aria-live="polite"><p class="hint" role="status">${esc(T('find.busy'))}</p></div>`,
    null,
    back,
  );
  const el = w.querySelector('#wmList');
  let l;
  try {
    l = await api('/api/wm');
  } catch (e) {
    stErr(e);
    el.innerHTML = `<p class="hint" role="status">${esc(T('find.err'))}</p>`;
    return;
  }
  if (!el.isConnected) return;
  const manage = window.__NC?.manage,
    open =
      l.have >= l.total
        ? ''
        : manage
          ? `<p><a class="btn" href="${esc(manage)}#st-wm" target="_top">${esc(T('wm.load'))}</a></p>`
          : l.have
            ? ''
            : `<p class="hint">${esc(T('wm.need'))}</p>`,
    era = e => WM_ERAS.findIndex(y => +e.y.slice(0, 4) >= y);
  el.innerHTML =
    open +
    WM_ERAS.map((_, i) => l.events.filter(e => era(e) === i))
      .filter(g => g.length)
      .map(
        g =>
          `<h3 class="bsLv">${esc([...new Set([g.at(-1).y.slice(0, 4), g[0].y.slice(-4)])].join('–'))}</h3><ul class="bsGames">${g
            .map(
              e =>
                `<li><button type="button" class="btn" data-wm="${esc(e.id)}"><b>${esc(wmTitle(e))}</b><small>${esc(wmFacts(e))}</small></button></li>`,
            )
            .join('')}</ul>`,
      )
      .join('') +
    (l.have ? `<p class="hint">${esc(T('gp.source', { n: 'PGN Mentor' }))}</p>` : '');
  el.querySelectorAll('[data-wm]').forEach(b => (b.onclick = () => wmOpen(l.events.find(e => e.id === b.dataset.wm))));
}
/* Eine Weltmeisterschaft: ihre Partien der Reihe nach. n: So viele stehen schon da, at: Diese bekommt den Fokus. */
async function wmOpen(e, { n = WM.shown, at = null } = {}) {
  const w = hjPage(
      'wmOne',
      esc(wmTitle(e)),
      `<p class="hint">${esc(wmFacts(e))}</p><ul class="bsGames" id="wmGames"></ul><p class="hint" id="wmState" role="status">${esc(T('find.busy'))}</p><button type="button" class="btn hide" id="wmMore">${esc(T('gm.more'))}</button>`,
      null,
      e.chp ? chpOf(e.chp).n : T('wm.t'),
    ),
    ul = w.querySelector('#wmGames'),
    more = w.querySelector('#wmMore');
  let L = e.games || WM.games.get(e.id);
  try {
    if (!L) WM.games.set(e.id, (L = (await api('/api/wm/' + e.id)).games));
  } catch (err) {
    stErr(err);
    w.querySelector('#wmState').textContent = T('find.err');
    return;
  }
  if (!ul.isConnected) return;
  w.querySelector('#wmState').remove();
  const paint = () => {
    const from = ul.children.length;
    ul.insertAdjacentHTML(
      'beforeend',
      L.slice(from, n)
        .map((g, i) => {
          const facts = [
            e.chp ? g.d.slice(0, 4) : g.n && g.n !== '?' ? T(e.two ? 'wm.game' : 'wm.round', { n: g.n }) : '',
            g.r.replace(/1\/2/g, '½'),
            g.e,
          ];
          return `<li><button type="button" class="btn" data-wmg="${from + i}"><b>${esc(vbName(g.w) + ' – ' + vbName(g.b))}</b><small>${esc(facts.filter(Boolean).join(' · '))}</small></button></li>`;
        })
        .join(''),
    );
    for (const b of [...ul.querySelectorAll('[data-wmg]')].slice(from))
      b.onclick = () => wmGame(e, L[+b.dataset.wmg], { n, at: +b.dataset.wmg });
    more.classList.toggle('hide', n >= L.length);
    return ul.children[from]?.firstChild;
  };
  paint();
  more.onclick = () => {
    n += WM.shown;
    paint()?.focus();
  };
  if (at != null) ul.querySelector(`[data-wmg="${at}"]`)?.focus();
}
async function wmGame(e, g, seen) {
  const from = view;
  try {
    pgClear();
    await gmPlay(
      {
        white: g.w,
        black: g.b,
        result: g.r,
        date: g.d,
        event: wmTitle(e),
        san: g.s.split(' '),
        eval: [],
        plain: 'PGN Mentor',
        url: '',
      },
      {
        // Aus Sicht des Weltmeisters, dem die Liste gehört, sonst des Gewinners, bei Remis aus der von Weiß
        side: g.me || (g.r === '0-1' ? 'b' : 'w'),
        label: e.chp ? e.title : T('wm.t'),
        back: async () => {
          if (e.chp) {
            // Hinter der Seite liegt wieder, was vorher da war: das eigene Profil oder „Spielen“, nie das leere Brett.
            if (from === 'coach') goTab('trainer');
            else spSelEnter('list');
            cpOpen('wc:' + e.chp);
            // Aus einer Reihe gestartet führt der Weg zur selben Kachel zurück, aus einer Liste in die Liste.
            if (seen) wmOpen(e, seen);
            else document.querySelector(`#cpw [data-chpgame="${CHP.games.get(e.chp).games.indexOf(g)}"]`)?.focus();
            return;
          }
          TR.back = { td: 'wm', y: 0 };
          goTab('train');
          wmOpen(e, seen);
        },
      },
    );
  } catch (err) {
    stErr(err);
    hjToast(T('find.err'), '');
  }
}
