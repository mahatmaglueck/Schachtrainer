/* ================= Minispiele zu zweit (#306, zweiter Teil) =================
   Die 16 Spiele, die man sonst gegen eine Figur spielt, gehen auch zu zweit: an einem Gerät, zusammen am elektronischen Brett oder jeder
   am eigenen Gerät. Los geht es wie überall unter „Mehr“ mit „Gegen einen Gegner spielen“ (73d-gegner.js). Brett, Regeln und Ergebnis
   kommen aus 43-minispiele.js, anders ist nur, wer zieht. MGS.zwei = { w, b, alt, hin, dran, fern }: die beiden Namen, das wartende Spiel
   gegen die Figur, ein Hinweis zum Würfeln, wann hier gezogen werden darf, und bei zwei Geräten der gemeinsame Stand.
   Der Trainer erklärt am Anfang die Regel und bleibt dann still, das ist fair für beide. Es gibt keine Sterne, und nichts zählt mit.
   Zwei Geräte: Der Server (Pairs.php) hält fest, wer dran ist, kennt aber die Regeln nicht. Deshalb prüft jedes Gerät jeden Zug selbst.
   Aufstellung und Würfe entstehen auf beiden aus derselben Losnummer (line: mini|Name|Los). Wer aussetzt, schickt MZ_AUS. */
// Naschen hat überall dieselbe Regel, nur bei „Meins und deins“ sammelt jeder seine Farbe.
const MZ_REGEL = { baeren: 'mehr', koenig: 'mehr', turm: 'mehr', dame: 'mehr', zwei: 'mehr' },
  MZ_AUS = 'a1a1';
const mzName = c => MGS.zwei[c];
const mzNamen = () => ({ w: mzName('w'), b: mzName('b') });
const mzText = () => T('mz.an', { n: mzName('w') }) + ' ' + T('mz.r.' + (MZ_REGEL[MGS.id] || MGS.id), mzNamen());
// Mit einer Losnummer kommt überall dasselbe heraus.
function mzLos(los, f) {
  const r = Math.random;
  Math.random = () => {
    los = (los + 0x6d2b79f5) | 0;
    let t = Math.imul(los ^ (los >>> 15), 1 | los);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return f();
  } finally {
    Math.random = r;
  }
}
const mzWuerfel = () => MG_DICE[Math.floor(Math.random() * 6)];

/* ---------- Aufbauen ---------- */
// Was gerade gegen die Figur läuft, wartet.
const mzWartet = () => (mode === 'mini' && MGS.g ? (MGS.zwei ? MGS.zwei.alt : { ...MGS }) : null);
function mzBau(id, zwei, set) {
  const { from } = MGS,
    N = mgNow(id);
  if (view !== 'mini') {
    setView('mini');
    window.scrollTo(0, 0);
  }
  extEnter('mini');
  flip = zwei.fern?.d.my === 'b';
  prevKey = sel = null;
  Object.assign(MGS, {
    id,
    set,
    g: set ? (set.kind ? reGame : naGame)(set) : new Chess(MG[id].fen),
    opp: N.c.id,
    lvl: N.lvl,
    step: N,
    from: zwei.alt ? from : null,
    stars: 0,
    bridge: null,
    die: null,
    res: null,
    mine: 0,
    busy: false,
    tip: 0,
    say: '',
    rid: MGS.rid + 1,
    zwei: { hin: '', dran: () => true, ...zwei },
  });
  mgCo(mzText());
}
const mzSet = id => (MG[id].na ? naSet(id, 1) : null);
function mzStart(n) {
  const alt = mzWartet();
  mpWegDamit();
  mzBau(MGS.id, { w: hjName(), b: n.trim() || T('zz.gast'), alt }, mzSet(MGS.id));
  draw();
}
// Nach dem Ende tauschen beide die Seiten. Wer mittendrin neu anfängt, behält seine.
function mzNeu() {
  const { id, set, res, zwei } = MGS,
    { w, b, alt, fern } = zwei;
  if (fern) return mzNochmal(!!res);
  mzBau(id, res ? { w: b, b: w, alt } : { w, b, alt }, res ? mzSet(id) : set);
  draw();
}

/* ---------- Ziehen ---------- */
// Ein Zug beider Farben, gleich woher er kommt. false: Den gibt es nach den Regeln nicht.
function mzTu(m) {
  const S = MGS,
    ok = mgMoves(S.id, S.g, S.die).some(x => x.from === m.from && x.to === m.to),
    mv = ok && S.g.move({ from: m.from, to: m.to, promotion: m.promotion ? 'q' : undefined });
  if (!mv) return false;
  if (mv.color === 'w') S.mine++;
  S.die = null;
  const r = mgResult(S.id, S.g, mv) || (S.id === 'ueberleben' && mv.color === 'w' && S.mine >= 15 ? 'w' : null);
  // Hinweise zum Würfeln stehen in der Zeile, wer dran ist. In der Blase bleibt immer die Regel.
  S.zwei.hin = !r && S.id === 'wuerfel' && S.g.in_check() ? T('mz.schach', { n: mzName(S.g.turn()) }) : '';
  if (r) mzEnde(r);
  return true;
}
function mzZug(m) {
  if (!mzTu(m)) return;
  boardClear();
  if (MGS.zwei.fern) mzSenden(m.from + m.to + (m.promotion ? 'q' : ''));
  draw();
}
function mzSetztAus() {
  MGS.zwei.hin = stT([
    '{n} kann mit dieser Figur nicht ziehen und setzt aus. Würfle!',
    '{n} can’t move that piece and skips a turn. Roll!',
  ]).replace('{n}', mzName(MGS.g.turn()));
}
// Würfeln: Geht mit der Figur kein Zug, setzt diese Person aus, und die andere würfelt.
function mzWurf() {
  const S = MGS;
  if (!mgMyTurn() || S.id !== 'wuerfel' || S.die) return;
  S.die = S.zwei.fern ? mzFernWurf(S.zwei.fern) : mzWuerfel();
  if (!S.g.in_check()) S.zwei.hin = '';
  if (!mgMoves(S.id, S.g, S.die).length) {
    const rid = S.rid;
    S.busy = true;
    mzSetztAus();
    setTimeout(() => mode === 'mini' && MGS.rid === rid && mzAus(), REDUCED ? 300 : 1300);
  }
  draw();
}
function mzAus() {
  mgPass(MGS.g);
  Object.assign(MGS, { busy: false, die: null });
  if (MGS.zwei.fern) mzSenden(MZ_AUS);
  draw();
}
function mzEnde(r) {
  Object.assign(MGS, { res: r, busy: false, die: null });
  mgCo((r === 'd' ? T('mt.draw') : T('zz.sieg', { n: mzName(r) })) + '. ' + T('mz.tausch'), 'praise');
}
// Zurück am Brett führt wieder in das Spiel gegen die Figur, genau dorthin, wo es stand. Ohne ein solches Spiel geht es zur Spielauswahl.
function mzHeim() {
  const { alt, fern } = MGS.zwei;
  if (fern) mzStill(fern);
  sel = null;
  flip = false;
  if (!alt) {
    Object.assign(MGS, { zwei: null, rid: MGS.rid + 1 });
    return spSelEnter();
  }
  Object.assign(MGS, alt, { zwei: null, rid: MGS.rid + 1 });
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

/* ---------- Jeder am eigenen Gerät ----------
   fern: { id, d, run, rev, los, L, offen, … }. L sind alle Züge, die hier auf dem Brett stehen, offen ist der eigene, bis der Server ihn hat. */
const mzIst = k => k.startsWith('mini|');
const mzId = k => k.split('|')[1];
const mzKennt = k => !!MG[mzId(k)] && !MG[mzId(k)].na?.solo;
const mzLine = id => 'mini|' + id + '|' + (1 + Math.floor(Math.random() * 999999998));
const mzSaat = d => (+d.line.split('|')[2] + d.run * 7919) | 0;
// Jeder Wurf hat seine eigene Nummer. So zeigt er auch nach einer Pause dasselbe.
const mzFernWurf = F => mzLos(Math.imul(F.los, 31) + F.L.length * 104729, mzWuerfel);
function mzFernAuf(d) {
  zfMerk(d);
  if (!mzKennt(d.line)) return zfEnde(d);
  const alt = mzWartet(),
    los = mzSaat(d),
    ich = hjName(),
    gast = d.with.name;
  if (MGS.zwei?.fern) mzStill(MGS.zwei.fern);
  else if (alt) mpWegDamit();
  const F = { id: d.id, d, run: d.run, rev: d.rev, los, L: [], offen: null, seit: Date.now() },
    dran = () => !F.zu && !F.fremd && !F.offen && (MGS.g.turn() === d.my || gbMeldet());
  mzBau(
    mzId(d.line),
    { w: d.my === 'w' ? ich : gast, b: d.my === 'b' ? ich : gast, alt, fern: F, dran },
    mzLos(los, () => mzSet(mzId(d.line))),
  );
  // Wer beim Minispiel saß, hat noch die Seite mit der Einladung vor sich.
  pgClear();
  mzNach(F, d.moves);
  draw();
  mzTakt(F, ZF_TAKT);
}
// Züge vom Server auf das Brett. Passt einer nicht zu den Regeln, geht es erst nach „Nochmal“ weiter.
function mzNach(F, L) {
  const S = MGS;
  for (const u of L) {
    if (S.res) break;
    if (S.id === 'wuerfel') S.die = mzFernWurf(F);
    if (u === MZ_AUS && S.die && !mgMoves(S.id, S.g, S.die).length) {
      mzSetztAus();
      mgPass(S.g);
      S.die = null;
    } else if (u === MZ_AUS || !mzTu({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })) {
      F.fremd = true;
      S.die = null;
      S.zwei.hin = T('mz.fremd');
      break;
    }
    F.L.push(u);
  }
}
function mzStill(F) {
  F.still = true;
  clearTimeout(F.tm);
}
function mzSenden(u) {
  const F = MGS.zwei.fern;
  F.brett = false;
  F.offen = { move: u, run: F.run, n: F.L.length };
  F.L.push(u);
  F.seit = Date.now();
  mzTakt(F, 0);
}
function mzTakt(F, ms) {
  clearTimeout(F.tm);
  if (!F.still && !F.zu) F.tm = setTimeout(() => mzRunde(F), ms);
}
// Immer eines nach dem anderen: der eigene Zug, sonst der Stand der anderen Person.
async function mzRunde(F) {
  const da = () => mode === 'mini' && MGS.zwei?.fern === F && !F.zu && !F.still;
  if (!da()) return;
  if (F.laeuft) return void (F.gleich = true);
  if (F.wahl || (document.hidden && !F.offen)) return mzTakt(F, ZF_TAKT);
  const zug = F.offen,
    aus = !!F.aus;
  let gleich = false;
  F.laeuft = true;
  F.gleich = F.aus = false;
  try {
    const d = zug ? await zfRuf(F.id, '/move', { ...zug, note: {} }) : await zfRuf(F.id, '', null, 'GET');
    F.laeuft = false;
    if (!da()) return;
    if (zug) F.offen = null;
    if (!F.wahl) mzStand(F, d, !!zug);
  } catch (e) {
    stErr(e);
    F.laeuft = false;
    if (!da()) return;
    if (zug && e.status === 409) {
      // Der Stand ist ein anderer, vielleicht vom zweiten Gerät. Es gilt, was der Server hat.
      F.offen = null;
      gleich = true;
    } else if (e.status === 404) return mzZu(F);
    else if (!e.status || e.status >= 500) F.aus = true;
  }
  if (!da()) return;
  if (F.aus !== aus) draw();
  mzTakt(
    F,
    gleich || F.gleich ? 0 : Date.now() - F.seit > 300000 ? ZF_RUHE : gbDa() && !gbMeldet() ? ZF_TISCH : ZF_TAKT,
  );
}
function mzStand(F, d, neu) {
  if (d.rev < F.rev) return void (F.gleich = true);
  if (d.status !== 'on') return mzZu(F);
  F.rev = d.rev;
  if (d.run !== F.run || (!F.fremd && F.L.some((u, i) => u !== d.moves[i]))) return mzFernAuf(d);
  const L = F.fremd ? [] : d.moves.slice(F.L.length);
  const tisch = String(gbStand(F)) !== String(d.table || [0, 0]);
  F.d = d;
  if (tisch) F.brett = gbDa();
  if (!L.length) return void ((neu || tisch) && (zfMerk(d), draw()));
  F.brett = false;
  zfMerk(d);
  F.seit = Date.now();
  mzNach(F, L);
  sel = null;
  draw();
}
function mzZu(F) {
  F.zu = true;
  clearTimeout(F.tm);
  zfMerk({ id: F.id });
  boardClear();
  draw();
}
// Von vorn gilt für beide. Drücken beide zugleich, zählt nur einer.
async function mzNochmal(swap) {
  const F = MGS.zwei.fern;
  if (F.wahl || F.zu) return;
  F.wahl = true;
  try {
    const d = await zfRuf(F.id, '/next', { stage: 'free', swap, rev: F.rev });
    if (MGS.zwei?.fern === F && !F.still) return mzFernAuf(d);
  } catch (e) {
    stErr(e);
  }
  F.wahl = false;
  mzTakt(F, 0);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && MGS.zwei?.fern) mzTakt(MGS.zwei.fern, 0);
});
// Für die Karten auf „Heute“ und die Kacheln unter „Spielen“: das Brett, der letzte Zug und wie es ausging
function mzSchau(d) {
  const id = mzId(d.line),
    F = { los: mzSaat(d), L: [] };
  if (!mzKennt(d.line)) return { fen: '8/8/8/8/8/8/8/8 w - - 0 1', res: null };
  // mzNach arbeitet auf MGS. Für einen Blick auf das Brett wird es kurz ausgeliehen.
  const alt = { ...MGS },
    set = mzLos(F.los, () => mzSet(id));
  try {
    Object.assign(MGS, {
      id,
      g: set ? (set.kind ? reGame : naGame)(set) : new Chess(MG[id].fen),
      die: null,
      res: null,
      mine: 0,
      zwei: { w: '', b: '' },
    });
    mzNach(F, d.status === 'on' ? d.moves : []);
    return { fen: MGS.g.fen(), last: F.L.at(-1) === MZ_AUS ? undefined : F.L.at(-1), res: MGS.res };
  } finally {
    for (const k of Object.keys(MGS)) if (!(k in alt)) delete MGS[k];
    Object.assign(MGS, alt);
  }
}

/* ---------- Die Karte unter dem Brett ---------- */
function mzStandText() {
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
function mzWer() {
  const { zwei: Z, g, res } = MGS,
    F = Z.fern;
  if (F?.zu) return T('zf.aus', { n: F.d.with.name });
  if (F?.aus) return T('zf.netz');
  if (res) return res === 'd' ? T('mt.draw') : T('zz.sieg', { n: mzName(res) });
  return Z.hin || (F && g.turn() === F.d.my ? T('mt.yourturn') : T('mt.theirturn', { n: mzName(g.turn()) }));
}
function mzKarte() {
  const S = MGS,
    F = S.zwei.fern,
    wurf = S.id === 'wuerfel' && mgMyTurn() && !S.die,
    stand = mzStandText();
  $('otitle').textContent = mgT(MG[S.id].t);
  $('oprogtx').textContent = $('onum').textContent = $('otrack').innerHTML = '';
  $('olabel').textContent = F ? T('zf.mit', { n: zfName(F.d) }) : T('zz.t');
  $('oside').textContent = S.mine ? stT(['Zug {n}', 'Move {n}']).replace('{n}', S.mine) : '';
  $('otext').innerHTML =
    `<p class="obst me" role="status">${esc(mzWer())}</p>` +
    (stand ? `<p class="naScore">${esc(stand)}</p>` : '') +
    (S.die ? mgDie(S.die) : '') +
    (S.co ? coBubHTML(esc(lehrSie(S.co)), S.kind) : '');
  const gold = S.res || F?.fremd || F?.zu;
  extRow(
    F?.zu
      ? trRaw(S.zwei.alt ? 'Zurück' : 'Zur Spielauswahl')
      : wurf
        ? stT(['Würfeln', 'Roll'])
        : gold
          ? T('mg.again')
          : stT(['Neu starten', 'Restart']),
    F && !F.zu ? T('zz.ende') : '',
    gold || wurf ? 'a' : null,
  );
  $('prepa').disabled = false;
  $('prepb').classList.toggle('hide', !F || !!F.zu);
  gbKarte();
}
{
  const p0 = mgPlay,
    s0 = mgStart,
    q0 = mgQuit,
    a0 = mgBtnA,
    b0 = naOwn,
    r0 = mgRoll,
    c0 = mgCardMain,
    f0 = mpFrage;
  mgPlay = m => (MGS.zwei ? mzZug(m) : p0(m));
  mgStart = function () {
    if (MGS.zwei?.fern) mzStill(MGS.zwei.fern);
    MGS.zwei = null;
    return s0.apply(this, arguments);
  };
  mgQuit = function () {
    return mode === 'mini' && MGS.zwei ? mzHeim() : q0.apply(this, arguments);
  };
  mgBtnA = function () {
    if (!MGS.zwei) return a0();
    if (MGS.zwei.fern?.zu) return mzHeim();
    return MGS.id === 'wuerfel' && mgMyTurn() && !MGS.die ? mzWurf() : mzNeu();
  };
  naOwn = () => (MGS.zwei?.fern ? zfEnde(MGS.zwei.fern.d) : b0());
  mgRoll = () => (MGS.zwei ? mzWurf() : r0());
  mgCardMain = () => (MGS.zwei ? mzKarte() : c0());
  mpFrage = () => (MGS.zwei ? void (MO.f = null) : f0());
}
