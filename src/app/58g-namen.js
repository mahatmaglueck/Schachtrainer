/* ================= Stellungen beim Namen (#347) =================
   Wunsch von René, 31.12.2026: Das Wissen aus docs/schachwissen.md soll an den Stellungen hängen, jede mit ihrem Namen.
   ixName ordnet eine Zugfolge einem Thema zu. Es entscheidet, was wirklich gespielt wird, nicht was auf dem Brett danach aussieht.
   Mitgelieferte Aufgaben ordnet tools/stellungsindex.cjs beim Bauen ein (nm in data/stellungsindex.json), eigene Fehler uwUmstand.
   nr: Thema in docs/schachwissen.md. Themen ohne sichere Regel fehlen hier: Opposition, Reserve, der falsche Läufer und „Einer hält zwei“
   übt das Endspieltraining (13-endspiele.js), für „Die Stellung stimmt, nur der Zug nicht“ und „Erst alle Figuren“ gibt es keine.
   L: die Züge ab der Stellung, der eigene zuerst, je mit vor und nach (Stellung), ch und matt. my, er: die Farben, vor: der Zug davor. */
const IXN_WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 },
  IXN_WEIT = 16;
const ixnTrifft = (g, z, farbe) =>
  studyFind(g, (p, s) => p.color === farbe && studyHits(g, s, z)).map(s => g.get(s).type);
const ixnBauern = fen => !/[qrbn]/i.test(fen.split(' ')[0]);
// Die Figur wird sofort zurückgeschlagen und war mehr wert als das, was sie geholt hat.
const ixnOpfer = (a, b) => b?.to === a.to && !!b.captured && IXN_WERT[a.piece] - IXN_WERT[a.captured || 'k'] >= 2;
const IX_NAMEN = {
  // Der Läufer schlägt neben dem König, niemand deckt ihn, und das nächste Schach kommt von Springer oder Dame.
  h7: {
    nr: 14,
    gilt([a, , c], my, er) {
      const g = new Chess(a.vor),
        k = g.get(my === 'w' ? 'g8' : 'g1');
      return (
        a.piece === 'b' &&
        a.captured === 'p' &&
        a.to === (my === 'w' ? 'h7' : 'h2') &&
        k?.type === 'k' &&
        k.color === er &&
        !ixnTrifft(new Chess(a.nach), a.to, my).length &&
        !!c?.ch &&
        'nq'.includes(c.piece)
      );
    },
  },
  // Zurückschlagen ginge, erst kommt aber ein Schach. Danach wird doch noch auf demselben Feld geschlagen.
  zwischen: {
    nr: 13,
    gilt([a, , c], my, er, vor) {
      return (
        !!vor?.captured &&
        vor.captured !== 'p' &&
        a.to !== vor.to &&
        a.ch &&
        !a.matt &&
        c?.to === vor.to &&
        !!c.captured &&
        new Chess(a.vor).moves({ verbose: true }).some(m => m.to === vor.to)
      );
    },
  },
  // Die eigene Dame hängt und bleibt stehen. Der Gegner nimmt sie, und der freie Zug war mehr wert.
  dame: {
    nr: 10,
    gilt([a, b, c]) {
      return (
        a.piece !== 'q' &&
        !a.captured &&
        b?.captured === 'q' &&
        !!c &&
        new Chess(a.vor).get(b.to)?.type === 'q' &&
        !new Chess(a.vor).in_check() &&
        ixnTrifft(new Chess(a.vor), b.to, b.color).length > 0
      );
    },
  },
  // Ein Bauer schlägt das Angebot. Auf der Linie, die er dabei öffnet, fällt die Figur dahinter oder der König.
  bauer: {
    nr: 16,
    gilt([a, b, c]) {
      return (
        a.piece !== 'p' &&
        ixnOpfer(a, b) &&
        b.piece === 'p' &&
        !!c &&
        'brq'.includes(c.piece) &&
        (!!c.captured || c.matt) &&
        studyBetween(c.from, c.to).includes(b.from)
      );
    },
  },
  // Die geschlagene Figur war außer dem König die einzige, die das nächste Zielfeld gedeckt hat.
  waechter: {
    nr: 12,
    gilt([a, , c], my, er) {
      if (!c || !a.captured || 'pk'.includes(a.captured) || c.to === a.to) return false;
      if (!c.matt && (!c.captured || c.captured === 'p')) return false;
      const g = new Chess(a.vor);
      if (c.captured && g.get(c.to)?.color !== er) return false;
      const deckt = studyFind(g, (p, s) => p.color === er && p.type !== 'k' && studyHits(g, s, c.to)),
        jetzt = ixnTrifft(new Chess(c.vor), c.to, er);
      return (
        deckt.length === 1 &&
        deckt[0] === a.to &&
        ixnTrifft(g, c.to, my).length > 0 &&
        !jetzt.some(t => !c.matt || t !== 'k')
      );
    },
  },
  // Bauernendspiel: Ein Bauer wird geopfert, damit der daneben laufen kann.
  durch: {
    nr: 3,
    gilt([a, b, c]) {
      return (
        ixnBauern(a.vor) &&
        a.piece === 'p' &&
        !a.captured &&
        b?.piece === 'p' &&
        b.to === a.to &&
        c?.piece === 'p' &&
        !c.captured
      );
    },
  },
  // Bauernendspiel: Beide wandeln um. Das Zählen allein reicht also nicht.
  wettlauf: {
    nr: 4,
    gilt(L) {
      return ixnBauern(L[0].vor) && [0, 1].every(k => L.some((m, i) => i % 2 === k && m.promotion));
    },
  },
  // Direkt nach dem Opfer ein Zug ohne Schach und ohne Schlagen. Steht am Schluss, weil jedes genauere Thema vorgeht.
  still: {
    nr: 11,
    gilt(L) {
      return [0, 2, 4].some(i => {
        const [a, b, c, d] = L.slice(i);
        return !!d && a.piece !== 'p' && ixnOpfer(a, b) && !c.captured && !c.ch && !c.promotion;
      });
    },
  },
};
/* Die Namen zu einem Fehler: nm, was man selbst hätte spielen können, und ng, womit der Gegner ihn bestraft. Hier rechnet niemand eine
   geprüfte Aufgabe vor, deshalb zählt ein Name nur, wenn die Zugfolge auch etwas gewinnt. */
function ixNamen(v, i) {
  const linie = e => (e?.best && e.pv?.[0] === e.best ? e.pv : []),
    zug = k => (k < 0 ? null : mvUci(new Chess(v.fens[k]), v.uci[k])),
    name = k => {
      const L = linie(v.an[k]),
        n = L.length > 2 && ixName(v.fens[k], L, zug(k - 1));
      if (!n || ixnBauern(v.fens[k])) return n || '';
      const lauf = wegLauf(v.fens[k], L);
      return lauf.mate || lauf.net >= 1 ? n : '';
    },
    nm = name(i),
    ng = name(i + 1);
  return { ...(nm ? { nm } : {}), ...(ng ? { ng } : {}) };
}
/* fen: Stellung mit der eigenen Seite am Zug, line: Zugfolge ab hier, vor: der Zug davor {to, captured}. '' heißt: kein Thema, das sich belegen lässt. */
function ixName(fen, line, vor) {
  if (!(line?.length > 2)) return '';
  const g = new Chess(fen),
    my = g.turn(),
    L = [];
  for (const u of line.slice(0, ixnBauern(fen) ? IXN_WEIT : 8)) {
    const m = mvUci(g, u);
    if (!m) break;
    L.push({ ...m, vor: L.length ? L[L.length - 1].nach : fen, nach: g.fen(), ch: g.in_check() });
    L[L.length - 1].matt = L[L.length - 1].ch && g.in_checkmate();
  }
  if (L.length < 3) return '';
  return Object.keys(IX_NAMEN).find(k => IX_NAMEN[k].gilt(L, my, my === 'w' ? 'b' : 'w', vor)) || '';
}
