{
  const b = document.getElementById('zshare');
  if (b && window.__SERVER) {
    b.classList.remove('hide');
    b.onclick = () => {
      soShareOpen().catch(e => {
        stErr(e);
        rnError();
      });
    };
  }
}
function setView(v) {
  if (lgBlocks()) return;
  try {
    pgClear();
    zenOff();
  } catch (e) {
    stErr(e);
  }
  return setView0(v);
}
function setView0(v) {
  if (view === 'endspiel' && timedEnd) timedLeave();
  if (epRun && v !== 'taktik') {
    TC.request = (TC.request || 0) + 1;
    TC.state = 'idle';
    TC.busy = false;
    TC.inject = null;
    TC.theme = epRun.previous;
    TC.level = epRun.level;
    epRun = null;
  }
  if (view === 'taktik' && v !== 'taktik' && TC.p?.lp) {
    tacVClear();
    TC.request++;
    TC.busy = false;
    TC.p = null;
    TC.state = 'idle';
    TC.done = false;
    lpFreeRound = null;
  }
  if (view === 'training' && v !== 'training') bellPractice = null;
  rnEpoch++;
  if (mode === 'match') tchLeave();
  if (mode === 'discuss') {
    rnClear();
    mode = 'learn';
  }
  if (mode === 'gm') {
    gmClear();
    mode = 'learn';
  }
  gmEpoch++;
  JourneyAtlas.unmount();
  if (view === 'game' && v !== 'game') {
    if (Z.busy || P.busy) {
      Z.mode = 'plain';
      Z.busy = false;
      P.busy = false;
      Z.check = null;
      P.turn = null;
    }
    ZV = null;
  }
  if (view === 'mini' && v !== 'mini') {
    MGS.rid++;
    mode = 'learn';
  }
  OTRAIN = null;
  try {
    if (view == 'spiel' && v != 'spiel') {
      spSave();
      vgRestore();
    }
  } catch (e) {
    stErr(e);
  }
  view = v;
  ls.set('ot-view', v === 'mini' ? 'held' : v === 'study' ? 'training' : v);
  if (v == 'auto' || v == 'man') ls.set('ot-openmode', v);
  const tab = v === 'taktik' && epRun ? 'held' : tabOf(v);
  if (!epRun && LVIEWS.includes(v)) {
    ls.set('ot-lsub', v == 'auto' || v == 'man' ? 'open' : v);
    ls.set('ot-tarea', 'lernen');
  }
  if (UVIEWS.includes(v)) {
    ls.set('ot-usub', v);
    ls.set('ot-tarea', 'ueben');
  }
  const gm = v == 'game',
    sp = v == 'spiel',
    hv = v == 'held',
    td = v == 'heute' || v == 'training',
    tv = v == 'coach' || hv || td;
  $('tview').classList.toggle('hide', v != 'coach');
  if (v == 'coach')
    try {
      pvApply();
    } catch (e) {
      stErr(e);
    }
  $('hview').classList.toggle('hide', !hv);
  $('today').classList.toggle('hide', !td);
  $('sw')
    .querySelectorAll('button')
    .forEach(b => {
      const on = b.dataset.v == tab;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  subSel();
  infoBlocks(v);
  $('preprow').classList.add('hide');
  PR.drill = null;
  $('prepa').disabled = false;
  $('prepb').disabled = false;
  document.body.classList.toggle('spielv', sp || ['study', 'taktik', 'endspiel', 'mini'].includes(v));
  $('autobox').classList.add('hide');
  $('manbox').classList.toggle('hide', v != 'man');
  if (v == 'man') {
    $('rep').value = 'custom';
    const pk = ls.get('ot-pick', '');
    W = Math.max(
      0,
      DATA.findIndex(d => d.lines.includes(line)),
    );
    if (pk && BOOT) {
      const [k, n] = pk.split('|');
      const wi = DATA.findIndex(d => d.key == k);
      if (wi >= 0) {
        const l = DATA[wi].lines.find(x => x.name == n);
        if (l) {
          W = wi;
          line = l;
        }
      }
    }
    $('manbox').dataset.init = 1;
  } else if (v == 'auto' && $('rep').value == 'custom') $('rep').value = '0';
  $('gmain').classList.toggle('hide', !gm);
  $('zen').classList.toggle('hide', !gm);
  if (!gm) {
    Z.open = false;
    sheet(null);
  }
  document.querySelector('.note').classList.toggle('hide', v != 'auto' && v != 'man');
  $('grid').classList.toggle('hide', gm || tv);
  $('head').classList.toggle('game', gm);
  $('info').classList.toggle('hide', gm || tv);
  trainingBar(v);
  syncTopAction();
  if (tv) {
    if (mode == 'game') mode = 'learn';
    reqId++;
    thinking = false;
    busy = false;
    document.querySelector('.note').classList.add('hide');
    BOOT = false;
    if (hv) hjOpen();
    else if (td) {
      window.scrollTo(0, 0);
      if (HJ.s && $('today').childElementCount) tdRender();
      if (v === 'heute' || !$('trainingFree')) tdOpen();
    } else tvOpen();
    return;
  }
  if (gm) {
    mode = 'game';
    reqId++;
    thinking = false;
    busy = false;
    game = null;
    boardClear();
    prevKey = null;
    ['colrow', 'drillrow', 'playrow', 'promo', 'confirm'].forEach(id => $(id).classList.add('hide'));
    $('nav').classList.remove('hide');
    msg('');
    trace('');
    flip = GV.my == 'b';
    BOOT = false;
    gRender();
    draw();
    return;
  }
  if (mode == 'game') {
    mode = 'learn';
    prevKey = null;
  }
  if (v === 'mini') {
    BOOT = false;
    return;
  }
  if (sp) {
    loadCust();
    loadBots();
    loadOppResults();
    BOOT = false;
    if (SP.startMoves && SP.startMoves.length) {
      oTab('spiel', 'list');
      renderChars();
      setMode('play', true);
      return;
    }
    spSelEnter('list');
    return;
  }
  if (v == 'gegner') {
    oTab('gegner', 'list');
    $('botmake').classList.toggle('hide', !window.__SERVER);
    $('botmakeoff').classList.toggle('hide', !!window.__SERVER);
    loadCust();
    BOOT = false;
    openPrep(ls.get('ot-gegner', SP.c));
    loadBots();
    return;
  }
  if (v === 'study') {
    BOOT = false;
    extEnter('study');
    studyLoad();
    return;
  }
  if (v == 'taktik') {
    BOOT = false;
    tacOpen();
    return;
  }
  if (v == 'endspiel') {
    BOOT = false;
    endOpen();
    return;
  }
  if (v == 'auto') {
    const r = REP[+$('rep').value || 0];
    W = r.w;
    line = r.line;
    side = r.side;
  }
  allB = false;
  info();
  renderWhite();
  renderBlack();
  if (v == 'man') pickOpen(BOOT ? !ls.get('ot-pick', '') : true);
  repLabel();
  BOOT = false;
  setMode(['drill', 'learn'].includes(mode) ? mode : 'learn', true);
}
/* Noch einmal auf den Reiter, in dem man schon ist: zurück zur ersten Seite des Bereichs. „Heute“, „Trainieren“ und „Profil“
   machen das von selbst, „Spielen“ und „Reise“ merken sich ihre Unterseite. Eine laufende Partie wird dabei gespeichert,
   nur eine Live-Partie auf Lichess hält einen fest (setView). */
function tabAgain(t) {
  const deep =
    t === 'spielen'
      ? view === 'spiel' && (!SPV.sel || SPV.d || SPV.tab !== 'list')
      : t === 'held' && (HJ.open || HJ.diary);
  if (!deep) return;
  if (t === 'held') {
    HJ.open = HJ.read = null;
    HJ.diary = false;
    JR.at = {};
  } else {
    SPV.d = SPV.ask = SPV.trigger = SPV.back = null;
    SP.startMoves = null;
  }
  if (view === 'spiel' || view === 'held') setView(view);
}
// Ein Reiter öffnet seine Seite immer oben, egal wie weit man vorher gescrollt hatte.
// Ein Reiter öffnet seinen Bereich von vorn. Zur selben Karte führt nur „Zurück“.
$('sw')
  .querySelectorAll('button')
  .forEach(
    b =>
      (b.onclick = () => {
        TR.back = null;
        if (TR.offen) trAllZu();
        if (b.classList.contains('on')) tabAgain(b.dataset.v);
        goTab(b.dataset.v);
        if (b.classList.contains('on')) window.scrollTo(0, 0);
      }),
  );
document.addEventListener('keydown', e => {
  if (
    document.body.classList.contains('modal-on') ||
    view === 'training' ||
    view === 'heute' ||
    mode == 'tactic' ||
    Z.open ||
    $('nav').classList.contains('hide') ||
    e.target.tagName == 'TEXTAREA' ||
    e.target.tagName == 'INPUT' ||
    e.target.tagName == 'SELECT'
  )
    return;
  if (e.key == 'ArrowRight') {
    $('bn').click();
    e.preventDefault();
  }
  if (e.key == 'ArrowLeft') {
    $('bp').click();
    e.preventDefault();
  }
});

{
  const sel = $('zlang');
  sel.innerHTML = L10N.langs
    .map(l => `<option value="${l}"${l == LANG ? ' selected' : ''}>${esc(L10N.names[l] || l)}</option>`)
    .join('');
  sel.onclick = e => e.stopPropagation();
  sel.onchange = () => {
    ls.set('ot-lang', sel.value);
    location.reload();
  };
}
document.documentElement.lang = LANG;
applyT();
(async () => {
  if (!window.__SERVER || typeof api != 'function') return;
  try {
    const o = await api('/api/l10n');
    const j = JSON.stringify(o || {});
    if (j != ls.get('ot-l10o', '{}')) {
      ls.set('ot-l10o', j);
      L10O = o || {};
      applyT();
      try {
        coMenu();
      } catch (e) {
        stErr(e);
      }
      if (view == 'coach') tvRender();
    }
  } catch (e) {
    stErr(e);
  }
})();
gInit();
{
  const s0 = ls.get('ot-rep', '0');
  if (REP[+s0]) $('rep').value = s0;
}
if (window.__NC) {
  const zn = $('znav');
  if (zn && !$('zflip2')) {
    const b = document.createElement('button');
    b.className = 'zarr';
    b.id = 'zflip2';
    b.setAttribute('aria-label', T('menu.flip'));
    b.title = T('menu.flip');
    b.innerHTML = '<svg class="ic" viewBox="0 0 24 24"><path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/></svg>';
    b.onclick = () => $('zflip').click();
    zn.appendChild(b);
  }
}
/* Beim Öffnen immer „Heute“ – außer ein Link führt woandershin */
setView(
  /(match|go)=/.test(location.hash) &&
    ['man', 'game', 'spiel', 'gegner', 'taktik', 'endspiel', 'coach', 'held'].includes(ls.get('ot-view', 'auto'))
    ? ls.get('ot-view', 'auto')
    : 'heute',
);
if (location.hash.startsWith('#review=')) {
  const parts = /^#review=([a-f0-9]{48})&ply=(\d{1,6})$/.exec(location.hash);
  if (parts) rnOpen(null, parts[1], +parts[2]);
  else rnError();
}
{
  const m = /match=(\d+)/.exec(location.hash);
  if (m) setTimeout(() => mtOpen(+m[1]), 300);
}
{
  const m = /go=([a-z]+)/.exec(location.hash);
  if (m)
    setTimeout(() => {
      try {
        const g = m[1];
        if (g == 'imp') {
          goPartien();
        } else if (g == 'acc') {
          goPartien();
          gTab('acc');
        } else if (['sync', 'exp'].includes(g)) {
          if (view != 'game') setView('game');
          setTimeout(() => $(g == 'sync' ? 'zsync' : 'zexp').click(), 200);
        } else if (g == 'expo') $('zexpo').click();
        else if (g == 'reset') {
          try {
            stgResetAsk();
          } catch (e) {
            stErr(e);
          }
        } else if (g == 'inbox') {
          goTab('heute');
          (async () => {
            await soLoad();
            tdShow('inbox');
          })();
        } else if (g == 'daily') {
          (async () => {
            await soLoad();
            soDaily();
          })();
        } else if (g == 'log') {
          if (view != 'game') setView('game');
          setTimeout(logOpen, 200);
        } else bellGo(g);
        history.replaceState(null, '', location.pathname + location.search);
      } catch (e) {
        stErr(e);
      }
    }, 400);
}
// Zurück von der Anmeldung bei Lichess (69-lichess.js)
liReturn().catch(stErr);
lgResume();
