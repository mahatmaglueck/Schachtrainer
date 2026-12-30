/* ================= Minispiele zu zweit (#306, zweiter Teil) =================
   Die 16 Spiele, die man sonst gegen eine Figur spielt, gehen auch zu zweit an einem Gerät oder am elektronischen Brett. Los geht es wie
   überall unter „Mehr“ mit „Gegen einen Gegner spielen“ (73d-gegner.js). Brett, Regeln und Ergebnis kommen aus 43-minispiele.js.
   Anders ist nur, wer zieht: MGS.zwei = { w, b, alt, hin }, die beiden Namen, das wartende Spiel gegen die Figur und ein Hinweis zum Würfeln.
   Der Trainer erklärt am Anfang die Regel und bleibt dann still, das ist fair für beide. Es gibt keine Sterne, und nichts zählt mit. */
// Naschen hat überall dieselbe Regel, nur bei „Meins und deins“ sammelt jeder seine Farbe.
const MZ_REGEL = { baeren: 'mehr', koenig: 'mehr', turm: 'mehr', dame: 'mehr', zwei: 'mehr' };
const mzName = c => MGS.zwei[c];
const mzNamen = () => ({ w: mzName('w'), b: mzName('b') });
const mzText = () => T('mz.an', { n: mzName('w') }) + ' ' + T('mz.r.' + (MZ_REGEL[MGS.id] || MGS.id), mzNamen());
function mzStart(n) {
  mzNeu({ w: hjName(), b: n.trim() || T('zz.gast'), alt: { ...MGS } });
}
function mzNeu(zwei) {
  const { id, from } = MGS;
  // Beim Aufstellen darf niemand mitreden: Der Gegner aus der Geschichte ist nicht dabei.
  MGS.zwei = zwei;
  mzAuf(id);
  Object.assign(MGS, { from, zwei, say: '', rid: MGS.rid + 1 });
  mgCo(mzText());
  sel = null;
  draw();
}
function mzZug(m) {
  const S = MGS,
    mv = S.g.move({ from: m.from, to: m.to, promotion: m.promotion ? 'q' : undefined });
  if (!mv) return;
  if (mv.color === 'w') S.mine++;
  S.die = null;
  boardClear();
  const r = mgResult(S.id, S.g, mv) || (S.id === 'ueberleben' && mv.color === 'w' && S.mine >= 15 ? 'w' : null);
  if (r) return mzEnde(r);
  // Hinweise zum Würfeln stehen in der Zeile, wer dran ist. In der Blase bleibt immer die Regel.
  S.zwei.hin = S.id === 'wuerfel' && S.g.in_check() ? T('mz.schach', { n: mzName(S.g.turn()) }) : '';
  draw();
}
// Würfeln: Geht mit der Figur kein Zug, setzt diese Person aus, und die andere würfelt.
function mzWurf() {
  const S = MGS;
  if (!mgMyTurn() || S.id !== 'wuerfel' || S.die) return;
  S.die = MG_DICE[Math.floor(Math.random() * 6)];
  if (!S.g.in_check()) S.zwei.hin = '';
  if (!mgMoves(S.id, S.g, S.die).length) {
    const rid = S.rid;
    S.busy = true;
    S.zwei.hin = stT([
      '{n} kann mit dieser Figur nicht ziehen und setzt aus. Würfle!',
      '{n} can’t move that piece and skips a turn. Roll!',
    ]).replace('{n}', mzName(S.g.turn()));
    setTimeout(() => mode === 'mini' && MGS.rid === rid && mzAus(), REDUCED ? 300 : 1300);
  }
  draw();
}
function mzAus() {
  mgPass(MGS.g);
  Object.assign(MGS, { busy: false, die: null });
  draw();
}
function mzEnde(r) {
  Object.assign(MGS, { res: r, busy: false, die: null });
  boardClear();
  mgCo((r === 'd' ? T('mt.draw') + '.' : T('zz.sieg', { n: mzName(r) }) + '.') + ' ' + T('mz.tausch'), 'praise');
  draw();
}
// Zurück am Brett führt wieder in das Spiel gegen die Figur, genau dorthin, wo es stand.
function mzHeim() {
  Object.assign(MGS, MGS.zwei.alt, { zwei: null, rid: MGS.rid + 1 });
  sel = null;
  if (MGS.busy) {
    // Stand gerade „du setzt aus“ da, ist das jetzt vorbei.
    if (MGS.g.turn() === 'w') {
      mgPass(MGS.g);
      MGS.die = null;
    }
    mgBot();
  }
  draw();
}
function mzStand() {
  const S = MGS,
    g = S.g.na;
  if (!g || g.kind === 'schafe') return '';
  if (g.kind === 'lauf') {
    const k = c => g.men.find(m => m.t === 'k' && m.c === c);
    return T('mz.reihen', { ...mzNamen(), a: reY(k('w').q), c: 7 - reY(k('b').q) });
  }
  if (g.kind) return reScore(S);
  return g.own
    ? T('mz.fehlen', { ...mzNamen(), a: S.g.total.w - g.score.w, c: S.g.total.b - g.score.b })
    : T('mz.stand', { ...mzNamen(), a: g.score.w, c: g.score.b, r: g.food.size });
}
function mzKarte() {
  const S = MGS,
    wurf = S.id === 'wuerfel' && mgMyTurn() && !S.die,
    stand = mzStand();
  $('otitle').textContent = mgT(MG[S.id].t);
  $('oprogtx').textContent = $('onum').textContent = $('otrack').innerHTML = '';
  $('olabel').textContent = T('zz.t');
  $('oside').textContent = S.mine ? stT(['Zug {n}', 'Move {n}']).replace('{n}', S.mine) : '';
  $('otext').innerHTML =
    `<p class="obst me" role="status">${esc(S.res ? (S.res === 'd' ? T('mt.draw') : T('zz.sieg', { n: mzName(S.res) })) : S.zwei.hin || T('mt.theirturn', { n: mzName(S.g.turn()) }))}</p>` +
    (stand ? `<p class="naScore">${esc(stand)}</p>` : '') +
    (S.die ? mgDie(S.die) : '') +
    (S.co ? coBubHTML(esc(lehrSie(S.co)), S.kind) : '');
  extRow(
    wurf ? stT(['Würfeln', 'Roll']) : S.res ? T('mg.again') : stT(['Neu starten', 'Restart']),
    '',
    S.res || wurf ? 'a' : null,
  );
  $('prepa').disabled = false;
  $('prepb').classList.add('hide');
}
let mzAuf;
{
  const p0 = mgPlay,
    s0 = mgStart,
    q0 = mgQuit,
    a0 = mgBtnA,
    r0 = mgRoll,
    c0 = mgCardMain,
    f0 = mpFrage;
  mzAuf = s0;
  mgPlay = m => (MGS.zwei ? mzZug(m) : p0(m));
  mgStart = function () {
    MGS.zwei = null;
    return s0.apply(this, arguments);
  };
  mgQuit = function () {
    return mode === 'mini' && MGS.zwei ? mzHeim() : q0.apply(this, arguments);
  };
  mgBtnA = function () {
    const Z = MGS.zwei;
    if (!Z || (MGS.id === 'wuerfel' && mgMyTurn() && !MGS.die)) return a0();
    // Nach dem Ende tauschen beide die Seiten. Wer mittendrin neu anfängt, behält seine.
    mzNeu(MGS.res ? { ...Z, hin: '', w: Z.b, b: Z.w } : { ...Z, hin: '' });
  };
  mgRoll = () => (MGS.zwei ? mzWurf() : r0());
  mgCardMain = () => (MGS.zwei ? mzKarte() : c0());
  mpFrage = () => (MGS.zwei ? void (MO.f = null) : f0());
}
