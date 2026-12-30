/* ================= Gegner: Karte des Gewählten und „Hinzufügen“ (Aussuchen: 48-spielauswahl.js) ================= */
function oTab(ctx, t) {
  const sp = ctx == 'spiel',
    p = sp ? 'so' : 'go';
  if (sp && t != 'add') t = 'list';
  if (!sp)
    $('gotabs')
      .querySelectorAll('button')
      .forEach(b => b.classList.toggle('on', b.dataset.t == t));
  $(p + '-list').classList.toggle('hide', t != 'list');
  $(p + '-add').classList.toggle('hide', t != 'add');
  if (sp && mode == 'match') mtStop();
  if (t == 'add') {
    $(p + '-add').appendChild($('addopp'));
    $('botmake').classList.toggle('hide', !window.__SERVER);
    $('botmakeoff').classList.toggle('hide', !!window.__SERVER);
    renderBuild();
  }
}
$('gotabs')
  .querySelectorAll('button')
  .forEach(b => (b.onclick = () => oTab('gegner', b.dataset.t)));
$('newchar2').onclick = () => openEditor(null);
function gegnerList() {
  return allOpp().filter(c => !c.bot || c.status == 'ready');
}
function renderOppList() {
  const n = gegnerList().filter(c => !c.hid).length;
  document.querySelectorAll('.ocount').forEach(x => (x.textContent = `(${n})`));
}
function curCard(c, ctx) {
  if (!c)
    return `<div class="ocur"><span class="oav big">?</span><div data-ui="flexible"><div class="gplayers">Noch kein Gegner gewählt</div><div class="hint">${ctx == 'spiel' ? 'Such dir einen Gegner aus – eingebaut, selbst erstellt oder einen echten Spieler nachgebaut.' : 'Wähle, auf wen du dich vorbereiten willst.'}</div></div></div><div class="zbtns"><button class="btn pri" data-pick="1">Gegner wählen</button></div>`;
  const res = (SP.res[c.bot ? c.n + '-Bot' : c.n] || []).slice(0, 10);
  return (
    `<div class="ocur sm"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><div data-ui="flexible"><div class="gplayers">${esc(c.n)} <span class="elo">≈ ${c.elo}</span></div><div class="hint oline" title="${esc(c.d || '')}">${esc(c.d || c.sub || (c.custom ? 'Eigener Gegner' : ''))}</div></div><button class="oswap" data-pick="1" aria-label="Gegner wechseln" title="Gegner wechseln">⇄</button></div>` +
    (res.length ? `<div class="rres">Deine Partien: ${res.map(chkDot).join('')}</div>` : '') +
    (ctx == 'spiel'
      ? `<div class="zbtns"><button class="btn pri" data-play="1">Neue Partie</button><button class="btn" data-go="ueben">Vorbereiten</button></div>`
      : `<div class="zbtns"><button class="btn pri" data-play="1">Spielen</button><button class="btn${PR.mode == 'explore' && !PR.drill ? ' on' : ''}" data-explore="1">Erkunden</button><button class="btn" data-profile="1">${esc(T('pr.title'))}</button></div>`)
  );
}
function bindCur(el, c, ctx) {
  el.querySelectorAll('[data-pick]').forEach(pk => (pk.onclick = () => spSetup('', ctx == 'spiel' ? '' : 'ueben')));
  const pl = el.querySelector('[data-play]');
  if (pl) pl.onclick = () => newBotGame(c);
  const ex = el.querySelector('[data-explore]');
  if (ex)
    ex.onclick = () => {
      prepExplore();
      renderGegner();
    };
  const pr = el.querySelector('[data-profile]');
  if (pr) pr.onclick = () => cpOpen(c.id);
  const go = el.querySelector('[data-go]');
  if (go)
    go.onclick = () =>
      guard(() => {
        ls.set('ot-gegner', c.id);
        ls.set('ot-usub', 'gegner');
        setView('gegner');
      });
}
function renderChars() {
  const c = chosen() ? curChar() : null;
  $('scur').innerHTML = curCard(c, 'spiel');
  bindCur($('scur'), c, 'spiel');
  coPlace();
  renderOppList();
  renderBuild();
}
function renderGegner() {
  $('gcur').innerHTML = curCard(PR.c, 'gegner');
  bindCur($('gcur'), PR.c, 'gegner');
  coPlace();
  renderOppList();
  renderTrainList();
  renderBuild();
}
const G_REISE = ['lotte', 'ben', 'mira', 'kai', 'vera', 'turm', 'frost', 'schatten'];
/* 1.76.0 (04): geprüft → eingerichtet (ok), nicht eingerichtet (off), Prüfung fehlgeschlagen (fail).
   Nur eine bestätigte Auskunft ohne Fehlerangabe gilt als „nicht eingerichtet“; ein fehlgeschlagener Abruf nicht. */
function engHint(again) {
  if (!window.__SERVER || typeof api != 'function') {
    SPV.eng = 'none';
    return;
  }
  if (engHint.done && !again) return;
  engHint.done = 1;
  SPV.eng = 'checking';
  spEngPaint();
  // Verspätete Antworten älterer Prüfungen werden verworfen.
  const n = (engHint.seq = (engHint.seq || 0) + 1),
    cur = () => n === engHint.seq;
  api('/api/me')
    .then(m => {
      if (!cur()) return;
      const e = m && m.engine;
      SPV.eng = !e ? 'fail' : e.remote ? 'ok' : e.error ? 'fail' : 'off';
    })
    .catch(() => {
      if (cur()) SPV.eng = 'fail';
    })
    .finally(() => {
      if (!cur()) return;
      spEngPaint();
      if (spSeite()) spBotsUpdate();
    });
}
function renderBuild() {
  try {
    engHint();
  } catch (e) {
    stErr(e);
  }
  const b = SP.bots.filter(x => x.status != 'ready');
  $('bbuild').innerHTML = b.length
    ? '<h4>Im Bau</h4>' +
      b
        .map(
          x =>
            `<div class="bb"><b>${esc(x.name)}</b> <small>${spSite(x.site)}</small><br><small>${x.status == 'error' ? icon('warn') + ' ' + esc(x.msg || 'Fehler') : esc(x.msg || 'Wartet …')}</small>${x.status == 'error' ? '' : `<div class="bprog"><i data-ui="width" style="--ui-width:${x.progress || 0}%"></i></div>`}</div>`,
        )
        .join('')
    : '';
}

$('cedno').onclick = closeEditor;
$('cedok').onclick = saveEditor;
$('ceddel').onclick = resetEditor;
function sfMove(fen, skill, ms) {
  SF.frei?.();
  const job = SF.q.then(async () => {
    const ok = await sfInit();
    if (!ok) return null;
    return await new Promise(res => {
      const to = setTimeout(() => SF.w.postMessage('stop'), ms + 4000);
      SF.onLine = l => {
        if (l.startsWith('bestmove')) {
          clearTimeout(to);
          SF.onLine = null;
          SF.w.postMessage('setoption name Skill Level value 20');
          const b = l.split(' ')[1];
          res(b && b != '(none)' ? b : null);
        }
      };
      SF.w.postMessage('setoption name Skill Level value ' + skill);
      SF.w.postMessage('position fen ' + fen);
      SF.w.postMessage('go movetime ' + ms);
    });
  });
  SF.q = job.catch(() => {});
  return job;
}
