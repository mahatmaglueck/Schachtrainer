/* ================= Warum ein starker Zug stark war =================
   Idee von René, #275: das Gegenstück zu den Ursachen bei Fehlern (58b-ursache.js). Jeder starke Zug (21d-starkezuege.js) bekommt
   höchstens ein Schlagwort, und nur, wenn Brett und Uhr es hergeben. Sonst bleibt es beim Zeichen.
   zeit   Nervenstark       stark gezogen trotz knapper Zeit, nur mit Uhrdaten
   nach   Cool geblieben    stark geantwortet kurz nach einem eigenen groben Fehler
   calc   Durchgerechnet    der Gewinn zeigt sich erst mit dem dritten eigenen Zug oder später
   miss   Scharfer Blick    versteckte Taktik, die sich früher auszahlt
   rush   Aufgepasst        eine Drohung erkannt und abgewehrt
   wert   Gut eingeschätzt  Opfer oder Tausch, dessen Lohn nicht in Material zu zählen ist
   plan   Guter Plan        ruhiger Zug ohne Drohung und Taktik */
const LB = ['rush', 'miss', 'calc', 'plan', 'wert', 'nach', 'zeit'];
// Wie viel gerade droht: 99 für ein Matt, sonst der Wert der Figur, die am meisten verliert
function lbGefahr(g, my) {
  const d = wegDroht(g, my),
    t = thinkTurn(g, my === 'w' ? 'b' : 'w');
  return d.mate ? 99 : t ? Math.max(0, ...d.sq.map(s => openSee(t, s))) : 0;
}
/* v: {fens, uci, an, my, clocks, tc}, i: Halbzug, vor: eigene Züge seit dem letzten groben Fehler, 0 = lange her */
function lbWort(v, i, vor) {
  const fen = v.fens[i],
    g = new Chess(fen),
    h = new Chess(v.fens[i + 1]),
    m = mvUci(new Chess(fen), v.uci[i]),
    basis = Number(String(v.tc || '').split('+')[0]),
    rest = basis > 0 && Number.isFinite(v.clocks?.[i]) ? (i > 1 ? v.clocks[i - 2] : basis) : null;
  if (!m) return '';
  if (Number.isFinite(rest) && rest < Math.min(120, basis * 0.1)) return 'zeit';
  if (vor) return 'nach';
  const z = ixTiefe(lbLauf(v, i));
  if (z) return z >= 3 ? 'calc' : 'miss';
  if (g.in_check()) return '';
  const vorher = lbGefahr(g, v.my);
  if (vorher) return !h.in_check() && lbGefahr(h, v.my) < vorher ? 'rush' : '';
  // Eine zu kurze Zugfolge verrät nicht, ob sich das Opfer in Material auszahlt.
  if (szOpfer(g, m) || (m.captured && m.captured !== 'p')) return v.an[i].pv?.length >= 5 ? 'wert' : '';
  return m.captured || h.in_check() ? '' : 'plan';
}
/* Alle starken Züge einer Partie mit Schlagwort: [{p Halbzug, c Schlagwort oder leer, a Antwort des Spielers}]. stark: Halbzüge,
   grob(i): war der eigene Zug ein grober Fehler?, antwort: P.res.lob */
function lbListe(v, stark, grob, antwort = {}) {
  const out = [];
  let letzter = -9;
  for (let i = 0; i < v.uci.length; i++) {
    if (v.fens[i].split(' ')[1] !== v.my) continue;
    if (stark.includes(i)) {
      const a = LB_ANTWORT.includes(antwort?.[i]) ? antwort[i] : '';
      let c = lbWort(v, i, i - letzter <= 4 ? (i - letzter) / 2 : 0);
      // Bei einer Taktik weiß der Spieler besser, wie weit er gesehen hat.
      if (a === 'anfang' && c === 'calc') c = 'miss';
      if (a === 'ja' && c === 'miss' && lbLauf(v, i).mate) c = 'calc';
      out.push({ p: i, c, ...(a ? { a } : {}) });
    }
    if (grob(i)) letzter = i;
  }
  return out;
}
const LB_ANTWORT = ['ja', 'anfang', 'bauch'],
  lbLauf = (v, i) => wegLauf(v.fens[i], v.an[i].pv?.[0] === v.uci[i] ? v.an[i].pv : [v.uci[i]]);
/* Was der Trainer zu einem starken Zug zeigt: die Folge bis zum Gewinn. Ein ruhiger Zug gewinnt nichts, dort sind es die nächsten zwei
   eigenen Züge danach. Leer, wenn die Rechnung dafür zu kurz ist. */
const LB_RUHIG = 5;
function lbFolge(k) {
  const L = lbLauf(GV, k),
    pv = GV.an[k].pv?.[0] === GV.uci[k] ? GV.an[k].pv : [];
  if (L.n > 1) return pv;
  return pv.length > 2 ? Object.assign(pv.slice(0, LB_RUHIG), { ganz: true }) : [];
}
// Die Partie auf dem Analysebrett. Gerechnet wird nur neu, wenn sich etwas geändert hat.
let lbAlt = null;
function lbPartie() {
  if (!GV.loaded || !GV.myKnown || GV.cls.length < GV.uci.length) return [];
  const wahl = JSON.stringify(P.res?.lob || {});
  if (lbAlt?.cls !== GV.cls || lbAlt.wahl !== wahl || lbAlt.my !== GV.my)
    lbAlt = {
      cls: GV.cls,
      my: GV.my,
      wahl,
      art: {},
      L: lbListe(
        { fens: GV.fens, uci: GV.uci, an: GV.an, my: GV.my, clocks: GV.clockData, tc: GV.headers?.TimeControl },
        Object.keys(szAlle()).map(Number),
        i => ['blun', 'mmate'].includes(kind(i)) && !GV.cls[i].unsure,
        P.res?.lob,
      ),
    };
  return lbAlt.L;
}
/* Was zum Zug gehört, für Brett, Zugliste und Nachbesprechung: die Ursache eines Fehlers oder das Schlagwort eines starken Zuges */
function lbZug(k) {
  const e = szStark(k) && lbPartie().find(x => x.p === k);
  return e?.c ? { lob: e.c } : undefined;
}
const mkZug = k => uwZug(k) || lbZug(k);
// Eine gespeicherte Auswertung ohne Brett (58d-index.js). Nur wo verglichen wurde, sagt die Zahl der starken Züge etwas aus.
function lbAus(p, an, my, grob, antwort) {
  if (!an[0]?.zw) return null;
  const v = { fens: p.fens, uci: p.uci, an, my, clocks: p.clocks, tc: p.headers.TimeControl },
    op = detectOpening(p.fens[0], p.uci, p.headers);
  return lbSpeichern(
    lbListe(
      v,
      szListe(v, i => an[i].best === p.uci[i], op?.len)
        .filter(x => x.k !== op?.dev)
        .map(x => x.k),
      grob,
      antwort,
    ),
  );
}
const lbSpeichern = L => L.filter(e => e.c);
// „2 × Durchgerechnet, 1 × Cool geblieben“, das Häufigste zuerst
function lbSumme(L = lbPartie()) {
  const n = {};
  for (const e of L) if (e.c) n[e.c] = (n[e.c] || 0) + 1;
  return Object.entries(n)
    .sort((a, b) => b[1] - a[1])
    .map(([w, z]) => z + ' × ' + T('lb.' + w))
    .join(', ');
}
// Am Ende der Partie zuerst das Gute, darunter, woran noch gearbeitet wird
const lbEnde = () =>
  [
    [lbSumme(), 'lb.summe'],
    [uwSumme(), 'lb.arbeit'],
  ]
    .filter(([l]) => l)
    .map(([l, k]) => `<span class="lbZeile">${esc(T(k, { l }))}</span>`)
    .join('');
// Neben der Einstufung über dem Text. Anders als eine Ursache ist es keine Vermutung und lässt sich nicht ändern.
function lbKopf(k) {
  const e = k == null || Z.st !== 'view' ? null : lbZug(k),
    b = $('lbKopf');
  if (!e) return b?.remove();
  const s = b || document.createElement('span');
  s.id = 'lbKopf';
  s.textContent = uwName(e);
  if (!b) $('zlabel').after(s);
}

/* ---- Die Frage beim stärksten Zug ----
   Höchstens eine je Partie, an derselben Stelle wie nach einem Patzer (21c-rueckfrage.js). Lob soll keine Prüfung sein: Weiterklicken
   überspringt, und das Schlagwort bleibt. Gefragt wird nur nach etwas, das auf dem Brett sicher zu sehen ist. P.res.lob = {Halbzug: Antwort} */
function lbFrage(k) {
  lbPartie();
  return (lbAlt.art[k] ??= lbFrageArt(k));
}
function lbFrageArt(k) {
  const L = lbLauf(GV, k),
    e = lbPartie().find(x => x.p === k),
    g = new Chess(GV.fens[k]),
    m = mvUci(new Chess(GV.fens[k]), GV.uci[k]);
  // Ohne Zugfolge könnte der Trainer nach der Antwort nichts zeigen.
  if (!e || !m || !lbFolge(k).length) return '';
  if (L.mate) return 'lob.matt';
  if (szOpfer(g, m)) return 'lob.opfer';
  const d = L.net >= 2 && rfDoppel(L);
  if (d) return 'lob.' + d;
  return e.c === 'rush' ? 'lob.droht' : e.c === 'plan' ? 'lob.plan' : '';
}
const lbOffen = k =>
  szStark(k) &&
  SZ.erst === k &&
  !GV.cls[k].unsure &&
  !P.res?.lob?.[k] &&
  !P.res?.frag?.includes(k) &&
  rfFrisch() &&
  momente().includes(k) &&
  !!lbFrage(k);
function lbAntwort(k, a) {
  P.res.lob = { ...P.res.lob, [k]: a };
  savePRes();
  return 'lob.' + a;
}
// Wer nur den Anfang gesehen oder nach Gefühl gezogen hat, sieht danach, wie es weitergeht. Nur bei diesem Besuch.
const lbZeigt = k => szStark(k) && Z.rf?.k === k && ['lob.anfang', 'lob.bauch'].includes(Z.rf.c);

/* ---- Fortschritt über mehrere Partien ----
   Wird eine Ursache seltener und ihr Gegenstück häufiger, sagt der Trainer das. Verglichen werden die letzten fünf Partien mit den fünf
   davor. Was nach eigener Aussage Bauchgefühl war, zählt nicht. G: summary.why je Partie, neueste zuerst */
const LB_MEHR = 2;
function lbFortschritt(G) {
  const L = G.filter(w => Array.isArray(w.l));
  if (L.length < 2 * UW_FENSTER) return null;
  const zahl = (ab, f) => L.slice(ab, ab + UW_FENSTER).reduce((n, w) => n + f(w), 0);
  return (
    LB.map(c => {
      const gut = w => w.l.filter(e => e.c === c && e.a !== 'bauch').length,
        schlecht = w => w.e.filter(e => (e.s || e.c) === c).length;
      return {
        c,
        mehr: zahl(0, gut) - zahl(UW_FENSTER, gut),
        weniger: zahl(UW_FENSTER, schlecht) - zahl(0, schlecht),
      };
    })
      .filter(x => x.mehr >= LB_MEHR && x.weniger >= LB_MEHR)
      .sort((a, b) => b.mehr + b.weniger - a.mehr - a.weniger)[0]?.c || null
  );
}
function lbProfil() {
  const c = lbFortschritt(
    (TV.data?.games || [])
      .filter(g => g.played_at && g.summary?.why?.v === 1)
      .sort((a, b) => b.played_at - a.played_at)
      .map(g => g.summary.why),
  );
  if (!c) return '';
  return `<p class="tvPartNote" id="lbFort">${esc(c === 'miss' ? T('lb.sicht') : T('lb.mehr', { g: T('lb.' + c), s: T('uw.' + c) }))}</p>`;
}
