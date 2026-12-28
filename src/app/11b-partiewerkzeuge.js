/* Vier Werkzeuge, eine Partie. Privater Entwurf und Exportkommentar sind getrennt. */
let MTool = { panel: '' };
const mtDrafts = new Map();
function mtHasBar() {
  return $('preprow').dataset.tools === 'match';
}
function mtPly() {
  return Math.min(vwOk() ? VW.k : MT.d.uci.length, MT.d.uci.length);
}
function mtReplay() {
  const u = MT.d.uci;
  if (MTool.moves !== u.join(' ')) {
    MTool.replay = rnReplay({ moves: u });
    MTool.replay.labels[0] = T('mx.start');
    MTool.moves = u.join(' ');
  }
  return MTool.replay;
}
function mtMessage(text) {
  const m = /^\[♟ (\d+)\/(\d+) · [^\]]+\] /.exec(text);
  if (!m || m[1] !== String(MT.id) || !mtReplay().labels[+m[2]]) return esc(text);
  return `<button type="button" class="pvlink" data-jump="${+m[2]}">${esc(mtReplay().labels[+m[2]])}</button> ${esc(text.slice(m[0].length))}`;
}
function mtToolsReset() {
  MTool = { panel: '' };
  MT.neu = false;
  $('so-friends').classList.remove('mtZu');
  $('krSuche').classList.add('hide');
  for (const id of ['mtTools', 'mtEnde']) {
    $(id).classList.add('hide');
    $(id).replaceChildren();
  }
  clearTacticTools();
  boardTools($('preprow'), null);
  for (const id of ['mtchatt', 'mtNotes']) $(id)?.remove();
  for (const id of ['prepa', 'prepb']) {
    $(id).removeAttribute('aria-expanded');
    $(id).removeAttribute('aria-controls');
    $(id).classList.remove('mtDot');
  }
  $('mtRef')?.remove();
}
function mtToolbar(d) {
  const row = $('preprow'),
    a = $('prepa'),
    b = $('prepb');
  if (!mtHasBar()) {
    clearTacticTools();
    a.insertAdjacentHTML(
      'afterend',
      `<button type="button" id="mtchatt" data-ic="message" aria-controls="mtchatb" aria-expanded="false">${icon('message')}<span>${esc(T('mx.chat'))}</span></button><button type="button" id="mtNotes" data-ic="edit" aria-controls="mtTools">${icon('edit')}<span>${esc(T('mx.notes'))}</span></button>`,
    );
    boardTools(row, 'match');
    $('mtNotes').onclick = () => mtPanel('notes');
    toolCaption('prepb', 'link', trRaw('Teilen'));
    for (const [id, n] of [
      ['mtchatt', T('mx.chat')],
      ['mtNotes', T('mx.notes')],
    ])
      $(id).title = $(id).ariaLabel = n;
    b.setAttribute('aria-controls', 'mtTools');
    a.classList.remove('pri');
    b.classList.remove('pri');
  }
  const done = d.status === 'done';
  toolCaption('prepa', done ? 'chart' : 'flag', done ? trRaw('Analyse') : T('mx.end'));
  a.disabled = MT.busy || (done && !rnMatch(d));
  b.disabled = !!MT.busy;
  $('mtchatt').classList.toggle('hide', !tchOn());
  a.classList.toggle('mtDot', !!d.draw && d.draw !== '-' && d.draw !== d.my);
  b.classList.toggle('mtDot', !!d.live);
  if (done && MTool.panel === 'end') MTool.panel = '';
  if (done) {
    a.removeAttribute('aria-expanded');
    a.removeAttribute('aria-controls');
  } else {
    a.setAttribute('aria-controls', 'mtEnde');
    a.setAttribute('aria-expanded', String(MTool.panel === 'end'));
  }
  const k = mtPly();
  $('mtNotes').classList.toggle('mtDot', !!MTool.notes?.[k]);
  $('mtNotes').setAttribute('aria-expanded', String(MTool.panel === 'notes'));
  b.setAttribute('aria-expanded', String(MTool.panel === 'share'));
  if (k < d.uci.length) {
    $('otext').innerHTML =
      `<button class="pvlink" id="mtCurrent" type="button">${esc(trRaw('Zur aktuellen Stellung'))}</button>`;
    $('mtCurrent').onclick = () => vwSet(d.uci.length);
  }
  const key = [MTool.panel, d.rev, k, d.uci.length, d.status].join(':');
  if (key !== MTool.key) {
    MTool.key = key;
    mtContent();
  }
  if (!MTool.loading && !MTool.error && !MT.busy && d.rev != null && MTool.loadedPly !== d.uci.length) mtLoad();
}
// Immer nur eins offen: Chat, Werkzeug oder „Neue Partie“.
function mtNeu(auf = !MT.neu) {
  if (auf && mtHasBar()) mtPanel('');
  if (auf && TCH.open) {
    TCH.open = false;
    tchRender();
  }
  MT.neu = auf;
  MT.q = '';
  MT.res = [];
  const f = $('krSuche'),
    zu = trRaw('Schließen');
  f.innerHTML = auf
    ? mtFeld() +
      `<button type="button" class="btn krZu" aria-label="${esc(zu)}" title="${esc(zu)}">${icon('x')}</button>`
    : '';
  mtRender();
  krPaint();
  if (!auf) return;
  mtSuche(f);
  const weg = () => {
    mtNeu(false);
    krFokus(document.querySelector('[data-kr=neu]'));
  };
  f.querySelector('.krZu').onclick = weg;
  f.onkeydown = e => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    weg();
  };
  $('mtq').focus({ preventScroll: true });
}
function mtPanel(panel) {
  if (MT.neu) mtNeu(false);
  if (panel && TCH.open) {
    TCH.open = false;
    tchRender();
  }
  MTool.panel = panel === MTool.panel ? '' : panel;
  MTool.key = null;
  MT.msg = '';
  mtToolbar(MT.d);
  if (MTool.panel === 'end') krWahlFokus();
}
async function mtLoad() {
  const state = MTool,
    d = MT.d;
  state.loading = true;
  try {
    const data = await api('/api/journal/match-' + d.id);
    if (state !== MTool) return;
    state.notes = { ...data.notes };
    state.loadedPly = d.uci.length;
    state.revision = data.revision;
    state.error = false;
  } catch (e) {
    state.error = true;
  } finally {
    state.loading = false;
    if (state === MTool) {
      if ($('mtNotes')) $('mtNotes').classList.toggle('mtDot', !!state.notes?.[mtPly()]);
      if (state.panel === 'notes') mtContent();
      if (state.panel === 'share' && $('mxNotes')) $('mxNotes').disabled = !state.notes;
    }
  }
}
function mtButton(action, label) {
  return `<button type="button" class="btn" data-mx="${action}">${esc(label)}</button>`;
}
function mtContent() {
  const s = MTool,
    ende = s.panel === 'end',
    box = $(ende ? 'mtEnde' : 'mtTools'),
    zu = $(ende ? 'mtTools' : 'mtEnde'),
    d = MT.d,
    k = mtPly(),
    button = mtButton;
  zu.classList.add('hide');
  zu.replaceChildren();
  box.classList.toggle('hide', !s.panel);
  if (!s.panel) {
    box.replaceChildren();
    return;
  }
  const noteKey = JSON.stringify([window.__NC.uid, d.id, k]),
    label = mtReplay().labels[k];
  let html = '';
  if (ende) {
    html =
      (!d.draw || d.draw === '-'
        ? button('offer', T('mx.offer'))
        : d.draw === d.my
          ? `<span>${esc(T('mx.offered'))}</span>`
          : button('accept', T('mx.accept')) + button('decline', T('mx.decline'))) +
      button('resign', T('mt.resign')) +
      krZuKnopf();
  } else if (!s.notes && !s.loading && s.error && s.panel === 'notes') {
    html = button('reload', T('rn.fail'));
  } else if (s.panel === 'notes') {
    if (!s.notes) {
      box.textContent = T('prof.next.load');
      if (!s.loading) mtLoad();
      return;
    }
    const text = mtDrafts.get(noteKey) ?? s.notes[k] ?? '';
    html = `<label for="mtNote">${esc(T('rn.note', { m: label }))} · ${esc(T('rn.private'))}</label>
   <textarea id="mtNote" maxlength="2000" rows="3" placeholder="${esc(T('rn.prompt'))}">${esc(text)}</textarea>
   <div>${button('save', T('tour.save'))}${s.notes[k] ? button('delete', T('rn.delete')) : ''}</div>
   <details><summary>${esc(T('rn.moves'))} · PGN</summary><div class="mxMoves">${mtReplay()
     .labels.map(
       (l, i) =>
         `<button type="button" class="btn" data-jump="${i}" aria-pressed="${i === k}">${esc(l)}${s.notes[i] ? icon('edit') : ''}${TCH.msgs.some(m => m.text.startsWith('[♟ ' + d.id + '/' + i + ' · ')) ? icon('message') : ''}</button>`,
     )
     .join('')}</div><pre>${esc(mtPGN(d, s.notes))}</pre></details>
   ${Object.keys(s.notes)
     .map(
       i =>
         `<button class="mxEntry" type="button" data-jump="${+i}"><b>${esc(mtReplay().labels[i])}</b> ${esc(s.notes[i])}</button>`,
     )
     .join('')}
   ${button('file', T('mx.file'))}`;
  } else if (s.panel === 'share') {
    html = mtSharing(d, k, label);
  }
  box.innerHTML = html + '<small role="status" id="mxStatus"></small>';
  if ($('mtNote'))
    $('mtNote').oninput = e => {
      mtDrafts.set(noteKey, e.target.value);
      $('mxStatus').textContent = T('rn.draft');
    };
  if ($('mxScope'))
    $('mxScope').onchange = e => {
      $('mxTarget').hidden = !['user', 'group'].includes(e.target.value);
    };
  box.querySelectorAll('[data-jump]').forEach(b => (b.onclick = () => vwSet(+b.dataset.jump)));
  box.querySelectorAll('[data-mx]').forEach(
    b =>
      (b.onclick = async () => {
        if (s !== MTool || s.busy || MT.busy || !b.isConnected) return;
        const cmd = b.dataset.mx,
          stamp = s.key;
        const report = t => {
          if (s === MTool && stamp === s.key && $('mxStatus')) $('mxStatus').textContent = t;
        };
        s.busy = true;
        b.disabled = true;
        try {
          if (cmd === 'reload') return await mtLoad();
          if (['save', 'delete'].includes(cmd)) {
            const text = $('mtNote').value.trim();
            if (cmd === 'save' && !text) {
              $('mtNote').focus();
              return;
            }
            if (cmd === 'delete' && !(await askBox(T('rn.delete') + '?', { yes: T('mk.del'), danger: true }))) return;
            if (s !== MTool || !$('mtNote')) return;
            const input = $('mtNote');
            input.readOnly = true;
            try {
              await rnWrite({ key: 'match-' + d.id, data: { revision: s.revision } }, { action: cmd, text, ply: k });
            } catch (e) {
              if (e.status === 409) await mtLoad();
              throw e;
            } finally {
              input.readOnly = false;
            }
            if (cmd === 'delete') delete s.notes[k];
            else s.notes[k] = text;
            mtDrafts.delete(noteKey);
            if (s === MTool && s.key === stamp) {
              mtContent();
              $('mtNotes').classList.toggle('mtDot', !!s.notes[k]);
              $('mxStatus').textContent = T('rn.saved');
            }
            return;
          }
          if (cmd === 'file') {
            if (mtDrafts.has(noteKey)) {
              report(T('rn.draft'));
              return;
            }
            if (!(await askBox(T('mx.file'), { text: T('mx.fileConfirm'), yes: T('tour.save') }))) return;
            report(await mtFile(d, mtPGN(d, s.notes)));
            return;
          }
          if (['offer', 'accept', 'decline', 'resign', 'propose', 'approve', 'revoke'].includes(cmd)) {
            if (cmd === 'resign' && !(await askBox(T('mt.resign.q'), { yes: T('mt.resign'), danger: true }))) return;
            if (s !== MTool) return;
            // Während der Rückfrage kann der Gegner gezogen haben.
            const body = { action: cmd, rev: cmd === 'resign' ? MT.d.rev : d.rev };
            if (cmd === 'propose')
              Object.assign(body, {
                scope: $('mxScope').value,
                target: $('mxTarget').value.trim(),
                delay: $('mxDelay').checked,
              });
            if (
              ['propose', 'approve'].includes(cmd) &&
              !(await askBox(trRaw('Teilen'), { text: T('mx.consent'), yes: trRaw('Teilen') }))
            )
              return;
            const nd = await api('/api/matches/' + d.id + '/' + (cmd === 'resign' ? 'resign' : 'action'), {
              method: 'POST',
              body: JSON.stringify(body),
            });
            if (MTool !== s) return;
            if (nd.rev < MT.d.rev) return;
            mtSet(nd);
            s.panel = ['propose', 'approve', 'revoke'].includes(cmd) ? 'share' : '';
            draw();
            mtList();
            return;
          }
          await mtExport(cmd, d, k, s, report);
        } catch (e) {
          report(T('rn.fail'));
        } finally {
          s.busy = false;
          b.disabled = false;
        }
      }),
  );
}
function mtPGN(d, notes = {}, fen = '', comment = '') {
  const clean = x =>
    String(x || '')
      .replace(/[{}\r\n]/g, ' ')
      .trim();
  const tag = x => clean(x).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const result = fen ? '*' : d.result || '*',
    date = d.created ? new Date(d.created * 1000).toISOString().slice(0, 10).replace(/-/g, '.') : '????.??.??';
  const head = {
    Event: 'Schachtrainer',
    Site: 'Nextcloud',
    Date: date,
    Round: '-',
    White: fen ? '?' : d.white,
    Black: fen ? '?' : d.black,
    Result: result,
  };
  if (fen) Object.assign(head, { SetUp: '1', FEN: fen });
  const moves = [],
    g = new Chess();
  if (!fen) {
    if (notes[0]) moves.push('{' + clean(notes[0]) + '}');
    d.uci.forEach((u, i) => {
      const m = mvUci(g, u);
      if (!m) throw Error('PGN');
      if (i % 2 === 0) moves.push(i / 2 + 1 + '.');
      moves.push(m.san);
      if (notes[i + 1]) moves.push('{' + clean(notes[i + 1]) + '}');
    });
  }
  if (clean(comment)) moves.push('{' + clean(comment) + '}');
  moves.push(result);
  return (
    Object.entries(head)
      .map(([k, v]) => '[' + k + ' "' + tag(v) + '"]')
      .join('\n') +
    '\n\n' +
    moves.join(' ') +
    '\n'
  );
}
async function mtFile(d, pgn) {
  const nc = window.__NC,
    base = (nc.webroot || '') + '/remote.php/dav/files/' + encodeURIComponent(nc.uid) + '/Schachtrainer';
  const day = new Date((d.created || Date.now() / 1000) * 1000).toISOString().slice(0, 7);
  const folder = '/Partien/' + day.replace('-', '/'),
    name =
      '/' + new Date(d.created * 1000).toISOString().slice(0, 16).replace(/[-T:]/g, '_') + ' Export-' + d.id + '.pgn';
  const headers = { requesttoken: nc.rt, 'X-Requested-With': 'XMLHttpRequest' };
  let path = base;
  for (const part of ['', ...folder.slice(1).split('/')]) {
    if (part) path += '/' + part;
    const r = await fetch(path, { method: 'MKCOL', headers, credentials: 'same-origin', redirect: 'error' });
    if (![201, 405].includes(r.status)) throw Error('DAV');
  }
  const key = 'ot-match-timed-export-etag-' + JSON.stringify([nc.uid, d.id]),
    etag = ls.get(key, '');
  const r = await fetch(path + name, {
    method: 'PUT',
    credentials: 'same-origin',
    redirect: 'error',
    headers: {
      ...headers,
      'Content-Type': 'application/x-chess-pgn;charset=utf-8',
      [etag ? 'If-Match' : 'If-None-Match']: etag || '*',
    },
    body: pgn,
  });
  if (r.status === 412) return T('mx.conflict');
  if (![201, 204].includes(r.status)) throw Error('DAV');
  ls.set(key, r.headers.get('etag') || '');
  return 'Schachtrainer' + folder + name;
}
