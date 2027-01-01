/* Partie gegen einen Bot live zeigen. Sie lebt nur auf diesem Gerät: Erst wer teilt, schickt den Stand an die Nextcloud (BotLive.php),
   immer alle Züge, damit er auch nach „Zurück“ und nach einer Pause ohne Netz stimmt. game.__live gehört zu genau dieser Partie und wird mit ihr gespeichert. */
const LZ = { unterwegs: false, warte: 0, hat: '' };
function lzStand(g) {
  const moves = g
    .history({ verbose: true })
    .map(m => m.from + m.to + (m.promotion || ''))
    .join(' ');
  return { moves, result: hjEloRes() || '*' };
}
const lzLesen = v =>
  v && Number.isSafeInteger(v.id) && /^[a-f0-9]{64}$/.test(v.token)
    ? { id: v.id, token: v.token, scope: String(v.scope), target: String(v.target || '') }
    : undefined;
const lzLink = live => new URL('watch', location.href).href + '#b=' + live.id + '.' + live.token;
function lzHtml(g, b) {
  const live = g.__live;
  const inhalt = live
    ? `<b>${esc(T('mx.' + live.scope))} ${esc(live.target)}</b>${b('liveLink', T('mt.copy'))}${b('liveEnd', T('rn.revoke'))}`
    : mxPublikum('lz') + b('liveStart', T('lz.start'));
  return `<details name="botShareMode"${live ? ' open' : ''}><summary>${esc(T('mx.live'))}</summary><div>${inhalt}</div></details>`;
}
async function lzStart(g) {
  const live = await api('/api/botlive', {
    method: 'POST',
    body: JSON.stringify({
      bot: curChar().n,
      side,
      fen: g.__start || '',
      moves: lzStand(g).moves,
      scope: $('lzScope').value,
      target: $('lzTarget').hidden ? '' : $('lzTarget').value.trim(),
    }),
  });
  // Wer inzwischen eine andere Partie spielt, teilt diese hier nicht mehr.
  if (game !== g) return lzWeg(live.id);
  g.__live = lzLesen(live);
  ls.set('ot-botlive', String(live.id));
  spSave();
}
async function lzEnde(g) {
  await lzWeg(g.__live.id);
  delete g.__live;
  spSave();
}
async function lzWeg(id) {
  await api('/api/botlive/' + id, { method: 'DELETE' });
  if (ls.get('ot-botlive', '') === String(id)) ls.set('ot-botlive', '');
}
/* Nach jedem Zeichnen: Hat sich die Partie geändert, geht der neue Stand hinaus, immer nur einer zugleich. */
async function lzSenden() {
  const g = game,
    live = g?.__live;
  if (LZ.unterwegs || mode !== 'play' || view !== 'spiel' || SPV.sel || !g) return;
  const alt = ls.get('ot-botlive', '');
  // Eine neue Partie hat begonnen: Die alte kann man sonst nicht mehr beenden.
  const verwaist = !live && alt && g.history().length > 0;
  const stand = live && lzStand(g),
    neu = live && JSON.stringify(stand);
  if (!verwaist && (!live || LZ.hat === live.id + neu)) return;
  LZ.unterwegs = true;
  clearTimeout(LZ.warte);
  let ok = true;
  try {
    if (verwaist) await lzWeg(+alt);
    else {
      await api('/api/botlive/' + live.id, { method: 'POST', body: neu });
      LZ.hat = live.id + neu;
      // Zu Ende: Das Ergebnis bleibt noch einen Tag stehen.
      ls.set('ot-botlive', stand.result === '*' ? String(live.id) : '');
    }
  } catch (e) {
    if (e.status === 404 && live) {
      if (g.__live === live) delete g.__live;
      ls.set('ot-botlive', '');
      if (game === g) {
        spSave();
        botToolbar();
      }
    } else {
      ok = false;
      LZ.warte = setTimeout(lzSenden, 5000);
    }
  } finally {
    LZ.unterwegs = false;
  }
  if (ok) lzSenden();
}
