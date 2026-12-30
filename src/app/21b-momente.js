/* ================= Besprechen nach Spielstärke =================
   Idee von René, #271: Aus einer Partie bespricht der Trainer höchstens zwei Momente, und zwar die, die dieser Person gerade am meisten
   bringen. Alle übrigen Fehler bleiben in Zeitleiste und Zugliste und lassen sich antippen.
   Stufe 1 bis 5 wie bei den Lernkarten (59b-zugtiefe.js): so viele eigene Züge muss man dafür rechnen. Es zählt, wie weit jemand
   wirklich rechnet, einen Zug darüber. Ist das noch nicht bekannt, zählt die Elo. */
const MO_MAX = 2;
function moStufe() {
  const s = lpLoad(),
    n = rtWeite();
  return Math.min(5, n ? n + 1 : 1 + ZT_AB.filter(x => lpStart(s) >= x).length);
}
/* Ab welcher Stufe ein Fehler Thema ist. Kostet er Material oder ein Matt, zählt der kürzere Weg: die Strafe des Gegners oder der eigene
   verpasste Gewinn. Lässt sich beides nicht zeigen, ist er eine Frage des Plans (3, 4) oder ein feiner Unterschied (5). */
function moAb(k) {
  // Ein Bauer fällt weniger auf als eine Figur und kommt deshalb eine Stufe später. Weiter als MO_WEIT Halbzüge ist immer Stufe 5.
  const weit = (fen, e) => {
      if (!e?.best) return 9;
      const l = wegLauf(fen, (e.pv?.[0] === e.best ? e.pv : [e.best]).slice(0, MO_WEIT));
      return ixTiefe(l) || (l.net >= 1 ? Math.ceil(l.n / 2) + 1 : 9);
    },
    // Die Strafe hat die Ursachensuche (58b-ursache.js) meist schon gerechnet.
    strafe = uwZug(k)?.z,
    eigen = strafe === 1 ? 9 : weit(GV.fens[k], GV.an[k]),
    ab = Math.min(eigen, eigen === 1 ? 9 : strafe || weit(GV.fens[k + 1], GV.an[k + 1]));
  return ab < 9 ? Math.min(5, ab) : { mmate: 3, blun: 3, mist: 4 }[kind(k)] || 5;
}
const MO_WEIT = 9;
const moPreis = k =>
  kind(k) === 'mmate' ? 2 : GV.an[k] && GV.an[k + 1] ? pov(GV.an[k], GV.my) - pov(GV.an[k + 1], GV.my) : 0;
/* Teures zuerst. Woran man wachsen kann, geht bei ähnlichem Preis vor (MO_PLUS). Gerechnet wird nur so weit, bis feststeht, dass kein
   billigerer Fehler die Gefundenen mehr überholt. Sonst müsste ein Handy nach einer wilden Partie sekundenlang rechnen. */
const MO_PLUS = 0.3;
function moWahl(L, n) {
  const gut = [],
    zuSchwer = [];
  for (const k of L.filter(k => !isBook(k)).sort((a, b) => moPreis(b) - moPreis(a))) {
    const preis = Math.min(1, moPreis(k));
    if (gut.length >= MO_MAX && gut[MO_MAX - 1].w >= preis + MO_PLUS) break;
    const ab = moAb(k);
    if (ab > n) zuSchwer.push({ k, ab });
    else {
      gut.push({ k, w: preis + (preis > 0 && ab >= n - 1 ? MO_PLUS : 0) });
      gut.sort((a, b) => b.w - a.w);
    }
  }
  if (gut.length) return gut.slice(0, MO_MAX).map(x => x.k);
  // Nichts Passendes: der eine Fehler, der am nächsten dran ist. Dort führt der Trainer in kleinen Schritten hindurch.
  return zuSchwer
    .sort((a, b) => a.ab - b.ab)
    .slice(0, 1)
    .map(x => x.k);
}
let moAlt = null;
function momente() {
  const keys = keyMoves(),
    n = moStufe(),
    stand = JSON.stringify([
      GV.id,
      GV.my,
      n,
      GV.uci.length,
      P.res?.why,
      keys.map(k => [k, kind(k), GV.cls[k].unsure, GV.an[k]?.pv, GV.an[k + 1]?.pv]),
    ]);
  if (moAlt?.stand === stand) return moAlt.L;
  const fehler = keys.filter(k => isErr(k) && !GV.cls[k].unsure),
    // In Zeitnot fehlte die Uhr und nicht das Wissen.
    ruhig = fehler.filter(k => {
      const e = uwZug(k);
      return (e?.s || e?.c) !== 'zeit';
    }),
    L = moWahl(ruhig.length ? ruhig : fehler, n),
    // Ist noch Platz, kommt ein starker Zug dazu, sonst die Stelle, an der die Eröffnung verlassen wurde.
    mehr = [keys.filter(k => kind(k) === 'great').sort((x, y) => moGewinn(y) - moGewinn(x))[0], keys.find(isBook)];
  for (const k of mehr) if (k !== undefined && L.length < MO_MAX) L.push(k);
  moAlt = { stand, L: L.sort((x, y) => x - y) };
  return moAlt.L;
}
const moGewinn = k => (GV.an[k - 1] ? pov(GV.an[k], GV.my) - pov(GV.an[k - 1], GV.my) : 0);
// Wo die Besprechung beginnt: beim ersten Moment, der noch nicht allein gelöst ist.
function moStart() {
  loadPRes();
  const L = momente();
  return L.find(k => P.res[k] !== 'ok') ?? L[0] ?? zReviewTarget();
}
/* Zu jedem Fehler unter den Momenten gehört die Erklärung bis zum Merksatz, bevor es weitergeht. Schon erklärt ist er, solange man bei
   ihm bleibt. true: Die Erklärung hat begonnen. */
function moErklaert() {
  const k = Z.k;
  if (Z.mode !== 'analysis' || Z.st !== 'view' || Z.erklaert === k || !momente().includes(k)) return false;
  if (!isErr(k) || isBook(k)) return false;
  zWegAuf(k);
  return Z.weg?.von === k;
}
/* ---- Schrittgröße ----
   Bis 1200 Elo wird jeder Zug erklärt. Darüber fallen Schritte weg, die nur sagen, was man ohnehin sieht. Der erste Zug, der letzte mit
   der Pointe, die Antwort auf „Und wenn?“ und der Merksatz bleiben immer. Die ganze Zugfolge steht in der Zugliste darunter. */
function moSchritte(steps, n = moStufe()) {
  const min = n < 3 ? 0 : n < 4 ? 2 : 3;
  return steps.filter((s, i) => {
    const vor = steps[i - 1],
      nach = steps[i + 1];
    return s.w === undefined || s.w >= min || vor?.art !== s.art || nach?.art !== s.art;
  });
}
