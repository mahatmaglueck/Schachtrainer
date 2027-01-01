/* Wer darf zusehen? Dieselbe Auswahl bei Freunden und bei Bots. Das Feld für den Namen erscheint nur, wenn es einen braucht. */
function mxPublikum(id) {
  const scopes = ['cloud', 'public', 'user', 'group'];
  return `<label>${esc(T('mx.audience'))}<select id="${id}Scope">${scopes.map(x => `<option value="${x}">${esc(T('mx.' + x))}</option>`).join('')}</select></label>
   <input type="text" id="${id}Target" maxlength="255" hidden placeholder="Nextcloud ID" aria-label="Nextcloud ID">`;
}
function mxPublikumWahl(id) {
  if ($(id + 'Scope'))
    $(id + 'Scope').onchange = e => {
      $(id + 'Target').hidden = !['user', 'group'].includes(e.target.value);
    };
}
function mtSharing(d, k, label) {
  const v = d.live,
    b = mtButton;
  let live = '';
  if (v) {
    live = `<b>${esc(T('mx.' + v.scope))} ${esc(v.target || '')}</b>${v.delay ? esc(T('mx.delay')) : ''}`;
    if (v.token) live += b('live', T('mt.copy'));
    else if (d.status === 'active') live += v.owner === d.my ? esc(T('mx.pending')) : b('approve', T('mx.approve'));
    live += b('revoke', T('rn.revoke'));
  } else if (d.status === 'active') {
    live = `${mxPublikum('mx')}
   <label class="mtCheck"><input id="mxDelay" type="checkbox" checked>${esc(T('mx.delay'))}</label>${b('propose', T('mx.ask'))}`;
  }
  return `${live ? `<details name="mtShare"${v ? ' open' : ''}><summary>${esc(T('mx.live'))}</summary><div>${live}</div></details>` : ''}
 <details name="mtShare"><summary>${esc(T('rn.share'))} · ${esc(label)}</summary>
 <textarea id="mxComment" rows="2" maxlength="1000" placeholder="${esc(T('rn.question'))}" aria-label="${esc(T('rn.question'))}"></textarea>
 <div>${b('position', trRaw('PGN kopieren'))}${b('fen', 'FEN')}${b('snapshot', T('mt.copy'))}${tchOn() ? b('talk', T('mx.chat')) : ''}</div></details>
 <details name="mtShare"><summary>${esc(trRaw('Partie'))} · PGN</summary>
 <label class="mtCheck"><input type="checkbox" id="mxNotes"${MTool.notes ? '' : ' disabled'}>${esc(T('mx.include'))}</label>
 <div>${b('pgn', trRaw('PGN kopieren'))}${b('download', T('mx.download'))}${b('playerLink', T('mx.playerLink'))}${b('archive', T('mx.file'))}${tchOn() ? b('sendPGN', T('mx.chat')) : ''}</div></details>`;
}
async function mtExport(cmd, d, k, s, report) {
  const fen = mtReplay().positions[k],
    comment = $('mxComment').value.trim();
  const watch = new URL('watch', location.href).href;
  const pgn = mtPGN(d, $('mxNotes').checked ? s.notes : {});
  const link = watch + '#p=' + encodeURIComponent(JSON.stringify([fen, comment]));
  const content =
    cmd === 'live'
      ? watch + '#m=' + d.id + '.' + d.live.token
      : cmd === 'playerLink'
        ? d.link
        : cmd === 'position'
          ? mtPGN(d, {}, fen, comment)
          : cmd === 'fen'
            ? fen
            : ['snapshot', 'talk'].includes(cmd)
              ? link
              : pgn;
  if (cmd === 'archive') {
    if (await askBox(T('mx.file'), { text: T('mx.fileConfirm'), yes: T('tour.save') })) report(await mtFile(d, pgn));
    return;
  }
  if (cmd === 'download') {
    const url = URL.createObjectURL(new Blob([pgn], { type: 'application/x-chess-pgn' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Match-' + d.id + '.pgn';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    return;
  }
  if (cmd === 'talk' || cmd === 'sendPGN') {
    if (content.length + (TCH.draft || '').length > 31900) {
      report(T('rn.fail'));
      return;
    }
    TCH.draft = [TCH.draft, content].filter(Boolean).join('\n');
    $('mtchatt').click();
    return;
  }
  try {
    await navigator.clipboard.writeText(content);
    report(cmd === 'playerLink' ? T('mt.copied') : T('mx.copied'));
  } catch (e) {
    if (s !== MTool || s.panel !== 'share') return;
    const area = document.createElement('textarea');
    area.readOnly = true;
    area.value = content;
    area.setAttribute('aria-label', trRaw('Teilen'));
    $('mxStatus').replaceChildren(area);
    area.select();
  }
}
