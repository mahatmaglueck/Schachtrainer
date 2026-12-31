/* ================= Eine Partie zu zweit nachspielen (#253) =================
   Beide spielen eine berühmte oder eine eigene Partie nach, eine Person mit Weiß, die andere mit Schwarz. Ein Pfeil zeigt den nächsten Zug,
   auf dem elektronischen Brett leuchtet er. An den Schlüsselstellen fehlt er: Wer dort am Zug ist, rät einmal. Danach kommt der
   gespielte Zug, und der Trainer erklärt beiden, was er bewirkt.
   Es ist eine Stufe der gemeinsamen Lektion (73b-zuzweitlernen.js) mit einer eigenen „Variante“: Schlüssel meister|Kennung,
   L.l.meister = {white, black, event, date, result, from, moves, keys}. Schlüsselstellen und Erklärungen kommen aus 64-grossmeister.js,
   gesucht wird einmal vor dem Beginn, für beide Farben. So haben beide Geräte dieselben.
   L.raten: Halbzug → geratener Zug, ein Strich heißt nachgesehen. An zwei Geräten gibt der Server den der anderen Person erst heraus,
   wenn der richtige Zug auf dem Brett steht (Pairs.php, guess).
   Ab jeder Stellung können beide selbst weiterspielen und danach in die Partie zurück. Zum Lernstand und zu den Partien zählt nichts davon.
   An einem Gerät bleiben die letzten angefangenen in ot-duo-ms und stehen unter „Spielen“. */
const MS_VOR = 'meister|',
  MS_KEY = 'ot-duo-ms',
  MS_LAGER = 6,
  MS_LINIEN = new Map();
const msIst = k => String(k).startsWith(MS_VOR);
const msLinie = k => MS_LINIEN.get(k);
const msSchluessel = x => MS_VOR + [...x.moves.join()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
function msBau(k, x) {
  if (!MS_LINIEN.has(k)) {
    const g = new Chess(),
      fens = [g.fen()],
      san = x.moves.map(u => {
        const m = mvUci(g, u);
        fens.push(g.fen());
        return m.san;
      });
    MS_LINIEN.set(k, { name: k, uci: x.moves, san, fens, fen: fens, meister: x, stellen: new Map(x.keys), sinn: {} });
  }
  return k;
}
const msLeer = raten => ({ raten: { ...raten }, urteil: {}, sinn: {}, warum: {}, sagt: '' });
const msFarbe = i => (i % 2 ? 'b' : 'w');
// Der Nachname dessen, der damals mit dieser Farbe gespielt hat
const msName = (L, c) => String(L.l.meister[c === 'w' ? 'white' : 'black'] || '?').split(',')[0];

/* ---------- Vorbereiten ---------- */
// p: {white, black, event, date, result, san, from}. Bewertet jede Stellung kurz und sucht für beide Farben die Schlüsselstellen.
async function msVorbereiten(p, da, sagt) {
  const r = gmLesen(p);
  if (r.uci.length < 2 || r.uci.length > 400) throw Error('Länge');
  return (await gmWerten(r, da, sagt)) ? msAus(p, r) : null;
}
function msAus(p, r) {
  const K = new Map();
  for (const side of 'wb') for (const k of gmMoments({ ...r, side })) K.set(k.i, (k.err ? 1 : 0) | (k.slip ? 2 : 0));
  const tx = k => String(p[k] || '');
  return {
    white: tx('white'),
    black: tx('black'),
    event: tx('event'),
    date: tx('date').slice(0, 10),
    result: tx('result'),
    from: tx('from'),
    moves: r.uci,
    keys: msLuft([...K].sort((a, b) => a[0] - b[0])),
  };
}
// Zwischen zwei Schlüsselstellen bleibt Zeit zum Lesen der Erklärung. Liegen beide Farben direkt hintereinander, gewinnt die mit dem Fehler, sonst die erste.
const msLuft = K =>
  K.reduce((L, k) => {
    const z = L.at(-1);
    if (!z || k[0] - z[0] > 1) L.push(k);
    else if (k[1] && !z[1]) L[L.length - 1] = k;
    return L;
  }, []);
/* Von der Partie, die man gerade allein nachspielt (73d-gegner.js), solange noch kein Zug gespielt ist. Danach geht es wie überall um
   die Stellung auf dem Brett. */
function msAusGm(ganz) {
  const r = GMR;
  if (!r || r.quiz || r.study || r.state !== 'intro' || r.uci.length < 2 || r.uci.length > 400) return null;
  return ganz
    ? msAus({ ...r.d, from: r.d.plain === 'PGN Mentor' ? 'pgnmentor' : r.d.plain ? '' : 'lichess' }, r)
    : true;
}

/* ---------- Auf der Startseite (zzSeite) ---------- */
const msFelder = () =>
  `<p class="ngl">${esc(T('dzf.which'))}</p>${dzKnoepfe('msq', [['alt', T('dzf.master')], ...(window.__SERVER ? [['mine', T('dzf.mine')]] : [])], '').replace(/ aria-pressed="false"/g, '')}<div id="msP"></div>`;
const msFakten = (x, n) =>
  [x.event, gmWhen(x.date), String(x.result || '').replace(/1\/2/g, '½'), T('dzf.moves', { n: Math.ceil(n / 2) })]
    .filter(Boolean)
    .join(' · ');
function msMalen(w) {
  const M = w.ms;
  $('msP').innerHTML = M
    ? `<ul class="dzListe"><li><div class="klWas"><b>${esc(dzfTitel(M.p))}</b><small>${esc(msFakten(M.p, M.p.san.length))}</small></div></li></ul><p class="hint" role="status">${esc(M.x ? T('ms.stellen', { n: M.x.keys.length }) : T('gm.prep', { p: M.pct }))}</p>`
    : '';
}
function msWaehlen(quelle, w, malen, offen) {
  ({ alt: dzfMeister, mine: dzfMeine })[quelle](async (s, p) => {
    s.__close?.();
    // Die Weltmeisterpartien haben ihre Quelle, die berühmten sind gemeinfrei.
    const M = (w.ms = { p: { ...p, from: quelle === 'alt' && p.event ? 'pgnmentor' : '' }, pct: 0 });
    malen();
    try {
      M.x = await msVorbereiten(
        M.p,
        () => w.ms === M && offen(),
        n => {
          M.pct = n;
          msMalen(w);
        },
      );
    } catch (e) {
      stErr(e);
      if (w.ms !== M) return;
      w.ms = null;
      hjToast(T('dzf.bad'), '');
    }
    if (offen()) malen();
  });
}
const msZ = x => Math.ceil(x.moves.length / 2);
function msStart(n, ich, x, mehr) {
  zlStart(n, ich, { k: msBau(msSchluessel(x), x), z: msZ(x), st: 'master', ...mehr });
}

/* ---------- Unterbrechen und fortsetzen, an einem Gerät ---------- */
function msAlle() {
  try {
    const L = JSON.parse(ls.get(MS_KEY, '[]'));
    return L.filter(s => typeof s.n === 'string' && s.m > 0 && s.m <= s.x.moves.length && Array.isArray(s.x.keys));
  } catch (e) {
    return [];
  }
}
const msStand = () => ({ n: ZZ.n, ich: ZZ.ich, x: ZZ.lern.l.meister, m: zzZahl(), raten: ZZ.lern.raten });
function msMerken(L) {
  if (ZZ.fern || !zzZahl()) return;
  const s = msStand(),
    rest = msAlle().filter(o => o.n !== s.n || msSchluessel(o.x) !== L.k);
  ls.set(MS_KEY, JSON.stringify((L.fertig ? rest : [s, ...rest]).slice(0, MS_LAGER)));
}
const msWeiter = s => msStart(s.n, s.ich, s.x, { m: s.m, raten: s.raten });
const msKacheln = () =>
  msAlle().map((s, i) => ({
    id: 'duo-ms-' + i,
    art: { fen: tdFen('', s.x.moves.slice(0, s.m)), flip: s.ich === 'b', last: s.x.moves[s.m - 1] },
    t: s.n,
    r: T('gm.play') + ' · ' + dzfTitel(s.x),
    k: T('zz.kurz'),
    hot: false,
    go: () => msWeiter(s),
  }));

/* ---------- Am Brett ---------- */
// Eine Schlüsselstelle, an der noch niemand geraten hat
const msOffen = (L, i = zzZahl()) => !!L?.l.meister && i < L.halb && L.l.stellen.has(i) && L.raten[i] === undefined;
const msGleich = (L, i) => L.raten[i]?.slice(0, 4) === L.l.uci[i].slice(0, 4);
// Geraten wird einmal. Sagt, ob der Zug ein anderer war als damals.
function msRaet(L, i, u) {
  L.raten[i] = u;
  if (msGleich(L, i)) return false;
  msNein(L, i);
  return true;
}
function msNein(L, i) {
  L.pfeil = zlPfeil(L);
  L.wort = T('ms.nein', { n: msName(L, msFarbe(i)), m: zlSan(L.l.uci[i]) });
  VW.k = null;
  msMerken(L);
  zlAb();
}
// Nachsehen statt raten
function msZeigen() {
  const L = ZZ.lern,
    i = zzZahl();
  if (!msOffen(L, i) || !zzDarf()) return;
  L.raten[i] = '-';
  VW.k = null;
  L.pfeil = zlPfeil(L);
  zlZeigen();
  msMerken(L);
  zlNotiz();
  draw();
}
// Nach jedem Zug und beim Hineingehen, für beide gleich
function msNach(L) {
  const n = zzZahl();
  if (!L.fertig) L.pfeil = zlPfeil(L);
  L.wort = L.sagt = n || msOffen(L) ? msWort(L) : L.start;
  if (n && L.l.stellen.has(n - 1)) msErklaere(L, n - 1);
  // Die Erklärung zur nächsten Schlüsselstelle entsteht schon, während jemand überlegt.
  if (msOffen(L)) msRechne(L.l, n).catch(stErr);
  msMerken(L);
}
function msWort(L) {
  const n = zzZahl(),
    war = msSagt(L, n);
  if (L.fertig) return [war, msEnde(L)].filter(Boolean).join(' ');
  if (!msOffen(L, n)) return war;
  const o = { n: msName(L, msFarbe(n)), p: ZZ.n, a: [...L.l.stellen.keys()].indexOf(n) + 1, b: L.l.stellen.size };
  return [war, T(ZZ.fern && !zfDran() ? 'ms.wartet' : 'ms.frage', o)].filter(Boolean).join(' ');
}
// Was es nach n Zügen über den letzten zu sagen gibt: was geraten war, was gespielt wurde und wozu
function msSagt(L, n) {
  const i = n - 1,
    c = msFarbe(i),
    u = L.raten[i];
  if (!L.l.stellen.has(i)) return '';
  const o = { n: msName(L, c), m: sanNum(L.l.fens[i], [L.l.san[i]]), p: zzName(c) },
    U = L.urteil[i],
    // Am eigenen Gerät heißt es „dein Zug“, sonst steht der Name da.
    du = ZZ.fern && c === ZZ.ich;
  let kopf = T('gm.other', o);
  if (u && u !== '-') {
    if (msGleich(L, i)) kopf = T(du ? 'gm.same' : 'ms.same', o);
    else {
      o.a = U?.a || sanNum(L.l.fens[i], [mvUci(new Chess(L.l.fens[i]), u)?.san || '?']);
      const k = U?.k || 'other';
      if (!du) kopf = T('ms.' + k, o);
      else if (k !== 'other') kopf = T('gm.' + k, o);
    }
  }
  return [kopf, U?.reply, L.sinn[i]].filter(Boolean).join(' ');
}
function msRechne(l, i) {
  return (l.sinn[i] ||= (async () => {
    const ev = [],
      f = l.stellen.get(i);
    ev[i + 1] = await evalPos(l.fens[i + 1], 300);
    return gmExplain(
      {
        d: { ...l.meister, plain: true },
        side: msFarbe(i),
        fens: l.fens,
        uci: l.uci,
        san: l.san,
        ev,
        zwei: true,
      },
      { i, err: !!(f & 1), slip: !!(f & 2) },
    );
  })());
}
async function msErklaere(L, i) {
  if (L.sinn[i] !== undefined) return;
  const u = L.raten[i];
  try {
    const x = await msRechne(L.l, i);
    if (u && u !== '-' && !msGleich(L, i)) L.urteil[i] = await gmUrteil(L.l.fens[i], msFarbe(i), x.best, u);
    L.sinn[i] = x.out.join(' ');
    L.warum[i] = x.why;
  } catch (e) {
    stErr(e);
    return;
  }
  // Steht inzwischen etwas anderes da, bleibt es stehen. Nachlesen lässt sich alles beim Zurückblättern.
  if (ZZ.lern !== L || zzZahl() !== i + 1 || L.wort !== L.sagt) return;
  L.wort = L.sagt = msWort(L);
  draw();
}
function msEnde(L) {
  const wie = c => {
      const K = [...L.l.stellen.keys()].filter(i => msFarbe(i) === c);
      return { x: K.filter(i => msGleich(L, i)).length, m: K.length };
    },
    a = wie(ZZ.ich),
    b = wie(zzAnders(ZZ.ich)),
    seen = Object.values(L.warum);
  return [
    T('ms.ende'),
    a.m + b.m ? T('ms.wie', { a: zzName(ZZ.ich), x: a.x, m: a.m, b: ZZ.n, y: b.x, k: b.m }) : '',
    seen.length ? T('gm.rule') + ': ' + gmRule({ seen }) + '.' : '',
  ]
    .filter(Boolean)
    .join(' ');
}
// Welche Partie es ist und woher sie kommt, am Anfang und am Ende
const msQuelle = x =>
  `<p class="hint">${esc([msFakten(x, x.moves.length), x.from === 'lichess' ? T('gm.source') : x.from && T('gp.source', { n: 'PGN Mentor' })].filter(Boolean).join(' · '))}</p>`;
/* An zwei Geräten: Was am gemeinsamen Brett geraten wurde, meldet das andere Gerät. Was die andere Person geraten hat, kommt mit ihrem Zug. */
function msGemeldet(d) {
  const L = ZZ.lern,
    i = zzZahl();
  if (!L?.l.meister || !d.guess) return false;
  const neu = msOffen(L, i) && d.moves.length === i && d.guess[0][i];
  Object.assign(L.raten, d.guess[0], d.guess[1]);
  if (!neu || msGleich(L, i)) return false;
  msNein(L, i);
  return true;
}

/* ---------- Ab hier selbst spielen ---------- */
// Die Stellung, die gerade zu sehen ist, auch beim Zurückblättern
function msHier() {
  const n = vwCur(),
    fen = n && !ZZ.fern?.offen && ggFen(ZZ.lern.l.fens[n]);
  return fen && ggSpielbar(fen) ? { n, fen } : null;
}
function msFrei() {
  const { n, fen } = msHier();
  if (ZZ.fern) return zfWeiter('free', false, { at: n });
  const s = msStand();
  zzStellung(ZZ.n, ZZ.ich, fen);
  // Zurück am Brett führt wieder in die Partie.
  ZZ.heim = () => msWeiter(s);
  spSync();
}
function msBand(L) {
  const F = ZZ.fern,
    zu = L.fertig && !(F && F.offen);
  return [
    msOffen(L) && zzDarf() && { k: 'zeig', ic: 'eye', t: T('gm.show'), f: msZeigen },
    ...(F ? gbTaten() : []),
    msHier() && { k: 'hier', ic: 'swords', t: T('ms.hier'), f: msFrei },
    (zu || !F) && { k: 'nochmal', ic: 'neustart', t: stT(['Nochmal', 'Again']), f: () => zlNochmal('master') },
    F && zfTatEnde(),
    zu && !gbFragt() && { k: 'tausch', gold: true, t: T('zw.tausch'), f: () => zlNochmal('master', true) },
  ];
}
