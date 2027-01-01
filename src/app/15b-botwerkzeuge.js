/* Dieselben vier Plätze wie in der Freundespartie. Die Zugnavigation bleibt unabhängig. */
function botValidNotes(notes, n) {
  return Object.fromEntries(
    Object.entries(notes || {}).filter(
      ([i, text]) => /^(0|[1-9]\d*)$/.test(i) && +i <= n && typeof text === 'string' && text.length <= 2000,
    ),
  );
}
async function botFinishNotes(id, notes) {
  const key = 'game-' + id,
    data = await api('/api/review/' + key);
  if (!data.revision) throw Error(T('rn.fail'));
  for (const [i, text] of Object.entries(notes)) {
    if (data.notes?.[i]) continue;
    await rnWrite({ key, data }, { action: 'save', ply: +i, text });
  }
}
function botAnnotatedPgn(g, include) {
  const pgn = trainerPgn();
  if (!include || !g.__notes) return pgn;
  const note = i => (g.__notes[i] ? '{' + g.__notes[i].replace(/[{}\r\n]/g, ' ') + '} ' : '');
  let body = note(0);
  g.history().forEach((m, i) => {
    body += (i % 2 ? '' : i / 2 + 1 + '. ') + m + trainerClock(g, i) + ' ' + note(i + 1);
  });
  return pgn.slice(0, pgn.indexOf('\n\n') + 2) + body + (hjEloRes() || '*') + '\n';
}
function botToolbar() {
  const row = $('playrow'),
    box = $('botTools'),
    detail = $('botDetail');
  const active = view === 'spiel' && mode === 'play' && game && !PG.over && !game.game_over();
  lzSenden();
  const buttons = { botNotes: T('mx.notes'), botShare: trRaw('Teilen') };
  const panel = active ? game.__panel || '' : '';
  boardTools(row, active ? 'bot' : null);
  box.classList.toggle('hide', !panel);
  for (const [id, name] of Object.entries(buttons)) {
    const b = $(id);
    b.classList.toggle('hide', !active);
    b.title = name;
    b.setAttribute('aria-label', name);
    b.lastElementChild.textContent = name;
    b.setAttribute('aria-expanded', String(panel === id));
    b.onclick = () => {
      game.__panel = panel === id ? '' : id;
      botToolbar();
    };
  }
  if (active) $('botShare').classList.toggle('mtDot', !!game.__live);
  const tipLabel = active && botTipReady() ? trRaw('Lösung') : trRaw('Tipp');
  $('cohint').lastElementChild.textContent = active ? tipLabel : '';
  if (active && botTipReady()) $('cohint').title = $('cohint').ariaLabel = tipLabel;
  $('cohint').dataset.wort = tipLabel;
  toolCaption('undo', 'undo', trRaw('Zurück'), trRaw('Zurücknehmen'));
  if (active) {
    $('undo').classList.toggle('hide', CK.tc !== 'off' || (coachOn() && !coach().take));
    for (const [id, symbol, wort] of [
      ['pdraw', 'handshake', T('mx.offer')],
      ['presign', 'flag', T('mt.resign')],
    ])
      toolCaption(id, symbol, wort);
  }
  if (!active || !panel) {
    detail.replaceChildren();
    detail.__game = null;
    if (active) $('botNotes').classList.toggle('mtDot', !!game.__notes?.[vwCur()]);
    return;
  }
  const g = game,
    k = vwCur(),
    n = g.history().length;
  $('botNotes').classList.toggle('mtDot', !!g.__notes?.[k]);
  const stamp = [panel, k, n, g.fen(), LANG, g.__live?.id].join('/');
  if (detail.__game === g && detail.dataset.stamp === stamp) return;
  detail.__game = g;
  detail.dataset.stamp = stamp;
  const replay = rnReplay({
    fen: g.__start,
    moves: g.history({ verbose: true }).map(m => m.from + m.to + (m.promotion || '')),
  });
  replay.labels[0] = T('mx.start');
  const label = replay.labels[k],
    fen = replay.positions[k];
  const b = (id, name) => `<button type="button" class="btn" data-botcmd="${id}">${esc(name)}</button>`;
  const notes = (g.__notes ??= {}),
    drafts = (g.__botDrafts ??= {});
  if (panel === 'botNotes') {
    detail.innerHTML = `<label for="botText">${esc(T('rn.note', { m: label }))} · ${esc(T('rn.private'))}</label>
   <textarea rows="3" maxlength="2000" id="botText" placeholder="${esc(T('rn.prompt'))}">${esc(drafts[k] ?? notes[k] ?? '')}</textarea>
   <div>${b('save', T('tour.save'))}${notes[k] ? b('delete', T('rn.delete')) : ''}</div>
   <details><summary>${esc(T('rn.moves'))} · PGN</summary><div class="mxMoves">${replay.labels.map((l, i) => `<button type="button" class="btn" data-botjump="${i}" aria-pressed="${i === k}">${esc(l)}${notes[i] ? icon('edit') : ''}</button>`).join('')}</div>
   <pre>${esc(botAnnotatedPgn(g, true))}</pre></details>`;
    $('botText').oninput = e => {
      drafts[k] = e.target.value;
      $('botStatus').textContent = T('rn.draft');
    };
    detail.querySelectorAll('[data-botjump]').forEach(x => (x.onclick = () => vwSet(+x.dataset.botjump)));
  } else {
    detail.innerHTML = `${window.__NC ? lzHtml(g, b) : ''}<details name="botShareMode"><summary>${esc(T('rn.share'))} · ${esc(label)}</summary>
   <textarea id="botComment" rows="2" maxlength="1000" placeholder="${esc(T('rn.question'))}" aria-label="${esc(T('rn.question'))}"></textarea>
   <div>${b('position', trRaw('PGN kopieren'))}${b('fen', 'FEN')}${window.__NC ? b('snapshot', T('mt.copy')) : ''}</div></details>
   <details name="botShareMode"><summary>${esc(trRaw('Partie'))} · PGN</summary>
   ${Object.keys(notes).length ? `<label class="mtCheck"><input type="checkbox" id="botInclude">${esc(T('mx.include'))}</label>` : ''}
   <div>${b('pgn', trRaw('PGN kopieren'))}${b('download', T('mx.download'))}</div></details>`;
    mxPublikumWahl('lz');
  }
  const status = document.createElement('small');
  status.id = 'botStatus';
  status.setAttribute('role', 'status');
  detail.append(status);
  detail.querySelectorAll('[data-botcmd]').forEach(
    x =>
      (x.onclick = async () => {
        if (game !== g || !x.isConnected || k !== vwCur()) return;
        const cmd = x.dataset.botcmd;
        if (cmd === 'save' || cmd === 'delete') {
          if (cmd === 'delete') {
            if (!(await askBox(T('rn.delete') + '?', { yes: T('mk.del'), danger: true }))) return;
            if (game !== g || !x.isConnected || k !== vwCur()) return;
            delete notes[k];
          } else {
            const value = $('botText').value.trim();
            if (!value) {
              $('botText').focus();
              return;
            }
            notes[k] = value;
          }
          delete drafts[k];
          spSave();
          detail.__game = null;
          botToolbar();
          $('botStatus').textContent = T('rn.saved');
          return;
        }
        if (cmd === 'liveStart' || cmd === 'liveEnd') {
          x.disabled = true;
          try {
            await (cmd === 'liveStart' ? lzStart : lzEnde)(g);
            if (game === g) botToolbar();
          } catch (e) {
            status.textContent = T('rn.fail');
            x.disabled = false;
          }
          return;
        }
        const comment = $('botComment').value.trim();
        const value =
          cmd === 'liveLink'
            ? lzLink(g.__live)
            : cmd === 'position'
              ? mtPGN({}, {}, fen, comment)
              : cmd === 'fen'
                ? fen
                : cmd === 'snapshot'
                  ? new URL('watch', location.href).href + '#p=' + encodeURIComponent(JSON.stringify([fen, comment]))
                  : botAnnotatedPgn(g, $('botInclude')?.checked);
        if (cmd === 'download') {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([value], { type: 'application/x-chess-pgn' }));
          a.download = 'Schachtrainer.pgn';
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          return;
        }
        try {
          await navigator.clipboard.writeText(value);
          status.textContent = T('mx.copied');
        } catch (e) {
          if (!status.isConnected) return;
          const area = document.createElement('textarea');
          area.readOnly = true;
          area.value = value;
          area.setAttribute('aria-label', trRaw('Teilen'));
          status.replaceChildren(area);
          area.select();
        }
      }),
  );
}
for (const id of ['cohint', 'undo', 'pdraw', 'presign']) {
  $(id).addEventListener(
    'click',
    () => {
      if (view === 'spiel' && mode === 'play' && game?.__panel) {
        game.__panel = '';
        botToolbar();
      }
    },
    true,
  );
}
