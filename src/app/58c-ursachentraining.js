/* ================= Zu jeder Ursache das passende Training (#269) =================
   Kommt eine Ursache in mindestens drei der letzten fünf Partien vor (uwMuster) oder zusammen mit Übungstagen dreimal (ixBedarf), steht auf „Heute“ eine Karte: was du übst und warum.
   Zuerst kommen offene Stellungen aus den eigenen Partien, die zur Ursache passen (#300, dritter Teil), sonst Lernkarten.
   Geübt werden Lernkarten mit eigener Denkfrage, bei Zeitnot eine Partie mit mehr Zeit. Danach ruht die Karte zwei Tage.
   Die Karten selbst kommen nach ihrem Plan wieder. Ob es hilft, zeigen die nächsten Partien: Dann ist das Muster weg. */
const UT_PAUSE = 2,
  // Themen je Ursache (data/skills.json)
  UT_THEMEN = {
    rush: [8, 13, 21],
    miss: [8, 16, 17, 25, 26, 27],
    calc: [20, 37, 16, 17],
    plan: [30, 38, 45, 39],
    wert: [14],
    nach: [13, 42],
  };
// Die Ursache, die der Tagesplan der Lernkarten berücksichtigt (lpCause in 59-karten.js)
function uwThema() {
  const m = ixBedarf();
  return m?.art === 'da' ? m.c : '';
}
// Übersehen wird, was weit weg steht oder rückwärts geht: der erste eigene Zug der Lösung führt über fünf Felder oder zurück.
function utWeit(row) {
  const z = row[2]?.split(' ')[1];
  if (!z) return false;
  const weiss = row[1].split(' ')[1] === 'b',
    dx = Math.abs(z.charCodeAt(0) - z.charCodeAt(2)),
    dy = z[3] - z[1];
  return Math.max(dx, Math.abs(dy)) >= 5 || (weiss ? dy < 0 : dy > 0);
}
function utKarten(c) {
  const s = lpLoad(),
    elo = lpStart(s),
    heute = hjToday(),
    L = UT_THEMEN[c].flatMap(id => {
      const passt = lpFreeRows(id, true).filter(r => s.cards[r[0]]?.day !== heute && (c !== 'miss' || utWeit(r)));
      // Verrechnet: eine Aufgabe, die einen Zug weiter geht als sonst, wo das Thema so weit reicht
      if (c === 'calc') {
        const n = Math.min(ixMeist('calc') || lpStufe(s, id) + 1, LP_LEITER[id]?.[1] || 0);
        passt.sort((a, b) => Math.abs(lpTiefe(id, a[0]) - n) - Math.abs(lpTiefe(id, b[0]) - n));
      }
      return passt.slice(0, 3).map((r, i) => ({ id, key: r[0], free: true, cause: c, i, fern: Math.abs(r[3] - elo) }));
    });
  return L.sort((a, b) => a.i - b.i || a.fern - b.fern)
    .slice(0, tdMethod().id === 'erna' ? 1 : 3)
    .map(({ i, fern, ...k }) => k);
}
// Was heute noch nicht versucht wurde
const utOffen = L => L.filter(x => mistState().at[mistKey(x)] !== hjToday());
/* Eigene Fehler mit dieser Ursache. Die ersten nimmt schon der Tagesplan (mistPlan), hier steht nur, was danach noch übrig ist.
   Bei „Verrechnet“ zuerst, was etwa so tief ist wie die Fehler zuletzt. */
function utEigene(c) {
  const t = tdPlan().P.tasks.find(t => t.id === 'own' && !t.done),
    tief = (c === 'calc' && ixMeist('calc')) || 0,
    L = mistDue()
      .slice(t ? Math.max(1, t.target - (t.solved || 0)) : 0)
      .filter(x => x.why && (x.why.s || x.why.c) === c && !mistState().ok[mistKey(x)]);
  if (tief) L.sort((a, b) => Math.abs((a.why.z || 9) - tief) - Math.abs((b.why.z || 9) - tief));
  return L.slice(0, ixMenge());
}
const utFertig = c => {
  HJ.s.ut = { c, d: hjToday() };
  hjSave();
};
function utRunde(c, cards) {
  lpFreeRound = { cards, target: cards.length, solved: 0, ut: c };
  trainingLaunch({ action: 'lp', go: () => lpLaunch(lpFreeRound) });
}
// Mehr Zeit als zuletzt, mit derselben App-Uhr
function utPartie() {
  const letzte = parseInt(CK.tc) || 0;
  CK.tc = letzte >= 10 ? '15+10' : '10+5';
  utFertig('zeit');
  tdPlay();
}
// Die Stellung, vor der man sitzt: nach dem Zug des Gegners
function utBild(x) {
  const g = new Chess(x.fen);
  mvUci(g, x.pre);
  return { fen: g.fen(), flip: g.turn() === 'b' };
}
// Eine angefangene Runde behält ihre Aufgaben, bis sie fertig ist.
let utStand = null;
function utKarte() {
  const m = ixBedarf(),
    war = HJ.s.ut;
  if (m?.art !== 'da' || (war?.c === m.c && hjToday(UT_PAUSE - 1) <= war.d)) return null;
  const zeit = m.c === 'zeit';
  if (!zeit && (utStand?.c !== m.c || utStand.d !== hjToday()))
    utStand = { c: m.c, d: hjToday(), own: utEigene(m.c), cards: utKarten(m.c) };
  const eigene = zeit ? [] : utOffen(utStand.own);
  // Alle eigenen sind versucht, auch wenn die Runde nicht bis zur letzten Seite ging.
  if (!zeit && utStand.own.length && !eigene.length) {
    utFertig(m.c);
    return null;
  }
  if (!zeit && !eigene.length && !utStand.cards.length) return null;
  const brett = zeit ? null : eigene.length ? utBild(eigene[0]) : artCard(utStand.cards[0]),
    tief = m.c === 'calc' && ixMeist('calc');
  return {
    id: 'ursache',
    line: T('uw.' + m.c),
    ic: zeit ? 'clock' : 'book',
    ...(brett?.fen ? { brett } : {}),
    t: T('ut.' + m.c),
    r: '',
    p:
      (m.t ? T('ix.beides', m) : T('ut.grund', { n: m.n, m: UW_FENSTER })) +
      (tief ? ' ' + T('ix.tiefe', { n: tief }) : ''),
    direkt: 1,
    acts: [
      {
        t: T('start.go'),
        art: brett || { ic: 'clock' },
        go: () =>
          tdRun(() => (zeit ? utPartie() : eigene.length ? ixLos(eigene, { ut: m.c }) : utRunde(m.c, utStand.cards))),
      },
    ],
  };
}
