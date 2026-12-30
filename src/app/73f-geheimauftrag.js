/* ================= Geheimauftrag (#245) =================
   Zu zweit eine Eröffnung aufsagen, und eine Person soll dabei einmal heimlich vom gelernten Weg abweichen. Die andere muss die richtige
   Antwort finden. Danach erklärt der Trainer beiden, was an dem Zug schwächer oder nur anders war. Damit endet die Runde.
   Es ist die letzte Stufe der gemeinsamen Lektion (73b-zuzweitlernen.js). Zum Lernstand zählt sie nicht, sie folgt ja nicht der Variante.
   Die Abweichungen und Antworten sind vorher gerechnet (tools/auftraege.cjs).
   An einem Gerät wird es weitergereicht, und erst ein Tipp zeigt den Auftrag. An zwei Geräten lost der Server aus, wer ihn bekommt, und
   sagt es nur dieser Person (note.s). Das andere Gerät erkennt die Abweichung erst, wenn sie auf dem Brett steht.
   Meist passt der Auftrag zu dem, was die antwortende Person üben sollte (#300). Ihr Gerät meldet dafür nur Losnummern (note.w), nie den
   Grund, und ein Drittel der Lose bleibt frei. So verrät der Auftrag niemandem, woran die andere Person arbeitet. Es steht auch nirgends.
   L.ga: {i, u, art, ok, warum, wer}. i ist der Halbzug der Abweichung, ok sind die richtigen Antworten, die erste wird erklärt. */
const gaListe = L => (AUFTRAEGE[zlSchluessel(L.l)] || []).filter(x => x[0] + 1 < L.halb);
const gaAus = ([i, u, art, ok, warum]) => ({ i, u, art, ok: ok.split(' '), warum, wer: i % 2 ? 'b' : 'w' });
function gaLos(n) {
  return Math.floor(Math.random() * n);
}
// Welche Antworten bei welcher Ursache helfen, nach dem Grund aus der Liste. Bei Zeitnot hilft hier nichts Bestimmtes.
const GA_HILFT = {
    rush: ['win', 'safe', 'weich', 'deckt'],
    miss: ['win', 'x', 'mate', 'safe', 'weich'],
    calc: ['win', 'mate', 'check'],
    plan: ['entw', 'mitte', 'oo', 'att'],
    wert: ['x'],
    nach: ['safe', 'weich', 'deckt'],
  },
  GA_WUENSCHE = 6,
  // Was hier schon beantwortet wurde, wünscht sich dieses Gerät nicht noch einmal.
  GA_DA = new Set();
const gaKenn = (L, x) => [zlSchluessel(L.l), x[0], x[1]].join('|');
const gaFarbe = (L, c) => gaListe(L).filter(x => (x[0] % 2 ? 'b' : 'w') === c);
// Die Aufträge der Farbe c, deren Antwort gerade fehlt, als Stellen in der Liste dieser Farbe
function gaPasst(L, c) {
  const m = ixBedarf(),
    hilft = (m?.art === 'da' && GA_HILFT[m.c]) || [];
  return gaFarbe(L, c)
    .map((x, i) => (hilft.includes(x[4].split(' ')[0]) && !GA_DA.has(gaKenn(L, x)) ? i : -1))
    .filter(i => i >= 0);
}
// Als Losnummern, die wie jede andere aussehen. Leer, wenn gerade nichts Bestimmtes fehlt.
function gaWunsch(L) {
  if (!L || L.l.falle || L.l.meister) return;
  const w = {};
  for (const c of ['w', 'b']) {
    const n = gaFarbe(L, c).length,
      P = gaPasst(L, c);
    while (P.length > GA_WUENSCHE) P.splice(gaLos(P.length), 1);
    w[c] = P.map(i => i + n * (1 + gaLos(Math.floor((9999 - i) / n))));
  }
  return w;
}
// Der Auftrag für eine Farbe. los wählt ihn aus, alt ist der von eben, damit nicht gleich derselbe kommt.
function gaWahl(L, c, los, alt) {
  const alle = gaFarbe(L, c),
    neu = alle.filter(x => x[1] !== alt?.u || x[0] !== alt?.i),
    W = neu.length ? neu : alle;
  return W.length ? gaAus(W[(los ?? gaLos(W.length)) % W.length]) : null;
}
const gaZuege = () => ZZ.g.history({ verbose: true }).map(m => m.from + m.to + (m.promotion || ''));
/* Was auf dem Brett steht, geht vor: Ist jemand schon abgewichen, gilt dieser Zug. Sagt, ob die Antwort darauf schon da ist. */
function gaStand(L) {
  if (L.l.falle) return faErkannt(gaZuege(), L.l);
  if (L.st !== 'secret') return false;
  const U = gaZuege(),
    i = U.findIndex((u, k) => u !== L.l.uci[k]);
  if (i < 0) return false;
  if (L.ga?.i !== i || L.ga.u !== U[i]) {
    const x = gaListe(L).find(x => x[0] === i && x[1] === U[i]);
    // Eine andere Fassung der App kennt vielleicht andere Aufträge. Dann gilt jede Antwort, nur ohne Erklärung.
    L.ga = x ? gaAus(x) : { i, u: U[i], ok: [], wer: i % 2 ? 'b' : 'w' };
  }
  if (U.length > i + 1 && L.ga.wer !== ZZ.ich) GA_DA.add(gaKenn(L, [i, U[i]]));
  return U.length > i + 1;
}
// Diese Züge gelten gerade: der Auftrag, eine richtige Antwort darauf oder der gelernte Zug
function zlSoll(L = ZZ.lern, i = zzZahl()) {
  const G = L.ga;
  if (L.l.falle) return faSoll(L, i);
  if (G?.i === i) return [G.u];
  if (G && G.i + 1 === i) return G.ok.length ? G.ok : ZZ.g.moves({ verbose: true }).map(uciOf);
  return [L.l.uci[i]];
}
const gaZug = G => {
  const g = new Chess(lineFullFen(ZZ.lern.l, G.i)),
    soll = mvUci(new Chess(g.fen()), ZZ.lern.l.uci[G.i]);
  return { g, l: de(soll.san), m: de(mvUci(g, G.u).san) };
};
function gaText() {
  const G = ZZ.lern.ga,
    { l, m } = gaZug(G);
  return T('ga.ist', { z: (G.i >> 1) + 1, m, l });
}
// Was beim falschen Versuch zu sagen ist. Leer heißt: ein gewöhnlicher Zug der Variante.
function gaFalsch(L, i, u) {
  const G = L.ga;
  if (G?.i === i) return T('ga.jetzt');
  if (G && G.i + 1 === i) return T('ga.nein', { m: zlSan(u), d: gaZug(G).m });
  return '';
}
/* Nach der Antwort, für beide in denselben Worten: was der Auftrag war, wozu die Antwort gut ist und was sonst gekommen wäre. */
function gaWort(L) {
  const G = L.ga;
  if (!G?.warum) return T('ga.fertig');
  const { g, l, m } = gaZug(G),
    u = gaZuege()[G.i + 1],
    name = x => de(mvUci(new Chess(g.fen()), x).san),
    a = name(G.ok[0]),
    b = name(u),
    [k, ...felder] = G.warum.split(' ');
  mvUci(g, G.ok[0]);
  const s = { m: a, l: felder.map(q => pieceAt(g, q)).join(', ') },
    grund = {
      mate: () => T('weg.mate', s),
      win: () => T('ga.win', s),
      check: () => T('weg.check', s),
      oo: () => T('zug.oo'),
      att: () => T('weg.att', s),
      safe: () => T('ga.safe', s),
      weich: () => T('ga.safe', s) + ' ' + T('weg.att', s),
      x: () => T('ga.x', s),
      deckt: () => T('ga.deckt', s),
      mitte: () => T('ga.mitte', s),
      entw: () => T('open.good.develop', s),
    }[k];
  return [
    T(G.art ? 'ga.schwach' : 'ga.anders', { m, l }),
    a === b ? T('ga.gut', { m: a }) : T('ga.auch', { m: b, a }),
    grund?.(),
    T('ga.lern', { l }),
    zugText(L.l, G.i),
  ]
    .filter(Boolean)
    .join(' ');
}

/* ---------- Den Auftrag zeigen ---------- */
// An einem Gerät: erst weiterreichen, dann aufdecken. Vorher steht nichts davon auf der Seite.
function gaSeite() {
  const G = ZZ.lern?.ga;
  if (!G) return;
  const n = zzName(G.wer),
    s = hjPage(
      'gaw',
      esc(T('zw.secret')),
      `<div id="gaB"><p class="hint">${esc(T('ga.gib', { n }))}</p></div><div class="cupTun"><button type="button" class="btn pri" id="gaZ">${esc(T('ga.zeig'))}</button></div>`,
    );
  $('gaZ').onclick = () => {
    const { g } = gaZug(G);
    $('gaB').innerHTML =
      `<div class="cupMein">${tdArt({ fen: g.fen(), flip: G.wer === 'b', last: G.u })}<span><b>${esc(gaText())}</b></span></div><p class="hint">${esc(T('ga.psst', { n: zzName(zzAnders(G.wer)) }))}</p>`;
    $('gaZ').textContent = T('ga.ok');
    $('gaZ').onclick = () => s.__close();
  };
}
// Nochmal nachsehen, solange der Zug noch nicht auf dem Brett steht. An zwei Geräten geht das nur beim eigenen.
const gaTaten = () => {
  const G = ZZ.lern.ga;
  return !G || zzZahl() > G.i || (ZZ.fern && G.wer !== ZZ.ich)
    ? []
    : [
        {
          k: 'auftrag',
          ic: 'mask',
          t: T('ga.nach'),
          f: () => {
            if (!ZZ.fern) return gaSeite();
            ZZ.lern.wort = gaEigen();
            draw();
          },
        },
      ];
};
const gaEigen = () => gaText() + ' ' + T('ga.psst', { n: zzName(zzAnders(ZZ.ich)) });
