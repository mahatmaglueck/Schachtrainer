/* ================= Spielen: Bots · Gegner · Plattformen =================
   Bis zu fünf Reihen unter der Startkarte statt drei Reitern. Karten und Reihen wie auf „Heute“ (tdGroup, 40b-heute-liste.js).
   Bots: wer zurück ist, dann zuletzt gespielte, dann weitere. Gegner: echte Menschen, die zuletzt gespielten vorn.
   Der Stern rechts im Titel zeigt je Reihe nur die Favoriten (Wunsch von René, 26.12.2026), SPV.nur merkt sich das bis zum Neuladen.
   Plattformen: feste und eigene Links, Reihenfolge und eigene Einträge in HJ.s.plat (gleicht sich mit dem Spielstand ab). */
const SP_BOTS = 10,
  SP_PEOPLE = 12,
  SP_OWN = 8;
function spMemory(c) {
  const last = HJ.s?.opp?.[c.id]?.last;
  if (!Number.isFinite(last) || last <= 0 || last > Date.now()) return '';
  const memory = T('path.meet', { n: c.n, d: new Date(last).toLocaleDateString(LANG) });
  const learned = Object.entries(lpLoad().skills).find(
    ([id, x]) => LP_SKILLS[id - 1] && x.qualified && !lpRefresh(x) && Date.parse(x.qualified) > last + 86400000,
  );
  return learned ? memory + ' · ' + T('journey.learned') + ' · ' + T(LP_SKILLS[learned[0] - 1].label) : memory;
}
// Nur das Bild, kein verknüpftes Porträt: Die ganze Karte öffnet die Einrichtung, nicht das Profil.
function spArt(c) {
  if (c.wc) return wcArt(c.wc);
  if (c.id === 'schatten') return { scene: 'p-held', shade: true };
  if (HJ_PORT.includes(c.id)) return { face: c.id };
  return c.bot ? { ic: 'user', n: (Array.from(c.n || '')[0] || '').toUpperCase() } : { n: c.e || '♟' };
}
function spWhen(at) {
  if (!Number.isFinite(at) || at <= 0) return '';
  const d = Math.max(0, trainingDay(Date.now()) - trainingDay(at * 1000)),
    t = new Date(at * 1000),
    L = LANG || 'de';
  // Der Tag bricht nicht um, auf schmalen Karten steht er dann in der zweiten Zeile.
  return (
    d < 7
      ? new Intl.RelativeTimeFormat(L, { numeric: 'auto' }).format(-d, 'day')
      : t.toLocaleDateString(L, {
          day: 'numeric',
          month: 'short',
          ...(t.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}),
        })
  ).replace(/ /g, '\u00a0');
}
const spKey = c => (c.bot ? c.n + '-Bot' : c.n);
const spResTx = (r, me) => {
  const k =
    r === '1/2-1/2'
      ? 'mt.draw'
      : r === '1-0' || r === '0-1'
        ? (r === '1-0') === (me === 'w')
          ? 'mt.won'
          : 'mt.lost'
        : '';
  return k ? T(k) : '';
};

// Wer einen Gegner antippt, sieht zuerst seine Karte. Von dort geht es zu „Spielen“ und „Analyse“.
const spProfile = key => cpOpen(key, 'over', SPV.back);

/* ---------- Bots ---------- */
/* ---------- Offene Partien (Wunsch von René, 26.12.2026) ----------
   Alles, was noch läuft: jede Partie gegen jemanden aus der Nextcloud, Einladungen und die angefangene Botpartie. Zuerst, was auf dich wartet.
   Ist nichts offen, fehlt die Reihe. */
// Die Partie, die eben auf dem Brett lag, kennt die App genauer als die zuletzt geladene Liste.
const spMatches = () =>
  (Array.isArray(MT.list) ? MT.list : []).filter(Boolean).map(d => (MT.d?.id === d.id ? { ...d, ...MT.d } : d));
function spResumeCard() {
  const R = spRaw(),
    c = R && spOpp(R.c);
  if (!R || !spOk(c)) return null;
  const n = R.m.length,
    ich = (n % 2 ? 'b' : 'w') === R.side,
    left = R.tc && R.tc !== 'off' && R.ck?.[R.side] != null ? ckFmt(R.ck[R.side]) : '';
  return {
    id: 'resume',
    art: { fen: tdFen('', R.m), flip: R.side === 'b', last: R.m.at(-1) },
    t: T('today.game', { n: c.n }),
    tk: c.n,
    k: ich ? stT(['Du bist am Zug', 'Your move']) : '',
    hot: true,
    r: [
      ich ? stT(['Du bist am Zug', 'Your move']) : spS('{n} ist am Zug', '{n} to move', { n: c.n }),
      spS('{n}. Zug', 'move {n}', { n: Math.floor(n / 2) + 1 }),
      left && spS('{t} verbleibend', '{t} left', { t: left }),
    ]
      .filter(Boolean)
      .join(' · '),
    go: spResume,
  };
}
function spOpen() {
  const wartet = d => (d.status === 'active' ? !!d.myTurn : !!d.canJoin),
    karte = d => ({
      id: 'match-' + d.id,
      art: { fen: tdFen(d.start, d.uci || []), flip: d.my === 'b', last: d.uci?.at(-1) },
      t: d.oppName || T('mt.open.short'),
      r: [mtStatus(d), spWhen(d.updated || d.created)].filter(Boolean).join(' · '),
      k: mtStatus(d),
      hot: wartet(d),
      go: () => mtOpen(d.id),
    }),
    L = spMatches()
      .filter(d => d.status === 'active' || (d.status === 'open' && (d.canJoin || d.my)))
      .sort((a, b) => (b.updated || b.created || 0) - (a.updated || a.created || 0)),
    bot = spResumeCard();
  return [
    ...(MEHR.da ? [...cpKacheln(), ...zfKacheln(), ...zzKarte()] : []),
    ...L.filter(wartet).map(karte),
    ...(bot ? [bot] : []),
    ...L.filter(d => !wartet(d)).map(karte),
  ];
}
function spBots(nur) {
  const all = allOpp(),
    L = spLists(),
    due = rvDue().filter(id => rvAsks(id) && spOk(spOpp(id))),
    seen = new Set(),
    out = [];
  const add = (c, r, hot, go, k) => {
    if (!spOk(c) || ARCH.has(c.id) || seen.has(c.id) || (nur && !FAVS.has(c.id))) return;
    seen.add(c.id);
    out.push({ id: 'bot-' + c.id, art: spArt(c), t: c.n, r, k, hot, go });
  };
  // Das nächste Duell der Geschichte steht vorn, erkennbar am Kapitel. Fehlt davor noch eine Szene, führt es dorthin.
  const n = !nur && spNext();
  if (n) {
    seen.add(n.c.id);
    const k = HJT('chapter') + ' ' + n.no;
    out.push({
      id: 'next',
      art: { scene: n.duel.k },
      t: n.c.n,
      r: k + ' · ' + HL(n.ch, 't'),
      k,
      hot: true,
      // Erst beim Tippen nachsehen: Inzwischen kann die Szene davor geschafft sein.
      go: () => {
        const x = spNext();
        if (x) x.now ? hjDuel(x.duel) : hjStory(x.ch.id);
      },
    });
  }
  for (const id of due) add(spOpp(id), T('rv.tag'), true, () => rvChallenge(id), T('kz.rematch'));
  // Der Weltmeister, der dran ist, steht wie in „Heute“ ganz am Ende, auch wenn die Reihe voll ist.
  const master = wcNow() && 'wc:' + wcNow().id;
  if (master) add(spOpp(master), T('wc.tag'), false, () => wcReady(master), T('wc.kurz'));
  const letzter = master && out.at(-1)?.id === 'bot-' + master ? [out.pop()] : [];
  for (const k of SP.recent || []) {
    const c = all.find(x => spKey(x) == k),
      g = (SP.last || {})[k];
    if (c)
      add(
        c,
        g ? [spResTx(g.r, g.me), spWhen(g.at)].filter(Boolean).join(' · ') : spElo(c),
        false,
        () => spProfile(c.id),
        g ? spResTx(g.r, g.me) : '',
      );
  }
  for (const c of L.fav.concat(L.reise, L.spezial)) add(c, spElo(c) || spPlace(c), false, () => spProfile(c.id));
  // Rückkehrer stehen immer da, auch wenn es viele sind.
  return out
    .slice(0, nur ? out.length : Math.max(SP_BOTS, due.length + 2) - letzter.length)
    .concat(letzter, { id: 'more', art: { scene: 'figuren' }, t: T('sp.allbots'), go: () => spSetup() });
}

/* ---------- Gegner: Nextcloud, Lichess, Chess.com und importierte Partien ---------- */
const SP_SRC = {
  nc: 'Nextcloud',
  lichess: 'Lichess',
  chesscom: 'Chess.com',
  pgn: 'PGN',
  get duo() {
    return T('zz.kurz');
  },
};
async function spPeopleLoad() {
  if (!window.__SERVER || typeof api !== 'function' || SPV.peopleAt > Date.now() - 6e4) return;
  SPV.peopleAt = Date.now();
  const jobs = ['lichess', 'chesscom', 'pgn', 'duo'].map(s =>
    api('/api/games?source=' + s + '&limit=100')
      .then(j => j?.games || [])
      .catch(e => {
        stErr(e);
        return [];
      }),
  );
  if (mtOK())
    jobs.push(
      api('/api/matches')
        .then(l => {
          if (Array.isArray(l)) MT.list = l;
          return [];
        })
        .catch(e => {
          stErr(e);
          return [];
        }),
    );
  SP.games = (await Promise.all(jobs)).flat();
  if (view === 'spiel' && SPV.sel) spSide();
  mtRender();
}
function spPeople() {
  const P = new Map(),
    person = (src, id, name) => {
      const k = src + ':' + String(id).toLowerCase();
      if (!P.has(k)) P.set(k, { k, src, id, name, at: 0, w: 0, d: 0, l: 0, games: [] });
      return P.get(k);
    };
  const count = (p, r, me, at) => {
    if (r === '1/2-1/2') p.d++;
    else if (r === '1-0' || r === '0-1') p[(r === '1-0') === (me === 'w') ? 'w' : 'l']++;
    p.games.push({ r, me, at });
    if (at > p.at) p.at = at;
  };
  for (const d of spMatches()) {
    if (d.status === 'open' && !d.canJoin && !d.my) continue;
    const at = d.updated || d.created || 0;
    if (d.status === 'open') {
      P.set('open:' + d.id, {
        k: 'open:' + d.id,
        src: 'nc',
        name: d.oppName || T('mt.open.short'),
        at,
        match: d,
        hot: !!d.canJoin,
      });
      continue;
    }
    const p = person('nc', d.opp || d.oppName, d.oppName);
    if (d.status === 'active') {
      if (!p.match || (d.myTurn && !p.match.myTurn)) p.match = d;
      p.hot = !!p.match.myTurn;
      if (at > p.at) p.at = at;
    } else if (d.result) count(p, d.result, d.my, at);
  }
  for (const g of SP.games || []) {
    const name = g.my_color === 'w' ? g.black : g.my_color === 'b' ? g.white : '';
    if (name && SP_SRC[g.source]) count(person(g.source, name, name), g.result, g.my_color, g.played_at || 0);
  }
  return [...P.values()].sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0) || b.at - a.at);
}
// Seite und Favorit einer Person: ein nachgebauter Spieler hat schon seine eigene Kennung.
function spPersonKey(p) {
  const bot = ['lichess', 'chesscom'].includes(p.src) ? pfBot({ site: p.src, name: p.name }) : null;
  return bot ? 'b' + bot.id : 'pp:' + p.k;
}
// Jemand zum Spielen, nicht „Alle“, „Zu zweit am Brett“, „Schach960“ oder „Freund herausfordern“
const spPerson = x => !['more', 'duo-neu', 'neun', 'invite'].includes(x.id);
function spFriends(nur) {
  // Erst die drei Felder, dann die Leute, gegen die du gespielt hast (Wunsch von René, 31.12.2026).
  const out = [
    { id: 'duo-neu', art: { ic: 'users' }, t: T('zz.t'), go: () => zzSeite() },
    { id: 'neun', art: { ic: 'wuerfel' }, t: T('neun.t'), go: () => neunSeite() },
  ];
  // Herausfordern geht nur innerhalb der Nextcloud. Die Karte steht immer da, damit die Reihe nie fehlt (Wunsch von René, 26.12.2026).
  if (mtOK()) out.push({ id: 'invite', art: { ic: 'plus' }, t: T('sp.invite'), go: spInvite });
  const leute = spPeople()
    // Was noch läuft, steht unter „Offene Partien“. Hier stehen Leute, gegen die schon eine Partie zu Ende ging.
    .filter(p => p.games?.length && (!nur || FAVS.has(spPersonKey(p))))
    .slice(0, nur ? undefined : SP_PEOPLE)
    .map(p => {
      const g = p.games.slice().sort((a, b) => b.at - a.at)[0];
      const r = [p.src === 'nc' ? '' : SP_SRC[p.src], spResTx(g.r, g.me), spWhen(g.at)].filter(Boolean).join(' · ');
      return {
        id: 'friend-' + p.k,
        art: {
          ic: ['nc', 'duo'].includes(p.src) ? 'user' : 'globe',
          n: (Array.from(p.name || '')[0] || '').toUpperCase(),
        },
        t: p.name,
        r,
        k: spResTx(g.r, g.me),
        go: () => spProfile(spPersonKey(p)),
      };
    });
  return [...out, ...leute];
}
// Der Reiter „Freunde“: Suche nach Leuten in der Nextcloud, darunter laufende Partien und frühere Gegner
function spInvite() {
  spSetup('freunde');
  // Am Handy verdeckte die Tastatur sofort die Karten darunter.
  if (!tchSmall()) $('mtq')?.focus({ preventScroll: true });
}
/* ---------- Minispiele: dieselben wie in der Reise, hier geht es direkt ans Brett ---------- */
const spMinis = () =>
  jrMinis().map(x => ({
    ...x,
    go: () => {
      const back = SPV.back;
      SPV.back = null;
      mgStart(x.id.slice(5), {
        t: T('tab.play'),
        go: () => {
          SPV.back = back;
          goTab('spielen');
          spReturn();
        },
      });
    },
  }));
/* ---------- Plattformen ---------- */
// Reihenfolge von René, 26.12.2026: Turnier, Lichess, Chess.com, Nextcloud, danach eigene Links, das elektronische Brett und das Plus.
function spFixed() {
  const out = [
    {
      id: 'lichess',
      t: 'Lichess',
      u: 'https://lichess.org/',
      ic: 'knight',
      r: T(window.__NC ? 'lg.card' : 'sp.p.lichess'),
      k: window.__NC ? T('kz.real') : '',
    },
    {
      id: 'chesscom',
      t: 'Chess.com',
      u: 'https://www.chess.com/play/online',
      ic: 'pawn',
      r: T('sp.p.chesscom'),
      k: T('kz.big'),
    },
  ];
  // Online oder vor Ort wählt man auf der Seite (65h-turnier.js).
  if (window.__NC?.tournament)
    out.unshift({
      id: 'tournament',
      t: T('tour.title'),
      ic: 'trophy',
      r: T('cup.tile'),
      k: T('cup.tile.k'),
      go: () => cpNeu(),
    });
  if (window.__NC && mtOK())
    out.push({ id: 'nextcloud', t: 'Nextcloud', ic: 'cloud', r: T('sp.p.nc'), k: T('kz.nc'), go: spInvite });
  return out;
}
// Eigene Einträge kommen aus dem Spielstand. Nur https, sonst entfällt der Eintrag.
function spUrl(x) {
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(x) ? x : 'https://' + x);
    return u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password ? u : null;
  } catch (e) {
    return null;
  }
}
function spPlats() {
  const S = HJ.s?.plat || {},
    own = (Array.isArray(S.own) ? S.own : [])
      .filter(x => x && typeof x.t === 'string' && /^own[0-9a-z]+$/.test(x.id) && spUrl(String(x.u)))
      .slice(0, SP_OWN)
      .map(x => ({
        id: x.id,
        t: x.t.slice(0, 30),
        u: spUrl(x.u).href,
        ic: 'globe',
        r: spUrl(x.u).hostname.replace(/^www\./, ''),
        own: true,
      }));
  const all = spFixed().concat(own),
    // Wer nie selbst geordnet hat, bekommt die neue Reihenfolge. Bis 1.92 speicherte schon ein eigener Link die alte mit.
    o = Array.isArray(S.o) && !/^lichess,chesscom,tournament(,own\w+)*$/.test(S.o.join()) ? S.o : [],
    at = x => {
      const i = o.indexOf(x.id);
      return i < 0 ? o.length + all.indexOf(x) : i;
    };
  return all.slice().sort((a, b) => at(a) - at(b));
}
function spPlatSave(ids, own) {
  const S = (HJ.s.plat ||= {});
  S.o = ids;
  if (own) S.own = own;
  hjSave();
}
function spPlatMove(id, step) {
  const ids = spPlats().map(x => x.id),
    i = ids.indexOf(id),
    j = i + step;
  if (i < 0 || j < 0 || j >= ids.length) return false;
  ids.splice(j, 0, ...ids.splice(i, 1));
  spPlatSave(ids);
  return true;
}
const spPlatCards = () =>
  spPlats()
    .map(x => ({
      id: 'plat-' + x.id,
      art: { ic: x.ic },
      t: x.t,
      r: x.r,
      k: x.k,
      go:
        x.go ||
        (() => (x.id === 'lichess' && window.__NC ? lgPage() : window.open(x.u, '_blank', 'noopener,noreferrer'))),
    }))
    .concat({
      id: 'brett',
      art: { ic: 'bluetooth' },
      t: T('bg.t'),
      tk: T('kz.brett'),
      r: BG.zustand === 'an' ? T('bg.ok', { n: BG.name }) : T('bg.on'),
      k: T(BG.zustand === 'an' ? 'kz.bt1' : 'kz.bt'),
      hot: BG.zustand === 'an',
      go: () => (BG.zustand === 'an' ? bgGegner() : bgStart(bgGegner)),
    })
    .concat({ id: 'plus', art: { ic: 'plus' }, t: T('sp.addplat'), go: spPlatPage });
// Hinzufügen, entfernen und ordnen ohne Ziehen
function spPlatPage() {
  const w = hjPage('spPlatw', esc(T('sp.plat')), '<div id="spPlatBody"></div>', null, T('tab.play')),
    box = w.querySelector('#spPlatBody');
  const paint = focus => {
    const L = spPlats(),
      own = L.filter(x => x.own);
    box.innerHTML = `<p class="hint">${esc(T('sp.orderhint'))}</p><ul class="spOrder">${L.map(
      (x, i) => `<li><span><b>${esc(x.t)}</b><small>${esc(x.r)}</small></span>
  <button type="button" class="btn" data-up="${esc(x.id)}" aria-label="${esc(x.t + ': ' + T('sp.front'))}"${i ? '' : ' disabled'}>${icon('chevron', 'spUp')}</button><button type="button" class="btn" data-down="${esc(x.id)}" aria-label="${esc(x.t + ': ' + T('sp.behind'))}"${i < L.length - 1 ? '' : ' disabled'}>${icon('chevron')}</button>${x.own ? `<button type="button" class="btn" data-del="${esc(x.id)}" aria-label="${esc(T('mk.del') + ': ' + x.t)}">${icon('trash')}</button>` : ''}</li>`,
    ).join('')}</ul>
  ${own.length < SP_OWN ? `<form class="spAdd"><label>${esc(T('sp.pname'))}<input id="spPn" maxlength="30" required autocomplete="off"></label><label>${esc(T('sp.purl'))}<input id="spPu" maxlength="300" required autocomplete="off" inputmode="url" placeholder="https://"></label><p class="hint" id="spPe" role="status"></p><button class="btn pri">${esc(T('sp.addplat'))}</button></form>` : ''}`;
    for (const [k, step] of [
      ['up', -1],
      ['down', 1],
    ])
      box.querySelectorAll(`[data-${k}]`).forEach(
        b =>
          (b.onclick = () => {
            const id = b.dataset[k];
            if (spPlatMove(id, step)) {
              paint(`[data-${k}="${id}"]:not([disabled]),[data-${k === 'up' ? 'down' : 'up'}="${id}"]`);
              spSide();
            }
          }),
      );
    box.querySelectorAll('[data-del]').forEach(
      b =>
        (b.onclick = () => {
          const S = HJ.s.plat;
          spPlatSave(
            spPlats()
              .map(x => x.id)
              .filter(x => x !== b.dataset.del),
            S.own.filter(x => x.id !== b.dataset.del),
          );
          paint('[data-up]:not([disabled]),input');
          spSide();
        }),
    );
    const form = box.querySelector('form');
    if (form)
      form.onsubmit = e => {
        e.preventDefault();
        const t = $('spPn').value.trim(),
          u = spUrl($('spPu').value.trim());
        if (!t || !u) {
          $('spPe').textContent = T('sp.badurl');
          $(t ? 'spPu' : 'spPn').focus();
          return;
        }
        const x = { id: 'own' + Date.now().toString(36), t: t.slice(0, 30), u: u.href };
        spPlatSave(
          spPlats()
            .map(y => y.id)
            .concat(x.id),
          (HJ.s.plat?.own || []).concat(x),
        );
        paint(`[data-up="${x.id}"]`);
        spSide();
      };
    if (focus) box.querySelector(focus)?.focus({ preventScroll: true });
  };
  paint();
}
/* Karten der Plattformen ziehen: Maus sofort, Finger nach kurzem Halten. Alt und Pfeiltaste geht auch. Die Pluskachel bleibt hinten. */
function spSortBind(group) {
  const el = group.querySelector('.tdShelf'),
    items = () => [...el.children].filter(li => li.querySelector('[data-td^="plat-"]'));
  let li = null,
    from = null,
    lift = false,
    timer = 0,
    done = false;
  const start = () => {
    lift = true;
    li.classList.add('lift');
    el.classList.add('sorting');
  };
  const end = () => {
    clearTimeout(timer);
    if (lift) {
      done = true;
      spPlatSave(items().map(x => x.querySelector('[data-td]').dataset.td.slice(5)));
      group.closest('#spside').__html = null;
      setTimeout(() => {
        done = false;
        spSide();
      }, 0);
    }
    li?.classList.remove('lift');
    el.classList.remove('sorting');
    li = null;
    lift = false;
  };
  el.onpointerdown = e => {
    const x = e.target.closest('li');
    if (e.button || !items().includes(x)) return;
    li = x;
    from = { x: e.clientX, y: e.clientY, id: e.pointerId, mouse: e.pointerType === 'mouse' };
    if (!from.mouse)
      timer = setTimeout(() => {
        if (li) start();
      }, 350);
  };
  el.onpointermove = e => {
    if (!li || e.pointerId !== from.id) return;
    const far = Math.hypot(e.clientX - from.x, e.clientY - from.y);
    if (!lift) {
      if (from.mouse && far > 6) start();
      else {
        if (!from.mouse && far > 10) {
          clearTimeout(timer);
          li = null;
        }
        return;
      }
    }
    const over = items().find(x => {
      const r = x.getBoundingClientRect();
      return x !== li && e.clientX >= r.left && e.clientX <= r.right;
    });
    if (over) {
      const r = over.getBoundingClientRect(),
        after = e.clientX > r.left + r.width / 2;
      if (after ? over.nextSibling !== li : over.previousSibling !== li) over[after ? 'after' : 'before'](li);
    }
  };
  el.onpointerup = el.onpointercancel = end;
  el.onpointerleave = e => {
    if (!lift) end();
  };
  el.addEventListener(
    'touchmove',
    e => {
      if (lift) e.preventDefault();
    },
    { passive: false },
  );
  el.oncontextmenu = e => {
    if (lift || (timer && li)) e.preventDefault();
  };
  el.addEventListener(
    'click',
    e => {
      if (done) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  el.onkeydown = e => {
    const id = e.target.dataset?.td,
      step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!e.altKey || !step || !id?.startsWith('plat-')) return;
    e.preventDefault();
    if (spPlatMove(id.slice(5), step)) {
      spSide();
      $('spside')
        .querySelector(`[data-td="${CSS.escape(id)}"]`)
        ?.focus();
    }
  };
}

function spSide() {
  const host = $('so-list'),
    old = $('spside'),
    pos = (SPV.shelf ||= {});
  if (!host) return;
  const drop = () => {
    if (old) {
      tdShelfSave(old, pos);
      old.remove();
    }
  };
  if (view != 'spiel' || !SPV.sel) return drop();
  const nur = (SPV.nur ||= {}),
    // Den Stern gibt es, sobald die Reihe jemanden zeigt. „Alle Bots“ und „Freund herausfordern“ zählen nicht.
    reihe = (id, t, f) => {
      const da = f().some(spPerson),
        an = da && !!nur[id],
        items = f(an);
      return [
        id,
        t,
        items,
        da
          ? `<button type="button" class="btn spStern${an ? ' on' : ''}" data-spnur="${id}" aria-pressed="${an}" aria-label="${esc(T('mk.nur', { t }))}" title="${esc(T('mk.nur', { t }))}">${icon('star')}</button>`
          : '',
        an && !items.some(spPerson) ? T('mk.leer') : '',
      ];
    };
  const G = [
    ['spOpen', T('sp.open'), spOpen()],
    reihe('spBots', 'Bots', spBots),
    reihe('spFriends', T('sp.spiele'), spFriends),
    ['spMini', T('jr.mini'), spMinis()],
    ['spPlat', T('sp.plat'), spPlatCards()],
  ];
  // Am Rechner stehen die Plattformen neben den Gegnern, beide Reihen sind kurz und füllen zusammen eine Zeile.
  if (trWeit().matches) G.splice(3, 0, G.pop());
  const html = G.map(([id, t, items, stern, leer]) => tdGroup(id, t, items, true, '', stern, leer)).join('');
  // Unverändertes bleibt stehen. Sonst ginge beim Nachladen ein Tipp oder der Stand der Reihe verloren.
  if (old?.__html === html) return;
  const an = old?.contains(document.activeElement) ? document.activeElement.dataset : {},
    f = an.td ? `[data-td="${CSS.escape(an.td)}"]` : an.spnur ? `[data-spnur="${an.spnur}"]` : '';
  drop();
  $('scur').insertAdjacentHTML('afterend', `<div class="spside" id="spside">${html}</div>`);
  const el = $('spside'),
    go = new Map(G.flatMap(x => x[2]).map(x => [x.id, x.go]));
  el.__html = html;
  el.querySelectorAll('[data-td]').forEach(
    b =>
      (b.onclick = () => {
        const a = b.getBoundingClientRect(),
          id = b.dataset.td;
        SPV.back = { td: id, y: window.scrollY };
        b.focus({ preventScroll: true });
        go.get(id)();
        if ($('spsetup')?.__done) tdGrow(spSeite(), a);
        // Seite, Dialog oder fremder Link: Wir sind noch hier, es gibt keinen Rückweg zu merken.
        else if (view === 'spiel' && SPV.sel && !/^(friend|match)-/.test(id)) SPV.back = null;
      }),
  );
  el.querySelectorAll('[data-spnur]').forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.spnur;
        nur[id] = !nur[id];
        el.querySelector('#' + id + ' .tdShelf').scrollLeft = 0;
        spSide();
      }),
  );
  tdShelfOpen(el, pos);
  spSortBind($('spPlat'));
  if (f) el.querySelector(f)?.focus({ preventScroll: true });
}
