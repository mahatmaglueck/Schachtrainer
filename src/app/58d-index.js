/* ================= Der Index: Merkmale zu jeder Stellung (#300, #309) =================
   Eine Einordnung für alles. Mitgelieferte Aufgaben ordnet tools/stellungsindex.cjs beim Bauen ein (data/stellungsindex.json),
   eigene Partien und Fehler dieselben Funktionen hier, sobald eine Partie bewertet ist. Tipps und Übungsauswahl fragen nur noch danach.
   Zu einem Fehler (summary.why.e) kommen dazu: bs Bauernstruktur, bo eigene Seite der Struktur, w Schwächen im eigenen Bauernbild
   (d Doppelbauer, i vereinzelt, r rückständig, f Freibauer, n mehr Bauerninseln als der Gegner), ws die Schwäche des Bauern, den
   die Strafe als Erstes nimmt, nm und ng das Thema beim Namen (58g-namen.js), z so viele Züge des Gegners weit musste man rechnen. Zur Partie
   (summary.why.bs) die Struktur, die sie prägte: {k, o, n Halbzüge}. Was sich nicht belegen lässt, fehlt.
   Kommt ein Merkmal dazu, steigt IX_V hier und INDEX in lib/Service/Analyser.php. Ältere Partien werden dann nachgeholt. */
const IX_V = 4,
  IX_PARTIEN = 20,
  IX_AB = 3,
  IX_PAUSE = 2;
// Zusammenhängende Gruppen von Bauern
const ixInseln = L =>
  [0, 1, 2, 3, 4, 5, 6, 7].filter(x => L.some(q => q[0] === x) && !L.some(q => q[0] === x - 1)).length;
// Was an einem Bauern schwach oder besonders ist
function ixArten(ich, er, [x, y]) {
  const neben = ich.filter(q => Math.abs(q[0] - x) === 1),
    vorn = ich.some(q => q[0] === x && q[1] > y),
    // Alle Nachbarn sind weiter vorn, und das Feld davor beherrscht ein gegnerischer Bauer.
    r = neben.every(q => q[1] > y) && er.some(q => Math.abs(q[0] - x) === 1 && q[1] === y + 2),
    f = !vorn && !er.some(q => Math.abs(q[0] - x) < 2 && q[1] > y);
  return (vorn ? 'd' : '') + (!neben.length ? 'i' : r ? 'r' : '') + (f ? 'f' : '');
}
function ixSchwach(fen, my) {
  const [ich, er] = ixBauern(fen, my),
    alle = ich.map(q => ixArten(ich, er, q)).join(''),
    n = ixInseln(ich);
  return [...'dirf'].filter(c => alle.includes(c)).join('') + (n > 2 && n > ixInseln(er) ? 'n' : '');
}
/* Der erste Bauer, den der Gegner nach dem Fehler gewinnt, und was an ihm schwach war. Nur wenn sein erster Schlag diesen Bauern trifft
   und es beim Bauern bleibt. Geht eine Figur verloren, lag es nicht am Bauern. Steht er doppelt, zählt jeder der beiden. */
function ixVerlust(lauf, my) {
  if (lauf.mate || lauf.net < 1 || lauf.net >= 3) return '';
  const i = lauf.ms.slice(0, lauf.n).findIndex(m => m.color !== my && m.captured),
    m = lauf.ms[i];
  if (m?.captured !== 'p' || m.flags.includes('e')) return '';
  const [ich, er] = ixBauern(lauf.gs[i].fen(), my),
    x = m.to.charCodeAt(0) - 97,
    y = my === 'w' ? +m.to[1] : 9 - m.to[1];
  if (ich.filter(q => q[0] === x).length > 1) return 'd';
  return ixArten(ich, er, [x, y])[0] || '';
}
/* Weitere Strukturen, nur zum Einordnen. Sie gelten erst, wenn keine der zwölf aus 66b-bauern.js passt, und stehen vom Genauen zum Allgemeinen.
   Für sie gibt es noch keinen geprüften Plan. Deshalb gibt es dazu keinen Tipp, keine Übung und keine Seite: ixPlan entscheidet das.
   Bekommt eine Struktur ihren Plan, zieht sie nach BS um. Regel: a eigene Bauern, b gegnerische, beide von der eigenen Seite aus gesehen
   (Reihe 2 ist die Grundstellung). a('c4 d4') alle da, a.auf('e') steht einer auf der Linie, a.auf('c') zählt sie. */
const IX_WEITERE = [
  // Wolga-Gambit: Schwarz hat a- und b-Bauer gegeben
  ['wolga', (a, b) => a('d5') && b('c5 d6') && !b.auf('a') && !b.auf('b') && a.auf('a') && a.auf('b')],
  ['benoni', (a, b) => a('d5') && !a.auf('c') && b('c5 d6') && !b.auf('e')],
  // Geschlossenes Benoni ohne e5
  ['benalt', (a, b) => a('c4 d5') && b('c5 d6')],
  ['nimzo', (a, b) => a('c3 c4 d4') && !!b.auf('c')],
  ['gruenf', (a, b) => a('c3 d4 e4') && !b.auf('d') && b('g6')],
  ['span', (a, b) => a('c3 d4 e4') && b('d6 e5')],
  ['spantausch', (a, b) => a('e4') && !a.auf('d') && !b.auf('e') && b.auf('c') > 1],
  ['drache', (a, b) => a('e4') && !a.auf('d') && b('d6 g6') && !b.auf('c') && !!b.auf('e')],
  ['schev', (a, b) => a('e4') && !a.auf('d') && b('d6 e6') && !b.auf('c')],
  ['paulsen', (a, b) => a('e4') && !a.auf('d') && b('d7 e6') && !b.auf('c')],
  ['leningr', (a, b) => a('c4 d4') && b('d6 f5 g6')],
  ['katal', (a, b) => a('c4 d4 g3') && b('d5 e6')],
  ['slaw', (a, b) => a('c4 d4') && b('c6 d5')],
  ['dgambit', (a, b) => a('c4 d4') && b('d5 e6')],
  ['damenind', (a, b) => a('c4 d4') && b('b6 e6') && (b('d7') || b('d6'))],
  ['botw', (a, b) => a('c4 d3 e4 g3') && !!b.auf('e')],
  ['engl', (a, b) => a('c4 d3 g3') && b('e5')],
  ['kiangriff', (a, b) => a('d3 e4 g3') && b('d5 e6')],
  ['london', (a, b) => a('c3 d4 e3') && b('d5') && !!b.auf('e')],
  ['pirc', (a, b) => a('d4 e4') && b('d6 g6') && b('e7')],
  ['zentrum', (a, b) => a('d4 e4') && (!b.auf('d') || !b.auf('e'))],
  ['kgambit', (a, b) => a('e4') && !a.auf('f') && !b.auf('e') && !!b.auf('d')],
  ['klein', (a, b) => a('e4') && !a.auf('d') && b('d6') && !b.auf('e') && !!b.auf('c')],
  ['rubin', (a, b) => a('d4') && !a.auf('e') && !b.auf('d') && b('e6') && !!b.auf('c')],
  ['franztausch', (a, b) => a('d4') && !a.auf('e') && b('d5') && !b.auf('e') && !!a.auf('c') && !!b.auf('c')],
  // Ohne d- und e-Bauern auf beiden Seiten
  ['offen', (a, b) => ![a, b].some(x => x.auf('d') || x.auf('e')) && a.n + b.n > 5],
];
// Eigene und gegnerische Bauern, beide von der Seite der Farbe my aus gesehen
function ixBauern(fen, my) {
  const L = { w: [], b: [] };
  fen
    .split(' ')[0]
    .split('/')
    .forEach((r, y) => {
      let x = 0;
      for (const c of r) {
        if (+c) x += +c;
        else {
          if (c === 'P' || c === 'p') L[c === 'P' ? 'w' : 'b'].push([x, my === 'w' ? 8 - y : y + 1]);
          x++;
        }
      }
    });
  return [L[my], L[my === 'w' ? 'b' : 'w']];
}
function ixFind(fen) {
  const s = bsFind(fen);
  if (s) return s;
  const seiten = ['w', 'b'].map(side => [
    side,
    ...ixBauern(fen, side).map(L => {
      const da = new Set(L.map(([x, y]) => 'abcdefgh'[x] + y)),
        f = felder => felder.split(' ').every(q => da.has(q));
      f.auf = linie => L.filter(q => 'abcdefgh'[q[0]] === linie).length;
      f.n = L.length;
      return f;
    }),
  ]);
  for (const [k, passt] of IX_WEITERE)
    for (const [side, a, b] of seiten) {
      // b zählt in den Regeln wie üblich: Die eigene Reihe 2 ist die 7 des Gegners.
      if (passt(a, b)) return { k, side };
    }
  return null;
}
// Nur Strukturen mit geprüftem Plan kommen in Tipps, Übungen und auf eine Seite.
function ixPlan(k) {
  return !!bsOf(k);
}
function ixMerkmale(fen, my) {
  const s = ixFind(fen),
    w = ixSchwach(fen, my);
  return { ...(s ? { bs: s.k, bo: s.side === my ? 1 : 0 } : {}), ...(w ? { w } : {}) };
}
// Der wievielte Zug des Gegners die Strafe zeigt. lauf: seine Zugfolge nach dem Fehler (wegLauf)
function ixTiefe(lauf) {
  return lauf.mate || lauf.net >= 2 ? Math.min(9, Math.ceil(lauf.n / 2)) : 0;
}
/* Was zu einer bewerteten Partie gespeichert wird: Ursachen und Merkmale je Fehler, dazu die Struktur der Partie. null: nicht lesbar */
function ixPartie(pgn, an, my, wahl, lob) {
  const e = uwAus(pgn, an, my, wahl);
  if (!e) return null;
  // Eine Struktur mit Plan geht vor, auch wenn eine andere länger stand.
  const p = parseGamePgn(pgn),
    { fens } = p,
    stufe = uwStufe(an, my),
    l = lbAus({ ...p, clocks: lpReadClocks(pgn) }, an, my, i => ['blun', 'mmate'].includes(stufe(i)), lob),
    s = bsLang(fens) || bsLang(fens, ixFind);
  return {
    v: 1,
    ix: IX_V,
    ...(s ? { bs: { k: s.k, o: s.side === my ? 1 : 0, n: Math.min(999, s.n) } } : {}),
    e,
    ...(l ? { l } : {}),
  };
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
  if (bsOf(k)?.s) {
    const s = ixWeg(k);
    return s.f ? T('ix.weg', { n: s.f, m: s.n }) : '';
  }
  const s = ixStand(k);
  return s.n ? T('ix.mine', s) : '';
}
// Ein Tipp erst, wenn mehrere Partien dafür sprechen: in mindestens drei ein Fehler, und das in jeder zweiten mit dieser Struktur.
function ixMuster() {
  const L = ixPartien().slice(0, IX_PARTIEN);
  return (
    BS.map(b => ixStand(b.k, L))
      .filter(s => s.f >= IX_AB && 2 * s.f >= s.n)
      .sort((a, b) => b.f - a.f || a.n - b.n)[0] ||
    // Sonst eine Schwäche, die in mindestens drei Partien einen Bauern gekostet hat. Viele Inseln nur, wenn keine einzelne Art auffällt.
    BSW.map(b => ixWeg(b.k, L))
      .filter(s => s.f >= IX_AB)
      .sort((a, b) => (a.k === 'sn') - (b.k === 'sn') || b.f - a.f)[0] ||
    null
  );
}
// Gehört ein Fehler zu dieser Struktur oder zu diesem schwachen Bauern?
const ixGilt = (k, e) => (bsOf(k)?.s ? !!e.ws && (k === 'sn' ? !!e.w?.includes('n') : k === 's' + e.ws) : e.bs === k);
// In wie vielen der letzten Partien so ein Bauer verloren ging
function ixWeg(k, L = ixPartien().slice(0, IX_PARTIEN)) {
  return {
    k,
    n: L.length,
    f: L.filter(g => g.summary.why.e.some(e => ixGilt(k, e) && (e.s || e.c) !== 'zeit')).length,
  };
}

/* ---- Üben nach Struktur: erst eigene Stellungen, dann Lernkarten, dann Taktik ---- */
function ixEigene(k) {
  const M = mistState();
  return Object.values(MISTS.by || {})
    .flat()
    .filter(x => x.why && ixGilt(k, x.why) && !M.ok[mistKey(x)] && M.at[mistKey(x)] !== hjToday());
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
// Eigene Stellungen als Runde am Brett. x: was sie sich merken soll
function ixLos(list, x = {}) {
  trainingLaunch({
    go: () => {
      TC.inject = TC.mt = null;
      tacLeer();
      TC.own = { t: list[0].t, list, i: 0, ...x };
      ls.set('ot-lsub', 'taktik');
      if (view === 'taktik') tacOpen();
      else guard(() => setView('taktik'));
    },
  });
}
const ixMenge = () => (tdMethod().id === 'erna' ? 1 : 3);
const ixHat = k => ixPlan(k) && !!(ixEigene(k).length || ixKarten(k).length || IX_AUFGABEN.tac[k]);
function ixUeben(k) {
  const eigene = ixEigene(k).slice(0, ixMenge()),
    karten = ixKarten(k).slice(0, ixMenge());
  HJ.s.ix = { k, d: hjToday() };
  hjSave();
  if (eigene.length) return ixLos(eigene);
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
  const x = ixEigene(m.k)[0];
  // Bei der Struktur zählt das ganze Brett.
  const brett = x ? { ...utBild(x), zoom: 0 } : bsArt(m.k);
  return {
    id: 'struktur',
    line: T('bs.t'),
    ic: 'book',
    brett,
    t: T('bs.' + m.k),
    r: '',
    p: T(bsOf(m.k).s ? 'ix.weg' : 'ix.grund', { n: m.f, m: m.n }),
    direkt: 1,
    acts: [{ t: T('start.go'), art: brett, go: () => bsOpen(m.k, { back: T('tab.today') }) }],
  };
}
/* Zugtiefe, an der es bei einer Ursache meist lag: die mittlere, erst ab drei Belegen */
function ixMeist(c, L = [...uwPartien().slice(0, UW_FENSTER), HJ.s?.ixe || []]) {
  const z = L.flat()
    .filter(e => (e.s || e.c) === c && e.z)
    .map(e => e.z)
    .sort((a, b) => a - b);
  return z.length >= 3 ? z[Math.floor((z.length - 1) / 2)] : 0;
}
