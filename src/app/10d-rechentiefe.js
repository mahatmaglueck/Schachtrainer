/* ================= Wie weit gerechnet? =================
   Idee von René: Am versuchten Zug sieht man, wie weit jemand gerechnet hat, und der Hinweis geht genau einen Schritt weiter.
   Gezählt wird, ab wann sich ein Zug nicht mehr lohnt, denn die besten Züge kleiner Rechentiefen springen von Lauf zu Lauf.
   Stufe 1: Der Zug nimmt etwas, die Antwort des Gegners macht das zunichte. Stufe 2: Auch nach der Antwort bleibt ein Gewinn, die Lösung
   bringt aber mehr. Dazu: Der Zug kommt in der Lösung vor, nur später. Trifft nichts zu, sagt der Trainer nichts darüber. */
const RT_MEHR = 1,
  RT_LISTE = 30;
// Was der Zug u wert ist: brutto sofort, netto nach der besten Antwort. Matt im nächsten Zug des Gegners zählt als verloren.
function rtWert(g, u) {
  const a = new Chess(g.fen()),
    me = a.turn(),
    base = wegBal(a, me),
    m = mvUci(a, u);
  if (!m) return null;
  const brutto = wegBal(a, me) - base;
  return { m, brutto, netto: openMate(a) ? -99 : brutto - wegTake(a) };
}
/* Womit der Gegner den Gewinn zunichtemacht. best: seine nachgerechnete Antwort, wenn es sie gibt. Sonst der Schlag, der auch nach der
   Antwort darauf am meisten bringt, bei Gleichstand nicht das bloße Zurückschlagen, denn das sieht jeder. */
function rtAntwort(fen, u, best) {
  const a = new Chess(fen),
    m = mvUci(a, u),
    x = best && mvUci(new Chess(a.fen()), best);
  if (x) return x;
  let wahl = null;
  for (const x of a.moves({ verbose: true }).filter(x => x.captured)) {
    const b = new Chess(a.fen());
    b.move(x.san);
    const n = THINK_VAL[x.captured] - wegTake(b) + (x.to === m.to ? 0 : 0.1);
    if (!wahl || n > wahl.n) wahl = { n, x };
  }
  return wahl?.x;
}
// Vor dem Satz zu Stufe 1 lohnt es sich nachzurechnen, was der Gegner wirklich spielt.
const rtRechnen = (fen, u, line) => !replyExplain(fen, u) && rtStufe(fen, u, line)?.n === 1;
/* fen: Stellung, u: versuchter Zug, line: Lösung ab hier. Zurück kommt {n: so viele eigene Züge weit gerechnet, spaeter: Zug der Lösung} */
function rtStufe(fen, u, line) {
  const g = new Chess(fen),
    x = rtWert(g, u);
  // Ein Umwandeln in Turm, Läufer oder Springer ist kein Rechenfehler.
  if (!x || u === line[0] || 'rbn'.includes(x.m.promotion || '-')) return null;
  const L = wegLauf(fen, line),
    // Derselbe Zug, später gespielt: gleiche Figur, gleiche Felder, gleiche Beute. Ein Zurückschlagen zählt nicht als dieselbe Idee.
    i = L.ms.findIndex(
      (m, i) => i > 1 && i < L.n && uciOf(m) === u && m.captured === x.m.captured && L.ms[i - 1].to !== m.to,
    ),
    out = { n: 0, spaeter: i > 0 ? L.ms[i] : null };
  if (x.brutto < 1) return out.spaeter ? out : null;
  // Wer etwas viel Größeres liegen lässt, hat nicht zu kurz gerechnet, sondern es übersehen.
  const mehr = g.moves({ verbose: true }).some(m => (THINK_VAL[m.captured] || 0) > x.brutto + RT_MEHR);
  if (x.netto <= x.brutto - 1) out.n = mehr ? 0 : 1;
  else if (rtLang(L) > 1 && (L.mate || L.net >= x.netto + RT_MEHR)) out.n = 2;
  return out.n || out.spaeter ? out : null;
}
// So viele eigene Züge braucht die Lösung, bis der Gewinn da ist.
const rtLang = L => (L.n && (L.mate || L.net >= 1) ? Math.ceil(L.n / 2) : 0);

// Was der Trainer dazu sagt. hit: die widerlegende Antwort, die schon einen eigenen Satz hat.
function rtSatz(r, hit, antwort) {
  if (!r) return '';
  const dann = !hit && antwort ? ' ' + T('rt.antwort', { r: de(antwort.san) }) : '';
  if (r.spaeter) return T('rt.spaeter') + dann;
  if (r.n === 1) return T('rt.eins') + dann;
  return hit ? '' : T('rt.zwei');
}
// Die Lösung beginnt mit einem Tausch, der sich erst danach auszahlt. Genau dorthin zeigt der dritte Hinweis.
function rtTausch(fen, line) {
  const L = wegLauf(fen, line),
    [a, b, c] = L.ms;
  return rtLang(L) > 1 && !!a?.captured && !!b?.captured && b.to === a.to && !!c?.captured;
}

/* ---- Das Bild über viele Aufgaben ----
   HJ.s.tief = [[Züge, 1 gelöst oder 0 übersehen], …], höchstens 30. Erst ab zehn Einträgen steht etwas im Profil. */
function rtMerken(n, ok) {
  if (n) HJ.s.tief = [...(Array.isArray(HJ.s.tief) ? HJ.s.tief : []), [Math.min(7, n), ok ? 1 : 0]].slice(-RT_LISTE);
}
function rtFehler(r) {
  // Je Zug der Aufgabe zählt nur der erste Fehlversuch, danach wird geraten.
  if (TC.rt === TC.step) return;
  TC.rt = TC.step;
  if (r?.n) rtMerken(r.n + 1, false);
}
// Gelöst ohne Hilfe und ohne Fehlversuch
function rtGeloest() {
  const own = TC.p.own,
    line = own ? own.line : TC.sol.slice(1);
  // Bei eigenen Fehlern zählt die gespeicherte Zugfolge nur, wenn auch ihr erster Zug kam.
  if (TC.help || TC.hinted || !line || (own && (TC.alt || line[0] !== TC.sol[1]))) return;
  rtMerken(rtLang(wegLauf(TC.startFen, line)), true);
}
