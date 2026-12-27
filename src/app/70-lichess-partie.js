/* ===== Live-Partien gegen Lichess-Gegner =====
   Board-Schnittstelle (https://lichess.org/api#tag/Board), direkt aus dem Browser. Nur mit laufender Uhr, kein Fernschach.
   Jede Hilfe ist bei Lichess verboten. Solange eine Partie läuft (lgLive), öffnet die App deshalb keinen anderen Bereich:
   setView, extEnter, setMode und spSelEnter fragen lgBlocks. Am Brett gibt es weder Lehrperson noch Tipps, Pfeile oder Engine.
   Suchen: erst der Ereigniskanal, dann die Suche, sonst ginge ein sofortiger Partiebeginn verloren. Wer die Seite verlässt, sucht nicht weiter. */
const LG_TC = [
    ['10', '0'],
    ['10', '5'],
    ['15', '10'],
    ['30', '0'],
    ['30', '20'],
  ],
  LG_BLITZ = [
    ['3', '2'],
    ['5', '0'],
    ['5', '3'],
  ];
const LG_KEY = 'ot-lg',
  LG_QUIET = 20000;
const LG = {
  o: { one: false, name: '', tc: '10+5', rated: false },
  wait: null,
  ask: null,
  id: null,
  on: false,
  g: new Chess(),
  me: 'w',
  t: { w: 0, b: 0 },
  at: 0,
  inc: 0,
  msg: '',
  note: '',
};
const lgCan = () => !!liAcc()?.scope?.split(' ').includes('board:play');
const lgLive = () => !!LG.id && LG.on;
const lgForm = o => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null));

/* ---------- Zeilenweise lesen (NDJSON). Leere Zeilen sind Lebenszeichen. ---------- */
async function lgRead(r, line, alive) {
  const rd = r.body.getReader(),
    dec = new TextDecoder();
  let rest = '';
  for (;;) {
    const { value, done } = await rd.read();
    if (done) break;
    alive?.();
    rest += dec.decode(value, { stream: true });
    const all = rest.split('\n');
    rest = all.pop();
    for (const x of all) if (x.trim()) line(JSON.parse(x));
  }
  if (rest.trim()) line(JSON.parse(rest));
}

/* ---------- Seite: suchen oder herausfordern ---------- */
function lgPage(name) {
  if (lgBlocks()) return;
  if (name) {
    LG.o.one = true;
    LG.o.name = name;
  }
  LG.note = '';
  hjPage('lgw', 'Lichess', '<div id="lgBody"></div>', lgCancel, T('tab.play'));
  LI.known = null;
  lgPaint();
  liLoad()
    .then(lgPaint)
    .catch(e => {
      stErr(e);
      LG.note = T(liWhy(e));
      lgPaint();
    });
}
function lgPaint() {
  const el = $('lgBody'),
    o = LG.o;
  if (!el) return;
  const f = el.contains(document.activeElement) ? document.activeElement.id : '',
    link = `<a class="btn" href="https://lichess.org/" target="_blank" rel="noopener noreferrer">${esc(T('lg.site'))}</a>`;
  const note = `<p id="lgNote" role="status">${esc(LG.note)}</p>`,
    fair = `<p class="hint">${esc(T('lg.fair'))}</p>`;
  if (!lgCan()) {
    el.innerHTML = `<p>${esc(T(liAcc() ? 'lg.allow.s' : 'li.why'))}</p><button type="button" class="btn pri" id="lgAllow">${esc(T(liAcc() ? 'lg.allow' : 'li.on'))}</button>${note}${fair}${link}`;
    $('lgAllow').onclick = () => liStart('play');
  } else if (LG.wait) {
    el.innerHTML = `<p class="lgWait" id="lgWait" tabindex="-1" role="status">${esc(o.one ? T('lg.waitone', { n: o.name }) : T('lg.wait', { t: o.tc }))}</p><button type="button" class="btn" id="lgStop">${esc(trRaw('Abbrechen'))}</button>${fair}`;
    $('lgStop').onclick = () => {
      lgCancel();
      lgPaint();
      $('lgGo')?.focus({ preventScroll: true });
    };
  } else {
    const list = [...(o.one ? LG_BLITZ : []), ...LG_TC].map(x => x.join('+'));
    if (!list.includes(o.tc)) o.tc = '10+5';
    el.innerHTML = `<form id="lgForm"><div class="seg ngseg" role="group" aria-label="${esc(T('mt.tab'))}">${[
      [0, 'lg.any'],
      [1, 'lg.one'],
    ]
      .map(
        ([v, k]) =>
          `<button type="button" id="lgWho${v}" class="${!!v === o.one ? 'on' : ''}" aria-pressed="${!!v === o.one}">${esc(T(k))}</button>`,
      )
      .join('')}</div>
  ${o.one ? `<label class="lgName">${esc(T('lg.name'))}<input id="lgUser" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(o.name)}"></label>` : ''}
  <p class="ngl" id="lgTcH">${esc(T('ng.time'))}</p><div class="chips lgTc" role="group" aria-labelledby="lgTcH">${list.map(t => `<button type="button" class="chip${t === o.tc ? ' on' : ''}" id="lgTc${t.replace('+', '-')}" data-tc="${t}" aria-pressed="${t === o.tc}">${t}</button>`).join('')}</div>
  <label class="lgRated"><input type="checkbox" id="lgRated"${o.rated ? ' checked' : ''}> <span>${esc(T('lg.rated'))}</span></label>
  <button class="btn pri" id="lgGo">${esc(T(o.one ? 'mt.startx' : 'lg.seek'))}</button>${note}</form>${fair}${link}`;
    for (const v of [0, 1])
      $('lgWho' + v).onclick = () => {
        o.one = !!v;
        LG.note = '';
        lgPaint();
      };
    if ($('lgUser'))
      $('lgUser').oninput = e => {
        o.name = e.target.value.trim();
      };
    el.querySelectorAll('[data-tc]').forEach(
      b =>
        (b.onclick = () => {
          o.tc = b.dataset.tc;
          lgPaint();
        }),
    );
    $('lgRated').onchange = e => {
      o.rated = e.target.checked;
    };
    $('lgForm').onsubmit = e => {
      e.preventDefault();
      lgFind().catch(stErr);
    };
  }
  if (f) ($(f) || $('lgWait'))?.focus({ preventScroll: true });
}
function lgCancel() {
  const w = LG.wait,
    id = LG.ask;
  LG.wait = LG.ask = null;
  w?.abort();
  // Eine offene Herausforderung ausdrücklich zurücknehmen, damit niemand ins Leere annimmt.
  if (w && id) liFetch('/api/challenge/' + encodeURIComponent(id) + '/cancel', { method: 'POST' }).catch(() => {});
}
function lgGiveUp(stop, text) {
  if (LG.wait !== stop) return;
  LG.ask = null;
  lgCancel();
  LG.note = text;
  lgPaint();
  $(LG.o.one ? 'lgUser' : 'lgGo')?.focus({ preventScroll: true });
}
const lgWhy = e => T(e?.status === 429 ? 'find.pause' : e?.status === 404 ? 'lg.nouser' : 'li.fail');
async function lgFind() {
  const o = LG.o,
    [time, inc] = o.tc.split('+'),
    stop = new AbortController(),
    signal = stop.signal;
  if (LG.wait) return;
  if (o.one && !/^[A-Za-z0-9_-]{2,30}$/.test(o.name)) {
    LG.note = T('lg.nouser');
    lgPaint();
    $('lgUser').focus();
    return;
  }
  LG.wait = stop;
  LG.ask = null;
  LG.note = '';
  lgPaint();
  $('lgWait').focus({ preventScroll: true });
  const found = id => {
    if (LG.wait !== stop) return;
    LG.wait = LG.ask = null;
    lgOpen(id);
    stop.abort();
  };
  try {
    const ev = await liFetch('/api/stream/event', { signal });
    lgRead(ev, j => {
      const g = j.game;
      // Beim Öffnen meldet Lichess auch laufende Partien. Eine mit Uhr geht vor, Fernschach bleibt unberührt.
      if (j.type === 'gameStart' && g && g.speed !== 'correspondence' && g.compat?.board !== false)
        found(g.gameId || g.id);
      else if (j.type === 'challengeDeclined' && j.challenge?.id === LG.ask)
        lgGiveUp(stop, T('lg.declined', { n: o.name }));
    })
      .then(() => lgGiveUp(stop, T('li.fail')))
      .catch(e => {
        if (!signal.aborted) {
          stErr(e);
          lgGiveUp(stop, T('li.fail'));
        }
      });
    if (LG.wait !== stop) return;
    if (o.one) {
      const r = await liFetch('/api/challenge/' + encodeURIComponent(o.name), {
        method: 'POST',
        signal,
        body: lgForm({
          'clock.limit': time * 60,
          'clock.increment': inc,
          rated: o.rated,
          color: 'random',
          variant: 'standard',
          keepAliveStream: true,
        }),
      });
      await lgRead(r, j => {
        if (LG.wait !== stop) return;
        if (j.id || j.challenge?.id) LG.ask = j.id || j.challenge.id;
        if (j.done === 'accepted' && LG.ask) found(LG.ask);
        else if (j.done) lgGiveUp(stop, T('lg.declined', { n: o.name }));
      });
    } else
      await lgRead(
        await liFetch('/api/board/seek', {
          method: 'POST',
          signal,
          body: lgForm({ time, increment: inc, rated: o.rated, variant: 'standard' }),
        }),
        () => {},
      );
    // Die Suche endet, wenn jemand annimmt oder niemand kam. Der Partiebeginn folgt über den Ereigniskanal.
    setTimeout(() => lgGiveUp(stop, T('lg.none')), 4000);
  } catch (e) {
    if (!signal.aborted) {
      stErr(e);
      lgGiveUp(stop, lgWhy(e));
    }
  }
}

/* ---------- Partie ---------- */
function lgOpen(id) {
  lgLeave();
  if (view !== 'spiel') setView('spiel');
  pgClear();
  LG.id = id;
  LG.g = new Chess();
  LG.full = null;
  LG.st = null;
  LG.moves = [];
  LG.busy = LG.lost = LG.sure = LG.gone = false;
  LG.msg = T('li.wait');
  SPV.y = 0;
  extEnter('lichess');
  VW.k = null;
  prevKey = null;
  flip = false;
  ls.set(LG_KEY, JSON.stringify({ id, at: Date.now() }));
  draw();
  window.scrollTo(0, 0);
  lgStream(id).catch(stErr);
}
/* Nach dem Neuladen geht es in derselben Partie weiter. */
function lgResume() {
  let x = null;
  try {
    x = JSON.parse(ls.get(LG_KEY, 'null'));
  } catch (e) {
    stErr(e);
  }
  if (!window.__NC || !x || !/^[A-Za-z0-9]{8,12}$/.test(x.id) || Date.now() - x.at > 6 * 3600e3) return;
  liLoad()
    .then(() => {
      if (lgCan()) lgOpen(x.id);
    })
    .catch(stErr);
}
function lgLeave() {
  LG.run?.abort();
  LG.run = null;
  LG.id = null;
  LG.on = false;
  clearInterval(LG.iv);
  LG.iv = null;
  LG.lock?.release().catch(() => {});
  LG.lock = null;
  for (const x of ['lgTop', 'lgBot']) $(x).classList.add('hide');
}
function lgBlocks() {
  if (!lgLive()) return false;
  LG.msg = T('lg.stay');
  lgCard();
  return true;
}
async function lgStream(id) {
  const run = (LG.run = new AbortController());
  let pause = 1000;
  while (LG.run === run) {
    const one = new AbortController(),
      end = () => one.abort();
    let heard = Date.now();
    run.signal.addEventListener('abort', end);
    // Lichess schickt alle paar Sekunden ein Lebenszeichen. Bleibt es aus, neu verbinden.
    const dog = setInterval(() => {
      if (Date.now() - heard > LG_QUIET) end();
    }, 1000);
    try {
      const r = await liFetch('/api/board/game/stream/' + encodeURIComponent(id), { signal: one.signal });
      await lgRead(
        r,
        j => {
          if (LG.run === run) {
            pause = 1000;
            LG.lost = false;
            lgEvent(j);
          }
        },
        () => {
          heard = Date.now();
        },
      );
    } catch (e) {
      if (LG.run !== run) break;
      if ([400, 401, 403, 404].includes(e.status)) {
        stErr(e);
        LG.run = null;
        LG.on = false;
        ls.set(LG_KEY, 'null');
        LG.msg = T('li.fail');
        draw();
        break;
      }
    } finally {
      clearInterval(dog);
      run.signal.removeEventListener('abort', end);
    }
    if (LG.run !== run || (LG.st && !LG.on)) break;
    LG.lost = true;
    lgCard();
    await new Promise(f => {
      const t = setTimeout(f, pause);
      addEventListener(
        'online',
        () => {
          clearTimeout(t);
          f();
        },
        { once: true },
      );
    });
    pause = Math.min(pause * 2, 8000);
  }
}
function lgEvent(j) {
  if (j.type === 'gameFull') {
    LG.full = j;
    LG.me = j.black?.id === liAcc()?.id ? 'b' : 'w';
    flip = LG.me === 'b';
    lgState(j.state);
  } else if (j.type === 'gameState') lgState(j);
  else if (j.type === 'opponentGone') {
    LG.gone = j.gone ? { at: Date.now() + (j.claimWinInSeconds ?? 0) * 1000 } : false;
    lgCard();
  }
}
// Rochade kommt als Königszug oder als „König auf Turm“ an.
function lgUci(g, u) {
  const p = g.get(u.slice(0, 2)),
    q = g.get(u.slice(2, 4));
  return p?.type === 'k' && q?.type === 'r' && p.color === q.color
    ? u.slice(0, 2) + (u[2] > u[0] ? 'g' : 'c') + u[3]
    : u;
}
function lgState(s) {
  const moves = (s.moves || '').split(' ').filter(Boolean),
    mine = LG.moves,
    first = !LG.st;
  // Der eigene, gerade gesendete Zug steht schon auf dem Brett.
  const ahead = LG.busy && mine.length === moves.length + 1 && moves.every((m, i) => m === mine[i]);
  if (!ahead) {
    const same = mine.length <= moves.length && mine.every((m, i) => m === moves[i]);
    if (!same) {
      LG.g = new Chess(LG.full.initialFen && LG.full.initialFen !== 'startpos' ? LG.full.initialFen : undefined);
      mine.length = 0;
    }
    for (const m of moves.slice(mine.length)) {
      mvUci(LG.g, lgUci(LG.g, m));
      mine.push(m);
    }
    LG.busy = false;
    boardClear();
  }
  LG.st = s;
  LG.on = ['created', 'started'].includes(s.status);
  LG.inc = s.winc || 0;
  if (!ahead || !LG.on) {
    LG.t = { w: s.wtime, b: s.btime };
    LG.at = performance.now();
  }
  LG.msg = '';
  LG.sure = false;
  if (LG.on) {
    if (!LG.iv) LG.iv = setInterval(lgTick, 200);
    if (first) lgAwake();
  } else {
    clearInterval(LG.iv);
    LG.iv = null;
    LG.run = null;
    LG.gone = false;
    ls.set(LG_KEY, 'null');
    LG.lock?.release().catch(() => {});
    LG.lock = null;
    zenOff();
  }
  draw();
}
// Beim Nachdenken soll das Handy nicht ausgehen.
function lgAwake() {
  navigator.wakeLock
    ?.request('screen')
    .then(l => {
      if (lgLive()) LG.lock = l;
      else l.release();
    })
    .catch(() => {});
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && lgLive()) lgAwake();
});

const lgRun = () => (LG.on && LG.moves.length > 1 ? LG.g.turn() : null);
const lgLeft = c => Math.max(0, LG.t[c] - (lgRun() === c ? performance.now() - LG.at : 0));
const lgOpp = () => (LG.me === 'w' ? 'b' : 'w');
const lgWho = c => {
  const p = LG.full?.[c === 'w' ? 'white' : 'black'];
  return p?.name || (p?.aiLevel ? 'Stockfish' : '?');
};
/* Uhren am Brett: oben der Gegner, unten du. Die laufende ist golden. Dieselbe Leiste trägt auch das Endspiel mit Uhr (62-zeitendspiel.js). */
const uhrHTML = (c, name, mehr = '') =>
  `<span><i class="lgCol ${c}" aria-hidden="true"></i><b>${esc(name)}</b>${mehr}</span><span class="lgClock" role="timer" aria-label="${esc(T('ng.time') + ' ' + name)}"></span>`;
function uhrStand(e, ms, an) {
  e.textContent = ckFmt(ms);
  e.classList.toggle('low', ms < 20000 && an);
}
function uhrWeg() {
  const da = !$('lgTop').classList.contains('hide');
  for (const x of ['lgTop', 'lgBot']) $(x).classList.add('hide');
  if (da) blLayout();
}
function lgTick() {
  for (const [id, c] of [
    ['lgTop', lgOpp()],
    ['lgBot', LG.me],
  ]) {
    const e = $(id).querySelector('.lgClock'),
      ms = lgLeft(c);
    if (e) uhrStand(e, ms, LG.on);
  }
  if (LG.gone) lgCard();
}
function lgBars() {
  const were = $('lgTop').classList.contains('hide');
  for (const [id, c] of [
    ['lgTop', lgOpp()],
    ['lgBot', LG.me],
  ]) {
    const el = $(id),
      p = LG.full?.[c === 'w' ? 'white' : 'black'];
    el.classList.toggle('hide', !p);
    if (!p) continue;
    el.classList.toggle('run', lgRun() === c);
    el.innerHTML = uhrHTML(c, lgWho(c), p.rating ? ` <small>${esc(p.rating)}${p.provisional ? '?' : ''}</small>` : '');
  }
  lgTick0();
  // Die Leisten brauchen Platz: Brettgröße am Rechner neu messen.
  if (were !== $('lgTop').classList.contains('hide')) blLayout();
}
function lgTick0() {
  const g = LG.gone;
  LG.gone = false;
  lgTick();
  LG.gone = g;
}
function lgResult() {
  const s = LG.st;
  if (['aborted', 'noStart'].includes(s.status) && !s.winner) return T('lg.aborted');
  const k = {
    mate: 'mt.reason.mate',
    resign: 'mt.reason.resign',
    stalemate: 'mt.reason.stalemate',
    outoftime: 'lg.time',
    timeout: 'lg.left',
  }[s.status];
  const r = T(!s.winner ? 'mt.draw' : s.winner === (LG.me === 'w' ? 'white' : 'black') ? 'mt.won' : 'mt.lost');
  return k ? r + ' · ' + T(k) : r;
}
function lgCard() {
  if (!LG.id || mode !== 'lichess') return;
  const s = LG.st,
    mine = LG.on && LG.g.turn() === LG.me,
    n = lgWho(lgOpp()),
    draws = s && { me: s[LG.me + 'draw'], opp: s[lgOpp() + 'draw'] },
    claim = LG.gone && LG.gone.at <= Date.now();
  lgBars();
  $('spback').classList.toggle('hide', lgLive());
  $('otitle').textContent = 'Lichess';
  $('oprogtx').textContent = '';
  $('otrack').innerHTML = '';
  $('onum').textContent = '';
  $('olabel').textContent = !s ? '' : LG.on ? (mine ? T('mt.yourturn') : T('mt.theirturn', { n })) : lgResult();
  const c = LG.full?.clock;
  $('oside').textContent = c ? c.initial / 60000 + '+' + c.increment / 1000 : '';
  const text = LG.lost
    ? T('lg.lost')
    : LG.msg ||
      (LG.on
        ? draws.opp
          ? T('lg.drawn', { n })
          : LG.gone
            ? claim
              ? T('lg.gone0', { n })
              : T('lg.gone', { n, s: Math.ceil((LG.gone.at - Date.now()) / 1000) })
            : s.expiration && mine && LG.moves.length < 2
              ? T('lg.first')
              : ''
        : '');
  $('otext').innerHTML = text ? `<p data-ui="flush" role="status">${esc(text)}</p>` : '';
  if (!s) {
    $('preprow').classList.add('hide');
    return;
  }
  if (!LG.on) extRow(T('pr.analyse'), T('ng.title'));
  else
    extRow(
      LG.sure ? T('mt.resign.q') : T(LG.moves.length < 2 ? 'lg.abort' : 'mt.resign'),
      T(claim ? 'lg.claim' : draws.opp ? 'mx.accept' : draws.me ? 'mx.offered' : 'mx.offer'),
      claim ? 'b' : '',
    );
  // Ein Remisangebot und die Rückfrage vor dem Aufgeben gehören nicht ins Menü „Mehr“.
  $('prepa').classList.toggle('mtDot', !!(LG.on && LG.sure));
  $('prepb').classList.toggle('mtDot', !!(LG.on && !claim && draws.opp));
  $('prepa').disabled = !!LG.reviewing;
  $('prepb').disabled = LG.on && !claim && (!!draws.me || LG.moves.length < 2);
  krPaint();
}
// Ein Knopf, eine Anfrage. Der neue Stand kommt über den Partiekanal.
async function lgPost(path) {
  const id = LG.id;
  try {
    await liFetch('/api/board/game/' + encodeURIComponent(id) + '/' + path, { method: 'POST' });
    return true;
  } catch (e) {
    stErr(e);
    if (LG.id === id) {
      LG.msg = lgWhy({ status: e.status === 404 ? 0 : e.status });
      lgCard();
    }
    return false;
  }
}
async function lgTap(n) {
  if (!lgLive() || LG.busy || LG.lost || vwOk() || LG.g.turn() !== LG.me) return;
  const r = extSel(n);
  if (!r) return;
  const id = LG.id,
    left = lgLeft(LG.me),
    count = LG.moves.length;
  if (!mvUci(LG.g, r.u)) return;
  LG.moves.push(r.u);
  LG.busy = true;
  LG.msg = '';
  LG.sure = false;
  LG.t[LG.me] = left + (count > 1 ? LG.inc : 0);
  LG.at = performance.now();
  draw();
  if ((await lgPost('move/' + r.u)) || LG.id !== id || !LG.busy) return;
  // Nicht angekommen: Der Zug geht zurück, die Uhr läuft weiter wie bei Lichess.
  LG.g.undo();
  LG.moves.pop();
  LG.busy = false;
  boardClear();
  LG.t[LG.me] = left;
  draw();
}
function lgA() {
  if (!LG.on) return lgReview();
  if (LG.moves.length < 2) return lgPost('abort');
  if (!LG.sure) {
    LG.sure = true;
    lgCard();
    setTimeout(() => {
      if (LG.sure) {
        LG.sure = false;
        lgCard();
      }
    }, 4000);
    return;
  }
  LG.sure = false;
  lgCard();
  lgPost('resign');
}
function lgB() {
  if (!LG.on) return lgPage();
  lgPost(LG.gone && LG.gone.at <= Date.now() ? 'claim-victory' : 'draw/yes');
}
/* Nach der Partie: über den vorhandenen Import holen und wie jede eigene Partie analysieren. */
async function lgReview() {
  const id = LG.id,
    w = lgWho('w'),
    b = lgWho('b'),
    site = 'https://lichess.org/' + encodeURIComponent(id);
  LG.reviewing = true;
  LG.msg = T('pr.loading');
  lgCard();
  try {
    if ((L.names?.lichess || '').toLowerCase() !== liAcc()?.id) throw Error('Anderer Lichess-Name in den Spielkonten');
    await api('api/import', { method: 'POST', body: JSON.stringify({ sources: ['lichess'] }) });
    const g = ((await api('/api/games?source=lichess&limit=5')).games || []).find(x => x.white === w && x.black === b);
    if (!g) throw Error('Partie noch nicht im Import');
    LG.reviewing = false;
    LG.msg = '';
    if (LG.id === id) {
      lgCard();
      await pvAnalyse(g.id);
    }
  } catch (e) {
    stErr(e);
    LG.reviewing = false;
    if (LG.id !== id) return;
    LG.msg = '';
    lgCard();
    $('otext').innerHTML =
      `<p data-ui="flush" role="status">${esc(T('lg.noimport'))}</p><a class="btn" id="lgSite" href="${esc(site)}" target="_blank" rel="noopener noreferrer">${esc(T('lg.site'))}</a>`;
  }
}
/* Einhängen: Eine laufende Partie gibt das Brett nicht her, eine beendete räumt auf. */
{
  const e0 = extEnter;
  extEnter = function (m) {
    if (m !== 'lichess') {
      if (lgBlocks()) return;
      lgLeave();
    }
    return e0.apply(this, arguments);
  };
}
{
  const s0 = setMode;
  setMode = function (m) {
    if (lgBlocks()) return;
    lgLeave();
    return s0.apply(this, arguments);
  };
}
{
  const s0 = spSelEnter;
  spSelEnter = function () {
    if (lgBlocks()) return;
    lgLeave();
    return s0.apply(this, arguments);
  };
}
