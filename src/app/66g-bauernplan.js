/* ================= Schwache Bauern und der Plan während der Partie (#309) =================
   Zwei Dinge aus dem Bauernbild:
   1. Doppelbauer, vereinzelter und rückständiger Bauer, Freibauer und Bauerninseln haben eine Seite wie die zwölf Strukturen
      (66b-bauern.js). Ging so ein Bauer in mehreren Partien verloren, führt „Heute“ dorthin (ixMuster in 58d-index.js).
   2. Steht in einer Partie gegen den Computer eine der zwölf Strukturen fest, sagt der Trainer einmal, worauf es ankommt. Er nennt
      keinen Zug. Gegen Menschen, in Prüfungen und ohne Trainer schweigt er, dort gibt es den Plan erst nach der Partie. */
BSW.push(
  { k: 'sd', s: 1, lv: 4, fen: 'r1bq1rk1/p1p2ppp/1pnppn2/8/2PP4/P1PBP3/4NPPP/R1BQ1RK1', skill: 45 },
  { k: 'si', s: 1, lv: 4, fen: '2r3k1/1p3ppp/4p3/8/2P5/4P3/5PPP/2R3K1', skill: 45 },
  { k: 'sr', s: 1, lv: 4, fen: 'r1bq1rk1/pp2bppp/2np1n2/2p1p3/2P1P3/2NP1N2/PP2BPPP/R1BQ1RK1', skill: 45 },
  { k: 'sf', s: 1, lv: 4, fen: '2r3k1/p4ppp/1p6/3P4/4P3/1P6/P4PPP/3R2K1', skill: 32 },
  { k: 'sn', s: 1, lv: 4, fen: '3r2k1/pp3ppp/4p3/8/2P5/P3P3/5PPP/2R3K1', skill: 45 },
);
const BP_AB = 6, // so viele Halbzüge muss die Struktur schon stehen
  BP_LANG = 12, // dann darf der Plan auch ein Lob ersetzen
  BP_KLAR = 0.5; // ist die Partie fast entschieden, zählt etwas anderes
// Die Struktur, die gerade steht, und seit wie vielen Halbzügen
function bpSteht(g) {
  const x = new Chess(g.fen()),
    s = bsFind(x.fen());
  if (!s) return null;
  const H = g.history({ verbose: true }),
    v = new Chess(g.__start || START_FEN),
    fens = H.map(m => {
      v.move(m);
      return v.fen();
    });
  let n = 0;
  while (n < fens.length) {
    const t = bsFind(fens.at(-1 - n));
    if (t?.k !== s.k || t.side !== s.side) break;
    n++;
  }
  return { k: s.k, o: s.side === side ? 1 : 0, n };
}
// Schwierige Strukturen erst, wenn die Spielstärke passt
const bpReif = lv => lv < 2 || ((typeof strategyElo === 'function' && strategyElo()) || 1000) >= (lv > 2 ? 1300 : 1000);
function bpSag(g) {
  if (
    g.__bp ||
    EX.on ||
    mode !== 'play' ||
    view !== 'spiel' ||
    !coachOn() ||
    CO.wait ||
    CO.chat ||
    PG.over ||
    g.game_over()
  )
    return;
  const blase = $('cobub');
  if (SPV.sel || blase.matches('.crit:not(.hide)') || (CO.last?.b && Math.abs(coWin(CO.last.b)) > BP_KLAR)) return;
  const s = bpSteht(g);
  if (!s || s.n < BP_AB || !bpReif(bsOf(s.k).lv) || (s.n < BP_LANG && !blase.classList.contains('hide'))) return;
  // Dieselbe Struktur nur einmal am Tag, auch nach dem Neuladen
  const heute = hjToday(),
    war = HJ.s.bp?.d === heute ? HJ.s.bp.k : [],
    id = s.k + s.o;
  g.__bp = g.history().length;
  if (war.includes(id)) return;
  HJ.s.bp = { d: heute, k: [...war, id] };
  hjSave();
  coSay(T('bp.auf.' + coach().id) + ' ' + T('bp.' + s.k + (s.o ? '.own' : '.foe')), '');
  draw();
}
{
  const c0 = coReview;
  coReview = async function () {
    const g = game,
      pause = await c0.apply(this, arguments);
    if (!pause && g && game === g) bpSag(g);
    return pause;
  };
}
