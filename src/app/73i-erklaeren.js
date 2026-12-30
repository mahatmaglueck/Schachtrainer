/* ================= Erklär es mir (Idee von René, 30.12.2026, #246) =================
   Die zweite Stufe beim gemeinsamen Lernen (73b-zuzweitlernen.js): Bei jedem dritten Halbzug erklärt, wer gezogen hat, den Zug in
   eigenen Worten, und die andere Person fragt nach. So wechseln die Rollen von selbst. Danach zeigt der Trainer seine Erklärung.
   Bewertet wird nichts davon, und was jemand laut sagt, hört die App nicht.
   Ein Gerät: Frage und Auftrag stehen zusammen da. Zwei Geräte an einem Brett: Jeder liest nur das Eigene. Jeder für sich über die
   Nextcloud: Wer erklärt, schreibt einen Satz, wer wartet, beantwortet eine Frage des Trainers.
   Text und Knöpfe zeigt 73h-modi.js, über dem Brett oder als Gespräch. Wer am elektronischen Brett einfach weiterzieht, überspringt.
   L.em: {ich, gast: {n: bis zu welchem Halbzug erledigt, w: geschriebene Erklärung}, auf: aufgelöst bis, frage, quiz, text}.
   Der Server kennt nur n und w (Pairs.php, told). Die Erklärung des Trainers schickt er nie, sie steht erst da, wenn beide fertig sind. */
const EM_LANG = 200;
const zlZeigt = L => /^(see|tell|master)$/.test(L.st);
// Bei diesen Halbzügen wird erklärt, immer abwechselnd Weiß und Schwarz.
function emZuege(L) {
  const Z = [];
  for (let i = 2; i < L.halb;) {
    const da = !!zugText(L.l, i);
    if (da) Z.push(i);
    i += da ? 3 : 2;
  }
  return Z;
}
const emNeu = d => ({
  ich: { n: 0, w: '', ...d?.told?.[0] },
  gast: { n: 0, w: '', ...d?.told?.[1] },
  auf: 0,
  frage: 0,
  quiz: null,
  text: '',
});
// Der Zug, um den es gerade geht. offen heißt: Noch sind nicht beide fertig.
function emStand(L = ZZ.lern) {
  if (mode !== 'duo' || L?.st !== 'tell' || ZZ.fern?.zu) return null;
  const n = zzZahl();
  if (L.em.auf >= n || !emZuege(L).includes(n - 1)) return null;
  return {
    n,
    i: n - 1,
    wer: (n - 1) % 2 ? 'b' : 'w',
    ich: L.em.ich.n >= n,
    offen: L.em.ich.n < n || L.em.gast.n < n,
  };
}
// Der Pfeil für den nächsten Zug. Solange erklärt wird, zeigt er nichts, und den Zug der anderen Person verrät er nicht.
function zlPfeil(L) {
  if (L.l.falle) return faPfeil(L);
  const i = zzZahl();
  if (!zlZeigt(L) || i >= L.halb || emStand(L) || msOffen(L)) return '';
  if (ZZ.fern && !zfDran() && (!gbMeldet() || (L.st === 'tell' && emZuege(L).includes(i)))) return '';
  return L.l.uci[i];
}
// Vor dem Zug, an zwei Geräten: Nur wer ihn gleich erklärt, liest, wozu er gut ist.
function emVor(L) {
  const i = zzZahl();
  if (L.st !== 'tell' || !ZZ.fern || L.fertig || L.wort || !emZuege(L).includes(i)) return null;
  const n = zzName(zzAnders(ZZ.ich));
  return zfDran()
    ? [T('em.vor', { m: zlSan(L.l.uci[i]), t: zugText(L.l, i) }), T('em.danach', { n })]
    : [T('em.gleich', { n })];
}
/* Fragen, die zu diesem Zug passen. Schwächere bekommen zuerst, was auf dem Brett zu sehen ist, Stärkere zuerst den Plan. */
function emFragen(i) {
  const g = new Chess(lineFullFen(ZZ.lern.l, i)),
    schlag = g.moves({ verbose: true }).some(m => m.captured),
    m = mvUci(g, ZZ.lern.l.uci[i]),
    foe = m.color === 'w' ? 'b' : 'w',
    zielt = g.in_check()
      ? 'schach'
      : studyFind(g, p => p.color === foe && p.type !== 'k').some(q => studyHits(g, m.to, q)) && 'droht',
    sehen = [
      zielt,
      /[kq]/.test(m.flags) && 'rochade',
      m.captured && 'schlag',
      schlag && !m.captured && !g.in_check() && 'nicht',
      'besser',
    ].filter(Boolean),
    plan = ['plan', 'warum'];
  return (HJ.s.elo >= 1300 ? [...plan, ...sehen] : [...sehen, ...plan]).map(k => 'em.q.' + k);
}
const emFrage = (L, i) => {
  const F = emFragen(i);
  return T(F[L.em.frage % F.length]);
};
// Ist die andere Person woanders, stellt der Trainer die Frage selbst, mit Antworten, wo sich eine belegen lässt.
const emAllein = () => !!ZZ.fern && !gbDa();
function emQuiz(L, S) {
  if (!emAllein() || S.wer === ZZ.ich) return null;
  if (L.em.quiz?.n !== S.n) {
    const m = ZZ.g.history({ verbose: true })[S.i];
    L.em.quiz = { n: S.n, F: ZZ.g.in_check() || m.piece === 'k' ? null : moQuiz(ZZ.g, m, zzName(m.color)) };
  }
  return L.em.quiz.F;
}
// Fertig mit dem eigenen Teil. An einem Gerät gilt es für beide.
function emWeiter(S) {
  const L = ZZ.lern,
    E = L.em;
  E.ich = { n: S.n, w: S.wer === ZZ.ich ? E.text.trim().slice(0, EM_LANG) : '' };
  E.text = '';
  if (ZZ.fern) zlNotiz();
  else E.gast = { n: S.n, w: '' };
  draw();
}
function emZu(S) {
  const L = ZZ.lern;
  Object.assign(L.em, { auf: S.n, frage: 0 });
  L.pfeil = zlPfeil(L);
  draw();
}
/* Was jetzt groß dasteht: {t, klein, b: [[Text, Gold, was dann]], feld, stand}. Für 73h-modi.js. */
function emSatz(art) {
  const S = emStand(),
    vor = !S && art === 'g' && mode === 'duo' && ZZ.lern && emVor(ZZ.lern);
  if (vor) return { t: vor[0], klein: vor.slice(1), b: [], stand: zzStand(), zug: zfDran() };
  if (!S) return null;
  const L = ZZ.lern,
    E = L.em,
    ich = S.wer === ZZ.ich,
    n = zzName(zzAnders(ZZ.ich)),
    m = de(ZZ.g.history()[S.i]),
    t = zugText(L.l, S.i),
    andere = [T('em.andere'), false, () => (E.frage++, draw())],
    wort = E.gast.n >= S.n && E.gast.w ? T('em.wort', { n, w: E.gast.w }) : '',
    // Über dem Brett ist wenig Platz, dort sagt es schon der Satz.
    rolle = art === 'g' ? T(ich ? 'em.ich' : 'em.gast') : '';
  if (!S.offen) {
    const naechst = emZuege(L).some(i => i > S.i) && zzAnders(S.wer);
    return {
      t: T('em.auf', { t }),
      klein: [wort, ZZ.fern && ich ? T('em.du') : T('em.er', { n: zzName(S.wer) })].filter(Boolean),
      b: [[trRaw('Weiter'), true, () => emZu(S)]],
      stand: naechst ? (ZZ.fern && naechst === ZZ.ich ? T('em.dannich') : T('em.dann', { n: zzName(naechst) })) : '',
    };
  }
  if (!ZZ.fern)
    return {
      t: T('em.eins', { a: zzName(S.wer), b: zzName(zzAnders(S.wer)), m, q: emFrage(L, S.i) }),
      klein: [],
      b: [[T('em.zeig'), true, () => emWeiter(S)], andere],
      stand: '',
    };
  if (S.ich)
    return { t: T('em.warte', { n }), klein: [wort], b: [[trRaw('Überspringen'), false, () => emZu(S)]], stand: rolle };
  if (ich)
    return {
      t: T('em.sag', { n, m }),
      klein: [t],
      feld: emAllein() ? T('em.feld', { n }) : '',
      b: [[T('em.fertig'), true, () => emWeiter(S)]],
      stand: rolle,
    };
  const F = emQuiz(L, S),
    ok = [T('em.ok'), true, () => emWeiter(S)];
  if (F)
    return {
      t: F.ab == null ? F.t : F.sagt,
      klein: [wort],
      b: F.ab == null ? F.wahl.map((w, k) => [w, false, () => (moSagt(F, k), draw())]) : [ok],
      stand: '',
    };
  return {
    t: T(emAllein() ? 'em.denk' : 'em.hoer', { n, m, q: emFrage(L, S.i) }),
    klein: [wort],
    b: [ok, andere],
    stand: emAllein() ? '' : rolle,
  };
}
// Was der Server über beide weiß. Das eigene Gerät ist ihm manchmal voraus.
function emGemeldet(d) {
  const E = ZZ.lern?.st === 'tell' && ZZ.lern.em;
  if (!E || !d.told) return false;
  const war = JSON.stringify([E.ich, E.gast]);
  for (const [k, x] of [
    ['ich', d.told[0]],
    ['gast', d.told[1]],
  ])
    if (x.n >= E[k].n) E[k] = { n: x.n, w: x.w || (x.n === E[k].n ? E[k].w : '') };
  return war !== JSON.stringify([E.ich, E.gast]);
}
