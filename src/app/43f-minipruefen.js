/* ================= Der Trainer prüft in den Minispielen (#306) =================
   Nach einem schwachen Zug sagt er kurz, was besser war. Beim nächsten Mal, wenn dieselbe Art Fehler droht, fragt er vorher.
   Es gibt höchstens zwei Fragen je Spiel und immer nur eine auf einmal. Sie steht in #moG unter dem Brett (73h-modi.js), das Brett bleibt frei.
   Jede Frage hat genau eine richtige Antwort, und die ist ausgerechnet, nie geraten:
   - gegen eine Figur: mit derselben Suche, mit der die Figur selbst spielt (mgBrain, naBrain, reTable)
   - Wege allein (Kuchen, Mauer, Platz, Seitenwechsel): mit der Breitensuche, die auch die Aufgabe stellt (naPar, rePar)
   - Knobeln: durch Auszählen
   Lässt sich etwas nicht in der Zeit ausrechnen, sagt er nichts.
   art: haengt Figur steht zum Schlagen da · beute etwas liegen gelassen · ziel ein anderer Zug war klar stärker · umweg allein ein Zug zu viel.
   Gemerkt wird die Art je Spiel in HJ.s.mg[id].mp. Jeder eigene Zug zählt: Am Ende steht im Index (58e-uebungen.js), wie viele gut
   und wie viele schwach waren (mg, ms), die Fragen (mf, mr richtig) und die Ursache, wenn der Zug sie belegt. */
// ruhe: Wer zügig tippt, wird nicht unterbrochen. Die Seite rollt zur Frage, und unter dem Finger läge sonst ein anderes Feld.
const MP = {
  rid: 0,
  gut: 0,
  schwach: 0,
  arten: {},
  fragen: 0,
  richtig: 0,
  letzt: -9,
  gesagt: -9,
  w: null,
  takt: 0,
  ruhe: 500,
  aus: '',
};
const MP_MS = 40,
  MP_FRAGEN = 2,
  MP_PAUSE = 3,
  MP_URSACHE = { haengt: 'miss', beute: 'miss', umweg: 'calc' };
const mpKey = () =>
  MGS.rid + '/' + MGS.mine + '/' + (MGS.die || '') + '/' + (MGS.g.na?.asked?.size || 0) + '/' + mpMen();
const mpMen = () => MGS.g.fen().split(' ')[0];
function mpNeu() {
  if (MP.rid === MGS.rid) return;
  Object.assign(MP, {
    rid: MGS.rid,
    id: MGS.id,
    gut: 0,
    schwach: 0,
    arten: {},
    fragen: 0,
    richtig: 0,
    letzt: -9,
    gesagt: -9,
    w: null,
    aus: '',
  });
}
// Je stärker jemand spielt, desto kleiner darf der Unterschied sein, bei dem der Trainer etwas sagt. Bauer oder Bärchen zählen 100.
const mpAb = () => {
  const e = (typeof strategyElo === 'function' ? strategyElo() : null) ?? 1000;
  return e < 1000 ? 150 : e < 1600 ? 110 : 80;
};

/* ---------- Gegen eine Figur ---------- */
// Alle eigenen Züge mit Wert, der beste zuerst. Höchstens drei Halbzüge weit und nur so lange, wie es niemand merkt.
function mpWerte(S) {
  const g = S.g,
    all = mgMoves(S.id, g, S.die);
  if (all.length < 2) return null;
  if (S.g.na?.kind === 'lauf') {
    const T = reTable(),
      b = S.g.na.men.find(m => m.c === 'b').q;
    return all
      .map(m => {
        const q = naSq(m.to),
          v = T.v(q, b, 1);
        return { m, v: v * 1000 };
      })
      .sort((a, b) => b.v - a.v);
  }
  const t0 = performance.now(),
    rate = g.na ? naBrain(g, t0 + 4 * MP_MS) : mgBrain(S.id, g, { calm: 1 });
  let sc = all.map(m => {
      if (g.na) return { m, v: 0 };
      g.move(m);
      const r = mgResult(S.id, g, m, S.die);
      g.undo();
      return { m, end: r ? (r === 'd' ? 0 : r === 'w' ? 2 * MG_WIN : -2 * MG_WIN) : null, v: 0 };
    }),
    tief = 0;
  for (let deep = 1; deep <= (S.id === 'wuerfel' ? 2 : 3); deep++) {
    if (deep > 2 && performance.now() - t0 > MP_MS) break;
    try {
      sc = sc.map(x => ({ ...x, v: x.end ?? rate(x.m, deep) }));
      tief = deep;
    } catch (e) {
      if (e !== naBrain && e !== mgBrain) throw e;
      break;
    }
  }
  // Ohne die Antwort der anderen Figur ist kein Zug beurteilt.
  return tief < 2 ? null : sc.sort((a, b) => b.v - a.v);
}
// Was die andere Figur nach diesem Zug mit Gewinn schlagen kann
function mpSchlag(g, m) {
  const zug = x => ({ from: x.from, to: x.to, promotion: x.promotion && 'q' });
  if (!g.move(zug(m))) return null;
  let r = null;
  for (const x of g.moves({ verbose: true })) {
    if (!x.captured || (g.na?.kind && x.captured === 'p')) continue;
    if (g.na) {
      r = x;
      break;
    }
    g.move(zug(x));
    const zurueck = g.moves({ verbose: true }).some(y => y.to === x.to);
    g.undo();
    if (!zurueck || UW_WERT[x.captured] > UW_WERT[x.piece]) {
      r = x;
      break;
    }
  }
  g.undo();
  return r;
}
const mpBeute = m => !!m.captured || m.ate !== undefined;
function mpArt(g, gut, x) {
  if (mpSchlag(g, x) && !mpSchlag(g, gut)) return 'haengt';
  return mpBeute(gut) && !mpBeute(x) ? 'beute' : 'ziel';
}
const mpWeg = m => m.from + ' → ' + m.to;

/* ---------- Allein: wie weit ist es noch? ---------- */
function mpRest(S) {
  const s = S.g.na;
  if (S.id === 'kuchen') return naPar(s.men[0].t, s.men[0].q, [...s.food.keys()]);
  if (!['mauer', 'platz', 'tausch'].includes(s.kind)) return null;
  return rePar({ men: s.men, wall: [...s.wall], food: [...s.food], home: s.home }, S.set.par + 4);
}
// Geht die Springerreise von hier noch auf? null: in dieser Zeit nicht zu sagen
function mpReise(at, frei) {
  let n = 0;
  const wege = (q, L) => naReach('n', q, () => undefined).filter(t => L.has(t));
  const go = (q, L) => {
    if (!L.size) return true;
    if (++n > 4000) return null;
    const N = wege(q, L)
      .map(t => [t, wege(t, L).length])
      .sort((a, b) => a[1] - b[1]);
    for (const [t] of N) {
      const r = new Set(L);
      r.delete(t);
      const x = go(t, r);
      if (x !== false) return x;
    }
    return false;
  };
  return go(at, new Set(frei));
}
const mpFrei = g => g.free.filter(q => !g.na.asked.has(q) && q !== g.na.men[0].q);
// Suchen: alle Verstecke, die zu den bisherigen Antworten passen. null, wenn es zu viele sind
function mpVerstecke(S) {
  const g = S.g,
    s = g.na,
    F = g.free.filter(q => !s.asked.has(q) && !s.men.some(m => m.q === q)),
    H = s.hid.map(m => m.t);
  if (!H.length || F.length ** H.length > 3000) return null;
  const out = [],
    leg = (i, L) => {
      if (i < H.length) {
        for (const q of F) if (!L.some(m => m.q === q)) leg(i + 1, [...L, { q, t: H[i] }]);
        return;
      }
      const all = s.men.concat(L),
        trifft = q =>
          all.filter(m =>
            naReach(m.t, m.q, x => (s.wall.has(x) ? 'x' : all.some(o => o.q === x) ? 'f' : undefined)).includes(q),
          ).length;
      if ([...s.asked].every(([q, n]) => trifft(q) === n)) out.push(L.map(m => m.q));
    };
  leg(0, []);
  return out;
}
const mpGreift = (g, t, q) =>
  naReach(t, q, x => (g.na.wall.has(x) ? 'x' : g.na.men.some(m => m.q === x) ? 'f' : undefined));

/* ---------- Vor dem Zug: was der Trainer über die Stellung weiß ---------- */
function mpVor(S) {
  const k = mpKey();
  if (MP.w?.k === k) return MP.w;
  const s = S.g.na,
    w = { k };
  if (!s?.solo) w.L = mpWerte(S);
  else if (s.kind === 'reise') w.auf = mpReise(s.men[0].q, mpFrei(S.g));
  else if (s.kind === 'suche') w.V = mpVerstecke(S);
  else if (s.kind === 'wache') w.offen = S.g.open().length;
  else if (s.kind !== 'frieden') w.rest = mpRest(S);
  return (MP.w = w);
}

/* ---------- Nach dem Zug ---------- */
// Sagt nicht jedes Mal etwas: Nach einem Satz sind zwei Züge Ruhe. Gezählt wird trotzdem.
function mpUrteil(art, satz) {
  if (!art) return void MP.gut++;
  MP.schwach++;
  if (MP_URSACHE[art]) MP.arten[art] = (MP.arten[art] || 0) + 1;
  mgState(MGS.id).mp = art;
  if (MGS.res || MGS.mine - MP.gesagt < 2) return;
  MP.gesagt = MGS.mine;
  mgCo(satz);
  draw();
}
function mpNach(S, w, m, g0) {
  const s = S.g.na;
  if (!s?.solo) {
    const L = w.L,
      x = L?.find(x => x.m.from === m.from && x.m.to === m.to);
    if (!x || L[0].v - x.v < mpAb()) return mpUrteil('');
    const b = mpWeg(L[0].m);
    return mpUrteil(x.art, T('mp.s.' + x.art, { s: x.hit || '', n: mgChar().n, m: b }));
  }
  if (S.res) return mpUrteil('');
  if (s.kind === 'reise') {
    const jetzt = w.auf && mpReise(s.men[0].q, mpFrei(S.g));
    return mpUrteil(w.auf && jetzt === false ? 'sack' : '', T('mp.s.sack'));
  }
  if (s.kind === 'suche') {
    const V = w.V && !g0.hit ? mpVerstecke(S) : null;
    return mpUrteil(V && V.length === w.V.length ? 'schon' : '', T('mp.s.schon', { s: m }));
  }
  if (s.kind === 'frieden')
    return mpUrteil(S.g.clash().some(x => naKey(x.q) === m) ? 'streit' : '', T('mp.s.streit', { s: m }));
  if (s.kind === 'wache') {
    const neu = w.offen - S.g.open().length,
      b = g0.best;
    return mpUrteil(
      b && b.n - neu > 2 && neu * 2 <= b.n ? 'wenig' : '',
      b && T('mp.s.wenig', { a: neu, s: naKey(b.q), b: b.n }),
    );
  }
  const rest = w.rest == null ? null : mpRest(S);
  mpUrteil(rest != null && rest >= w.rest ? 'umweg' : '', T('mp.s.umweg', { a: w.rest, b: rest }));
}
// Bewachen: Wo hätte die nächste Figur am meisten neue Felder bewacht?
function mpBeste(g) {
  const O = new Set(g.open());
  return g.free
    .filter(q => !g.na.men.some(m => m.q === q))
    .map(q => ({ q, n: new Set([...mpGreift(g, g.na.t, q), q].filter(x => O.has(x))).size }))
    .sort((a, b) => b.n - a.n)[0];
}

/* ---------- Die Frage vor dem Zug ---------- */
const mpMisch = L =>
  L.map(x => [Math.random(), x])
    .sort((a, b) => a[0] - b[0])
    .map(x => x[1]);
// ja: richtige Antwort, nein: falsche, weg: was er sagt, wenn es danebenging
function mpWahl(art, t, ja, nein, weg, sortiert) {
  const wahl = [ja, ...nein].map(String);
  if (sortiert) wahl.sort((a, b) => a - b);
  else wahl.splice(0, wahl.length, ...mpMisch(wahl));
  return { art, t, wahl, gut: wahl.indexOf(String(ja)), was: String(ja), nein: weg, ab: null };
}
function mpStellen(S, w, merk) {
  const g = S.g,
    s = g.na;
  if (!s?.solo) {
    const L = w.L;
    if (!L || L[0].v - (L[1]?.v ?? 0) > 9e4) return null; // Ein Zug, der sofort gewinnt, verrät sich nicht durch eine Frage.
    const b = L[0].m,
      schlecht = L.filter(x => L[0].v - x.v >= mpAb()).slice(0, 12);
    for (const x of schlecht) x.art ||= mpArt(g, b, x.m);
    const x = schlecht.find(x => x.art === merk) || schlecht.find(x => x.art !== 'ziel') || schlecht[0];
    if (!x) return null;
    const schlag = x.art === 'haengt' && mpSchlag(g, x.m);
    return mpWahl(
      x.art,
      T('mp.q.' + x.art, { n: mgChar().n }),
      mpWeg(b),
      [mpWeg(x.m)],
      T('mp.n.' + x.art, { x: mpWeg(x.m), n: mgChar().n, s: schlag?.to || '', m: mpWeg(b) }),
    );
  }
  if (s.kind === 'reise') {
    const F = new Set(mpFrei(g)),
      Z = mpGreift({ na: { wall: s.wall, men: [] } }, 'n', s.men[0].q)
        .filter(q => F.has(q))
        .map(q => [naKey(q), mpGreift({ na: { wall: s.wall, men: [] } }, 'n', q).filter(t => F.has(t)).length])
        .sort((a, b) => a[1] - b[1]);
    if (Z.length < 2 || Z[0][1] === Z[1][1] || F.size < 4) return null;
    return mpWahl(
      'sack',
      T('mp.q.sack'),
      Z[0][0],
      Z.slice(1, 3).map(x => x[0]),
      T('mp.n.sack', { s: Z[0][0], k: Z[0][1] }),
    );
  }
  if (s.kind === 'suche') {
    if (!w.V || s.asked.size < 2) return null;
    const da = new Set(w.V.flat()),
      F = mpMisch(g.free.filter(q => !s.asked.has(q) && !s.men.some(m => m.q === q))),
      nie = F.filter(q => !da.has(q)),
      ja = F.find(q => da.has(q));
    if (ja === undefined || nie.length < 2) return null;
    return mpWahl('schon', T('mp.q.schon'), naKey(ja), nie.slice(0, 2).map(naKey), T('mp.n.schon', { s: naKey(ja) }));
  }
  if (s.kind === 'frieden' || s.kind === 'wache') {
    // Auf den ersten Stufen von „Alles im Blick“ gibt es nur eine Figur. Gefragt wird dann, solange noch ein Feld offen ist.
    if (s.kind === 'wache' ? !s.men.length : s.men.length < 2 || s.men.length >= s.n) return null;
    const zu = new Set(s.men.flatMap(m => mpGreift(g, m.t, m.q))),
      F = mpMisch(g.free.filter(q => !s.men.some(m => m.q === q))),
      frei = F.filter(q => !zu.has(q)),
      voll = F.filter(q => zu.has(q)),
      a = s.kind === 'wache' ? 'wenig' : 'streit';
    if (!frei.length || voll.length < 2) return null;
    return mpWahl(
      a,
      T('mp.q.' + a),
      naKey(frei[0]),
      voll.slice(0, 2).map(naKey),
      T('mp.n.' + a, { s: naKey(frei[0]) }),
    );
  }
  // Wie viele Züge noch? Für Anfänger nur, wenn es nicht mehr weit ist.
  if (w.rest == null || w.rest < 2 || w.rest > (mpAb() > 120 ? 4 : 6)) return null;
  const ab = Math.max(1, w.rest - Math.floor(Math.random() * 3));
  return mpWahl(
    'umweg',
    T('mp.q.umweg'),
    w.rest,
    [ab, ab + 1, ab + 2].filter(n => n !== w.rest),
    T('mp.n.umweg', { k: w.rest }),
    true,
  );
}
/* Läuft bei jedem Zeichnen (moFrage in 73h-modi.js). Gerechnet wird erst, wenn das Bild steht.
   Wartet eine Art Fehler von früher, fragt er beim ersten Mal, wenn sie wieder droht. Sonst frühestens nach dem zweiten eigenen Zug. */
function mpFrage() {
  const S = MGS;
  if (!S.g) return (MO.f = null);
  mpNeu();
  const dran = mgMyTurn() && !(S.id === 'wuerfel' && !S.die),
    k = dran ? mpKey() : '';
  if (MO.f && MO.f.k !== k) MO.f = null;
  // Am elektronischen Brett wird erst der Zug der anderen Figur nachgestellt.
  const stellt = () => moAmBrett() && !!EB.text;
  if (!dran || MO.f || MP.aus === k || stellt()) return;
  clearTimeout(MP.takt);
  MP.takt = setTimeout(() => {
    if (mode !== 'mini' || !mgMyTurn() || mpKey() !== k || MO.f || stellt()) return;
    MP.aus = k;
    const w = mpVor(S),
      merk = mgState(S.id).mp;
    if (MP.fragen >= MP_FRAGEN || S.mine - MP.letzt < MP_PAUSE || sel) return;
    if (!merk && S.mine < 2) return;
    const F = mpStellen(S, w, merk);
    if (!F || (merk && F.art !== merk && S.mine < 2)) return;
    MP.fragen++;
    MP.letzt = S.mine;
    F.k = k;
    F.fertig = ok => {
      if (!ok) return void (mgState(S.id).mp = F.art);
      MP.richtig++;
      if (mgState(S.id).mp === F.art) delete mgState(S.id).mp;
    };
    MO.f = F;
    moMalen();
  }, MP.ruhe);
}

/* ---------- Für die gemeinsame Auswertung ---------- */
function mpBilanz() {
  const c = Object.entries(MP.arten).sort((a, b) => b[1] - a[1])[0]?.[0];
  return { mg: MP.gut, ms: MP.schwach, mf: MP.fragen, mr: MP.richtig, c: MP_URSACHE[c] };
}
// Abgebrochen: Auch diese Züge zählen.
function mpWegDamit() {
  if (MGS.g && !MGS.res && MP.rid === MGS.rid && MP.gut + MP.schwach)
    ixNotiz('mini', !MP.schwach, { id: MGS.id, ...mpBilanz() });
  MP.gut = MP.schwach = 0;
}
{
  const p0 = mgPlay,
    t0 = knTap,
    s0 = mgStart,
    q0 = mgQuit,
    e0 = mgEnd,
    i0 = mgTip;
  mgPlay = function (m) {
    const S = MGS;
    if (S.g.turn() !== 'w') return p0(m);
    mpNeu();
    const w = mpVor(S),
      x = w.L?.find(x => x.m.from === m.from && x.m.to === m.to);
    // Warum der Zug schwächer war, muss vor dem Ziehen feststehen.
    if (x && w.L[0].v - x.v >= mpAb()) {
      x.art = mpArt(S.g, w.L[0].m, m);
      x.hit = mpSchlag(S.g, m)?.to;
    }
    MP.zug = [w, m];
    const r = p0(m);
    if (MP.zug) mpNach(S, ...MP.zug, {});
    MP.zug = null;
    return r;
  };
  knTap = function (k) {
    const S = MGS;
    mpNeu();
    const w = mpVor(S),
      da = S.g.na.men.length,
      n = S.mine,
      b = S.g.na.kind === 'wache' ? mpBeste(S.g) : null,
      r = t0(k);
    if (S.mine > n && !S.res) mpNach(S, w, k, { best: b, hit: S.g.na.kind === 'suche' && S.g.na.men.length > da });
    return r;
  };
  // Der letzte Zug zählt mit, bevor die Bilanz geschrieben wird.
  mgEnd = function () {
    if (MP.rid === MGS.rid && MGS.g) {
      if (MP.zug) {
        const [w, m] = MP.zug,
          x = w.L?.find(x => x.m.from === m.from && x.m.to === m.to);
        MP.zug = null;
        if (x?.art) {
          MP.schwach++;
          if (MP_URSACHE[x.art]) MP.arten[x.art] = (MP.arten[x.art] || 0) + 1;
        } else MP.gut++;
      } else if (MGS.g.na?.kind && KN[MGS.id]?.tap) MP.gut++;
    }
    return e0.apply(this, arguments);
  };
  // Was er zum schwachen Zug gesagt hat, bleibt stehen, bis der nächste eigene Zug kommt.
  mgTip = function (mv) {
    if (mv || MP.rid !== MGS.rid || MP.gesagt !== MGS.mine) return i0(mv);
  };
  mgStart = function () {
    mpWegDamit();
    return s0.apply(this, arguments);
  };
  mgQuit = function () {
    if (mode === 'mini') mpWegDamit();
    return q0.apply(this, arguments);
  };
}
