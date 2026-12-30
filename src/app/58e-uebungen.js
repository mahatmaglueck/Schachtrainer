/* ================= Übungen im Index (#300, zweiter Teil) =================
   Spiel und Übung fließen in dieselbe Auswertung. Jeder Übungsbereich meldet sein Ergebnis über ixNotiz, immer in derselben Form und mit
   denselben Merkmalen wie ein Fehler aus einer Partie (58b-ursache.js, 58d-index.js):
   {a Zeitpunkt in Sekunden, q Bereich, ok 1 allein und beim ersten Versuch, sonst 0, id Aufgabe, th Thema, p Halbzug, t Bedenkzeit,
   c Ursache, bs, bo, w, z}. Gespeichert in HJ.s.ixe, die letzten 150. Nur der Spieler selbst sieht daraus etwas.
   Eine Ursache steht nur da, wo der falsche Zug sie belegt. Was sich nicht belegen lässt, fehlt.
   Neuer Übungsbereich: Kürzel hier eintragen und am Ende der Aufgabe melden, tests/stellungsindex.test.cjs prüft es. */
const IX_QUELLEN = {
    taktik: '10-taktik',
    karte: '10-taktik',
    eigen: '10-taktik',
    partie: '22-fehlerpuzzle',
    ende: '13-endspiele',
    runde: '50-study',
    wieder: '50-study',
    zug: '13-endspiele',
    struktur: '66b-bauern',
    mini: '43-minispiele',
    frage: '73h-modi',
    zweit: '73n-ausspielen',
  },
  IX_LISTE = 150,
  IX_TAGE = 14,
  // So schnell hat niemand nachgesehen, was der Gegner antwortet.
  IX_HASTIG = 3;
function ixNotiz(q, ok, x = {}) {
  try {
    if (!IX_QUELLEN[q] || !HJ.s) return;
    const { fen, my, ...rest } = x,
      e = {
        a: Math.round(Date.now() / 1000),
        q,
        ok: ok ? 1 : 0,
        ...(fen ? ixMerkmale(fen, my || fen.split(' ')[1]) : {}),
      };
    for (const [k, v] of Object.entries(rest)) if (v != null && v !== '' && v !== 0) e[k] = v;
    if (e.id) e.id = String(e.id).slice(0, 40);
    HJ.s.ixe = [...(Array.isArray(HJ.s.ixe) ? HJ.s.ixe : []), e].slice(-IX_LISTE);
    hjSave();
  } catch (e) {
    stErr(e, 'Übung einordnen');
  }
}
/* Was der erste falsche Zug belegt. line: Lösung ab dieser Stellung, t: Sekunden bis zum Zug, wenn bekannt.
   Verrechnet: Der Zug gewinnt etwas, aber nicht lange genug (rtStufe). Zu schnell: in drei Sekunden gezogen und sofort bestraft. */
function ixUrsache(fen, u, line, t) {
  const r = rtStufe(fen, u, line),
    hastig = t != null && t <= IX_HASTIG;
  if (hastig) return replyExplain(fen, u) || lpRuleLoss(new Chess(fen), u) ? { c: 'rush', z: 1 } : {};
  return r?.n ? { c: 'calc', z: r.n } : {};
}

/* ---- Die Bereiche ---- */
// Taktik, Lernkarten, Grundsätze und eigene Fehler enden alle in tacDone. Ohne Versuch weitergeblättert belegt nichts.
function ixTaktik(ok, from) {
  const p = TC.p,
    f = TC.falsch?.p === p ? TC.falsch : null,
    out = tacOutcome(ok);
  if (!p || (!ok && from == null && !p.lp)) return;
  ixNotiz(p.own || p.lp?.privateCard ? 'eigen' : p.lp ? 'karte' : 'taktik', out === 'clean', {
    id: p.own ? mistKey(p.own) : p.id,
    th: p.lp ? LP_SKILLS[p.lp.id - 1]?.id : p.own ? p.own.t : tacMotif(p),
    fen: TC.startFen,
    my: TC.me,
    ...(f && out !== 'clean' ? { t: f.t, ...ixUrsache(f.fen, f.u, f.line, f.t) } : {}),
  });
}
// Je Versuch zählt der erste Fehler, danach nichts mehr.
function ixEnde(ok) {
  if (EG.ixg === EG.g) return;
  EG.ixg = EG.g;
  ixNotiz('ende', ok && !EG.hinted, { id: ENDG[EG.i].id, fen: EG.decision, my: EG.my });
}
// Eröffnungen aller Art melden sich über tdEvent, auch zu zweit. Angesehen ist noch nicht geübt.
function ixEreignis(kind, x) {
  if (kind === 'opening' && x.stage !== 'see') ixNotiz('zug', x.passed, { id: x.name, p: x.p });
  if (kind === 'again') ixNotiz('wieder', x.ok, { id: x.puzzle });
}
function ixRunde(s) {
  if (s.entry) return;
  ixNotiz('runde', !s.help && !s.wrong && !s.misses && !s.shown, { id: s.id, th: s.goal, fen: s.position });
}
// Fehlerpuzzle am Analysebrett: dieselbe Stellung wie in der Partie
function ixPuzzle(result) {
  ixNotiz('partie', result === 'ok', { id: (GV.id || '') + '/' + P.k, p: P.k, fen: GV.fens[P.k], my: GV.my });
}

/* ---- Bedarf aus Spiel und Übung ---- */
// An so vielen Tagen der letzten zwei Wochen kam die Ursache in Übungen mindestens zweimal vor.
function ixTage(c) {
  const ab = Date.now() / 1000 - IX_TAGE * 86400,
    n = {};
  for (const e of HJ.s?.ixe || [])
    if (e.c === c && e.a >= ab) n[hjDayOf(e.a * 1000)] = (n[hjDayOf(e.a * 1000)] || 0) + 1;
  return Object.values(n).filter(x => x > 1).length;
}
/* Wie uwMuster, nur mit den Übungen dazu: Partien gehen vor. Reichen sie nicht, zählen Übungstage mit, zusammen mindestens drei.
   Was in der Übung sitzt und in Partien noch schiefgeht, bleibt damit Bedarf. */
function ixBedarf(L = uwPartien()) {
  const m = uwMuster(L);
  if (m?.art === 'da') return { ...m, t: ixTage(m.c) };
  const x = UW.map(c => ({
    c,
    n: L.slice(0, UW_FENSTER).filter(p => p.some(e => (e.s || e.c) === c)).length,
    t: ixTage(c),
  }))
    .filter(x => x.t && x.n + x.t >= UW_AB)
    .sort((a, b) => b.n + b.t - a.n - a.t || b.n - a.n)[0];
  return x ? { ...x, art: 'da' } : m;
}
// Passt ein eigener Fehler zu dem, was gerade fehlt? Solche kommen im Tagesplan zuerst.
function ixPasst() {
  const m = ixBedarf(),
    c = m?.art === 'da' ? m.c : '',
    k = ixMuster()?.k;
  return x => !!x.why && ((!!c && (x.why.s || x.why.c) === c) || (!!k && x.why.bs === k));
}
