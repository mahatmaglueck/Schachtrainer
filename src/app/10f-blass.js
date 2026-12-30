/* ================= Blasses Brett in einer Variante (#260) =================
   Oben in der Zugliste (10e-zugliste.js) steht die Partie, bei einer Aufgabe ohne Partie die Lösung. Steht am Brett eine Stellung, die dort
   nicht vorkommt, werden Felder und Figuren blasser. Pfeile, Schach, der letzte Zug und Marken bleiben kräftig, und nichts verschiebt sich.
   Was man in einer Aufgabe gerade selbst gezogen hat, bleibt kräftig, bis man blättert (el.__blatt merkt sich, in welcher): Eine richtige
   Lösung soll nicht abgeschaltet aussehen. Jeder neue Versuch beginnt wieder kräftig. */
const anders = (us, oben) => us.some((u, i) => u !== oben[i]);
function blassTaktik(el) {
  if (mode !== 'tactic' || !TC.p || !TC.vh?.length || !/^(solved|show)$/.test(TC.state)) return !!(el.__blatt = null);
  const oben = tacZeilen()[0].ms.map(m => m.u),
    h = tacZuege().map(m => m.u);
  if (TC.probe) return anders([h[0], ...TC.probe.us], oben);
  if (TC.ln || TC.weg?.on || TC.vi < h.length) el.__blatt = TC.p;
  return el.__blatt === TC.p && anders(h.slice(0, TC.vi), oben);
}
function blassAnalyse(el) {
  if (!GV.loaded) return false;
  if (ZV) return anders(ZV.g.history({ verbose: true }).map(uciOf), GV.uci.slice(ZV.base));
  const s = Z.weg?.steps[Z.weg.i];
  if (s) {
    el.__blatt = Z.weg.von ?? Z.ast;
    return s.art !== 'spiel' && anders(s.us, GV.uci.slice(Math.max(0, GV.fens.indexOf(s.fen))));
  }
  // Nach der Übung steht das Ende der Lösung auf dem Brett. Jeder neue Versuch beginnt kräftig, wie oben.
  if (Z.mode !== 'puzzle') return false;
  if (P.state === 'try') el.__blatt = null;
  return el.__blatt === P.k && P.state !== 'done' && !GV.fens.includes(P.fen);
}
function blass(el) {
  const f = { board: blassTaktik, zboard: blassAnalyse }[el.id];
  if (f) el.classList.toggle('blass', f(el));
}
