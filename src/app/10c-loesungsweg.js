/* ================= Lösungsweg =================
   Nach der Lösung erklärt der Trainer Zug für Zug, warum sie gut ist, bis man den Gewinn auf dem Brett sieht. Davor hilft er mit
   jedem Fehlversuch ein Stück mehr. Gilt für „Deine Fehler“ und normale Taktikaufgaben, der Zugteil auch für die Partieanalyse.
   Gesagt wird nur, was sich aus der Stellung oder aus der gespeicherten Zugfolge ergibt. Lernkarten behalten ihre eigene Frage. */
const WEG_ZUG = /^([a-h][1-8]){2}[qrbn]?$/,
  WEG_MAX = 12;
const uciOf = m => m.from + m.to + (m.promotion || '');
const tacFree = () => !!TC.p && !TC.p.lp;

/* ---- Rechnen auf dem Brett ---- */
const wegBal = (g, me) =>
  studyFind(g, p => p.type !== 'k').reduce(
    (n, s) => n + THINK_VAL[g.get(s).type] * (g.get(s).color === me ? 1 : -1),
    0,
  );
// Was die Seite am Zug auf einem Feld höchstens gewinnt, alle Rückschläge mitgezählt.
const wegTake = g =>
  Math.max(
    0,
    ...[...new Set(g.moves({ verbose: true }).flatMap(m => (m.captured ? [m.to] : [])))].map(s => openSee(g, s)),
  );
// Was dem Spieler c in dieser Stellung droht: ein Matt im nächsten Zug und Figuren, die wirklich verloren gehen.
function wegDroht(g, c) {
  const t = thinkTurn(g, c === 'w' ? 'b' : 'w');
  if (!t) return { mate: null, sq: [] };
  const sq = [
    ...new Set(t.moves({ verbose: true }).flatMap(m => (m.captured && !'pk'.includes(m.captured) ? [m.to] : []))),
  ];
  return { mate: openMate(t), sq: sq.filter(s => openSee(t, s) >= 2) };
}
/* Spielt die Zugfolge und merkt, wo sie sich auszahlt. ms: die Züge, g: Stellungen davor und danach, n: so viele Züge erklären,
   mate: endet im Matt für die eigene Seite, net: Gewinn in Bauern, wenn danach nichts mehr zurückgeschlagen werden kann. */
function wegLauf(fen, line, ganz) {
  const g = new Chess(fen),
    me = g.turn(),
    base = wegBal(g, me),
    ms = [],
    gs = [new Chess(fen)],
    wert = [];
  for (const u of line.slice(0, WEG_MAX)) {
    const m = WEG_ZUG.test(u) && mvUci(g, u);
    if (!m) break;
    ms.push(m);
    gs.push(new Chess(g.fen()));
    if (g.in_checkmate()) return { me, ms, gs, n: ms.length, mate: m.color === me, net: 0 };
    wert.push(m.color === me ? wegBal(g, me) - base - wegTake(g) : null);
  }
  const mein = wert.flatMap((v, i) => (v == null ? [] : [i]));
  if (!mein.length) return { me, ms, gs, n: 0, mate: false, net: 0 };
  const ziel = wert[mein.at(-1)];
  let ende;
  if (ganz) ende = mein.at(-1);
  else if (ziel >= 1) ende = mein.find((i, k) => mein.slice(k).every(j => wert[j] >= Math.max(1, 0.7 * ziel)));
  // Kein Gewinn: Ein Tausch wird zu Ende gespielt, sonst reicht der eine Zug.
  else ende = ms[0].captured ? (mein.find(i => !wegTake(gs[i + 1])) ?? mein[0]) : 0;
  // Wird sofort zurückgeschlagen, gehört die Antwort darauf noch dazu. Erst dann sieht man den Gewinn auf dem Brett.
  while (ms[ende + 1]?.captured && ms[ende + 1].to === ms[ende].to && ms[ende + 2]) ende += 2;
  return { me, ms, gs, n: ende + 1, mate: false, net: wert[ende] };
}

/* ---- Worum geht es? ----
   Die Frage des Trainers richtet sich nach dem, was der gesuchte Zug erreicht, nicht danach, was sonst auf dem Brett steht. */
function wegZiel(fen, line, art) {
  const L = wegLauf(fen, line),
    g = L.gs[0],
    a = L.gs[1],
    m = L.ms[0];
  if (!m) return 'think';
  if (L.mate || art === 'mate') return 'mate';
  if (m.piece === 'p' && L.ms.some((x, i) => i % 2 === 0 && x.promotion)) return 'promote';
  if (L.net >= 1) return 'win';
  if (!g.in_check()) {
    const vor = wegDroht(g, L.me),
      nach = wegTake(a);
    if (vor.mate && !openMate(a)) return 'defend';
    if (vor.sq.length && nach < 2 && !openMate(a)) return 'defend';
  }
  if (m.captured) return wegTake(a) ? 'trade' : 'win';
  const jetzt = wegDroht(a, a.turn()),
    // Die Drohung muss neu sein, sonst gewinnt der Zug kein Tempo.
    alt = wegDroht(g, a.turn());
  if (a.in_check() || (jetzt.mate && !alt.mate) || jetzt.sq.some(s => !alt.sq.includes(s))) return 'tempo';
  return 'nbrq'.includes(m.piece) ? 'improve' : 'think';
}
// Die Lösung ab der jetzigen Stellung. Bei eigenen Fehlern steht die ganze Zugfolge in line, sonst nur der beste Zug.
function wegLinie() {
  const x = TC.p?.own,
    want = TC.sol[TC.step];
  if (!x) return TC.sol.slice(TC.step);
  return x.line?.[0] === want ? x.line : [want];
}
const tippZiel = () => wegZiel(TC.g.fen(), wegLinie(), TC.p?.own?.t);
const goalAsk = (z, fen) => {
  const id = coOnL() ? coach().id : 'theo';
  return tnWahl('goal.' + z + (id === 'theo' ? '' : '.' + id), fen);
};
// Hat der Gegner gerade geschlagen, und die Lösung nimmt auf demselben Feld zurück?
function tippZurueck(m) {
  const vor = TC.g.history({ verbose: true }).at(-1);
  return !!m.captured && !!vor?.captured && vor.to === m.to;
}

/* ---- Hilfe in fünf Stufen ----
   1 die passende Frage · 2 worauf man achten soll · 3 ein klarer Hinweis · 4 die Figur leuchtet auf · 5 die Lösung wird angeboten.
   Jeder Fehlversuch und jeder „Tipp“ geht eine Stufe weiter. Beim nächsten Zug derselben Aufgabe beginnt es von vorn. */
function tippStart() {
  const c = T(TC.g.turn() === 'w' ? 'own.white' : 'own.black');
  return `<span data-still>${esc(T(TC.g.in_check() ? 'tipp.startx' : 'tipp.start', { c }))}</span>`;
}
function tippText(n) {
  const want = TC.sol?.[TC.step],
    fen = TC.g.fen(),
    a = new Chess(fen),
    m = want && mvUci(a, want);
  if (!m) return T('goal.think');
  // Hat die Aufgabe einen Namen und kennt ihn der Trainer, fragt er danach (58g-namen.js).
  const thema = n === 1 && TC.step === 1 && nmFrage(nmAufgabe());
  if (thema) return thema;
  const z = tippZiel();
  // Matt in einem Zug: Dann darf der Trainer es auch so sagen.
  if (n === 1) return goalAsk(z === 'mate' && a.in_checkmate() ? 'mate1' : z, fen);
  if (n === 2) {
    if (z === 'mate') return (a.in_checkmate() && tacNudge(TC.g, want)) || tnT('acht.mate', fen);
    if (z === 'think') return thinkQ(4, coOnL() ? coach().id : '');
    if (z === 'defend')
      return wegDroht(TC.g, m.color).mate ? thinkQ(7, coOnL() ? coach().id : '') : tnT('acht.defend', fen);
    // „Ungedeckt“ nur sagen, wenn die Figur, die am Ende fällt, es jetzt wirklich ist.
    if (z === 'win' && m.captured && m.captured !== 'p' && !thinkDefended(TC.g, m.to)) return tnT('acht.frei', fen);
    return tnT('acht.' + z, fen);
  }
  if (n === 3) {
    if (m.promotion) return T('tipp.pawn', { file: m.from[0] });
    // Bei einem Matt in einem Zug ist „Schach“ keine Hilfe mehr, die Linie schon.
    if (a.in_check() && !a.in_checkmate()) return tnT('tipp.check', fen);
    if (m.captured && !a.in_checkmate())
      return tnT(
        rtTausch(TC.g.fen(), wegLinie()) ? 'rt.tausch' : coOnL() && tippZurueck(m) ? 'tipp.back' : 'tipp.take',
        fen,
      );
    return T('tipp.file', { file: m.to[0] });
  }
  if (n === 4) return coOnL() ? tnT('tn.square', fen) : 'Tipp: Diese Figur zieht.';
  return tnT('tipp.loes', fen);
}
function tippWeiter() {
  TC.tipp = Math.min(5, (TC.tipp || 0) + 1);
  // hintStage 2 heißt überall: Die Figur ist gezeigt, als Nächstes kommt die Lösung.
  TC.hintStage = TC.tipp >= 4 ? 2 : 1;
  if (TC.tipp >= 4) hintSq = TC.sol[TC.step].slice(0, 2);
  return esc(tippText(TC.tipp));
}
// Warum der versuchte Zug nicht geht. Nur mit Beleg: Matt, ein Verlust oder der Zug aus der Partie.
function tippGrund(r) {
  const fen = TC.g.fen();
  let hit = null,
    weg = false,
    tief = '',
    dann = null;
  try {
    hit = replyExplain(fen, r.u);
    weg = !hit && !!lpRuleLoss(TC.g, r.u);
    // Wie weit hat er gerechnet? (10d-rechentiefe.js)
    const x = rtStufe(fen, r.u, wegLinie());
    rtFehler(x);
    dann = x?.n === 1 && !hit && rtAntwort(fen, r.u, r.dann);
    tief = rtSatz(x, hit, dann);
  } catch (e) {
    stErr(e);
  }
  TC.reply = hit ? { fen, line: hit.line } : dann ? { fen, line: [r.u, uciOf(dann)] } : null;
  const m = de(r.mv.san);
  if (hit) return (tief && tief + ' ') + tnWeh(fen, r.u, hit);
  if (tief) return tief;
  if (weg) return tnT('tipp.att', fen, { t: r.u.slice(2, 4) });
  return tnT(TC.p?.own?.mine === r.u ? 'tipp.game' : 'tipp.no', fen + r.u, { m });
}
function tippMiss(r) {
  TC.help = true;
  const grund = tippGrund(r);
  // In der höchsten Stufe kommt der nächste Hinweis nur auf „Tipp“.
  TC.msg = esc(grund) + (zhStufe() === 3 ? '' : ' ' + tippWeiter());
  draw();
  boardNo($('board'), r.u.slice(2, 4));
  // Das Trainerbild läge sonst auf dem Pfeil der Antwort.
  if (TC.reply) return cofCancel();
  coFly('nachdenklich', r.u.slice(2, 4), { noText: true });
}

/* ---- Ein Satz je Zug ---- */
/* Wie viel ein Satz verrät: 1 nur, dass gezogen wurde, 2 ein Schlag oder Schach, 3 eine Idee. Danach richtet sich die Schrittgröße
   der Partieanalyse (moSchritte in 21b-momente.js). */
const WEG_GEWICHT = k =>
  /^(ok|back|er\.(ok|back|only|check))$/.test(k) ? 1 : /^(x|er\.x)\.|^(check|dazu|was|er\.gibt)$/.test(k) ? 2 : 3;
function wegSatz(L, i, z) {
  const m = L.ms[i],
    vor = L.gs[i],
    nach = L.gs[i + 1],
    prev = L.ms[i - 1],
    s = { m: de(m.san) },
    mein = m.color === L.me,
    zurueck = m.captured && prev?.captured && prev.to === m.to,
    out = [],
    sag = (k, v) => {
      out.w = Math.max(out.w || 0, WEG_GEWICHT(k));
      out.push(T('weg.' + k, v || s));
    };
  if (nach.in_checkmate()) return [T('weg.mate', s)];
  if (!mein) {
    if (zurueck) {
      sag('er.back');
      if (i + 1 < L.n && !z.tausch && wegBal(nach, L.me) === wegBal(L.gs[0], L.me)) {
        z.tausch = true;
        sag('er.tausch');
      }
    } else if (m.captured) sag('er.x.' + m.captured);
    else if (vor.moves().length === 1) sag('er.only');
    else if (vor.in_check()) sag('er.check');
    else sag(nach.in_check() ? 'er.gibt' : 'er.ok');
    return out;
  }
  const liste = sq => sq.map(q => pieceAt(nach, q)).join(', '),
    // Angegriffen heißt hier: höherer Wert oder ungedeckt, also wirklich in Gefahr. Der König zählt über „Schach“.
    ziele = studyFind(
      nach,
      (p, q) =>
        p.color !== m.color &&
        !'pk'.includes(p.type) &&
        studyHits(nach, m.to, q) &&
        (THINK_VAL[p.type] > THINK_VAL[m.promotion || m.piece] || !thinkDefended(nach, q)),
    ),
    droht = vor.in_check() ? { mate: null, sq: [] } : wegDroht(vor, m.color),
    danach = nach.moves({ verbose: true });
  if (m.promotion) sag('promo');
  else if (m.captured) {
    sag(zurueck ? 'back' : 'x.' + m.captured);
    if (droht.sq.includes(m.from) && danach.some(x => x.to === m.to)) sag('was');
    // Der Zug räumt eine Linie, und die Figur dahinter benutzt sie später auch.
    const dann = L.ms.slice(i + 1, L.n).find(x => {
      const weg = x.color === m.color && 'qrb'.includes(x.piece) && x.from !== m.to ? studyBetween(x.from, x.to) : [];
      return weg.includes(m.from) && weg.every(q => !nach.get(q));
    });
    if (dann) sag('frei.' + dann.piece, { s: dann.to });
    else if (nach.in_check()) sag('dazu');
  } else if (nach.in_check()) {
    sag('check');
    if (ziele.length) sag('beide', { l: liste(ziele) });
  } else if (droht.mate && !openMate(nach)) sag('stop');
  else if (droht.sq.includes(m.from) && !openSee(nach, m.to)) sag('safe');
  else if (wegDroht(nach, nach.turn()).mate) sag('droht');
  else if (ziele.length) sag('att', { ...s, l: liste(ziele) });
  else {
    sag('ok');
    const frei = droht.sq.filter(q => q !== m.from && !openSee(nach, q));
    if (frei.length) sag('deckt', { l: liste(frei) });
    else if ('nb'.includes(m.piece) && m.from[1] === (m.color === 'w' ? '1' : '8') && m.to[1] !== m.from[1])
      out.splice(0, 1, T('open.good.develop', s));
  }
  return out;
}
// Was unterm Strich herauskommt. Gleiche Figuren heben sich auf, Läufer und Springer zählen gleich viel.
function wegBilanz(L) {
  if (L.mate || L.net < 1) return '';
  const n = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  for (const m of L.ms.slice(0, L.n)) {
    if (m.captured) n[m.captured] += m.color === L.me ? 1 : -1;
    if (m.promotion) return T('weg.end.mat');
  }
  while (n.n * n.b < 0) {
    n.n -= Math.sign(n.n);
    n.b -= Math.sign(n.b);
  }
  const da = Object.keys(n).filter(k => n[k]);
  return T('weg.end.' + (da.length === 1 && n[da[0]] === 1 ? da[0] : 'mat'));
}
/* Alle Schritte einer Lösung. x: eigener Fehler mit mine, reply und t, sonst null. alt: Zugfolge nach der zweiten Antwort des Gegners.
   Ein Schritt ist {fen, us, x, k}: Ausgangsstellung, gespielte Züge, Text und bei der Hauptfolge die Nummer des Zuges. */
// nm: das Thema dieser Zugfolge, x.ng: womit der Gegner den gespielten Zug bestraft (58g-namen.js)
function wegBauen(fen, line, x, alt, nm) {
  const L = wegLauf(fen, line, !x && !!line.ganz);
  if (!L.n) return null;
  const us = L.ms.map(uciOf),
    steps = [],
    z = {},
    ziel = wegZiel(fen, line, x?.t);
  if (x?.mine && x.mine !== us[0]) {
    const g = new Chess(fen),
      m = mvUci(g, x.mine);
    if (m) {
      // Ohne bekannten Namen heißt es nur „In der Partie kam …“.
      const text = [
          /^\W*$/.test(x.opp || '') && !/\p{L}/u.test(x.opp || '')
            ? T('audit.game', { move: de(m.san) })
            : T('weg.mine', { opp: x.opp, m: de(m.san) }),
        ],
        hit = replyExplain(fen, x.mine),
        r = WEG_ZUG.test(x.reply || '') && mvUci(new Chess(g.fen()), x.reply);
      let dazu = [];
      if (x.t === 'mate') text.push(T('weg.miss'));
      else if (hit) {
        text.push(hit.text);
        dazu = [hit.line[1]];
      } else if (r) {
        text.push(T('weg.reply', { r: de(r.san) }));
        dazu = [x.reply];
      }
      const ng = x.ng ?? x.why?.ng;
      if (ng && nmDa(ng)) text.push(T('nm.ng', { n: T('nm.n.' + ng) }));
      steps.push({ fen, us: [x.mine, ...dazu], x: text, art: 'problem' });
    }
  }
  const erst = L.ms[0],
    schlag = L.gs[1].moves({ verbose: true }).filter(m => m.to === erst.to && m.captured),
    direkt = L.ms[1]?.captured && L.ms[1].to === erst.to;
  for (let i = 0; i < L.n; i++) {
    const x = wegSatz(L, i, z);
    steps.push({ fen, us: us.slice(0, i + 1), x, w: x.w ?? 3, k: i });
  }
  // Beim Matt noch, warum der König nicht mehr wegkommt.
  const matt = L.mate && mateExplanation(L.gs.at(-1).fen());
  if (matt) steps.push({ fen, us: us.slice(0, L.n), x: [matt], art: 'matt' });
  const ende = steps.at(-1),
    bilanz = wegBilanz(L),
    // „Abgewehrt“ und „nichts verloren“ nur, wenn der Zug aus der Partie genau das zugelassen hat.
    rettet = !bilanz && !L.mate && x && steps[0].art === 'problem' && x.t !== 'mate',
    schluss = rettet
      ? T(
          x.t === 'mated' && !openMate(L.gs[1])
            ? 'weg.end.stop'
            : L.net >= 0 && replyExplain(fen, x.mine)
              ? 'weg.end.save'
              : 'weg.end.better',
        )
      : bilanz;
  if (schluss && !(schluss === T('weg.end.stop') && L.n === 1)) ende.x.push(schluss);
  // Die zweite naheliegende Antwort: Er nimmt nicht zurück, oder gerade doch.
  if (erst.captured && direkt && L.n > 1) steps.push({ fen, us: us.slice(0, 1), x: [T('weg.sonst')], art: 'sonst' });
  else if (schlag.length && !direkt && !L.mate && alt?.length) {
    const A = wegLauf(fen, [us[0], ...alt]);
    if (A.n >= 3 || A.mate) {
      const y = {};
      for (let i = 1; i < A.n; i++) {
        const t = wegSatz(A, i, y);
        if (i === 1) t.unshift(T(erst.captured ? 'weg.wenn' : 'weg.wenn2'));
        steps.push({ fen, us: A.ms.slice(0, i + 1).map(uciOf), x: t, w: t.w ?? 3, art: 'wenn' });
      }
      const b = wegBilanz(A);
      if (b) steps.at(-1).x.push(b);
    }
  }
  const tief = L.n >= 5 && L.ms.some((m, i) => i % 2 && L.ms[i - 1].to === m.to && m.captured);
  // Hat der Zug aus der Partie etwas verschenkt, zählt für das nächste Mal der Blick auf den Gegner.
  const verschenkt = x?.mine && x.t !== 'mate' && ['improve', 'think'].includes(ziel) && !!replyExplain(fen, x.mine),
    merk = tief ? 'tief' : verschenkt ? 'defend' : ziel;
  // Ein Muster mit Namen merkt man sich besser als den allgemeinen Rat.
  const name = nmSagt(nm);
  steps.push({
    fen,
    us: us.slice(0, L.n),
    x: nm && nmDa(nm) ? [name] : [T('merk.t'), T('merk.' + merk), ...(name ? [name] : [])],
    art: 'merk',
  });
  return { steps, i: 0, line: us.slice(0, L.n), L, ziel, merk };
}
const wegText = s => s.x.map(esc).join(' ');

/* ---- Am Brett ---- */
// Die Fortsetzung nach der zweiten Antwort holen, solange die Lösung gezeigt wird. Ohne Ergebnis fehlt dieser Teil.
async function wegAlt(fen, u, line) {
  const g = new Chess(fen),
    m = mvUci(g, u);
  if (!m || g.game_over()) return null;
  const s = g
    .moves({ verbose: true })
    .filter(x => x.to === m.to && x.captured)
    .sort((a, b) => THINK_VAL[a.piece] - THINK_VAL[b.piece])[0];
  if (!s || line[1] === uciOf(s)) return null;
  mvUci(g, uciOf(s));
  const e = await evalPos(g.fen(), 500);
  return e?.src === 'Stockfish' && e.pv?.length ? [uciOf(s), ...e.pv] : null;
}
// Nach der Lösung: Schritte vorbereiten. an: gleich mit dem Erklären beginnen (die Lösung wurde gezeigt).
function wegNeu(an, from) {
  TC.weg = TC.ln = null;
  if (!tacFree() || !TC.startFen) return;
  const x = TC.p.own,
    u = TC.vh[1]?.u;
  if (!u) return;
  let line = TC.vh.slice(1).map(m => m.u);
  if (x) line = TC.line?.[0] === u ? TC.line : x.line?.[0] === u ? x.line : line;
  else line.ganz = true;
  const bau = alt => {
    try {
      return wegBauen(TC.startFen, line, x, alt, nmAufgabe());
    } catch (e) {
      stErr(e);
      return null;
    }
  };
  TC.weg = bau();
  if (!TC.weg) return;
  const weg = TC.weg,
    k = Math.max(0, (from ?? 1) - 1);
  // Bei gezeigter Lösung geht es dort los, wo man stehen geblieben ist.
  if (an) {
    const ab = x
      ? 0
      : Math.max(
          0,
          weg.steps.findIndex(s => s.k === k),
        );
    // Vor dem ersten gezeigten Schritt steht das Schlusswort des Trainers. Eigene Fehler beginnen gleich mit der Erklärung.
    if (!x) weg.wort = ab;
    wegGeh(ab);
  }
  if (x)
    wegAlt(TC.startFen, u, line)
      .then(alt => {
        if (!alt || TC.weg !== weg) return;
        const neu = bau(alt);
        if (!neu) return;
        // Die ersten Schritte sind gleich, nur dahinter kommt etwas dazu.
        if (weg.on && weg.i === weg.steps.length - 1) return;
        weg.steps = neu.steps;
        draw();
      })
      .catch(stErr);
}
function wegGeh(i) {
  const w = TC.weg,
    s = w.steps[i];
  // Die Zugleiste zeigt ab jetzt die ganze Folge, nicht nur den gesuchten Zug.
  for (const u of w.line.slice(TC.vh.length - 1)) {
    const m = mvUci(TC.g, u);
    if (m) TC.vh.push({ u, san: m.san, c: m.color });
  }
  w.i = i;
  w.on = true;
  tacStop();
  const g = new Chess(TC.p.fen);
  mvUci(g, TC.sol[0]);
  for (const u of s.us) mvUci(g, u);
  TC.vg = g;
  // Der Zug aus der Partie und die zweite Antwort stehen in ihrer eigenen Zeile der Zugliste.
  const id = { problem: 'spiel', wenn: 'wenn' }[s.art];
  TC.ln = (id && tacZeilen().find(z => z.id === id)) || null;
  TC.vi = s.art === 'merk' ? TC.vh.length : s.us.length + 1;
  TC.arrow = null;
  boardClear();
  draw();
}
const wegOffen = () => !!TC.weg?.on && TC.weg.i < TC.weg.steps.length - 1;
// Wer selbst durch die Züge blättert, liest den Satz zu dem Zug, der gerade auf dem Brett steht.
function wegBlatt(i) {
  const w = TC.weg;
  if (!w?.on) return;
  const j = TC.ln ? tacSchritt(i) : w.steps.findIndex(s => s.k === i - 2);
  if (TC.ln && j < 0) return;
  w.i = j < 0 ? 0 : j;
  w.start = i < 2;
}
function wegStep() {
  const w = TC.weg,
    s = w.steps[w.i];
  if (w.start && TC.vi < 2) return T('tac.st.start', { c: T(TC.me === 'w' ? 'own.white' : 'own.black') });
  return (w.wort === w.i ? tacSchluss('zu') + ' ' : '') + wegText(s);
}

/* ---- Gegenzug probieren ----
   Nach der Lösung zieht man selbst für den Gegner, der Trainer zeigt die beste Antwort und was sie bringt. */
function probeAuf() {
  const g = new Chess(TC.startFen);
  mvUci(g, TC.vh[1].u);
  tacStop();
  TC.probe = { g, busy: false, us: [TC.vh[1].u] };
  TC.vg = g;
  TC.arrow = TC.ln = null;
  TC.msg = esc(T('probe.start'));
  boardClear();
  draw();
}
function probeZu() {
  TC.probe = null;
  TC.vg = null;
  boardClear();
  if (TC.weg) wegGeh(TC.weg.steps.findLastIndex(s => s.art === 'merk'));
  else draw();
}
async function probeTap(n) {
  const p = TC.probe;
  if (p.busy) return;
  const r = extSel(n, p.g);
  if (!r) return;
  mvUci(p.g, r.u);
  p.us.push(r.u);
  // Der eigene Versuch bleibt als Abzweigung in der Zugliste, die letzten drei.
  if (!TC.eigen.includes(p)) TC.eigen = [...TC.eigen, p].slice(-3);
  p.busy = true;
  TC.msg = esc(T('own.check'));
  boardClear();
  draw();
  const e = p.g.game_over() ? null : await evalPos(p.g.fen(), 800);
  if (TC.probe !== p || mode !== 'tactic') return;
  p.busy = false;
  const m = e?.best && mvUci(p.g, e.best);
  if (m) {
    p.us.push(uciOf(m));
    const L = wegLauf(TC.startFen, p.us, true);
    TC.msg = esc(
      [T('probe.re', { m: de(m.san) }), p.g.in_checkmate() ? T('tac.st.mate') : wegBilanz(L)].filter(Boolean).join(' '),
    );
  } else TC.msg = esc(T(p.g.game_over() ? 'own.now' : 'zwei.nein', { m: de(r.mv.san) }));
  p.msg = TC.msg;
  draw();
}

/* ---- Lösungen nachprüfen ----
   Jede Aufgabe aus eigenen Partien wird länger nachgerechnet, bevor sie erscheint. Meist hat das schon die Nextcloud getan (ok: 1).
   Ergebnis: true bestätigt oder berichtigt, false zeigt: keine Aufgabe, null nicht prüfbar. */
const WEG_GLEICH = 0.08;
async function mistPruefen(x, ms = 700, tief = 16) {
  const g = new Chess(x.fen);
  if (!mvUci(g, x.pre)) return false;
  const fen = g.fen(),
    me = g.turn(),
    nach = u => {
      const h = new Chess(fen);
      return u && mvUci(h, u) ? h.fen() : null;
    },
    a = await evalPos(fen, ms, tief);
  if (a?.src !== 'Stockfish' || !a.best) return null;
  const fb = nach(x.best),
    b = fb && (a.best === x.best ? a : await evalPos(fb, ms, tief)),
    fm = nach(x.mine),
    m = fm && (await evalPos(fm, ms, tief));
  if (m && pov(a, me) - pov(m, me) < 0.1 && !(isMateFor(a, me) && !isMateFor(m, me) && m.mate !== 0)) return false;
  if (!b || pov(a, me) - pov(b, me) >= WEG_GLEICH || (isMateFor(a, me) && !isMateFor(b, me) && b.mate !== 0)) {
    x.best = a.best;
    x.line = a.pv.slice(0, WEG_MAX);
    x.neu = 1;
  } else if (!x.line || x.line[0] !== x.best) x.line = (b === a ? a.pv : [x.best, ...(b.pv || [])]).slice(0, WEG_MAX);
  x.ok = 1;
  return true;
}
// Das Ergebnis in der Nextcloud merken. Scheitert das, wird beim nächsten Mal noch einmal gerechnet.
function mistMelden(x, gut) {
  if (!x.game) return;
  api('/api/mistakes/check', {
    method: 'POST',
    body: JSON.stringify({ game: x.game, ply: x.ply, best: x.best, line: (x.line || []).join(' '), keep: !!gut }),
  }).catch(stErr);
}
// Läuft die Prüfung schon im Voraus, wartet die Aufgabe auf dasselbe Ergebnis.
const MIST_LAUF = new WeakMap();
function mistLauf(x) {
  if (!MIST_LAUF.has(x)) MIST_LAUF.set(x, mistPruefen(x));
  return MIST_LAUF.get(x);
}
async function mistBereit(x) {
  if (x.ok) return true;
  let gut = null;
  try {
    gut = await mistLauf(x);
  } catch (e) {
    stErr(e);
  }
  if (gut != null) mistMelden(x, gut);
  if (gut === false) mistWeg(x);
  return gut !== false;
}
// „Lösung stimmt nicht?“: sofort lange nachrechnen und das Ergebnis sagen.
async function mistZweifel() {
  const x = TC.p?.own,
    serial = TC.request;
  if (!x || TC.busy) return;
  TC.busy = true;
  TC.probe = null;
  if (TC.weg) TC.weg.on = false;
  tacView(TC.vh.length);
  TC.msg = esc(T('zwei.run'));
  draw();
  const y = { ...x, neu: 0, line: null };
  let gut = null;
  try {
    gut = await mistPruefen(y, 6000, 30);
  } catch (e) {
    stErr(e);
  }
  if (TC.request !== serial || mode !== 'tactic') return;
  TC.busy = false;
  const san = u => {
    const g = new Chess(TC.startFen);
    return de(mvUci(g, u)?.san || u);
  };
  if (gut == null) TC.msg = esc(T('zwei.nein'));
  else {
    mistMelden(y, gut);
    if (!gut) {
      mistWeg(x);
      TC.weg = null;
      TC.msg = esc(T('zwei.weg'));
    } else {
      TC.msg = esc(T(y.neu ? 'zwei.neu' : 'zwei.ok', { m: san(y.best) }));
      if (y.neu) {
        Object.assign(x, { best: y.best, line: y.line, ok: 1 });
        TC.sol = [x.pre, x.best];
        TC.line = null;
        TC.g = new Chess(TC.p.fen);
        TC.sol.forEach(u => mvUci(TC.g, u));
        TC.step = 2;
        tacVInit(1);
        wegNeu(false);
      }
    }
  }
  draw();
}

/* ---- In der Partieanalyse ----
   „Warum?“ führt durch dieselben Schritte wie nach einer Aufgabe, das Analysebrett zieht mit. Z.weg hält fest, wo man steht. */
function zWegBau(k, alt) {
  const a = GV.an[k],
    nach = GV.an[k + 1],
    fen = GV.fens[k],
    me = fen.split(' ')[1];
  try {
    const vor = ixnVor(GV.fens, GV.uci, k),
      nm = L => ixBelegt(fen, L, vor);
    // Ein starker Zug ist kein Fehler: Es gibt nichts Besseres und keine Strafe.
    if (szStark(k)) return wegBauen(fen, lbFolge(k), null, alt, nm(lbFolge(k)));
    return wegBauen(
      fen,
      a.pv?.[0] === a.best ? a.pv : [a.best],
      {
        mine: GV.uci[k],
        reply: nach?.best,
        opp: GV.headers[me === 'w' ? 'Black' : 'White'],
        t: zArt(k),
        ng: ixBelegt(GV.fens[k + 1], ixnLinie(nach), ixnVor(GV.fens, GV.uci, k + 1)),
      },
      alt,
      nm(ixnLinie(a)),
    );
  } catch (e) {
    stErr(e);
    return null;
  }
}
// Art des Fehlers wie unter „Deine Fehler“
const zArt = k =>
  kind(k) === 'mmate'
    ? 'mate'
    : GV.an[k + 1] && isMateFor(GV.an[k + 1], GV.fens[k].split(' ')[1] === 'w' ? 'b' : 'w')
      ? 'mated'
      : 'other';
function zWegAuf(k) {
  const weg = zWegBau(k);
  if (!weg) return;
  weg.von = Z.erklaert = k;
  weg.alle = weg.steps;
  weg.steps = moSchritte(weg.alle);
  Z.weg = weg;
  Z.sel = null;
  renderZen();
  wegAlt(GV.fens[k], GV.an[k].best, weg.L.ms.map(uciOf))
    .then(alt => {
      const neu = alt && Z.weg === weg && weg.i < weg.steps.length - 1 && zWegBau(k, alt);
      if (!neu) return;
      // Wer in der Zugliste einen Zug antippt, sieht jeden Schritt.
      const voll = weg.steps === weg.alle;
      weg.alle = neu.steps;
      weg.steps = voll ? neu.steps : moSchritte(neu.steps);
    })
    .catch(stErr);
}
// Einen Schritt weiter oder zurück. false: Die Erklärung ist zu Ende, der Knopf macht mit der Partie weiter.
function zWegGeh(d) {
  const i = Z.weg.i + d;
  if (i < 0 || i >= Z.weg.steps.length) {
    Z.weg = null;
    return false;
  }
  Z.weg.i = i;
  renderZen();
  return true;
}
function zWegZeig() {
  const w = Z.weg,
    s = w.steps[w.i],
    g = new Chess(s.fen);
  let m = null;
  for (const u of s.us) m = mvUci(g, u);
  setTimeout(zVoice, 0);
  renderAnalysisBoard({
    fen: g.fen(),
    flip: Z.flip,
    last: s.us.at(-1),
    sel: null,
    marks: {},
    badges: {},
    onTap() {},
  });
  $('zov').innerHTML = '';
  $('zeval').style.visibility = 'hidden';
  $('zen').classList.add('reviewSummary');
  $('zicon').innerHTML = icon('bulb');
  $('zicon').style.background = 'transparent';
  $('znum').textContent = '';
  $('zlabel').textContent = T('weg.why');
  $('zev').textContent = $('zsrc').textContent = '';
  $('ztext').className = 'ztext';
  $('ztext').innerHTML = `<p class="zk">${lehrSie(wegText(s), coach().id)}</p>`;
  zZugliste();
  for (const id of ['zshow', 'zbetter']) $(id).classList.add('hide');
  $('zgo').disabled = false;
  $('zgo').classList.add('pri');
  $('zgo').textContent = trRaw('Weiter');
  zTools('bulb', 'forward');
  $('zprev').disabled = $('zfirst').disabled = false;
  $('znext').disabled = $('zlast').disabled = w.i === w.steps.length - 1;
  $('zvlbl').textContent = m ? sanNum(s.us.length > 1 ? wegVor(s) : s.fen, [m.san]) : '';
}
function wegVor(s) {
  const g = new Chess(s.fen);
  for (const u of s.us.slice(0, -1)) mvUci(g, u);
  return g.fen();
}

/* ---- Abschluss der Partieanalyse ----
   Nach dem letzten Moment sagt der Trainer kurz, was war, und führt weiter. Der Merksatz gehört zum teuersten Fehler. */
function zSchluss() {
  if (Z.mode === 'puzzle') zSetMode('analysis');
  P.busy = false;
  loadPRes();
  if (!P.res.ende) {
    const list = puzzleList().filter(k => !isBook(k)),
      besprochen = list.filter(k => momente().includes(k)),
      fehler = besprochen.length ? besprochen : list,
      preis = k => (kind(k) === 'mmate' ? 2 : pov(GV.an[k], GV.my) - pov(GV.an[k + 1], GV.my)),
      k = fehler.sort((a, b) => preis(b) - preis(a))[0];
    P.res.ende = (k !== undefined && zWegBau(k)?.merk) || 'think';
    savePRes();
  }
  goPos(GV.san.length, 'ende');
}
// Fehler dieser Partie, die weder hier noch unter „Deine Fehler“ schon geübt wurden
function zOffeneFehler() {
  const M = mistState(),
    dran = k => !momente().includes(k);
  return puzzleList()
    .filter(k => k > 0 && !isBook(k) && !P.res[k])
    .sort((a, b) => dran(a) - dran(b) || a - b)
    .map(k => ({
      fen: GV.fens[k - 1],
      pre: GV.uci[k - 1],
      best: GV.an[k].best,
      line: GV.an[k].pv.slice(0, WEG_MAX),
      mine: GV.uci[k],
      reply: GV.an[k + 1]?.best || '',
      t: zArt(k),
      loss: Math.round((pov(GV.an[k], GV.my) - pov(GV.an[k + 1], GV.my)) * 50),
      ply: k,
      opp: GV.headers[GV.my === 'w' ? 'Black' : 'White'] || '?',
      day: hjToday(),
      ...(GV.srvId ? { game: GV.srvId } : {}),
    }))
    .filter(x => !M.ok[mistKey(x)] && !M.tr[mistKey(x)] && !M.nix[mistKey(x)]);
}
// Wohin es weitergeht. Der Zurück-Pfeil führt von einer Übung wieder zu dieser Partie.
function zZiel() {
  const von = GV.from,
    art = von?.art;
  if (art === 'story') return { t: T('today.tostory'), go: von.go };
  if (art === 'plan') return { t: T('today.back'), go: von.go };
  const zurueck = () => {
      GV.from = von;
      setView('game');
      zSetMode('analysis');
      Z.open = true;
      goPos(GV.san.length, 'ende');
    },
    auf = go => {
      trainingLaunch({ go });
      TR.game = zurueck;
      trainingBar(view);
    },
    list = zOffeneFehler();
  if (list.length)
    return {
      t: T('ende.fehler'),
      go: () =>
        auf(() => {
          TC.inject = TC.mt = null;
          tacLeer();
          TC.own = { t: list[0].t, list, i: 0 };
          ls.set('ot-lsub', 'taktik');
          setView('taktik');
        }),
    };
  const i = grOpen()[0],
    s = i !== undefined && grSteps(i).find(y => !y.done);
  return {
    t: T('ende.ueben'),
    go: () => (s ? grStart(i, s.x, zurueck) : auf(trainingOptions().find(o => o[0] === 'taktik')[4])),
  };
}
function zEndCard() {
  const gut = keyMoves().filter(szStark).length,
    schlecht = keyMoves().filter(k => ['mmate', 'blun', 'mist'].includes(kind(k))).length;
  $('zicon').innerHTML = icon('check');
  $('zicon').style.background = 'transparent';
  $('znum').textContent = $('zev').textContent = $('zsrc').textContent = '';
  $('zlabel').textContent = T(Z.summary === 'schon' ? 'ende.schon' : 'ende.t');
  $('ztext').className = 'ztext';
  const satz = [gut && T('ende.gut', { n: gut }), schlecht && T('ende.arbeit', { n: schlecht })].filter(Boolean),
    merk = T('merk.t') + ' ' + T('merk.' + P.res.ende);
  $('ztext').innerHTML = [satz.join(' '), merk]
    .filter(Boolean)
    .map(t => `<p class="zk">${lehrSie(esc(t), coach().id)}</p>`)
    .join('');
  // Unter der Sprechblase, damit dort Platz für den Merksatz bleibt.
  $('zsrc').innerHTML = lbEnde();
  $('zgo').textContent = zZiel().t;
  $('zgo').disabled = false;
  $('zgo').classList.add('pri');
  $('zshow').textContent = T('ende.nochmal');
  $('zbetter').textContent = trRaw('Neue Partie');
  for (const id of ['zshow', 'zbetter']) {
    $(id).classList.remove('hide', 'pri');
    $(id).disabled = false;
  }
}
