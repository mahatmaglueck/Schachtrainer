/* ================= Zu zweit an einem Brett (Wunsch von René, 28.12.2026) =================
   Zwei Menschen, ein Gerät: Wer dran ist, zieht am Bildschirm oder auf dem elektronischen Brett (ebSpiel in 71c-brettspiel.js).
   Während der Partie gibt es keine Tipps und keine Bewertung, für beide gleich. Danach liegt sie mit beiden Namen unter „Partien“.
   Die Quelle „duo“ zählt nirgends mit: nicht für Elo, Reise oder Spielstärke (ApiController::insights).
   Bis zum Ende steht die Partie auch in ot-duo. Wer hinausgeht, hält die Uhr an und findet sie unter „Offene Partien“. */
const ZZ = {
  on: false,
  id: 0,
  g: null,
  n: '',
  ich: 'w',
  tc: 'off',
  t: {},
  at: 0,
  uhr: [],
  res: '',
  grund: '',
  msg: '',
  lern: null, // Eröffnung zu zweit lernen (73b-zuzweitlernen.js)
  fern: null, // jeder am eigenen Gerät (73c-zuzweitfern.js)
  fen: '', // eine Stellung ausspielen statt einer ganzen Partie (73d-gegner.js)
  heim: null, // von welcher Aufgabe man kam
  neun: undefined, // „960:123“: die ausgeloste Aufstellung (46b-schach960.js)
  runde: 0, // die Klassenrunde, an deren Brett man sitzt (65i-klassenrunde.js)
};
const ZZ_KEY = 'ot-duo',
  ZZ_ZEIT = [...PR_ZEIT, '30+0'];
EXTM.push('duo');
const zzLive = () => ZZ.on && !ZZ.res;
// Nach dem Ende ruht das Brett, auch wenn die Stellung noch Züge hergäbe.
const zzDarf = () => zzLive() && !ZZ.lern?.fertig && (!ZZ.fern || zfDran());
const zzAnders = c => (c === 'w' ? 'b' : 'w');
const zzName = c => (c === ZZ.ich ? hjName() : ZZ.n);
const zzZahl = () => ZZ.g.history().length;
// Die Uhr läuft ab dem ersten Zug.
const zzLaeuft = () => (zzLive() && ZZ.tc !== 'off' && zzZahl() ? ZZ.g.turn() : null);
const zzRest = (c, jetzt = Date.now()) => Math.max(0, ZZ.t[c] - (zzLaeuft() === c ? Math.max(0, jetzt - ZZ.at) : 0));

/* ---------- Vor der Partie: eine Seite ---------- */
const zzOffen = () => {
  try {
    const x = JSON.parse(ls.get(ZZ_KEY, 'null'));
    if (!x || typeof x.n !== 'string' || !Array.isArray(x.m) || !x.m.length || !ZZ_ZEIT.includes(x.tc)) return null;
    const g = neunSpiel(x.neun);
    if (!x.m.every(u => mvUci(g, String(u))) || g.game_over()) return null;
    return { ...x, g };
  } catch (e) {
    stErr(e);
    return null;
  }
};
function zzSeite(name, art) {
  const w = {
    art: art || (['lernen', 'falle', 'meister'].includes(ls.get('ot-duo-art')) ? ls.get('ot-duo-art') : 'partie'),
    n: name ?? ls.get('ot-duo-n', ''),
    weiss: ls.get('ot-duo-w', 'ich'),
    tc: ZZ_ZEIT.includes(ls.get('ot-duo-tc')) ? ls.get('ot-duo-tc') : 'off',
    wo: ls.get('ot-duo-wo') === 'fern' ? 'fern' : 'hier',
    to: null,
    ...zlVorgabe(),
  };
  const wer = [
      ['ich', hjName()],
      ['gast', ''],
      ['los', T('zz.los')],
    ],
    fern = () => w.art !== 'partie' && w.wo === 'fern' && mtOK(),
    gast = () => (fern() ? w.to?.name || '' : w.n.trim()) || T('zz.gast'),
    p = hjPage(
      'zzset',
      esc(T('zz.t')),
      `<form class="zzForm"><div class="seg ngseg zlStufen" role="group" aria-label="${esc(T('zz.t'))}"><button type="button" data-art="partie">${esc(trRaw('Partie'))}</button><button type="button" data-art="lernen">${esc(T('zw.t'))}</button><button type="button" data-art="falle">${esc(T('zw.trap'))}</button><button type="button" data-art="meister">${esc(T('gm.play'))}</button></div>
  ${mtOK() ? `<div class="zzTeil" data-teil="lernen falle meister"><div class="seg ngseg" role="group" aria-label="${esc(T('zf.t'))}"><button type="button" data-wo="hier">${esc(T('zf.hier'))}</button><button type="button" data-wo="fern">${esc(T('zf.fern'))}</button></div></div>` : ''}
  <div class="zzTeil" id="zfWer">${zfFelder()}</div><label class="lgName" id="zzWer">${esc(T('zz.wer'))}<input id="zzN" maxlength="40" autocomplete="off" value="${esc(w.n)}" placeholder="${esc(T('zz.gast'))}"></label>
  <p class="ngl" id="zzWH">${esc(T('zz.weiss'))}</p><div class="seg ngseg" role="group" aria-labelledby="zzWH">${wer.map(([k, t]) => `<button type="button" data-w="${k}">${esc(t)}</button>`).join('')}</div>
  <div class="zzTeil" data-teil="partie"><p class="ngl" id="zzTH">${esc(T('ng.time'))}</p><div class="chips lgTc" role="group" aria-labelledby="zzTH">${ZZ_ZEIT.map(t => `<button type="button" class="chip" data-tc="${t}">${esc(spTcTx(t))}</button>`).join('')}</div></div>
  <div class="zzTeil" data-teil="lernen">${zlFelder(w)}</div><div class="zzTeil" data-teil="meister">${msFelder()}</div>${zcFelder()}
  <button class="btn pri"></button></form>`,
    );
  const malen = () => {
    p.querySelector('[data-w=gast]').textContent = gast();
    p.querySelectorAll('[data-teil]').forEach(e =>
      e.classList.toggle('hide', !e.dataset.teil.split(' ').includes(w.art)),
    );
    // Bei der Falle bestimmt die Rolle die Farbe.
    $('zzWH').textContent = T(w.art === 'falle' ? 'fa.wer' : 'zz.weiss');
    $('zfWer').classList.toggle('hide', !fern());
    $('zzWer').classList.toggle('hide', fern());
    const los = p.querySelector('.btn.pri');
    los.textContent = !fern() ? T('ng.go') : w.to ? T('cup.invite1', { n: w.to.name }) : T('cup.invite0');
    los.disabled = (fern() && !w.to) || (w.art === 'meister' && !w.ms?.x);
    msMalen(w);
    zlLaengen(w);
    zcMalen(p, w.art !== 'partie' && !fern(), gast());
    for (const [k, v] of [
      ['art', w.art],
      ['wo', w.wo],
      ['z', String(w.z)],
      ['st', w.st],
      ['w', w.weiss],
      ['tc', w.tc],
    ])
      p.querySelectorAll(`[data-${k}]`).forEach(b => {
        b.classList.toggle('on', b.dataset[k] === v);
        b.setAttribute('aria-pressed', b.dataset[k] === v);
      });
  };
  $('zzN').oninput = e => {
    w.n = e.target.value;
    malen();
  };
  $('zzL').onchange = e => {
    w.k = e.target.value;
    malen();
  };
  p.querySelector('form').onclick = e => {
    const b = e.target.closest('button[type=button]'),
      d = b?.dataset;
    if (!b) return;
    if (d.co2) ls.set('ot-duo-co', d.co2);
    else if (d.w) w.weiss = d.w;
    else if (d.tc) w.tc = d.tc;
    else if (d.art) w.art = d.art;
    else if (d.msq) return msWaehlen(d.msq, w, malen, glOffen(p));
    else if (d.wo) w.wo = d.wo;
    else if (d.st) w.st = d.st;
    else if (d.z) w.z = +d.z;
    malen();
  };
  let laedt = false;
  const laden = async (w, ich) => {
    if (laedt || !w.to) return;
    laedt = true;
    try {
      const d = await zfLaden(w, ich);
      zfMerk(d);
      if (!glOffen(p)()) return;
      p.__close(true);
      zfSeite(d);
    } catch (e) {
      stErr(e);
      laedt = false;
      if (glOffen(p)()) $('zfM').textContent = T('rn.fail');
    }
  };
  p.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const erst = w.weiss === 'los' ? Math.random() < 0.5 : w.weiss === 'ich',
      falle = w.art === 'falle' && faWahl(erst),
      ich = falle ? falle.ich : erst ? 'w' : 'b',
      meister = w.art === 'meister' && w.ms.x,
      x = falle ? { ...w, ...falle } : meister ? { ...w, meister } : w,
      los = () => {
        for (const [k, v] of Object.entries({
          n: w.n.trim(),
          w: w.weiss,
          tc: w.tc,
          art: w.art,
          wo: w.wo,
          l: w.k,
          z: w.z,
        }))
          ls.set('ot-duo-' + k, String(v));
        if (fern()) return laden(x, ich);
        p.__close(true);
        if (meister) msStart(gast(), ich, meister);
        else if (w.art !== 'partie') zlStart(gast(), ich, x);
        else zzStart(gast(), ich, w.tc);
      };
    // Eine Lektion lässt die laufende Partie in Ruhe.
    if (w.art !== 'partie') los();
    else zzPlatz(los);
  };
  zfWahl(p, w, malen);
  malen();
}

// Es gibt nur eine laufende Partie zu zweit. Vor einer neuen wird gefragt.
function zzPlatz(los) {
  const x = zzOffen();
  if (!x) return los();
  askBox(spS('Laufende Partie', 'Game in progress'), {
    danger: true,
    yes: spS('Neue Partie', 'New game'),
    done: los,
    no: T('today.togame'),
    back: zzWeiter,
    text: spS(
      'Du spielst noch gegen {n}. Wenn du neu startest, geht diese Partie verloren.',
      'You are still playing {n}. If you start again, that game will be lost.',
      { n: x.n },
    ),
  });
}

/* ---------- Partie ---------- */
function zzStart(n, ich, tc, neun) {
  const ms = tc === 'off' ? 0 : tc.split('+')[0] * 60e3;
  zzAuf({ n, ich, tc, neun, g: neunSpiel(neun), t: { w: ms, b: ms }, uhr: [] });
  if (!neun) return;
  ZZ.msg = neunText(neunVon(neun)) + ' · ' + T('neun.roch');
  draw();
}
// Eine Stellung gegeneinander ausspielen: eine Übung ohne Uhr, sie kommt nicht zu den Partien.
function zzStellung(n, ich, fen) {
  const g = new Chess();
  g.load(fen);
  zzAuf({ n, ich, tc: 'off', g, fen, t: { w: 0, b: 0 }, uhr: [] });
}
function zzWeiter() {
  const x = zzOffen();
  if (x) zzAuf({ n: x.n, ich: x.ich === 'b' ? 'b' : 'w', tc: x.tc, neun: x.neun, g: x.g, t: x.t, uhr: x.uhr });
}
function zzAuf(x) {
  // Noch einmal oder mit getauschten Farben: Der Weg zurück bleibt derselbe.
  const heim = ZZ.on ? ZZ.heim : null,
    runde = ZZ.on ? ZZ.runde : 0;
  if (view !== 'spiel') setView('spiel');
  pgClear();
  SPV.y = 0;
  extEnter('duo');
  if (mode !== 'duo') return;
  Object.assign(ZZ, { lern: null, fern: null, fen: '', neun: undefined, heim, runde }, x, {
    on: true,
    id: ZZ.id + 1,
    at: Date.now(),
    res: '',
    grund: '',
    msg: '',
    pgn: '',
    saved: null,
  });
  VW.k = null;
  prevKey = null;
  flip = ZZ.ich === 'b';
  if (ZZ.tc !== 'off') ZZ.iv = setInterval(zzTick, 200);
  draw();
  window.scrollTo(0, 0);
}
function zzMerken() {
  if (ZZ.fern || ZZ.fen) return;
  ls.set(
    ZZ_KEY,
    JSON.stringify({
      n: ZZ.n,
      ich: ZZ.ich,
      tc: ZZ.tc,
      neun: ZZ.neun,
      m: ZZ.g.history({ verbose: true }).map(m => m.from + m.to + (m.promotion || '')),
      t: ZZ.t,
      uhr: ZZ.uhr,
      at: Date.now(),
    }),
  );
}
// Hinaus aus der Partie: Die Uhr steht, der Stand bleibt.
function zzWeg() {
  if (!ZZ.on) return;
  if (zzLive() && zzZahl() && !ZZ.lern && !ZZ.fern) {
    const c = ZZ.g.turn();
    ZZ.t[c] = zzRest(c);
    zzMerken();
  }
  ZZ.on = false;
  clearTimeout(ZZ.fern?.tm);
  ZZ.lern = ZZ.fern = null;
  clearInterval(ZZ.iv);
  zzWahl(false);
  for (const id of ['lgTop', 'lgBot']) $(id).classList.add('hide');
}
// spaet: So lange stand der Zug schon auf dem elektronischen Brett, bevor er galt. Diese Zeit gehört dem Gegner.
function zzZug(u, spaet = 0) {
  if (!zzLive() || (ZZ.fern && !zfDran())) return;
  if (ZZ.lern) return zlZug(u);
  if (ZZ.fern) return zfFrei(u);
  const c = ZZ.g.turn(),
    lief = zzLaeuft(),
    jetzt = Math.max(ZZ.at, Date.now() - spaet),
    vorher = { ...ZZ.t },
    rest = zzRest(c, jetzt);
  if (lief && !rest) return zzTick();
  if (!mvUci(ZZ.g, u)) return;
  ZZ.uhr.push(vorher);
  ZZ.t[c] = rest + (lief ? (ZZ.tc.split('+')[1] || 0) * 1000 : 0);
  ZZ.at = jetzt;
  ZZ.msg = '';
  VW.k = null;
  zzWahl(false);
  if (zzVorbei()) return;
  zzMerken();
  draw();
}
function zzVorbei() {
  if (!ZZ.g.game_over()) return false;
  const matt = ZZ.g.in_checkmate();
  zzEnde(
    matt ? zzAnders(ZZ.g.turn()) : '',
    matt
      ? 'mt.reason.mate'
      : ZZ.g.in_stalemate()
        ? 'mt.reason.stalemate'
        : ZZ.g.in_threefold_repetition()
          ? 'zz.drei'
          : '',
  );
  return true;
}
// Gemeinsam zurücknehmen: Der Zug und die Uhr davor kommen wieder.
function zzZurueck() {
  if (!zzLive() || !zzZahl()) return;
  const m = ZZ.g.undo();
  ZZ.t = ZZ.uhr.pop() || ZZ.t;
  ZZ.at = Date.now();
  ZZ.msg = T('zz.back', { m: de(m.san) });
  VW.k = null;
  boardClear();
  zzMerken();
  draw();
}
function zzTap(n) {
  if (!zzDarf() || vwOk()) return;
  const r = extSel(n);
  if (r) zzZug(r.u);
}
function zzTick() {
  if (!zzLive()) return;
  const c = zzLaeuft();
  if (c && !zzRest(c)) return zzEnde(ckKannMatt(ZZ.g, zzAnders(c)) ? zzAnders(c) : '', 'lg.time');
  for (const [id, x] of [
    ['lgTop', zzAnders(ZZ.ich)],
    ['lgBot', ZZ.ich],
  ]) {
    const e = $(id).querySelector('.lgClock');
    if (e) uhrStand(e, zzRest(x), !!c);
  }
}
// sieger: 'w', 'b' oder '' für Remis
function zzEnde(sieger, grund) {
  if (!zzLive()) return;
  const c = ZZ.g.turn();
  ZZ.t[c] = zzRest(c);
  ZZ.res = sieger ? (sieger === 'w' ? '1-0' : '0-1') : '1/2-1/2';
  ZZ.grund = grund;
  ZZ.msg = '';
  clearInterval(ZZ.iv);
  if (!ZZ.fern && !ZZ.fen) ls.set(ZZ_KEY, 'null');
  boardClear();
  zzWahl(false);
  zenOff();
  wachJetzt();
  // Eine gemeinsame Übung ist keine Partie und kommt nicht zu den eigenen.
  if (ZZ.fern || ZZ.fen) return draw();
  ZZ.pgn = zzPgn();
  draw();
  zzSpeichern().catch(stErr);
}
function zzPgn() {
  const da = new Date(),
    zwei = x => String(x).padStart(2, '0'),
    iso = da.toISOString(),
    kopf = {
      Event: T('zz.t'),
      Site: 'Schachtrainer',
      Date: [da.getFullYear(), zwei(da.getMonth() + 1), zwei(da.getDate())].join('.'),
      UTCDate: iso.slice(0, 10).replace(/-/g, '.'),
      UTCTime: iso.slice(11, 19),
      Round: '-',
      White: zzName('w'),
      Black: zzName('b'),
      Result: ZZ.res,
      GameId: crypto.randomUUID?.() || String(Date.now()),
    };
  if (ZZ.tc !== 'off') {
    const [m, s] = ZZ.tc.split('+');
    kopf.TimeControl = m * 60 + '+' + s;
  }
  if (ZZ.neun) Object.assign(kopf, { Variant: 'Chess960', SetUp: '1', FEN: ZZ.g.header().FEN });
  return (
    Object.entries(kopf)
      .map(([k, v]) => '[' + k + ' "' + String(v).replace(/["\\\r\n\[\]]/g, ' ') + '"]')
      .join('\n') +
    '\n\n' +
    ZZ.g
      .history()
      .map((san, i) => (i % 2 ? san : i / 2 + 1 + '. ' + san))
      .join(' ') +
    ' ' +
    ZZ.res +
    '\n'
  );
}
async function zzSpeichern() {
  if (!window.__SERVER || zzZahl() < 2) return;
  const id = ZZ.id,
    saved = await srvStoreGame({ pgn: ZZ.pgn, source: 'duo', my_color: ZZ.ich });
  if (!saved) return;
  if (id === ZZ.id) ZZ.saved = saved;
  SPV.peopleAt = 0;
  srvShowSource('duo');
  await loadList(true);
}

/* ---------- Ansicht ---------- */
function zzLeisten() {
  const da = !$('lgTop').classList.contains('hide');
  for (const [id, c] of [
    ['lgTop', zzAnders(ZZ.ich)],
    ['lgBot', ZZ.ich],
  ]) {
    const el = $(id);
    el.classList.remove('hide');
    el.classList.toggle('run', zzLive() && ZZ.g.turn() === c);
    el.innerHTML = uhrHTML(c, zzName(c));
    if (ZZ.lern) el.insertAdjacentHTML('beforeend', zlHilfeHTML(c));
    const e = el.querySelector('.lgClock');
    if (ZZ.tc === 'off') e.remove();
    else uhrStand(e, zzRest(c), zzLaeuft() === c);
  }
  if (!da) blLayout();
}
function zzStand() {
  if (ZZ.fern?.zu) return T('zf.t');
  if (ZZ.lern?.fertig) return T('zw.' + ZZ.lern.st);
  if (!ZZ.res) return ZZ.fern && zfDran() ? T('mt.yourturn') : T('mt.theirturn', { n: zzName(ZZ.g.turn()) });
  const wer = ZZ.res === '1/2-1/2' ? T('mt.draw') : T('zz.sieg', { n: zzName(ZZ.res === '1-0' ? 'w' : 'b') });
  return [wer, ZZ.grund && T(ZZ.grund)].filter(Boolean).join(' · ');
}
function zzCard() {
  if (!ZZ.on) return;
  const n = zzZahl(),
    bis = vwCur(),
    L = ZZ.lern,
    F = ZZ.fern,
    // Beendet oder ohne Netz: Das steht vor allem anderen.
    sagt = F?.zu
      ? T(ZZ.runde && !klMein() ? 'gl.over' : 'zf.aus', { n: ZZ.n })
      : F?.aus
        ? T('zf.netz')
        : (F && gbSagt()) || ZZ.msg;
  zzLeisten();
  $('otitle').textContent = L
    ? L.l.falle
      ? L.fertig
        ? faName(L)
        : T('zw.trap')
      : L.l.meister
        ? dzfTitel(L.l.meister)
        : trRaw(L.l.name)
    : T(ZZ.fen ? 'gg.stellung' : F ? 'zf.t' : 'zz.t');
  for (const id of ['oprogtx', 'otrack', 'onum']) $(id).textContent = '';
  $('olabel').textContent = zzStand() + klRest();
  // Wie lang eine Falle ist, verriete schon etwas.
  $('oside').textContent = L
    ? L.l.falle
      ? ''
      : L.st === 'team'
        ? tmSeite(L)
        : (L.fertig ? '' : T('zw.' + L.st) + ' · ') + Math.ceil(n / 2) + '/' + L.z
    : ZZ.tc === 'off'
      ? ''
      : ZZ.tc;
  $('otext').innerHTML =
    (sagt ? `<p class="zzSagt" role="status">${esc(sagt)}</p>` : '') +
    (L && !F?.zu ? zlBlase(n, bis) : '') +
    (L?.l.meister && (!n || L.fertig) ? msQuelle(L.l.meister) : '') +
    (n
      ? `<div class="zzZuege">${zlHtml(ZZ.fen || neunSpiel(ZZ.neun).fen(), [{ id: 'z', ab: 0, ms: ZZ.g.history({ verbose: true }).map(m => ({ u: m.from + m.to, san: m.san, c: m.color })) }], { id: 'z', i: bis })}</div>`
      : '');
  zlBind($('otext'), (z, i) => vwSet(i));
  const an = $('otext').querySelector('.on'),
    kasten = an?.closest('.zzZuege');
  if (an) kasten.scrollTop = an.offsetTop - kasten.offsetTop - kasten.clientHeight + an.offsetHeight * 2;
  if (L || F) {
    // Was man tun kann, steht im Band der Seite (zlTaten, zfTaten).
    extRow('', '', '');
    for (const id of ['prepa', 'prepb']) $(id).classList.add('hide');
  } else if (ZZ.res) {
    extRow(stT(['Nochmal', 'Again']), T('pr.analyse'));
    $('prepb').disabled = n < 4;
    $('prepa').disabled = false;
    $('prepb').classList.toggle('hide', !!ZZ.fen);
  } else {
    extRow(T('mt.resign'), trRaw('Zurücknehmen'), '');
    toolCaption('prepa', 'flag', T('zz.ende'));
    $('prepa').disabled = $('prepb').disabled = !n;
  }
  krPaint();
}
/* „Beenden“: Einer gibt auf, oder beide einigen sich auf Remis. Die Wahl liegt über den Kreisen (.krWahl). */
function zzWahl(an) {
  const el = $('mtEnde');
  if (!an && !el.querySelector('[data-zz]')) return;
  el.classList.toggle('hide', !an);
  el.innerHTML = an
    ? `<button type="button" class="btn" data-zz="">${esc(T('mt.draw'))}</button>` +
      [ZZ.ich, zzAnders(ZZ.ich)]
        .map(c => `<button type="button" class="btn" data-zz="${c}">${esc(T('zz.auf', { n: zzName(c) }))}</button>`)
        .join('') +
      krZuKnopf()
    : '';
  el.querySelectorAll('[data-zz]').forEach(
    b =>
      (b.onclick = () => {
        const c = b.dataset.zz;
        zzEnde(c && zzAnders(c), c ? 'mt.reason.resign' : '');
        krFokus($('prepb'));
      }),
  );
  if (an) krWahlFokus();
}
function zzA() {
  if (!ZZ.res) return zzWahl(true);
  // Noch einmal, mit getauschten Farben
  if (ZZ.fen) zzStellung(ZZ.n, zzAnders(ZZ.ich), ZZ.fen);
  else zzStart(ZZ.n, zzAnders(ZZ.ich), ZZ.tc, ZZ.neun);
}
function zzB() {
  if (!ZZ.res) return zzZurueck();
  const { pgn, ich, saved } = ZZ;
  zzWeg();
  GV.from = { t: trRaw('Zur Spielauswahl'), go: () => goTab('spielen') };
  partieAnalysieren(pgn, ich, 'duo', saved);
}

/* ---------- Karten unter „Spielen“ ---------- */
function zzKarte() {
  const x = zzOffen();
  if (!x) return msKacheln();
  const st = T('mt.theirturn', { n: x.g.turn() === x.ich ? hjName() : x.n });
  return [
    {
      id: 'duo',
      art: { fen: x.g.fen(), flip: x.ich === 'b', last: String(x.m.at(-1)) },
      t: x.n,
      r: [T('zz.t'), st].join(' · '),
      k: T('zz.kurz'),
      hot: false,
      go: zzWeiter,
    },
    ...msKacheln(),
  ];
}

/* Einhängen */
{
  const g0 = extG;
  extG = () => (mode === 'duo' ? ZZ.g : g0());
}
{
  const t0 = extTap;
  extTap = n => (mode === 'duo' ? zzTap(n) : t0(n));
}
{
  const c0 = extCard;
  extCard = function () {
    if (mode !== 'duo') return c0.apply(this, arguments);
    $('tacrate').classList.add('hide');
    zzCard();
  };
}
for (const [id, f] of [
  ['prepa', () => zzA()],
  ['prepb', () => zzB()],
]) {
  const k0 = $(id).onclick;
  $(id).onclick = function () {
    return mode === 'duo' ? f() : k0.apply(this, arguments);
  };
}
{
  const e0 = extEnter;
  extEnter = function () {
    zzWeg();
    return e0.apply(this, arguments);
  };
}
{
  const s0 = setMode;
  setMode = function () {
    zzWeg();
    return s0.apply(this, arguments);
  };
}
{
  const s0 = spSelEnter;
  spSelEnter = function () {
    zzWeg();
    return s0.apply(this, arguments);
  };
}
{
  const v0 = setView0;
  setView0 = function (v) {
    if (mode === 'duo') {
      zzWeg();
      if (v !== 'spiel') mode = 'learn';
    }
    return v0.apply(this, arguments);
  };
}
