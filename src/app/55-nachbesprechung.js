/* Abgeschlossene Partien am Hauptbrett. Private Texte verlassen nur mit
   explizitem Speichern den Browser. Freigaben enthalten ein eigenes Fragefeld. */
const rnDrafts = new Map();
function rnMatch(d) {
  return !!(window.__NC && d?.status === 'done' && d.uci?.length && ['1-0', '0-1', '1/2-1/2'].includes(d.result));
}
// Steht gerade ein Brett da, bleibt es stehen. Sonst (Link beim Start, Liste) eine Seite mit Rückweg.
function rnError() {
  (bdZen() || $('board').getClientRects().length ? bdPanel : hjPage)(
    'rnError',
    esc(T('rn.title')),
    '<p role="alert">' + esc(T('rn.unavailable')) + '</p>',
  );
}
function rnReplay(data) {
  const g = new Chess();
  if (data.fen && !g.load(data.fen)) throw Error('FEN');
  const labels = [T('tour.start')],
    positions = [g.fen()];
  for (const u of data.moves) {
    const f = g.fen().split(' '),
      m = mvUci(g, u);
    if (!m) throw Error('UCI');
    labels.push(f[5] + (f[1] === 'w' ? '.' : '…') + ' ' + de(m.san));
    positions.push(g.fen());
  }
  return { labels, positions };
}
async function rnOpen(key, ref = null, ply = 0) {
  const epoch = ++rnEpoch,
    y = window.scrollY;
  try {
    const data = await api(ref ? '/api/shared/' + ref : '/api/review/' + key);
    if (epoch !== rnEpoch) return;
    const replay = rnReplay(data);
    if ((ref && data.ply !== ply) || !Number.isInteger(ply) || !replay.labels[ply]) return rnError();
    if (view !== 'spiel') setView('spiel');
    mtStop();
    if (key) data.notes = Object.assign({}, data.notes);
    const draftKey = JSON.stringify([window.__NC?.uid, key, data.revision]);
    const drafts = rnDrafts.get(draftKey) || new Map();
    if (key) rnDrafts.set(draftKey, drafts);
    RN = { ...replay, data, key, ref, y, drafts, i: ply, pending: new Set(), back: $('spback').title };
    extEnter('discuss');
    flip = data.side === 'b';
    prevKey = null;
    VW.k = null;
    bdBack($('spback'), T(key?.startsWith('game-') ? 'chain.back' : key ? 'mt.tab' : 'tour.back'));
    rnGo(ply);
    window.scrollTo(0, 0);
    $('spback').focus({ preventScroll: true });
  } catch (e) {
    if (epoch === rnEpoch) rnError();
    stErr(e);
  }
}
function rnClear() {
  if (!RN) return;
  bdBack($('spback'), RN.back);
  $('rnPanel')?.remove();
  RN = null;
}
function rnBack() {
  const { key, y } = RN;
  rnClear();
  mode = 'learn';
  if (!key) {
    setView('heute');
    return;
  }
  if (key.startsWith('game-')) {
    goPartien();
    document.querySelector('#glrows [data-del="' + key.slice(5) + '"]')?.focus({ preventScroll: true });
  } else {
    spSelEnter();
    spSetup('freunde');
    document.querySelector('#so-friends [data-m="' + key.slice(6) + '"]')?.focus({ preventScroll: true });
  }
  window.scrollTo(0, y);
}
function rnGo(i) {
  const r = RN;
  if (!r || !r.labels[i]) return;
  r.i = i;
  r.g = new Chess(r.positions[Math.max(0, i - 1)]);
  if (i) mvUci(r.g, r.data.moves[i - 1]);
  draw();
}
function rnButton(id, key, pri = false) {
  return '<button type="button" class="btn' + (pri ? ' pri' : '') + '" id="' + id + '">' + esc(T(key)) + '</button>';
}
function rnCard() {
  const r = RN,
    { i, labels, data: d } = r,
    notes = d.notes || {},
    privateView = !!r.key;
  $('otitle').textContent = T('rn.title');
  $('oprogtx').textContent = i + ' / ' + d.moves.length;
  $('onum').textContent = '';
  $('oside').textContent = '';
  $('olabel').textContent = privateView ? T('rn.note', { m: labels[i] }) : T('rn.from', { n: d.from });
  $('preprow').classList.add('hide');
  // Ist die Partie schon ausgewertet, tragen die Züge dieselben Zeichen wie in der Partieanalyse.
  const q = j => (j && r.key === 'game-' + GV.id && GV.cls.length === d.moves.length ? zgArt(j - 1) : ''),
    moves = labels
      .map(
        (label, j) =>
          '<button type="button" class="chip"' +
          zgStil(q(j)) +
          ' data-rn="' +
          j +
          '" aria-current="' +
          (j === i) +
          '">' +
          esc(label) +
          zgHtml(q(j)) +
          (q(j) ? uwHtml(uwZug(j - 1)) : '') +
          (notes[j] ? icon('message') + '<span class="vh">' + esc(T('rn.note', { m: label })) + '</span>' : '') +
          '</button>',
      )
      .join('');
  const body = privateView
    ? '<label for="rnText" class="hint">' +
      esc(T('rn.private')) +
      '</label><textarea rows="3" maxlength="2000" id="rnText" placeholder="' +
      esc(T('rn.prompt')) +
      '"></textarea>' +
      '<small role="status" id="rnStatus"></small>'
    : '<div class="rnText">' +
      esc(d.opponent || '') +
      '</div><div class="rnText">' +
      esc(d.question || T(d.ply ? 'think.step1' : 'think.step2')) +
      '</div>';
  $('otext').innerHTML = '<section id="rnPanel">' + body + '</section>';
  // Band unter dem Brett (71g-seitenkreise.js). Die Zugliste bleibt offen, während man darin blättert.
  let write;
  r.taten = [
    privateView && { k: 'teilen', id: 'rnShare', ic: 'link', t: T('rn.share'), f: () => rnShare(r, i) },
    privateView &&
      notes[i] && {
        k: 'weg',
        id: 'rnDelete',
        ic: 'trash',
        t: T('rn.delete'),
        f: () =>
          askBox(T('rn.delete') + '?', {
            yes: T('mk.del'),
            danger: true,
            done: () => {
              if (RN === r && r.i === i) write('delete');
            },
          }),
      },
    {
      k: 'zuege',
      ic: 'steps',
      t: T('rn.moves'),
      feld: () => '<div class="rnActions rnMoves">' + moves + '</div>',
      bind: w =>
        w.querySelectorAll('[data-rn]').forEach(
          b =>
            (b.onclick = () => {
              rnGo(+b.dataset.rn);
              document.querySelector('.rnMoves [aria-current=true]')?.focus();
            }),
        ),
    },
    privateView
      ? { k: 'sichern', id: 'rnSave', gold: true, t: T('tour.save'), f: () => write('save') }
      : { k: 'stelle', gold: true, attr: 'data-rn="' + d.ply + '"', t: labels[d.ply], f: () => rnGo(d.ply) },
  ];
  krPaint();
  ksNeu('zuege');
  if (!privateView) return;
  const input = $('rnText');
  input.value = r.drafts.get(i) ?? notes[i] ?? '';
  const sync = () => {
    const changed = input.value !== (notes[i] || '');
    if (changed) r.drafts.set(i, input.value);
    else r.drafts.delete(i);
    $('rnSave').disabled = r.pending.has(i) || !changed || !input.value.trim();
    if ($('rnDelete')) $('rnDelete').disabled = r.pending.has(i);
    $('rnStatus').textContent = changed ? T('rn.draft') : '';
  };
  input.oninput = sync;
  sync();
  write = async action => {
    if (r.pending.has(i)) return;
    const raw = input.value;
    r.pending.add(i);
    sync();
    try {
      await rnWrite(r, { action, ply: i, text: action === 'save' ? raw : '' });
      if (action === 'save') notes[i] = raw.trim();
      else delete notes[i];
      if (r.drafts.get(i) === raw) r.drafts.delete(i);
      r.pending.delete(i);
      if (RN === r && r.i === i) {
        rnCard();
        if (action === 'save' && !r.drafts.has(i)) $('rnStatus').textContent = T('rn.saved');
        $('rnText').focus({ preventScroll: true });
      }
    } catch (e) {
      r.pending.delete(i);
      if (RN === r && r.i === i) {
        rnCard();
        $('rnStatus').textContent = T('rn.fail');
      }
    }
  };
}
function rnWrite(r, payload) {
  return api('/api/review/' + r.key, {
    method: 'POST',
    body: JSON.stringify({ ...payload, revision: r.data.revision }),
  });
}
function rnShare(r, i) {
  if (bdToggle('sow')) return;
  // Ein Feld unter dem Brett wie jedes Teilen (71i-teilen.js). Blättert man weiter, schließt es.
  bdPanel(
    'sow',
    icon('link') + ' ' + esc(T('rn.share')),
    '<div class="rnShare"><b>' +
      esc(r.labels[i]) +
      '</b><p class="hint">' +
      esc(T('rn.scope')) +
      '</p>' +
      '<label>' +
      esc(T('pick.choose')) +
      '<input autocomplete="off" type="search" id="rnFind" placeholder="' +
      esc(T('pick.search')) +
      '"></label><div class="rnActions" id="rnPeople"></div>' +
      '<label>' +
      esc(T('rn.question')) +
      '<textarea id="rnAsk" rows="2" maxlength="2000"></textarea></label>' +
      '<label><input id="rnHide" type="checkbox" checked> ' +
      esc(T('rn.hide')) +
      '</label>' +
      rnButton('rnGrant', 'rn.share', true) +
      '<p id="rnMsg" role="status"></p><div id="rnLinks"></div></div>',
    null,
    () => RN?.i,
  );
  const find = $('rnFind'),
    grant = $('rnGrant'),
    msg = $('rnMsg'),
    people = $('rnPeople'),
    links = $('rnLinks'),
    ask = $('rnAsk');
  const current = () => RN === r && find.isConnected;
  let selected = null,
    seq = 0,
    timer,
    busy = false;
  function reset() {
    selected = null;
    grant.disabled = true;
    grant.textContent = T('rn.share');
    people.replaceChildren();
  }
  reset();
  find.focus();
  find.oninput = () => {
    const term = find.value.trim(),
      n = ++seq;
    clearTimeout(timer);
    reset();
    msg.textContent = '';
    if (term.length < 2) return;
    timer = setTimeout(async () => {
      try {
        const rows = await api('/api/players?q=' + encodeURIComponent(term));
        if (n !== seq || !current()) return;
        if (!rows.length) msg.textContent = T('pick.nobody');
        for (const p of rows) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn';
          b.textContent = p.name + ' (' + p.id + ')';
          b.onclick = () => {
            if (n !== seq || busy) return;
            selected = p.id;
            grant.disabled = false;
            grant.textContent = T('rn.grant', { n: b.textContent });
            for (const x of people.children) {
              x.setAttribute('aria-pressed', String(x === b));
              x.classList.toggle('on', x === b);
            }
          };
          people.appendChild(b);
        }
      } catch (e) {
        if (n === seq && current()) msg.textContent = T('pick.searchError');
      }
    }, 250);
  };
  function render() {
    links.innerHTML = r.data.shares.length
      ? '<h4>' + esc(T('rn.links')) + '</h4><p class="hint">' + esc(T('rn.tip')) + '</p>'
      : '';
    for (const s of r.data.shares) {
      const el = document.createElement('div');
      el.innerHTML =
        '<p>' +
        esc(s.recipient) +
        ' · ' +
        esc(r.labels[s.ply]) +
        '</p><div class="rnActions"><button type="button" class="btn">' +
        esc(T('mt.copy')) +
        '</button><button type="button" class="btn">' +
        esc(T('rn.revoke')) +
        '</button></div>';
      const [copy, revoke] = el.querySelectorAll('button');
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(s.link);
          msg.textContent = T('rn.copied');
        } catch (e) {
          msg.textContent = s.link;
        }
      };
      revoke.onclick = async () => {
        if (!(await askBox(T('rn.revoke') + '?', { yes: T('rn.revoke'), danger: true })) || !revoke.isConnected) return;
        revoke.disabled = true;
        try {
          await rnWrite(r, { action: 'revoke', ply: s.ply, ref: s.ref });
          r.data.shares = r.data.shares.filter(x => x.ref !== s.ref);
          msg.textContent = '';
          render();
        } catch (e) {
          revoke.disabled = false;
          msg.textContent = T('rn.fail');
        }
      };
      links.appendChild(el);
    }
  }
  render();
  grant.onclick = async () => {
    if (!selected || busy) return;
    busy = true;
    grant.disabled = true;
    find.disabled = true;
    ask.disabled = true;
    try {
      const s = await rnWrite(r, {
        action: 'share',
        ply: i,
        text: ask.value,
        recipient: selected,
        hide: $('rnHide').checked,
      });
      r.data.shares.unshift(s);
      if (current()) {
        reset();
        find.value = '';
        ask.value = '';
        render();
        links.querySelector('button')?.focus();
      }
    } catch (e) {
      msg.textContent = T('rn.fail');
      grant.disabled = false;
    } finally {
      busy = false;
      find.disabled = false;
      ask.disabled = false;
    }
  };
}
