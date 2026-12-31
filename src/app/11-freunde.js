/* ================= Spielen → Gegner: Fernschach gegen andere Nextcloud-Benutzer ================= */
const MT = {
  id: null,
  d: null,
  g: new Chess(),
  list: null,
  col: 'r',
  busy: false,
  timer: null,
  res: [],
  q: '',
  sure: false,
  msg: '',
};
function mtOK() {
  return !!window.__SERVER && typeof api == 'function';
}
function mtStatus(d) {
  if (d.status == 'open') return d.canJoin ? T('mt.open.join') : T('mt.open.waiting');
  if (d.status == 'active') return d.myTurn ? T('mt.yourturn') : T('mt.theirturn', { n: d.oppName });
  if (d.reason == 'expired') return T('mt.open.expired');
  if (d.reason == 'withdrawn') return T('mt.open.withdrawn');
  const win = (d.result == '1-0' && d.my == 'w') || (d.result == '0-1' && d.my == 'b');
  return (
    (d.result == '1/2-1/2' ? T('mt.draw') : win ? T('mt.won') : T('mt.lost')) +
    ' · ' +
    T('mt.reason.' + (d.reason || 'draw'))
  );
}
async function mtList() {
  if (!mtOK()) return;
  try {
    MT.list = await api('/api/matches');
    MT.err = false;
  } catch (e) {
    stErr(e);
    MT.list = MT.list || [];
    MT.err = true;
  }
  mtRender();
}
/* Der Reiter „Freunde“ (spSetup, 48-spielauswahl.js): was noch läuft, dann alle, gegen die schon eine Partie zu Ende ging.
   Beim Üben zählen nur die früheren Partien, dort startet niemand eine neue. */
function mtRender() {
  const el = $('so-friends');
  if (!el) return;
  const ueben = SPV.zweck === 'ueben',
    offen = ueben ? [] : spMatches().filter(d => d.status === 'active' || (d.status === 'open' && (d.canJoin || d.my))),
    wartet = d => !!(d.status === 'active' ? d.myTurn : d.canJoin),
    da = new Set(offen.map(d => d.opp).filter(Boolean)),
    leute = spPeople().filter(p => p.games?.length && !(p.src === 'nc' && da.has(p.id)));
  if (MT.err && !offen.length && !leute.length) {
    el.innerHTML = `<div class="gcard mterr" role="status"><p class="hint">${esc(stT(['Deine Partien konnten gerade nicht geladen werden.', 'Your games could not be loaded right now.']))}</p><button type="button" class="btn" id="mtretry">${esc(stT(['Erneut versuchen', 'Try again']))}</button></div>`;
    $('mtretry').onclick = () => {
      $('mtretry').disabled = true;
      mtList();
    };
    return;
  }
  const gesicht = (uid, name) =>
      uid ? hmFace(uid) : `<span class="oav">${esc((Array.from(name || '')[0] || '♟').toUpperCase())}</span>`,
    html =
      offen
        .sort((a, b) => wartet(b) - wartet(a) || (b.updated || 0) - (a.updated || 0))
        .map(d =>
          spKarteHTML(
            `data-m="${d.id}"`,
            gesicht(d.oppName && d.opp, d.oppName),
            esc(d.oppName || T('mt.open.short')),
            { hot: wartet(d), t: mtStatus(d) },
          ),
        )
        .join('') +
      leute
        .map(p => {
          const g = p.games.slice().sort((a, b) => b.at - a.at)[0];
          return spKarteHTML(
            `data-p="${esc(spPersonKey(p))}"`,
            gesicht(p.src === 'nc' && p.id, p.name),
            esc(p.name),
            [p.src === 'nc' ? '' : SP_SRC[p.src], spResTx(g.r, g.me)].filter(Boolean).join(' · '),
          );
        })
        .join('');
  // Unverändertes bleibt stehen, sonst ginge beim Nachladen ein Tipp oder der Fokus verloren.
  const neu =
    (html ? `<div class="spG">${html}</div>` : `<p class="hint">${esc(T('mt.none'))}</p>`) +
    (ueben ? '' : `<p class="mthint">${esc(T('mt.fair'))}</p>`);
  if (el.__html === neu) return;
  const an = el.contains(document.activeElement) ? document.activeElement.dataset : {},
    f = an.m ? `[data-m="${an.m}"]` : an.p ? `[data-p="${CSS.escape(an.p)}"]` : '';
  el.innerHTML = el.__html = neu;
  el.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => mtOpen(+b.dataset.m)));
  el.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => cpOpen(b.dataset.p)));
  if (f) el.querySelector(f)?.focus({ preventScroll: true });
}
function mtFeld() {
  const suche = T('mt.search').replace(/\s*…$/, '');
  return `<input type="search" id="mtq" autocomplete="off" aria-label="${esc(suche)}" placeholder="${esc(T('mt.search'))}" value="${esc(MT.q)}"><button type="submit" class="btn" aria-label="${esc(suche)}" title="${esc(suche)}">${icon('search')}</button>`;
}
// Gesucht wird beim Tippen, die Lupe sucht sofort. Ein Tipp auf den Namen zeigt, was geht (mtRes).
function mtSuche(form) {
  const q = form.querySelector('input');
  let tm = null;
  const los = async () => {
    clearTimeout(tm);
    const v = q.value.trim();
    let res = [];
    if (v.length >= 2)
      try {
        res = await api('/api/players?q=' + encodeURIComponent(v));
      } catch (e) {}
    // Eine ältere Antwort überschreibt die neuere Suche nicht.
    if (v !== MT.q.trim()) return;
    MT.res = res;
    mtRes(v.length >= 2);
  };
  q.oninput = () => {
    MT.q = q.value;
    clearTimeout(tm);
    tm = setTimeout(los, 300);
  };
  form.onsubmit = e => {
    e.preventDefault();
    MT.q = q.value;
    if (MT.q.trim()) los();
    else q.focus();
  };
}
// Ein Tipp auf den Namen klappt darunter auf, wie auf der Karte: oben „Herausfordern“, darunter die Farbe. Erst der Knopf verschickt etwas.
function mtRes(gesucht) {
  const r = $('mtres');
  if (!r) return;
  const wen = MT.res.find(u => u.id === MT.wen);
  r.innerHTML =
    MT.res
      .map(u =>
        spKarteHTML(
          `data-u="${esc(u.id)}" aria-expanded="${u === wen}" aria-label="${esc(T('mt.start', { n: u.name }))}" title="${esc(T('mt.start', { n: u.name }))}"`,
          hmFace(u.id),
          esc(u.name),
          '',
          u === wen ? ' on' : '',
        ),
      )
      .join('') +
      (wen
        ? `<div class="prActs"><button type="button" class="btn pri" id="mtLos">${esc(T('mt.startx'))}</button><div class="prKreise">${prFarbe()}</div></div><p class="hint">${esc(prFern())}</p>`
        : '') || (gesucht ? `<small class="hint">${esc(T('mt.nobody'))}</small>` : '');
  const neu = sel => {
    mtRes(gesucht);
    r.querySelector(sel)?.focus({ preventScroll: true });
  };
  r.querySelectorAll('[data-u]').forEach(
    b =>
      (b.onclick = () => {
        MT.wen = MT.wen === b.dataset.u ? null : b.dataset.u;
        neu(`[data-u="${CSS.escape(b.dataset.u)}"]`);
      }),
  );
  if (!wen) return;
  $('mtLos').onclick = () => mtCreate(wen);
  r.querySelector('[data-spcol]').onclick = e => {
    SPV.w = { ...prSettings(), col: e.currentTarget.dataset.spcol };
    neu('[data-spcol]');
  };
}
// Auch die Karte einer Person fordert so heraus.
// neun: Nummer der Aufstellung in Schach960 (46b-schach960.js)
async function mtCreate(u, col, neun) {
  if (!col) {
    col = prSettings().col;
    ls.set('ot-ngcol', col);
  }
  try {
    const d = await api('/api/matches', { method: 'POST', body: JSON.stringify({ opponent: u.id, color: col, neun }) });
    MT.q = '';
    MT.wen = null;
    MT.res = [];
    MT.list = null;
    mtOpen(d.id, d);
    MT.msg = '';
    mtList();
  } catch (e) {
    alertMsg(e);
    // Von der Karte oder aus der Suche heraus gibt es keine Zeile dafür
    if (mode !== 'match') hjToast(MT.msg, '', true);
  }
}
function alertMsg(e) {
  MT.msg = String((e && e.message) || e);
  if (mode == 'match') draw();
}
// Das Brett nach n Zügen. Eine Partie Schach960 bringt ihre Startstellung mit.
function mtBrett(d, n) {
  const g = new Chess(d.start || undefined);
  for (const u of d.uci.slice(0, n)) mvUci(g, u);
  return g;
}
function mtSet(d) {
  const old = MT.d && MT.d.id == d.id ? MT.d.uci.length : -1;
  MT.d = d;
  MT.id = d.id;
  if (old >= 0 && d.uci.length == old + 1 && MT.g.history().length == old) {
    mvUci(MT.g, d.uci[old]);
  } else if (old < 0 || d.uci.length != MT.g.history().length) {
    MT.g = mtBrett(d);
    if (old >= 0) prevKey = null;
  }
}
async function mtOpen(id, d) {
  if (!mtOK()) return;
  rnEpoch++;
  mtStop();
  const ticket = rnEpoch;
  if (!d) {
    try {
      d = await api('/api/matches/' + id);
      if (ticket !== rnEpoch) return;
    } catch (e) {
      MT.msg = e.message;
      return;
    }
  }
  // Die Seite „Gegner“ oder die Karte einer Person schließt sich, die Partie steht am Brett.
  pgClear();
  if (view != 'spiel') setView('spiel');
  window.scrollTo(0, 0);
  oTabOnly();
  extEnter('match');
  mtToolsReset();
  MT.busy = false;
  VW.k = null;
  MT.d = null;
  MT.sure = MT.wahl = MT.brett = false;
  MT.msg = '';
  MT.g = new Chess();
  prevKey = null;
  mtSet(d);
  flip = (d.my || d.seat) == 'b';
  extRow(T('mt.resign'), T('mt.copy'));
  draw();
  mtPoll();
  if (MT.list) mtRender();
  hmLoad(mtHuman);
}
// Die Prozentzahlen der Mitspieler kommen nach, Brett und Liste stehen schon.
function mtHuman() {
  if (MT.list) mtRender();
  if (mode === 'match' && MT.d) draw();
}
function oTabOnly() {
  ['so-list', 'so-add'].forEach(x => $(x) && $(x).classList.add('hide'));
  if (!MT.list) mtList();
}
function mtStop() {
  clearTimeout(MT.timer);
  MT.timer = null;
}
function mtPoll() {
  mtStop();
  MT.timer = setTimeout(
    async () => {
      if (mode != 'match' || !MT.d) return;
      if (!MT.busy && ['active', 'open', 'done'].includes(MT.d.status) && !document.hidden) {
        try {
          const before = MT.d,
            d = await api('/api/matches/' + MT.id);
          if (mode != 'match' || d.id != MT.id) return;
          if (MT.busy || MT.d !== before) {
            mtPoll();
            return;
          }
          const ch = d.rev !== MT.d.rev || d.uci.length != MT.d.uci.length || d.status != MT.d.status;
          if (ch) {
            const shown = vwOk() ? VW.k : null;
            MT.brett =
              d.table?.every(Boolean) &&
              (MT.brett || String(d.table) !== String(before.table)) &&
              d.uci.length === before.uci.length;
            mtSet(d);
            if (shown !== null) {
              vwBuild(MT.g);
              VW.k = shown;
            }
            MT.msg = '';
            MT.aus = false;
            flip = (d.my || d.seat) == 'b';
            draw();
            mtList();
          } else if (MT.aus) {
            MT.aus = false;
            MT.msg = '';
            draw();
          }
        } catch (e) {
          stErr(e);
        }
      }
      mtPoll();
    },
    MT.d?.status === 'done' ? 30000 : MT.takt?.() || 6000,
  );
}
async function mtTap(n) {
  const d = MT.d;
  if (!d || d.status != 'active' || !d.myTurn || MT.busy || vwOk()) return;
  const r = extSel(n);
  if (r) return mtZug(r.u);
}
// Vom Bildschirm und vom elektronischen Brett (71c-brettspiel.js)
// tisch: Beide sitzen an diesem Brett, dann kommt von hier auch der Zug der anderen Person.
async function mtZug(u, tisch) {
  const d = MT.d;
  if (!d || d.status != 'active' || !(d.myTurn || tisch) || MT.busy) return;
  MT.brett = false;
  const t = new Chess(MT.g.fen());
  if (!mvUci(t, u)) return;
  const n0 = MT.g.history().length;
  mvUci(MT.g, u);
  MT.busy = true;
  MT.msg = T('mt.sending');
  MT.d = { ...d, myTurn: false };
  draw();
  try {
    const nd = await api('/api/matches/' + d.id + '/move', {
      method: 'POST',
      body: JSON.stringify({ uci: u, n: n0 }),
      signal: AbortSignal.timeout?.(20000),
    });
    if (MT.id !== d.id || mode !== 'match') return;
    MT.d = nd;
    MT.msg = '';
  } catch (e) {
    if (MT.id !== d.id || mode !== 'match') return;
    MT.msg = e.message;
    try {
      const nd = await api('/api/matches/' + d.id);
      if (MT.id !== d.id || mode !== 'match') return;
      MT.g = mtBrett(nd);
      MT.d = nd;
    } catch (x) {
      if (MT.id !== d.id || mode !== 'match') return;
      // Kein Netz: Der Zug steht wieder auf seinem Feld und lässt sich noch einmal ziehen. Kam er doch an, zeigt ihn die nächste Abfrage.
      MT.g = mtBrett(d);
      MT.d = d;
      MT.aus = true;
    }
    prevKey = null;
  }
  MT.busy = false;
  draw();
  mtPoll();
  mtList();
}
/* 1.77.0: offene Herausforderung annehmen bzw. zurückziehen */
async function mtJoin() {
  const d = MT.d;
  if (!d || !d.canJoin || MT.busy) return;
  MT.busy = true;
  $('prepa').disabled = true;
  MT.msg = T('mt.sending');
  draw();
  try {
    const nd = await api('/api/matches/' + d.id + '/join', { method: 'POST' });
    MT.busy = false;
    MT.msg = T('mt.open.joined');
    mtOpen(nd.id, nd);
    mtList();
  } catch (e) {
    MT.busy = false;
    MT.msg = e.message;
    try {
      mtSet(await api('/api/matches/' + d.id));
    } catch (x) {}
    draw();
  }
}
async function mtWithdraw() {
  const d = MT.d;
  if (!d || d.status != 'open' || !d.my) return;
  if (!MT.sure) {
    MT.sure = true;
    krKnopf('prepa', T('mt.open.withdrawq'));
    setTimeout(() => {
      MT.sure = false;
      if (mode == 'match') mtCard();
    }, 4000);
    return;
  }
  MT.sure = false;
  try {
    MT.d = await api('/api/matches/' + d.id + '/withdraw', { method: 'POST' });
  } catch (e) {
    MT.msg = e.message;
  }
  draw();
  mtList();
}
async function mtResign() {
  const d = MT.d;
  if (d && d.canJoin) return mtJoin();
  if (d && d.status == 'open') return mtWithdraw();
  if (!d || d.status != 'active') return;
  if (!MT.sure) {
    MT.sure = true;
    krKnopf('prepa', T('mt.resign.q'));
    setTimeout(() => {
      MT.sure = false;
      if (mode == 'match') extRow(T('mt.resign'), T('mt.copy'));
    }, 4000);
    return;
  }
  MT.sure = false;
  try {
    MT.d = await api('/api/matches/' + d.id + '/resign', { method: 'POST' });
  } catch (e) {
    MT.msg = e.message;
  }
  draw();
  mtList();
}
async function mtCopy() {
  const d = MT.d;
  if (!d) return;
  const u = d.link;
  let ok = false;
  try {
    await navigator.clipboard.writeText(u);
    ok = true;
  } catch (e) {
    try {
      const ta = document.createElement('textarea');
      ta.value = u;
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    } catch (x) {}
  }
  MT.msg = ok ? T('mt.copied') : T('mt.copyx', { u });
  draw();
}
function mtCard() {
  const d = MT.d;
  if (!d) return;
  if (d.status == 'open') {
    $('otitle').textContent = '♟ ' + (d.canJoin ? T('mt.open.title', { n: d.creator }) : T('mt.open.short'));
    $('oprogtx').textContent = '';
    $('otrack').innerHTML = '';
    $('onum').textContent = '';
    $('olabel').textContent = mtStatus(d);
    $('oside').textContent = T((d.my || d.seat) == 'w' ? 'mt.youw' : 'mt.youb');
    $('otext').innerHTML =
      `<p data-ui="flush">${esc(MT.msg || T(d.canJoin ? 'mt.open.joinText' : 'mt.open.share'))}</p>`;
    if (d.canJoin) extRow(T('mt.open.accept'), T('mt.copy'), 'a');
    else extRow(MT.sure ? T('mt.open.withdrawq') : T('mt.open.withdraw'), T('mt.copy'));
    $('prepa').disabled = !!MT.busy;
    $('prepb').disabled = false;
    tchSync();
    return;
  }
  $('otitle').innerHTML = hmFace(d.opp) + esc(T('mt.vs', { n: d.oppName }));
  $('oprogtx').textContent = T('mt.card.move', { n: Math.floor(d.uci.length / 2) + 1 });
  $('otrack').innerHTML = '';
  $('onum').textContent = '';
  $('olabel').textContent = mtStatus(d);
  $('oside').textContent = T(d.my == 'w' ? 'mt.youw' : 'mt.youb');
  const last = d.uci.length
    ? (() => {
        const n = d.uci.length - 1,
          g = mtBrett(d, n);
        return `${Math.floor(n / 2) + 1}${n % 2 ? '…' : '.'} ${de(uciSan(g, d.uci[n]))}`;
      })()
    : '';
  let t = MT.msg
    ? esc(MT.msg)
    : d.status == 'active'
      ? d.myTurn
        ? T('mt.yourturn') + (last ? ` – ${esc(T('mt.last', { m: last }))}` : '')
        : T('mt.wait', { n: esc(d.oppName) })
      : esc(mtStatus(d));
  $('otext').innerHTML = `<p data-ui="flush">${t}</p>`;
  if (window.__NC && d.opp && d.opp !== '*' && ['active', 'done'].includes(d.status)) {
    $('otext').textContent =
      MT.msg ||
      (d.draw && d.draw !== '-' && d.draw !== d.my
        ? T('mx.offered')
        : d.live && !d.live.token && d.live.owner !== d.my
          ? T('mx.live') + ' · ' + T('mx.pending')
          : '');
    mtToolbar(d);
    tchSync();
    return;
  }
  const review = rnMatch(d);
  extRow(review ? T('rn.title') : MT.sure ? T('mt.resign.q') : T('mt.resign'), T('mt.copy'), review ? 'a' : 'b');
  $('prepa').disabled = !review && d.status != 'active';
  $('prepb').disabled = false;
  tchSync();
}
