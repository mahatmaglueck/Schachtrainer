/* ================= Reise: die Aufgaben des gewählten Trainers (#297) =================
   Direkt unter der Karte steht eine Reihe mit seinem Namen und Aufgaben zu seinem Schwerpunkt (Zuordnung von René, 30.12.2026).
   Es sind vorhandene Lernkarten, Eröffnungen, Bauernstrukturen und Endspiele. Auch der Stand kommt von dort, hier wird nichts gespeichert.
   Was du nach deinen Partien und Übungen gerade brauchst (ixBedarf), steht ganz vorn, auch wenn es schon einmal saß. Gibt es dazu offene
   Stellungen aus deinen Partien, kommen sie vor den Lernkarten (#300, dritter Teil).
   Neues steht vorn, heute Geübtes dahinter, Sicheres am Ende. Für die Hauptgeschichte ist nichts davon Pflicht.
   JR.lehre: Die Übung begann in dieser Reihe, zurück geht es zur Reise (trainingHome in 49-training.js). */
// k: Fähigkeiten aus LP_SKILLS auf einer Kachel, t: kurzer Name, max: höchstens so viele eigene Züge, eg: Endspiel
const LT = {
  gustav: [
    { k: [9], t: 'theme.mateIn1' },
    { k: [19], t: 'lt.grund', max: 2 },
    { k: [20], t: 'theme.mateIn2' },
  ],
  erna: [
    { k: [8], t: 'theme.hangingPiece' },
    { k: [13], t: 'lt.retten' },
    { k: [14], t: 'lt.tausch' },
    { k: [21], t: 'lt.abwehr' },
  ],
  theo: [
    { k: [16], t: 'lt.springer' },
    { k: [18, 25], t: 'theme.pin' },
    { k: [17], t: 'lt.doppel' },
    { k: [26], t: 'theme.skewer' },
  ],
  irina: [
    { eg: 'kqk' },
    { eg: 'krk' },
    { k: [23], t: 'lt.quadrat' },
    { eg: 'kpk' },
    { k: [31], t: 'lt.opposition' },
    { eg: 'kpkd' },
    { k: [32], t: 'lt.freibauer' },
    { eg: 'lucena' },
    { eg: 'philidor' },
  ],
};
// Welche eigenen Fehler zu einer Fähigkeit gehören. Beim Matt zählt, wie weit es war.
const ltMatt = (x, n) => {
    const g = new Chess(x.fen),
      L = [x.pre, ...(x.line?.length ? x.line : [x.best])].slice(0, 2 * n);
    return x.t === 'mate' && L.length === 2 * n && L.every(u => mvUci(g, u)) && g.in_checkmate();
  },
  LT_EIGEN = {
    9: x => ltMatt(x, 1),
    13: x => x.t === 'hang',
    20: x => ltMatt(x, 2),
    21: x => x.t === 'mated',
  };
function ltEigene(k) {
  const M = mistState();
  return mistDue()
    .filter(x => !M.ok[mistKey(x)] && k.some(id => LT_EIGEN[id]?.(x)))
    .slice(0, ixMenge());
}
const ltBraucht = k => k.some(id => UT_THEMEN[uwThema()]?.includes(id));
function ltGo(action, go) {
  JR.lehre = true;
  trainingLaunch({ action, go });
}
function ltThema({ k, t, max }) {
  const s = lpLoad(),
    heute = hjToday(),
    // Der erste Zug einer Karte ist der des Gegners.
    kurz = r => !max || r[2].split(' ').length <= 2 * max,
    cards = k
      .flatMap(id =>
        lpFreeRows(id, true)
          .filter(kurz)
          .slice(0, 3)
          .map((r, i) => ({ i, c: { id, key: r[0], free: true } })),
      )
      .sort((a, b) => a.i - b.i)
      .slice(0, tdMethod().id === 'erna' ? 1 : 3)
      .map(x => x.c),
    mein = Object.values(s.cards).filter(c => k.includes(c?.id) && c.day),
    n = mein.filter(c => !c.shown).length,
    eigene = ltEigene(k);
  return (
    (eigene.length || cards.length) && {
      id: 'thema-' + k[0],
      art: eigene.length ? utBild(eigene[0]) : artCard(cards[0]),
      braucht: ltBraucht(k),
      t: T(t),
      r: n ? T('tm.solved', { n }) : T('lt.neu'),
      done: k.every(id => lpReady(s.skills[id]) && !lpRefresh(s.skills[id])),
      heute: mein.some(c => c.day === heute),
      go: () => {
        if (eigene.length) {
          JR.lehre = true;
          return ixLos(eigene);
        }
        ltGo('lp', () => {
          lpFreeRound = { cards, target: cards.length, solved: 0 };
          lpLaunch(lpFreeRound);
        });
      },
    }
  );
}
function ltEndspiel(id) {
  const e = ENDG.find(x => x.id === id),
    r = egRes()[id];
  return {
    id: 'end-' + id,
    art: biEnd(e.fen),
    t: trRaw(e.t),
    r: T(r?.help ? 'tr.helped' : 'lt.neu'),
    done: r?.help === false,
    // Was für die eigene Stärke längst zu leicht ist, wartet hinten.
    heute: e.max < strategyElo(),
    go: () => ltGo('end', () => tdGo({ action: 'end', eg: id })),
  };
}
// Zu jeder Eröffnung gleich die Bauernstruktur, die daraus entsteht
function ltEroeffnung(rep) {
  const [auf, , plan] = lwSteps(rep),
    { bs } = LW[rep],
    stand = s => (s.n ? T('today.of', { n: s.n, m: s.m }) : T('lt.neu')),
    faellig = lqDue(bs);
  return [
    {
      id: 'line-' + rep,
      art: auf.art,
      t: auf.t,
      r: stand(auf),
      done: auf.done,
      go: () => ltGo('opening', () => auf.go()),
    },
    {
      id: 'bs-' + bs,
      art: plan.art,
      t: plan.t,
      tk: bs === 'hole' ? T('lt.feld') : '',
      r: faellig ? T('kz.due') : stand(plan),
      done: plan.done && !faellig,
      heute: plan.wait,
      go: () => {
        JR.lehre = true;
        (faellig ? lqOpen : bsOpen)(bs, {
          back: T('tab.hero'),
          home: () => goTab('held'),
          // Von der Seite geht es auch ans Brett. Dann bleibt der Rückweg gemerkt.
          done: quiet => {
            if (quiet) return;
            JR.lehre = false;
            if (view === 'held') hjRender();
          },
        });
      },
    },
  ];
}
function ltKacheln(id) {
  const L =
      id === 'fridolin'
        ? REP.flatMap((_, i) => ltEroeffnung(i))
        : LT[id].map(x => (x.eg ? ltEndspiel(x.eg) : ltThema(x))),
    rang = x => (x.braucht && !x.heute ? -1 : x.done ? 2 : x.heute ? 1 : 0);
  return L.filter(Boolean).sort((a, b) => rang(a) - rang(b));
}
// Als Reihe für jrShelves. Ohne Trainer gibt es keine.
function ltReihe() {
  const c = coach();
  if (!CO.on || hjLocked(c.id)) return [];
  // Ein neuer Trainer beginnt mit seiner ersten Aufgabe.
  if (JR.lehrer !== c.id) JR.shelf.jrLehre = 0;
  JR.lehrer = c.id;
  return [['jrLehre', jrKurz(c.id), ltKacheln(c.id), T('lt.f.' + c.id)]];
}
