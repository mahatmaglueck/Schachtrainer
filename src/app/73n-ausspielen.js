/* ================= Eine Stellung zu zweit ausspielen: Der Trainer prüft mit (#306) =================
   Das ist eine Übung, keine Partie: Sie kommt nicht zu den Partien, hat keine Uhr und zählt nicht für die Spielstärke.
   Nach einem schwachen eigenen Zug sagt er, was stärker war. Droht später dieselbe Art Fehler, fragt er vorher (wie 43f-minipruefen.js).
   Am eigenen Gerät steht es gleich nach dem Zug da und nur dort. An einem gemeinsamen Gerät erst nach der Antwort, sonst wüsste die
   andere Person sofort, was sie ausnutzen kann. Ohne Trainer bleibt alles still, in Partien gegen Menschen sowieso.
   Am Ende steht im Index, wie viele eigene Züge gut und wie viele schwach waren (mg, ms), nur für die Person, der das Gerät gehört. */
const AP = { k: '', ab: 0, U: new Map(), ev: new Map(), P: null, an: false, auf: false, aus: '' };
const AP_MS = 350,
  AP_FRAGEN = 2,
  AP_PAUSE = 3;
const apDa = () => mode === 'duo' && ZZ.on && !!ZZ.fen && !ZZ.lern;
const apName = (f = ZZ.fern) => (f ? `f${f.id}/${f.run}` : 'z' + ZZ.id);
const apPerson = () => ({ fragen: 0, richtig: 0, letzt: -9, gesagt: -9, zuletzt: -9, merk: '' });
// Je stärker jemand spielt, desto früher sagt er etwas. Gerechnet in Gewinnchance.
const apAb = () => ({ 150: 0.15, 110: 0.1, 80: 0.08 })[mpAb()];
// Alle Stellungen und Züge bis jetzt
function apStand(fen = ZZ.fen, g0 = ZZ.g) {
  const g = new Chess(fen),
    fens = [g.fen()],
    ms = g0.history({ verbose: true });
  for (const m of ms) {
    g.move(m);
    fens.push(g.fen());
  }
  return { fens, ms };
}
const apZahl = (ms, c) => ms.filter(m => m.color === c).length;
async function apWert(fen, ms = AP_MS) {
  const da = AP.ev.get(fen);
  if (da) return da;
  const e = await evalPos(fen, ms);
  if (e.src === 'keine') return null;
  if (AP.ev.size > 300) AP.ev.clear();
  AP.ev.set(fen, e);
  return e;
}
const apSchluessel = (fen, m) => fen + m.from + m.to + (m.promotion || '');
// {art, hit, b} für einen schwachen Zug, {art: ''} für einen guten, null, wenn es sich nicht sagen lässt
async function apUrteil(fen, m, nach) {
  const k = apSchluessel(fen, m);
  if (AP.U.has(k)) return AP.U.get(k);
  const e = await apWert(fen),
    f = e && (await apWert(nach));
  if (!f) return null;
  const u = m.from + m.to + (m.promotion || ''),
    weg = pov(e, m.color) - pov(f, m.color),
    b = e.best && e.best !== u && weg >= apAb() ? mvUci(new Chess(fen), e.best) : null,
    g = new Chess(fen),
    r = b ? { art: mpArt(g, b, m), hit: mpSchlag(g, m)?.to || '', b } : { art: '' };
  AP.U.set(k, r);
  return r;
}

/* ---------- Was gerade zu sagen ist ---------- */
function apSag(c, art, f) {
  MO.f = {
    ...f,
    art,
    c,
    k: apName() + c + apZahl(ZZ.g.history({ verbose: true }), c),
    // An einem gemeinsamen Gerät steht dabei, wem es gilt.
    wen: ZZ.fern ? '' : T('zc.fuer', { n: zzName(c) }),
  };
  moMalen();
}
function apFrage() {
  const H = ZZ.g.history({ verbose: true }),
    F = MO.f;
  if (F && (!F.c || F.k !== apName() + F.c + apZahl(H, F.c))) MO.f = null;
  if (!AP.an) apLauf().catch(e => stErr(e, 'Ausspielen'));
}
async function apLauf() {
  AP.an = true;
  try {
    for (let n = 0; n < 9; n++) {
      const jetzt = apName() + ZZ.g.fen();
      if (AP.aus === jetzt || !moFuehrt() || document.hidden) return;
      await apSchritt();
      if (!apDa()) return;
      if (apName() + ZZ.g.fen() === jetzt) AP.aus = jetzt;
    }
  } finally {
    AP.an = false;
  }
}
async function apSchritt() {
  const { fens, ms } = apStand(),
    wo = apName() + ZZ.g.fen(),
    noch = () => apDa() && moFuehrt() && apName() + ZZ.g.fen() === wo,
    frei = () => noch() && !MO.f && !moHand() && (!moAmBrett() || moSteht()),
    n = ms.length;
  // Am eigenen Gerät nur die eigenen Züge
  for (let i = Math.max(AP.ab, n - 2); i < n; i++) {
    const m = ms[i],
      c = m.color;
    if (ZZ.fern && c !== ZZ.ich) continue;
    const r = await apUrteil(fens[i], m, fens[i + 1]);
    if (!noch()) return;
    if (!r?.art) continue;
    const P = AP.P[c],
      z = apZahl(ms, c);
    P.merk = r.art;
    if (P.gesagt === i || z - P.zuletzt < 2 || (!ZZ.fern && i !== n - 2) || !frei()) continue;
    P.gesagt = i;
    P.zuletzt = z;
    const zug = de(r.b.san);
    apSag(c, r.art, {
      ab: 0,
      wahl: [],
      sagt: i === n - 1 ? T('mp.s.' + r.art, { s: r.hit, n: zzName(zzAnders(c)), m: zug }) : T('ap.s', { m: zug }),
    });
    return;
  }
  const c = ZZ.g.turn(),
    P = AP.P[c],
    z = apZahl(ms, c);
  if ((ZZ.fern && c !== ZZ.ich) || P.fragen >= AP_FRAGEN || z - P.letzt < AP_PAUSE || !frei()) return;
  if (z < (P.merk ? 1 : 2)) return;
  const F = await apWahl(fens[n], c, P.merk);
  if (!F || !frei()) return;
  P.fragen++;
  P.letzt = z;
  apSag(c, F.art, {
    ...F,
    fertig: ok => {
      if (ok) P.richtig++;
      if (!ok) P.merk = F.art;
      else if (P.merk === F.art) P.merk = '';
    },
  });
}
// Der beste Zug und einer, der nachweislich klar schwächer ist. Findet sich keiner, fragt er nicht.
async function apWahl(fen, c, merk) {
  const g = new Chess(fen),
    L = g.moves({ verbose: true }),
    e = L.length > 2 && (await apWert(fen)),
    b = e && e.best && mvUci(new Chess(fen), e.best);
  if (!b || /[#+]/.test(b.san)) return null; // Schach und Matt verraten sich in der Schreibweise.
  const sicher = !mpSchlag(g, b),
    M = mpMisch(L.filter(m => m.san !== b.san && !/[#+]/.test(m.san))),
    passt = m => (merk === 'beute' ? !m.captured : sicher && !!mpSchlag(g, m)),
    X = [...M.filter(passt), ...M.filter(m => !passt(m))].slice(0, 3);
  for (const m of X) {
    const h = new Chess(fen);
    h.move(m);
    const f = await apWert(h.fen(), 200);
    if (!f || pov(e, c) - pov(f, c) < Math.max(0.15, apAb())) continue;
    const art = mpArt(g, b, m);
    return mpWahl(
      art,
      T('mp.q.' + art),
      de(b.san),
      [de(m.san)],
      T('mp.n.' + art, { x: de(m.san), n: zzName(zzAnders(c)), s: mpSchlag(g, m)?.to || '', m: de(b.san) }),
    );
  }
  return null;
}

/* ---------- Für die gemeinsame Auswertung ---------- */
// Einmal je Durchgang, auch wenn jemand vorher hinausgeht. Züge, die beim Öffnen schon dastanden, zählen nicht noch einmal.
async function apBilanz() {
  if (!AP.k || !AP.P) return;
  const { ab } = AP,
    P = AP.P[ZZ.ich],
    fen = ZZ.fen,
    my = ZZ.ich,
    { fens, ms } = apStand(),
    n = { gut: 0, schwach: 0 },
    A = {};
  AP.k = '';
  if (!coOnL()) return;
  for (let i = ab; i < ms.length; i++) {
    const r = ms[i].color === my && (await apUrteil(fens[i], ms[i], fens[i + 1]));
    if (!r) continue;
    n[r.art ? 'schwach' : 'gut']++;
    if (MP_URSACHE[r.art]) A[r.art] = (A[r.art] || 0) + 1;
  }
  if (!n.gut && !n.schwach) return;
  ixNotiz('zweit', !n.schwach, {
    id: 'stellung',
    fen,
    my,
    mg: n.gut,
    ms: n.schwach,
    mf: P.fragen,
    mr: P.richtig,
    c: MP_URSACHE[Object.entries(A).sort((a, b) => b[1] - a[1])[0]?.[0]],
  });
}
const apSchluss = () => {
  if (ZZ.fen && !ZZ.lern) apBilanz().catch(e => stErr(e, 'Ausspielen'));
};
{
  const auf = zzAuf,
    weg = zzWeg,
    ende = zzEnde,
    zu = zfZu;
  zzAuf = function (x) {
    // Neu geladen, aber derselbe Durchgang: Es geht einfach weiter.
    const weiter = !!AP.k && !!x.fern && AP.k === apName(x.fern);
    if (!weiter) apSchluss();
    // Beim Öffnen verlässt die App erst die alte Seite (zzWeg). Das ist kein Ende.
    AP.auf = true;
    let r;
    try {
      r = auf.apply(this, arguments);
    } finally {
      AP.auf = false;
    }
    if (weiter || !apDa()) return r;
    Object.assign(AP, { k: apName(), ab: zzZahl(), P: { w: apPerson(), b: apPerson() }, aus: '' });
    return r;
  };
  zzWeg = function () {
    if (ZZ.on && !AP.auf) apSchluss();
    return weg.apply(this, arguments);
  };
  zzEnde = function () {
    const r = ende.apply(this, arguments);
    if (ZZ.res) apSchluss();
    return r;
  };
  zfZu = function () {
    apSchluss();
    return zu.apply(this, arguments);
  };
}
