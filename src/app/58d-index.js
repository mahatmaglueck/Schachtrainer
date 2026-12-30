/* ================= Der Index: Merkmale zu jeder Stellung (#300, #309) =================
   Eine Einordnung für alles. Mitgelieferte Aufgaben ordnet tools/stellungsindex.cjs beim Bauen ein (data/stellungsindex.json),
   eigene Partien und Fehler dieselben Funktionen hier, sobald eine Partie bewertet ist. Tipps und Übungsauswahl fragen nur noch danach.
   Zu einem Fehler (summary.why.e) kommen dazu: bs Bauernstruktur, bo eigene Seite der Struktur, w Schwächen im eigenen Bauernbild
   (d Doppelbauer, i vereinzelt, r rückständig, f Freibauer), z so viele Züge des Gegners weit musste man rechnen. Zur Partie
   (summary.why.bs) die Struktur, die sie prägte: {k, o, n Halbzüge}. Was sich nicht belegen lässt, fehlt.
   Kommt ein Merkmal dazu, steigt IX_V hier und INDEX in lib/Service/Analyser.php. Ältere Partien werden dann nachgeholt. */
const IX_V = 1,
  IX_PARTIEN = 20,
  IX_AB = 3,
  IX_PAUSE = 2;
function ixSchwach(fen, my) {
  const ich = [],
    er = [];
  fen
    .split(' ')[0]
    .split('/')
    .forEach((r, y) => {
      let x = 0;
      for (const c of r) {
        if (+c) x += +c;
        else {
          // Von der eigenen Seite aus gezählt: Reihe 2 ist für beide Farben die Grundstellung der Bauern.
          if (c === 'P' || c === 'p') ((c === 'P') === (my === 'w') ? ich : er).push([x, my === 'w' ? 8 - y : y + 1]);
          x++;
        }
      }
    });
  const o = new Set();
  for (const [x, y] of ich) {
    const neben = ich.filter(q => Math.abs(q[0] - x) === 1);
    if (ich.some(q => q[0] === x && q[1] > y)) o.add('d');
    if (!neben.length) o.add('i');
    // Alle Nachbarn sind weiter vorn, und das Feld davor beherrscht ein gegnerischer Bauer.
    else if (neben.every(q => q[1] > y) && er.some(q => Math.abs(q[0] - x) === 1 && q[1] === y + 2)) o.add('r');
    if (!er.some(q => Math.abs(q[0] - x) < 2 && q[1] > y) && !ich.some(q => q[0] === x && q[1] > y)) o.add('f');
  }
  return [...'dirf'].filter(c => o.has(c)).join('');
}
function ixMerkmale(fen, my) {
  const s = bsFind(fen),
    w = ixSchwach(fen, my);
  return { ...(s ? { bs: s.k, bo: s.side === my ? 1 : 0 } : {}), ...(w ? { w } : {}) };
}
// Der wievielte Zug des Gegners die Strafe zeigt. lauf: seine Zugfolge nach dem Fehler (wegLauf)
function ixTiefe(lauf) {
  return lauf.mate || lauf.net >= 2 ? Math.min(9, Math.ceil(lauf.n / 2)) : 0;
}
/* Was zu einer bewerteten Partie gespeichert wird: Ursachen und Merkmale je Fehler, dazu die Struktur der Partie. null: nicht lesbar */
function ixPartie(pgn, an, my, wahl) {
  const e = uwAus(pgn, an, my, wahl);
  if (!e) return null;
  const s = bsLang(parseGamePgn(pgn).fens);
  return { v: 1, ix: IX_V, ...(s ? { bs: { k: s.k, o: s.side === my ? 1 : 0, n: Math.min(999, s.n) } } : {}), e };
}

/* ---- Was der Index über deine Partien weiß ---- */
const ixPartien = () =>
  (TV.data?.games || []).filter(g => g.played_at && g.summary?.why?.ix).sort((a, b) => b.played_at - a.played_at);
// Fehler in einer Struktur. Zeitnot zählt nicht, da fehlte die Uhr und nicht der Plan.
const ixFehler = (g, k) => g.summary.why.e.filter(e => e.bs === k && (e.s || e.c) !== 'zeit');
function ixStand(k, L = ixPartien()) {
  const M = L.filter(g => g.summary.why.bs?.k === k);
  return {
    k,
    n: M.length,
    w: M.filter(g => g.result === (g.my_color === 'w' ? '1-0' : '0-1')).length,
    f: M.filter(g => ixFehler(g, k).length).length,
  };
}
function ixMine(k) {
  const s = ixStand(k);
  return s.n ? T('ix.mine', s) : '';
}
// Ein Tipp erst, wenn mehrere Partien dafür sprechen: in mindestens drei ein Fehler, und das in jeder zweiten mit dieser Struktur.
function ixMuster() {
  const L = ixPartien().slice(0, IX_PARTIEN);
  return (
    BS.map(b => ixStand(b.k, L))
      .filter(s => s.f >= IX_AB && 2 * s.f >= s.n)
      .sort((a, b) => b.f - a.f || a.n - b.n)[0] || null
  );
}

/* ---- Üben nach Struktur: erst eigene Stellungen, dann Lernkarten, dann Taktik ---- */
function ixEigene(k) {
  const M = mistState();
  return Object.values(MISTS.by || {})
    .flat()
    .filter(x => x.why?.bs === k && !M.ok[mistKey(x)] && M.at[mistKey(x)] !== hjToday());
}
function ixKarten(k) {
  const s = lpLoad(),
    elo = lpStart(s),
    heute = hjToday();
  return (
    (IX_AUFGABEN.lp[k] || [])
      .map(([id, i]) => [id, LP_DECK[id][i]])
      .filter(([id, r]) => lpActive(id, r) && s.cards[r[0]]?.day !== heute)
      // Neues zuerst, dann nach Nähe zur eigenen Stärke
      .sort((a, b) => !!s.cards[a[1][0]] - !!s.cards[b[1][0]] || Math.abs(a[1][3] - elo) - Math.abs(b[1][3] - elo))
      .map(([id, r]) => ({ id, key: r[0], free: true }))
  );
}
const ixMenge = () => (tdMethod().id === 'erna' ? 1 : 3);
const ixHat = k => !!(ixEigene(k).length || ixKarten(k).length || IX_AUFGABEN.tac[k]);
function ixUeben(k) {
  const eigene = ixEigene(k).slice(0, ixMenge()),
    karten = ixKarten(k).slice(0, ixMenge());
  HJ.s.ix = { k, d: hjToday() };
  hjSave();
  if (eigene.length)
    return trainingLaunch({
      go: () => {
        TC.inject = TC.mt = null;
        tacLeer();
        TC.own = { t: eigene[0].t, list: eigene, i: 0 };
        ls.set('ot-lsub', 'taktik');
        if (view === 'taktik') tacOpen();
        else guard(() => setView('taktik'));
      },
    });
  if (karten.length) {
    lpFreeRound = { cards: karten, target: karten.length, solved: 0 };
    return trainingLaunch({ action: 'lp', go: () => lpLaunch(lpFreeRound) });
  }
  trainingLaunch({
    go: () => {
      TC.own = TC.inject = TC.mt = null;
      tacLeer();
      TC.bs = { k, n: 3 };
      ls.set('ot-lsub', 'taktik');
      if (view === 'taktik') tacOpen();
      else guard(() => setView('taktik'));
    },
  });
}
// Nach drei Aufgaben geht es mit gemischter Taktik weiter.
function ixThema() {
  if (!TC.bs) return '';
  const { k } = TC.bs;
  if (--TC.bs.n < 1) TC.bs = null;
  return 'bs-' + k;
}
/* Karte auf „Heute“, wenn gerade keine Ursache im Vordergrund steht (58c). Sie führt zum Plan, dort wird geübt. */
function ixKarte() {
  const m = ixMuster(),
    war = HJ.s.ix;
  if (!m || (war?.k === m.k && hjToday(IX_PAUSE - 1) <= war.d)) return null;
  const x = ixEigene(m.k)[0],
    g = x && new Chess(x.fen);
  if (g) mvUci(g, x.pre);
  const brett = g ? { fen: g.fen(), flip: g.turn() === 'b' } : bsArt(m.k);
  return {
    id: 'struktur',
    line: T('bs.t'),
    ic: 'book',
    brett,
    t: T('bs.' + m.k),
    r: '',
    p: T('ix.grund', { n: m.f, m: m.n }),
    direkt: 1,
    acts: [{ t: T('start.go'), art: brett, go: () => bsOpen(m.k, { back: T('tab.today') }) }],
  };
}
/* Zugtiefe, an der es bei einer Ursache meist lag: die mittlere, erst ab drei Belegen */
function ixMeist(c, L = uwPartien().slice(0, UW_FENSTER)) {
  const z = L.flat()
    .filter(e => (e.s || e.c) === c && e.z)
    .map(e => e.z)
    .sort((a, b) => a - b);
  return z.length >= 3 ? z[Math.floor((z.length - 1) / 2)] : 0;
}
