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
  const pv = v.an[i].pv?.[0] === v.uci[i] ? v.an[i].pv : [v.uci[i]],
    z = ixTiefe(wegLauf(fen, pv));
  if (z) return z >= 3 ? 'calc' : 'miss';
  const droht = d => !d || !!d.mate || d.sq.length > 0;
  if (g.in_check()) return '';
  if (droht(wegDroht(g, v.my))) return !h.in_check() && !droht(wegDroht(h, v.my)) ? 'rush' : '';
  // Eine zu kurze Zugfolge verrät nicht, ob sich das Opfer in Material auszahlt.
  if (szOpfer(g, m) || (m.captured && m.captured !== 'p')) return pv.length >= 5 ? 'wert' : '';
  return m.captured || h.in_check() ? '' : 'plan';
}
// Die Partie auf dem Analysebrett: Halbzug → Schlagwort, leer heißt: nur das Zeichen. Gerechnet wird je Einstufung einmal.
const LBP = { cls: null, my: '', L: {} };
function lbAlle() {
  if (!GV.loaded || !GV.myKnown || GV.cls.length < GV.uci.length) return {};
  if (LBP.cls === GV.cls && LBP.my === GV.my) return LBP.L;
  const v = {
      fens: GV.fens,
      uci: GV.uci,
      an: GV.an,
      my: GV.my,
      clocks: GV.clockData,
      tc: GV.headers?.TimeControl,
    },
    L = {};
  let letzter = -9;
  GV.uci.forEach((u, i) => {
    if (!myMove(i)) return;
    if (szStark(i)) L[i] = lbWort(v, i, i - letzter <= 4 ? (i - letzter) / 2 : 0);
    if (['blun', 'mmate'].includes(kind(i)) && !GV.cls[i].unsure) letzter = i;
  });
  Object.assign(LBP, { cls: GV.cls, my: GV.my, L });
  return L;
}
const lbZug = k => lbAlle()[k] || '';
// „2 × Durchgerechnet, 1 × Cool geblieben“, das Häufigste zuerst
function lbSumme() {
  const n = {};
  for (const w of Object.values(lbAlle())) if (w) n[w] = (n[w] || 0) + 1;
  return Object.entries(n)
    .sort((a, b) => b[1] - a[1])
    .map(([w, z]) => z + ' × ' + T('lb.' + w))
    .join(', ');
}
