/* ================= Warum ein Fehler passiert ist =================
   Zu jedem eigenen Fehler merkt sich die App die Umstände und bildet daraus höchstens eine Vermutung. Gesagt wird nur, was Brett und
   Uhr hergeben: Ohne Uhr bleiben die Zeiten leer, und passen mehrere Ursachen, bleibt es bei „Offen“. Was der Spieler selbst wählt,
   zählt mehr. Seine Wahl steht in P.res.why = {Halbzug: Ursache}, alles zusammen in summary.why = {v:1, e:[…]}. Ein Eintrag ist
   {p Halbzug, k Einstufung, c Vermutung, s selbst gewählt, t Bedenkzeit, r Restzeit, ph Spielphase, dazu die Merkmale aus dem Index (58d-index.js), x scharf, n so viele eigene Züge
   nach dem letzten groben Fehler, by Figur, die ihn bestraft, f von weit her, b rückwärts}. Nur der Spieler selbst sieht das. */
const UW = ['rush', 'miss', 'calc', 'plan', 'wert', 'nach', 'zeit'],
  UW_WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const uwName = e => (e.lob ? T('lb.' + e.lob) : T('uw.' + (e.s || e.c)) + (e.s || e.c === 'offen' ? '' : '?'));

/* v: {fens, uci, an, my, clocks, tc}, i: Halbzug, vor: Züge seit dem letzten groben Fehler */
function uwUmstand(v, i, vor) {
  const g = new Chess(v.fens[i]),
    h = new Chess(v.fens[i + 1]),
    nach = v.an[i + 1],
    m = mvUci(new Chess(v.fens[i]), v.uci[i]),
    dann = new Chess(v.fens[i + 1]),
    r = nach?.best && mvUci(dann, nach.best),
    [basis, plus] = String(v.tc || '')
      .split('+')
      .map(Number),
    uhr = basis > 0 && Number.isFinite(v.clocks?.[i]),
    rest = uhr ? (i > 1 ? v.clocks[i - 2] : basis) : null,
    e = {
      ph: i < 20 ? 'o' : (v.fens[i].split(' ')[0].match(/[qrbn]/gi) || []).length <= 6 ? 'e' : 'm',
      x: 0,
      ...ixMerkmale(v.fens[i], v.my),
      ...ixNamen(v, i),
    },
    // Nur zum Vermuten, nicht zum Speichern
    w = { m, basis, plus: plus || 0 };
  if (Number.isFinite(rest)) {
    e.r = Math.round(rest);
    e.t = Math.max(0, Math.round(rest + w.plus - v.clocks[i]));
  }
  if (vor) e.n = vor;
  const droht = g.in_check() ? null : wegDroht(g, v.my);
  if (!droht || droht.mate || droht.sq.length || openMate(g) || wegTake(g) >= 2) e.x = 1;
  w.zurueck = !!m?.captured && i > 0 && v.uci[i - 1].slice(2, 4) === m.to;
  w.zwang = !!m && !w.zurueck && (!!m.captured || h.in_check());
  // Ein Schach ist immer eine Folge, die man zu Ende rechnen muss.
  w.scharf = e.x || h.in_check();
  if (r) {
    const weit = Math.max(
        Math.abs(r.to.charCodeAt(0) - r.from.charCodeAt(0)),
        Math.abs(Number(r.to[1]) - Number(r.from[1])),
      ),
      hin = (Number(r.to[1]) - Number(r.from[1])) * (r.color === 'w' ? 1 : -1);
    e.by = r.piece;
    if ('rbq'.includes(r.piece) && weit >= 4) e.f = 1;
    if (!'pk'.includes(r.piece) && hin < 0) e.b = 1;
    // Ein Tausch ohne Not: Die eigene Figur schlägt eine andere und wird zurückgeschlagen.
    w.tausch =
      !!m?.captured &&
      m.captured !== 'p' &&
      !w.zurueck &&
      r.to === m.to &&
      Math.abs(UW_WERT[m.piece] - UW_WERT[m.captured]) <= 4;
    w.matt = dann.in_checkmate();
    w.sofort = !w.tausch && (w.matt || (!!r.captured && openSee(h, r.to) >= 2));
    w.opfer = w.sofort && r.to === m?.to;
    const lauf = wegLauf(v.fens[i + 1], nach.pv?.[0] === nach.best ? nach.pv : [nach.best]),
      z = w.matt || w.sofort ? 1 : w.tausch ? 0 : ixTiefe(lauf);
    if (z) e.z = z;
    const ws = ixVerlust(lauf, v.my);
    if (ws) e.ws = ws;
    if (!w.sofort) w.tief = lauf.mate || lauf.net >= 2;
  }
  return { e, w };
}
/* Eine Ursache oder „offen“. Zeitnot und ein Fehler gleich nach dem letzten erklären alles Weitere. Bei den übrigen zählt nur, was
   allein übrig bleibt. art: Einstufung des Zuges */
function uwVermutung({ e, w }, art) {
  const schnitt = (w.basis + 40 * w.plus) / 40;
  if (e.r != null && e.r < Math.min(120, w.basis * 0.1)) return 'zeit';
  if (e.n) return 'nach';
  const hastig = e.t != null && !w.zurueck && e.t <= Math.min(10, Math.max(1, schnitt / 3));
  if (art === 'mmate') return hastig ? 'rush' : 'offen';
  const L = [
    hastig && w.sofort && 'rush',
    w.sofort && !(w.opfer && w.scharf) && (e.f || e.b) && 'miss',
    w.zwang && w.scharf && !w.tausch && (w.tief || w.opfer) && (e.t == null || e.t >= schnitt) && 'calc',
    w.tausch && 'wert',
    !!w.m && !!e.by && !e.x && !w.zwang && !w.zurueck && !w.sofort && !w.tief && 'plan',
  ].filter(Boolean);
  return L.length === 1 ? L[0] : 'offen';
}
/* art(i): 'mist', 'blun', 'mmate' oder etwas anderes. Eröffnungszüge sind kein Fehler dieser Art. */
function uwListe(v, art, wahl = {}) {
  const out = [];
  let letzter = -9;
  for (let i = 0; i < v.uci.length; i++) {
    if (v.fens[i].split(' ')[1] !== v.my || !v.an[i] || !v.an[i + 1]) continue;
    const k = art(i);
    if (!['mist', 'blun', 'mmate'].includes(k)) continue;
    const u = uwUmstand(v, i, i - letzter <= 4 ? (i - letzter) / 2 : 0);
    out.push({ p: i, k, c: uwVermutung(u, k), ...(UW.includes(wahl[i]) ? { s: wahl[i] } : {}), ...u.e });
    if (k !== 'mist') letzter = i;
  }
  return out;
}
// Die Partie auf dem Analysebrett. Gerechnet wird nur neu, wenn sich etwas geändert hat.
let uwAlt = null;
function uwPartie() {
  if (!GV.loaded || !GV.myKnown || GV.cls.length < GV.uci.length) return [];
  const wahl = JSON.stringify(P.res?.why || {});
  if (uwAlt?.cls !== GV.cls || uwAlt.wahl !== wahl || uwAlt.my !== GV.my)
    uwAlt = {
      cls: GV.cls,
      my: GV.my,
      wahl,
      L: uwListe(
        { fens: GV.fens, uci: GV.uci, an: GV.an, my: GV.my, clocks: GV.clockData, tc: GV.headers?.TimeControl },
        i => (GV.cls[i]?.unsure ? '' : kind(i)),
        P.res?.why,
      ),
    };
  return uwAlt.L;
}
const uwZug = i => uwPartie().find(e => e.p === i);
/* Eine gespeicherte Auswertung ohne Brett: für ältere Partien und für alles, was nebenher geprüft wurde. */
// Einstufung eines eigenen Zuges in einer gespeicherten Auswertung
const uwStufe = (an, my) => i => {
  const a = an[i],
    b = an[i + 1];
  if (a.src === 'keine' || b.src === 'keine') return '';
  if (isMateFor(a, my) && !isMateFor(b, my) && b.mate !== 0) return 'mmate';
  const d = pov(a, my) - pov(b, my);
  return d >= 0.3 ? 'blun' : d >= 0.2 ? 'mist' : '';
};
function uwAus(pgn, an, my, wahl) {
  const p = parseGamePgn(pgn);
  if (typeof p === 'string' || an?.length !== p.fens.length) return null;
  return uwListe(
    { fens: p.fens, uci: p.uci, an, my, clocks: lpReadClocks(pgn), tc: p.headers.TimeControl },
    uwStufe(an, my),
    wahl,
  );
}

/* ---- Am Analysebrett ---- */
// In der Zugliste und hinter dem Zug unter dem Brett
const uwHtml = e => (e ? `<small class="uw">${esc(uwName(e))}</small>` : '');
// „2 × Übersehen, 1 × Zu schnell“, das Häufigste zuerst
function uwSumme(L = uwPartie()) {
  const n = {};
  for (const e of L) n[e.s || e.c] = (n[e.s || e.c] || 0) + 1;
  return Object.entries(n)
    .sort((a, b) => (a[0] === 'offen') - (b[0] === 'offen') || b[1] - a[1])
    .map(([k, z]) => z + ' × ' + T('uw.' + k))
    .join(', ');
}
/* Das Schlagwort auf dem Brett steht neben dem Zeichen und nur dort, wo es keine Figur verdeckt. feld: Zielfeld, breit: Felder, die
   der Text braucht. Ergibt die Seite oder null. Unter dem Brett steht es immer. */
function uwPlatz(fen, feld, breit, dreh) {
  const g = new Chess(fen),
    x = feld.charCodeAt(0) - 97,
    y = Number(feld[1]);
  for (const seite of [1, -1]) {
    const dx = seite * (dreh ? -1 : 1);
    let frei = true;
    for (let i = 1; i <= breit; i++) {
      const s = String.fromCharCode(97 + x + dx * i) + y;
      if (!/^[a-h][1-8]$/.test(s) || g.get(s)) frei = false;
    }
    if (frei) return seite > 0 ? 'rechts' : 'links';
  }
  return null;
}
function uwBrett(e, fen, feld, dreh) {
  if (!e) return '';
  const t = uwName(e),
    s = uwPlatz(fen, feld, Math.ceil(t.length * 0.14 + 0.1), dreh);
  return s ? `<span class="uwFeld ${s}" aria-hidden="true">${esc(t)}</span>` : '';
}
// Neben der Einstufung über dem Text. Ein Tipp öffnet die Auswahl darunter, das Brett bleibt stehen.
const UWB = { auf: null };
function uwKopf(k) {
  lbKopf(k);
  const alt = $('uwKopf'),
    e = k == null || Z.st !== 'view' ? null : uwZug(k);
  if (!e) {
    alt?.remove();
    $('uwWahl')?.remove();
    UWB.auf = null;
    return;
  }
  if (UWB.auf !== k) UWB.auf = null;
  const b = alt || document.createElement('button');
  b.type = 'button';
  b.id = 'uwKopf';
  b.className = 'chip';
  b.textContent = uwName(e);
  b.setAttribute('aria-expanded', String(UWB.auf === k));
  b.setAttribute('aria-label', T('uw.aendern', { w: uwName(e) }));
  b.onclick = ev => {
    ev.stopPropagation();
    UWB.auf = UWB.auf === k ? null : k;
    uwKopf(k);
    if (UWB.auf === k) $('uwWahl').querySelector('.on,button').focus({ preventScroll: true });
  };
  if (!alt) $('zlabel').after(b);
  $('uwWahl')?.remove();
  if (UWB.auf !== k) return;
  const w = document.createElement('div');
  w.id = 'uwWahl';
  w.setAttribute('role', 'group');
  w.setAttribute('aria-label', T('uw.frage'));
  w.innerHTML = UW.map(
    c =>
      `<button type="button" class="chip${e.s === c ? ' on' : ''}" data-uw="${c}" aria-pressed="${e.s === c}">${esc(T('uw.' + c))}</button>`,
  ).join('');
  w.onclick = ev => {
    ev.stopPropagation();
    const c = ev.target.closest('[data-uw]')?.dataset.uw;
    if (!c) return;
    uwSetze(k, e.s === c ? null : c);
    UWB.auf = null;
    renderZen();
    $('uwKopf')?.focus({ preventScroll: true });
  };
  document.querySelector('#zen .zhead').after(w);
}
// Dieselbe Ursache noch einmal getippt nimmt die eigene Wahl zurück.
function uwSetze(k, c) {
  const why = { ...P.res.why };
  if (c) why[k] = c;
  else delete why[k];
  P.res.why = why;
  savePRes();
}

/* ---- Muster über mehrere Partien ----
   Ein Thema wird es erst, wenn dieselbe Ursache in mindestens drei der letzten fünf Partien vorkommt. Immer nur eines. Kommt es
   fünf Partien lang nicht mehr vor, sagt der Trainer auch das. L: je Partie die Einträge, neueste zuerst */
const UW_FENSTER = 5,
  UW_AB = 3;
function uwMuster(L) {
  const zahl = (c, ab) => L.slice(ab, ab + UW_FENSTER).filter(p => p.some(e => (e.s || e.c) === c)).length,
    jetzt = UW.map(c => ({ c, n: zahl(c, 0) }))
      .filter(x => x.n >= UW_AB)
      .sort((a, b) => b.n - a.n)[0];
  if (L.length < UW_FENSTER) return null;
  if (jetzt) {
    const by = {};
    for (const p of L.slice(0, UW_FENSTER))
      for (const e of p) if (jetzt.c === 'miss' && (e.s || e.c) === 'miss' && e.by) by[e.by] = (by[e.by] || 0) + 1;
    const [fig, n] = Object.entries(by).sort((a, b) => b[1] - a[1])[0] || [];
    return { ...jetzt, art: 'da', ...(n >= 2 ? { fig } : {}) };
  }
  if (L.length < 2 * UW_FENSTER) return null;
  // Weg ist es nur, wenn es direkt davor noch ein Thema war.
  const weg = UW.filter(c => !zahl(c, 0) && zahl(c, UW_FENSTER) >= UW_AB)[0];
  return weg ? { c: weg, n: 0, art: 'weg' } : null;
}
const uwPartien = () =>
  (TV.data?.games || [])
    .filter(g => g.played_at && g.summary?.why?.v === 1)
    .sort((a, b) => b.played_at - a.played_at)
    .map(g => g.summary.why.e);
function uwProfil() {
  const m = uwMuster(uwPartien()),
    fort = lbProfil();
  // Ein Fortschritt mit Gegenstück sagt mehr als „passiert dir nicht mehr“.
  if (!m || (fort && m.art === 'weg')) return fort;
  if (m.art === 'weg') return `<p class="tvPartNote" id="uwThema">${esc(T('uw.weg', { w: T('uw.' + m.c) }))}</p>`;
  return (
    `<p class="tvPartNote" id="uwThema"><b>${esc(T('uw.' + m.c))}</b> · ${esc(T('uw.thema', { n: m.n, m: UW_FENSTER }))}` +
    (m.fig ? ' ' + esc(T('uw.fig.' + m.fig)) : '') +
    '</p>' +
    fort
  );
}
