/* ================= Einheitliche Gegnerliste + „Hinzufügen“ (Spielen und Üben → Gegner) ================= */
const OF = { spiel: ls.get('ot-of-spiel', 'all'), gegner: ls.get('ot-of-gegner', 'all') };
const OFS = [
  ['all', 'Alle'],
  ['fav', 'Favoriten'],
  ['bot', 'Nachgebaut'],
  ['own', 'Eigene'],
  ['std', 'Eingebaut'],
];
function oppFilter(c, f) {
  return (
    f == 'all' ||
    (f == 'fav' && FAVS.has(c.id)) ||
    (f == 'bot' && c.bot) ||
    (f == 'own' && c.custom) ||
    (f == 'std' && !c.bot && !c.custom)
  );
}
// Spielen hat keine Reiter mehr: „list“ ist die Übersicht, „friends“ die Unterseite für Partien mit Menschen.
function oTab(ctx, t) {
  const sp = ctx == 'spiel',
    p = sp ? 'so' : 'go';
  if (sp && !['friends', 'add'].includes(t)) t = 'list';
  if (!sp)
    $('gotabs')
      .querySelectorAll('button')
      .forEach(b => b.classList.toggle('on', b.dataset.t == t));
  $(p + '-list').classList.toggle('hide', t != 'list');
  $(p + '-add').classList.toggle('hide', t != 'add');
  if (sp) {
    $('so-friends').classList.toggle('hide', t != 'friends');
    if (t == 'friends') mtList();
    else if (mode == 'match') mtStop();
  }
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
function oppRow(c, ctx, curId) {
  if (hjLocked(c.id))
    return `<div class="chr orow lockd"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="otx"><b>${esc(c.n)}</b>${c.elo ? `<span class="elo">≈ ${c.elo}</span>` : ''}<small>${esc(hjLockTx(c.id))}</small></span></div>`;
  const busy = c.bot && c.status != 'ready',
    st = FAVS.has(c.id),
    res = (SP.res[c.bot ? c.n + '-Bot' : c.n] || []).slice(0, 8);
  return (
    `<div class="chr orow${c.id == curId ? ' on' : ''}${busy ? ' busy' : ''}" data-c="${c.id}" role="button" tabindex="0"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="otx"><b>${esc(c.n)}</b>${c.elo ? `<span class="elo">≈ ${c.elo}</span>` : ''}` +
    (busy
      ? `<small>${c.status == 'error' ? icon('warn') + ' ' + esc(c.msg || 'Fehler') : esc(c.msg || 'Wartet …')}</small>${c.status == 'error' ? `<small><button class="btn sm" data-rebuild="${c.bot}" data-ui="small-space">Neu bauen</button></small>` : `<div class="bprog"><i data-ui="width" style="--ui-width:${c.progress || 0}%"></i></div>`}`
      : `<small>${esc(c.sub || c.d || '')}</small><small class="cfav">Mag: ${esc((c.fav && c.fav.length ? c.fav : [...(c.ow || []), ...(c.ob || [])]).slice(0, 4).join(', ') || '–')}</small>`) +
    (res.length
      ? `<span class="rres" title="Deine analysierten Partien gegen ${esc(c.n)}">${res.map(chkDot).join('')}</span>`
      : '') +
    `</span><span class="oact">${busy ? '' : `<button class="star${st ? ' on' : ''}" data-star="${c.id}" aria-label="Favorit">${st ? '★' : '☆'}</button><button class="cedit" data-edit="${c.id}" aria-label="Bearbeiten">${icon('edit')}</button>`}${c.bot && c.status != 'running' && c.status != 'queued' ? `<button class="bdel" data-bdel="${c.bot}" aria-label="Löschen">${icon('trash')}</button>` : ''}</span></div>`
  );
}
const PK = { open: false, ctx: 'spiel' };
function gegnerList() {
  return allOpp().filter(c => !c.bot || c.status == 'ready');
}
function openPicker(ctx) {
  personBox('opponent', '', [$('pkbody')], () => {
    PK.open = false;
    $('addstore').appendChild($('addopp'));
  });
  PK.open = true;
  PK.ctx = ctx;
  pkPage(false);
}
function pkPage(add) {
  $('pkpick').classList.toggle('hide', add);
  $('pkfoot').classList.toggle('hide', add);
  $('pkadd').classList.toggle('hide', !add);
  $('personw-t').textContent = add
    ? 'Spieler nachbauen'
    : PK.ctx == 'spiel'
      ? 'Gegner wählen'
      : 'Gegner zum Vorbereiten wählen';
  if (add) {
    $('pkaddbody').appendChild($('addopp'));
    $('botmake').classList.toggle('hide', !window.__SERVER);
    $('botmakeoff').classList.toggle('hide', !!window.__SERVER);
    renderBuild();
    (window.__SERVER ? $('bname') : $('pkback')).focus({ preventScroll: true });
  } else {
    const back = $('personw').contains($('addopp'));
    $('addstore').appendChild($('addopp'));
    renderOppList(PK.ctx);
    if (back) $('pkbot').focus({ preventScroll: true });
  }
}
function closePicker() {
  if (PK.open) $('personw').__close();
}
$('pknew').onclick = () => {
  closePicker();
  openEditor(null);
};
$('pkbot').onclick = () => pkPage(true);
$('pkback').onclick = () => pkPage(false);
function renderOppList(ctx) {
  const all = allOpp().filter(c => !c.hid);
  document
    .querySelectorAll('.ocount')
    .forEach(x => (x.textContent = `(${all.filter(c => !c.bot || c.status == 'ready').length})`));
  if (!PK.open || PK.ctx != ctx) return;
  const el = $('pklist'),
    fe = $('pkfilter'),
    f = OF[ctx];
  if (ctx == 'gegner' || ctx == 'spiel') {
    fe.innerHTML = '';
    fe.classList.add('hide');
    gPick2(el, ctx);
    return;
  }
  fe.classList.remove('hide');
  const curId = ctx == 'spiel' ? (chosen() ? SP.c : null) : PR.c && PR.c.id;
  fe.innerHTML = OFS.map(([k, t]) => `<button class="chip${k == f ? ' on' : ''}" data-f="${k}">${t}</button>`).join('');
  fe.querySelectorAll('.chip').forEach(
    b =>
      (b.onclick = () => {
        OF[ctx] = b.dataset.f;
        ls.set('ot-of-' + ctx, OF[ctx]);
        renderOppList(ctx);
      }),
  );
  const list = all.filter(c => oppFilter(c, f));
  el.innerHTML = list.length
    ? list.map(c => oppRow(c, ctx, curId)).join('')
    : `<p class="hint">${f == 'fav' ? 'Noch keine Favoriten – tippe bei einem Gegner auf ☆.' : 'Keine Gegner in dieser Auswahl.'}</p>`;
  const pick = id => {
    closePicker();
    if (ctx == 'spiel')
      guard(() => {
        SP.c = id;
        ls.set('ot-char', SP.c);
        renderChars();
        setMode('play', true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    else
      guard(() => {
        openPrep(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
  };
  el.querySelectorAll('.chr').forEach(
    b =>
      (b.onclick = e => {
        if (e.target.closest('button')) return;
        if (b.classList.contains('busy')) return;
        pick(b.dataset.c);
      }),
  );
  el.querySelectorAll('[data-edit]').forEach(b => (b.onclick = () => openEditor(b.dataset.edit)));
  el.querySelectorAll('[data-star]').forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.star;
        FAVS.has(id) ? FAVS.delete(id) : FAVS.add(id);
        ls.set('ot-favs', JSON.stringify([...FAVS]));
        renderOppList(ctx);
      }),
  );
  el.querySelectorAll('[data-bdel]').forEach(
    b =>
      (b.onclick = async () => {
        if (b.dataset.sure != '1') {
          b.dataset.sure = '1';
          b.textContent = 'Löschen?';
          return;
        }
        try {
          await api('/api/bots/' + b.dataset.bdel, { method: 'DELETE' });
          FAVS.delete('b' + b.dataset.bdel);
          ls.set('ot-favs', JSON.stringify([...FAVS]));
          if (SP.c == 'b' + b.dataset.bdel) {
            SP.c = '';
            ls.set('ot-char', '');
          }
          loadBots();
        } catch (e) {
          b.textContent = e.message;
        }
      }),
  );
  el.querySelectorAll('[data-rebuild]').forEach(
    b =>
      (b.onclick = async () => {
        const c = SP.bots.find(x => x.id == +b.dataset.rebuild);
        if (c) await makeBot(c.site, c.name);
      }),
  );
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
  el.querySelectorAll('[data-pick]').forEach(pk => (pk.onclick = () => openPicker(ctx)));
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
  renderOppList('spiel');
  renderBuild();
}
function renderGegner() {
  $('gcur').innerHTML = curCard(PR.c, 'gegner');
  bindCur($('gcur'), PR.c, 'gegner');
  coPlace();
  renderOppList('gegner');
  renderTrainList();
  renderBuild();
}
/* Üben → Gegner: zwei Spalten – Reise-Gegner und Spezial-Gegner */
const G_REISE = ['lotte', 'ben', 'mira', 'kai', 'vera', 'turm', 'frost', 'schatten'];
function gPick2(el, ctx) {
  if (!el) return;
  el.classList.add('gpick2');
  const de = LANG == 'de' || !LANG,
    all = gegnerList(),
    cur = ctx == 'spiel' ? (chosen() ? SP.c : null) : PR.c && PR.c.id;
  const row = c => {
    const lk = typeof hjLocked == 'function' && hjLocked(c.id),
      o = (HJ.s.opp || {})[c.id],
      won = o && o.w;
    return `<button class="g2r${c.id == cur ? ' on' : ''}${lk ? ' lockd' : ''}" data-g2="${esc(c.id)}"${lk ? ' disabled' : ''}><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="g2t"><b>${esc(c.n)}</b><small>${lk ? icon('lock') + ' ' + esc(hjLockTx(c.id)) : (c.elo ? '≈ ' + c.elo : '') + (won ? ' · ' + icon('check') : '')}</small></span></button>`;
  };
  const R = G_REISE.map(id => all.find(c => c.id == id) || CHARS.find(c => c.id == id)).filter(
      c => c && (!c.hid || !hjLocked(c.id)) && !(c.id == 'frost' && typeof HJ_SEASON == 'function' && !HJ_SEASON()),
    ),
    S = spLists().spezial;
  el.innerHTML = `<div class="g2col"><p class="gl-h">${icon('map')} ${de ? 'Reise' : 'Journey'}</p>${R.map(row).join('')}</div><div class="g2col"><p class="gl-h">${icon('sparkle')} ${de ? 'Spezial' : 'Special'}</p>${S.map(row).join('') || `<p class="hint">${de ? 'Baue echte Spieler von Lichess oder Chess.com nach – oder erstelle eigene Gegner.' : 'Rebuild real players or create your own.'}</p>`}</div>`;
  el.querySelectorAll('[data-g2]').forEach(
    b =>
      (b.onclick = () => {
        if (b.disabled) return;
        closePicker();
        const id = b.dataset.g2;
        if (ctx == 'spiel') {
          spGuard(() => {
            SP.c = id;
            ls.set('ot-char', id);
            renderChars();
            setMode('play', true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
        } else if (view !== 'gegner') {
          // Aus „Trainieren“: Die Übungen stehen auf der Seite des Gegners.
          cpOpen(id);
        } else {
          openPrep(id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }),
  );
}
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
      if (view === 'spiel' && SPV.d) spBotsUpdate();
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
