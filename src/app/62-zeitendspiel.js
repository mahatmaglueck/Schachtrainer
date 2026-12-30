// Freie Endspielpartie mit eigener Uhr. Sie benutzt nur das Brett von EG.
// Ein gespeicherter Zug wird beim Laden legal nachgespielt, auch für die dreifache Wiederholung.
function timedKey() {
  return lpStorageKey() + ':endgame';
}
function timedSetup() {
  const simple = ['erna', 'gustav'].includes(tdMethod().id);
  const black = ['gustav', 'fridolin'].includes(tdMethod().id);
  const piece = simple ? 'Q' : 'R';
  return {
    fen: black
      ? '4k2' + piece.toLowerCase() + '/8/8/8/4K3/8/8/8 b - - 0 1'
      : '8/8/8/4k3/8/8/8/4K2' + piece + ' w - - 0 1',
    label: simple ? ENDG[0].t : ENDG[1].t,
    seconds: simple ? 180 : 60,
    inc: 2,
  };
}
function timedRead() {
  try {
    const x = JSON.parse(ls.get(timedKey(), 'null'));
    if (!x || !Array.isArray(x.moves) || ![x.w, x.b].every(t => Number.isFinite(t) && t > 0)) return null;
    if (![60, 180].includes(x.seconds) || x.inc !== 2 || x.moves.length > 1000) return null;
    const g = new Chess();
    if (!g.load(x.fen) || !x.moves.every(u => mvUci(g, u)) || g.game_over()) return null;
    return x;
  } catch (e) {
    return null;
  }
}
function timedTile() {
  const saved = timedRead(),
    setup = saved || timedSetup(),
    fen = saved ? tdFen(saved.fen, saved.moves) : setup.fen;
  return {
    id: 'clock',
    art: biEnd(fen),
    t: saved ? trRaw('Partie fortsetzen') : trRaw(setup.label),
    // Neben dem Namen des Endspiels ist auf der Karte kein Platz für die Bedenkzeit. Sie läuft ohnehin schon.
    r: saved
      ? trRaw(setup.label)
      : T(setup.fen.includes(' w ') ? 'own.white' : 'own.black') + ' · ' + setup.seconds / 60 + '+' + setup.inc,
    go: () => {
      const x = timedRead() || { ...setup, w: setup.seconds * 1000, b: setup.seconds * 1000, moves: [] };
      timedEnd = { x, me: new Chess(x.fen).turn(), last: Date.now(), result: '' };
      setView('endspiel');
    },
  };
}
function timedOpen() {
  const t = timedEnd;
  $('endbody').replaceChildren();
  EG.g = new Chess(t.x.fen);
  for (const u of t.x.moves) mvUci(EG.g, u);
  EG.my = t.me;
  EG.arrow = null;
  EG.hinted = false;
  EG.state = 'clock';
  flip = t.me === 'b';
  t.last = Date.now();
  t.timer = setInterval(() => timedTick(t), 200);
  timedUhren(t);
  draw();
  timedTick(t);
  timedSave();
  if (EG.g.turn() !== t.me) timedReply(t);
}
// Oben der Gegner, unten du, wie in jeder Partie mit Uhr. Ohne Zeile unter dem Titel, die Zeit steht nur am Brett.
function timedUhren(t) {
  for (const [id, c] of [
    ['lgTop', t.me === 'w' ? 'b' : 'w'],
    ['lgBot', t.me],
  ]) {
    $(id).innerHTML = uhrHTML(c, c === t.me ? T('chat.you') : T(c === 'w' ? 'own.white' : 'own.black'));
    $(id).classList.remove('hide');
  }
  blLayout();
}
function timedStand(t) {
  const an = c => !t.result && EG.g.turn() === c;
  for (const [id, c] of [
    ['lgTop', t.me === 'w' ? 'b' : 'w'],
    ['lgBot', t.me],
  ]) {
    $(id).classList.toggle('run', an(c));
    const e = $(id).querySelector('.lgClock');
    if (e) uhrStand(e, t.x[c], !t.result);
  }
}
function timedSave() {
  if (!timedEnd) return;
  const { x, result } = timedEnd;
  ls.set(timedKey(), result ? 'null' : JSON.stringify(x));
}
function timedLeave() {
  const t = timedEnd;
  if (!t) return;
  timedTick(t);
  timedSave();
  clearInterval(t.timer);
  timedEnd = null;
  uhrWeg();
}
window.addEventListener('pagehide', () => {
  if (timedEnd) {
    timedTick(timedEnd);
    timedSave();
  }
});
function timedFinish(t, result) {
  if (t !== timedEnd || t.result) return;
  clearInterval(t.timer);
  t.result = result;
  // Gewonnen: mattgesetzt oder die Uhr des Gegners ist abgelaufen. Aufgeben zählt nicht mit.
  if (EG.g.game_over() || t.x[t.me] <= 0 || t.x[t.me === 'w' ? 'b' : 'w'] <= 0)
    ixNotiz('ende', EG.g.in_checkmate() ? EG.g.turn() !== t.me : t.x[t.me] > 0 && !EG.g.game_over(), {
      id: 'uhr',
      fen: t.x.fen,
      my: t.me,
    });
  boardClear();
  timedSave();
  draw();
}
function timedTick(t) {
  if (t !== timedEnd || t.result) return false;
  const side = EG.g.turn(),
    now = Date.now();
  t.x[side] = Math.max(0, t.x[side] - Math.max(0, now - t.last));
  t.last = now;
  timedStand(t);
  if (t.x[side] > 0) return true;
  // Der einzelne König kann auf keinem legalen Weg mattsetzen.
  timedFinish(t, side === t.me ? trRaw('Remis') : trRaw('Zeit abgelaufen – du gewinnst!'));
  return false;
}
function timedCard() {
  const t = timedEnd;
  $('otitle').textContent = trRaw(t.x.label);
  $('otrack').replaceChildren();
  $('oprogtx').textContent = '';
  timedStand(t);
  $('onum').textContent = '';
  $('olabel').textContent = t.result || trRaw('Setz matt');
  $('oside').textContent = T(t.me === 'w' ? 'own.white' : 'own.black');
  $('otext').textContent = T('learn.unrated');
  extRow('', t.result ? T('train.back') : trRaw('Aufgeben'), 'none');
  $('prepa').classList.add('hide');
  $('prepb').disabled = false;
}
function timedMove(t, u) {
  if (!timedTick(t)) return false;
  const m = mvUci(EG.g, u);
  if (!m) return false;
  t.x[m.color] += t.x.inc * 1000;
  t.x.moves.push(u);
  if (EG.g.in_checkmate() || EG.g.in_draw()) {
    timedFinish(t, trRaw(EG.g.in_checkmate() ? 'Matt!' : 'Remis'));
    return false;
  }
  timedSave();
  draw();
  return true;
}
function timedTap(n) {
  const t = timedEnd;
  if (t.result || EG.g.turn() !== t.me) return;
  const pick = extSel(n);
  if (pick && timedMove(t, pick.u)) timedReply(t);
}
async function timedReply(t) {
  const g = EG.g;
  let a;
  try {
    a = await evalPos(g.fen(), 500);
  } catch (e) {
    stErr(e);
  }
  if (t !== timedEnd || t.result || EG.g !== g || g.turn() === t.me) return;
  const legal = g.moves({ verbose: true }).map(m => m.from + m.to);
  timedMove(t, legal.includes(a?.best) ? a.best : legal[0]);
}
function timedStop() {
  const t = timedEnd;
  if (t.result) return goTab('train');
  // Die Uhr läuft während der Rückfrage weiter.
  askBox(T('mt.resign.q'), {
    yes: T('mt.resign'),
    danger: true,
    done: () => {
      if (t === timedEnd && !t.result && timedTick(t)) timedFinish(t, trRaw('Aufgeben'));
    },
  });
}
