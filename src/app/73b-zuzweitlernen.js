/* ================= Eine Eröffnung zu zweit lernen (Wunsch von René, 28.12.2026) =================
   Zwei Menschen lernen dieselbe Variante an einem Brett, jeder spielt seine Farbe. Der Trainer erklärt die Züge beider Seiten.
   Sechs Stufen: ansehen (ein Pfeil zeigt den Zug), Erklär es mir (73i-erklaeren.js), abwechselnd (jeder findet seinen selbst, auf Wunsch mit Tipp), auswendig, als Team
   (73l-team.js) und der Geheimauftrag (73f-geheimauftrag.js).
   Danach spielen beide aus der Stellung weiter oder tauschen die Farben. Es läuft im Modus „duo“ (73-zuzweit.js), ZZ.lern ist die Lektion.
   Zum Lernstand zählen nur die Züge der angemeldeten Person. */
const ZL_STUFEN = ['see', 'tell', 'guide', 'recall', 'team', 'secret'];
const zlName = (d, l) => d.key + '|' + l.name;
const zlLinie = k => {
  const f = (faIst(k) && faLinie(k)) || msLinie(k);
  if (f) return f;
  for (const d of DATA) for (const l of d.lines) if (zlName(d, l) === k) return l;
  return REP[0].line;
};
const zlSchluessel = l =>
  l.meister ? l.name : l.falle ? FA_VOR + l.falle.id : zlName(DATA.find(d => d.lines.includes(l)) || DATA[0], l);

/* ---------- Auf der Startseite ---------- */
const zlVorgabe = () => ({
  k: ls.get('ot-duo-l') || zlSchluessel(REP[0].line),
  z: +ls.get('ot-duo-z') || 3,
  st: 'see',
});
const zlFelder = w =>
  `<label class="lgName">${esc(T('theme.opening'))}<select id="zzL">${DATA.map(d => `<optgroup label="${esc(d.label + ' · ' + trRaw(d.name))}">${d.lines.map(l => `<option value="${esc(zlName(d, l))}"${zlName(d, l) === w.k ? ' selected' : ''}>${esc(trRaw(l.name))}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <p class="ngl" id="zzZH">${esc(T('zw.bis'))}</p><div class="chips lgTc" role="group" aria-labelledby="zzZH" id="zzZ"></div>
  <p class="ngl" id="zzSH">${esc(T('zw.mit'))}</p><div class="seg ngseg zlStufen" role="group" aria-labelledby="zzSH">${ZL_STUFEN.map(s => `<button type="button" data-st="${s}">${esc(T('zw.' + s))}</button>`).join('')}</div>`;
// Je Variante andere Längen, dieselben Abschnitte wie beim Lernen allein.
function zlLaengen(w) {
  const L = ST_LEARNING.sections(zlLinie(w.k), 'w');
  if (!L.includes(w.z)) w.z = L.filter(n => n <= w.z).pop() || L[0];
  $('zzZ').innerHTML = L.map(
    n => `<button type="button" class="chip" data-z="${n}">${esc(T('zw.n', { n }))}</button>`,
  ).join('');
}

/* ---------- Hilfe je Person (#247) ----------
   Jeder wählt für sich: viel, wenig oder keine. Sie gehört der Person und bleibt beim Farbentausch bei ihr. Beide sehen beides, neben dem Namen.
   viel: abwechselnd leuchtet die Figur sofort, ein Fehler oder Tipp zeigt den ganzen Zug. wenig: erst die Figur, dann der Zug.
   keine: kein Tipp, und ein falscher Zug verrät nichts. Nach dem dritten Fehlversuch kommt der Zug trotzdem, damit es weitergeht. */
const ZL_HILFE = ['viel', 'wenig', 'keine'];
const zlWer = c => (c === ZZ.ich ? 'ich' : 'gast');
const zlHilfe = (c = ZZ.g.turn()) => ZZ.lern?.hilfe[zlWer(c)] || 'wenig';
const zlHilfeWort = h => (ZL_HILFE.includes(h) ? h : 'wenig');
const zlHilfeLesen = () => ({
  ich: zlHilfeWort(ls.get('ot-duo-h-ich')),
  gast: zlHilfeWort(ls.get('ot-duo-h-gast')),
});
function zlHilfeWechsel(c) {
  const w = zlWer(c),
    L = ZZ.lern;
  L.hilfe[w] = ZL_HILFE[(ZL_HILFE.indexOf(L.hilfe[w]) + 1) % 3];
  ls.set('ot-duo-h-' + w, L.hilfe[w]);
  if (ZZ.g.turn() === c && !L.pfeil) {
    hintSq = null;
    zlHilf();
  }
  zlNotiz();
  draw();
}
// Viel Hilfe: Wer dran ist, sieht gleich, welche Figur zieht.
function zlHilf() {
  const L = ZZ.lern,
    i = zzZahl();
  if (!L || L.fertig || L.st !== 'guide' || i >= L.halb || zlHilfe() !== 'viel' || !zzDarf()) return;
  hintSq = L.l.uci[i].slice(0, 2);
  if (L.tipps.has(i)) return;
  L.tipps.add(i);
  zlNotiz();
}
// Neben dem Namen steht sie nur da, wo sonst die Uhr ist. Geändert wird sie unter „Mehr“, an zwei Geräten nur die eigene.
// Beim Nachspielen steht dort, wessen Züge man spielt.
const zlHilfeHTML = c =>
  `<span class="zlHilfe">${esc(ZZ.lern.l.meister ? msName(ZZ.lern, c) : T('zw.h.' + zlHilfe(c)))}</span>`;
const zlHilfeTaten = () =>
  (ZZ.fern ? [ZZ.ich] : [ZZ.ich, zzAnders(ZZ.ich)]).map(c => ({
    k: 'hilfe-' + zlWer(c),
    ic: 'user',
    t: zzName(c) + ': ' + T('zw.h.' + zlHilfe(c)),
    f: () => zlHilfeWechsel(c),
  }));

/* ---------- Lektion ---------- */
function zlStart(n, ich, w) {
  const l = zlLinie(w.k),
    g = new Chess();
  // Eine unterbrochene Partie geht da weiter, wo beide aufgehört haben.
  if (l.meister) for (const u of l.uci.slice(0, w.m || 0)) mvUci(g, u);
  zzAuf({
    n,
    ich,
    tc: 'off',
    g,
    t: { w: 0, b: 0 },
    uhr: [],
    lern: {
      ...msLeer(w.raten),
      ...w,
      l,
      halb: Math.min(l.uci.length, 2 * w.z),
      fehl: {},
      tipps: new Set(),
      versuch: 0,
      wort: T(w.st === 'secret' ? 'ga.s' : 'zw.s.' + w.st),
      start: T(w.st === 'secret' ? 'ga.s' : 'zw.s.' + w.st),
      los: gaLos(9999),
      pfeil: zlZeigt(w) || l.falle ? l.uci[0] : '',
      em: emNeu(),
      fertig: false,
      hilfe: w.hilfe || zlHilfeLesen(),
    },
  });
  if (mode !== 'duo') return;
  if (w.st === 'secret') {
    // Weicht der Gast ab, passt der Auftrag meist zu dem, was hier geübt werden sollte.
    const c = gaLos(2) ? 'w' : 'b',
      P = c === ZZ.ich || !gaLos(3) ? [] : gaPasst(ZZ.lern, c);
    ZZ.lern.ga = gaWahl(ZZ.lern, c, P.length ? P[gaLos(P.length)] : null, P.length ? null : w.alt);
    gaSeite();
  }
  if (w.st === 'trap') {
    faMerken(w.k);
    faSeite();
  }
  if (l.meister) msNach(ZZ.lern);
  zlHilf();
  draw();
}
const zlNochmal = (st, tausch) => {
  if (ZZ.fern) return zfWeiter(st, tausch);
  const { k, z, hilfe, ga } = ZZ.lern;
  zlStart(ZZ.n, tausch ? zzAnders(ZZ.ich) : ZZ.ich, { k, z, st, hilfe, alt: ga });
};
const zlSan = u => {
  const m = mvUci(new Chess(ZZ.g.fen()), u);
  return m ? de(m.san) : u.slice(2, 4);
};
// Ganzen Zug zeigen: Pfeil am Bildschirm, beide Felder auf dem elektronischen Brett
function zlZeigen() {
  const L = ZZ.lern,
    u = zlSoll()[0];
  L.pfeil = u;
  L.wort = T('zw.zeig', { m: zlSan(u) });
}
function zlZug(u) {
  const L = ZZ.lern,
    i = zzZahl();
  if (L.fertig || (msOffen(L) && msRaet(L, i, u))) return;
  const zug = zlSoll().find(x => x.slice(0, 4) === u.slice(0, 4));
  if (!zug) return zlFalsch(L, i, u);
  const wer = ZZ.g.turn();
  mvUci(ZZ.g, zug);
  zcLob(L, i, wer);
  L.versuch = 0;
  L.wort = '';
  L.pfeil = zlPfeil(L);
  hintSq = null;
  VW.k = null;
  if (ZZ.fern) zfSenden(zug);
  if (gaStand(L) || i + 1 >= L.halb) zlFertig(L);
  else if (L.l.falle) L.wort = faSagt(L);
  if (L.l.meister) msNach(L);
  zlHilf();
  draw();
}
function zlFalsch(L, i, u) {
  const h = zlHilfe(),
    anders = L.l.falle ? faFalsch(L, i, u) : gaFalsch(L, i, u);
  L.versuch++;
  if (!zlZeigt(L)) L.fehl[i] = (L.fehl[i] || 0) + 1;
  // Wer zweimal danebenliegt, sieht den Zug. Auswendig gibt es einen Versuch mehr.
  if (zlZeigt(L) || (L.l.falle && L.pfeil)) zlZeigen();
  else if (L.versuch > (h === 'keine' ? 2 : (L.st === 'guide' ? 1 : 2) - (h === 'viel'))) {
    L.tipps.add(i);
    zlZeigen();
  } else if (h !== 'keine' && (L.st === 'guide' || h === 'viel')) {
    hintSq = zlSoll()[0].slice(0, 2);
    L.wort = anders || olWarum(L.l, i, u);
  } else
    L.wort =
      anders ||
      (olSpaeter(L.l, i, u)
        ? T('ol.later', { m: zlSan(u) })
        : `${zlSan(u)} ist nicht der Theoriezug. Versuch es nochmal.`);
  // Falle und Geheimauftrag haben schon ihren eigenen Satz.
  L.wort = [!anders && zcTadel(), L.wort].filter(Boolean).join(' ');
  zlAb();
}
// Der Zug galt nicht.
function zlAb() {
  zlNotiz();
  // Auch derselbe Satz gleich noch einmal ist zu hören.
  VLB.seen = { ...VLB.seen, coach: '' };
  // Auf dem elektronischen Brett steht die Figur noch falsch. Bis sie zurück ist, zählt nichts davon.
  if (BG.zustand === 'an' && BG.stellung) {
    EB.sperre = BG.stellung;
    EB.da = false;
  }
  sel = null;
  draw();
}
// Jeder am eigenen Gerät: Was man gebraucht hat, merkt sich der Server auch über eine Pause hinweg, nur für einen selbst.
function zlNotiz() {
  if (!ZZ.fern) return;
  ZZ.fern.notiz = true;
  zfTakt(0);
}
// Erst die Figur, dann der ganze Zug
function zlTippen() {
  const L = ZZ.lern,
    i = zzZahl();
  if (!L || !zzDarf() || L.pfeil) return;
  L.tipps.add(i);
  zlNotiz();
  VW.k = null;
  if (hintSq || zlHilfe() === 'viel') zlZeigen();
  else {
    hintSq = zlSoll()[0].slice(0, 2);
    L.wort = T('lesson.square', { sq: hintSq });
  }
  draw();
}
const zlSumme = (L, c) => Object.entries(L.fehl).reduce((s, [i, n]) => s + (+i % 2 === (c === 'b' ? 1 : 0) ? n : 0), 0);
function zlFertig(L) {
  L.fertig = true;
  L.pfeil = '';
  // Sein Schlusswort sagt msNach.
  if (L.l.meister) return;
  if (L.st === 'secret') return void (L.wort = gaWort(L));
  if (L.l.falle) return void (L.wort = faEnde(L));
  // Am eigenen Gerät zählt es, sobald der Server den letzten eigenen Zug hat (zfStand). Von den Fehlern der anderen Person weiß es nichts.
  if (!ZZ.fern) zlMerken(L);
  if (L.st === 'team') return void (L.wort = tmEnde(L));
  const a = zlSumme(L, ZZ.ich),
    b = zlSumme(L, zzAnders(ZZ.ich));
  L.wort =
    L.st !== 'recall'
      ? T('zw.e.' + L.st)
      : a + b
        ? ZZ.fern
          ? T('zf.fehl', { n: a })
          : T('zw.e.fehl', { a: zzName(ZZ.ich), x: a, b: ZZ.n, y: b })
        : T(L.tipps.size ? 'zw.e.tipp' : 'zw.e.recall');
}
// Nur die eigenen Züge zählen. Die andere Person übt ohne Lernstand mit.
function zlMerken(L) {
  const side = ZZ.ich,
    eigen = i => +i % 2 === (side === 'b' ? 1 : 0),
    count = Math.min(L.z, ST_LEARNING.ownCount(L.l, side)),
    // „Erklär es mir“ zählt wie Ansehen: Auch hier ist jeder Zug vorgegeben. Als Team spielt man auswendig.
    st = { tell: 'see', team: 'recall' }[L.st] || L.st,
    m = lmGet(),
    alt = m[L.l.name] || {},
    now = Date.now(),
    r = {
      errors: zlSumme(L, side),
      hints: [...L.tipps].filter(eigen).length,
      mistakes: Object.fromEntries(Object.entries(L.fehl).filter(([i]) => eigen(i))),
    },
    passt = REP.some(x => x.line === L.l && x.side === side);
  let passed = st !== 'recall' || !(r.errors + r.hints);
  // Ausführliche Verläufe gibt es nur für die vier Eröffnungen des Lernwegs (Grenze des Lernstands, siehe olLegacyResult).
  if (REP.some(x => x.line === L.l) && (passt || !alt.n || alt.learning)) {
    const rec = ST_LEARNING.record(alt, L.l, side, count, st, r, now);
    passed = rec.passed;
    // „Sitzt“ und die Termine der ganzen Variante gehören der Farbe, die man dort lernt.
    if (!passt) for (const k of ['clean', 'box', 'due']) rec.entry[k] = alt[k];
    m[L.l.name] = rec.entry;
  } else if (st === 'recall') {
    m[L.l.name] = {
      ...alt,
      updated: now,
      n: (alt.n || 0) + 1,
      clean: !!alt.clean || (passed && count === ST_LEARNING.ownCount(L.l, side)),
    };
  } else return;
  ls.set('ot-lm', JSON.stringify(m));
  stPush('lm');
  TV.sk = null;
  tdEvent('opening', { name: L.l.name, side, count, stage: st, passed, p: Object.keys(r.mistakes)[0] });
}
// Nach dem letzten Zug der Variante geht es als freie Partie weiter.
function zlFrei() {
  if (ZZ.fern) return zfWeiter('free');
  zzPlatz(() => {
    ZZ.lern = null;
    boardClear();
    zzMerken();
    draw();
  });
}

/* ---------- Ansicht ---------- */
function zlBlase(n, bis) {
  const L = ZZ.lern,
    vor = (bis === n && emVor(L)?.join(' ')) || '',
    // Beim Aufsagen verriete die Erklärung nichts, sie hielte nur auf. Danach lässt sich alles nachlesen.
    // Ab einer Abweichung passen die Sätze der Variante nicht mehr.
    sinn =
      bis &&
      !L.l.falle &&
      !L.l.meister &&
      !vor &&
      !(bis === n && emStand()?.offen) &&
      (!/recall|team|secret/.test(L.st) || (L.fertig && bis < n)) &&
      !(L.ga && bis > L.ga.i)
        ? zugText(L.l, bis - 1)
        : '',
    wort = bis === n ? L.wort || vor : '',
    damals = L.l.meister && bis < n ? msSagt(L, bis) : '',
    lob = bis === n && !wort && L.lob?.n === n ? L.lob.t : '',
    r = zcBlase(bis, wort),
    tx = [lob, damals, L.fertig || !wort ? sinn : '', wort]
      .filter(Boolean)
      .map(t => esc(lehrSie(t, r.c.id)))
      .join('<br><br>'),
    neckt = zcNeckHTML(zcNeckt(n, bis));
  if (!tx) return neckt;
  return (coOnL() ? coBubHTML(tx, '', '', r.c, zcName(r)) : `<p data-ui="flush">${tx}</p>`) + neckt;
}
function zlTaten() {
  const L = ZZ.lern,
    F = ZZ.fern;
  if (!L) return [];
  if (L.l.falle) return faBand(L);
  if (L.l.meister) return msBand(L);
  const tausch = {
      k: 'tausch',
      ic: 'wechsel',
      t: T('zw.tausch'),
      f: () => zlNochmal(/team|secret/.test(L.st) ? L.st : 'see', true),
    },
    frei = { k: 'frei', ic: 'swords', t: trRaw('Weiterspielen'), f: zlFrei },
    st = ZL_STUFEN[ZL_STUFEN.indexOf(L.st) + 1];
  // Weiter geht es für beide zugleich, also erst am Ende und wenn der Server alle Züge hat.
  if (F && (!L.fertig || F.offen))
    return [
      !zlZeigt(L) && zlHilfe() !== 'keine' && zzDarf() && { k: 'tipp', ic: 'bulb', t: trRaw('Tipp'), f: zlTippen },
      ...gbTaten(),
      ...gaTaten(),
      ...zlHilfeTaten(),
      zfTatEnde(),
    ];
  return [
    !L.fertig && !zlZeigt(L) && zlHilfe() !== 'keine' && { k: 'tipp', ic: 'bulb', t: trRaw('Tipp'), f: zlTippen },
    ...(F ? gbTaten() : []),
    L.fertig && tausch,
    { k: 'nochmal', ic: 'neustart', t: stT(['Nochmal', 'Again']), f: () => zlNochmal(L.st) },
    !L.fertig && tausch,
    ...gaTaten(),
    ...zlHilfeTaten(),
    L.fertig && st && frei,
    F && zfTatEnde(),
    L.fertig &&
      !gbFragt() &&
      (st ? { k: 'stufe', gold: true, t: T('zw.' + st), f: () => zlNochmal(st) } : { ...frei, gold: true }),
  ];
}
KS_BAND.push([() => mode === 'duo' && ZZ.lern, zlTaten]);
{
  const a0 = extArrows;
  extArrows = () => (mode === 'duo' ? (ZZ.lern?.pfeil && !vwOk() ? [['b', ZZ.lern.pfeil.slice(0, 4)]] : []) : a0());
}
