/* ================= Spielen auf dem elektronischen Brett (Wunsch von René, 26.12.2026) =================
   Dein Zug kommt vom Brett, der Zug des Gegners leuchtet dort auf, bis er nachgestellt ist. Das gilt in Partien gegen
   Bots und in Partien gegen Freunde (ebSpiel). Das Brett tippt nicht, es nimmt denselben Weg wie ein Zug auf dem Bildschirm.

   Verglichen werden zwei Stellungen aus je 64 Zeichen: was in der Partie steht (soll) und was auf dem Brett steht (ist).
   Gezogen ist, wenn das Brett eine halbe Sekunde lang genau so steht wie nach einem erlaubten Zug. Bis dahin darf man
   Figuren in der Hand halten, schieben und absetzen, ohne dass etwas passiert. */
const EB = {
  id: null,
  da: false,
  bis: -1,
  zahl: 0,
  sperre: '',
  gedreht: false,
  bauer: new Set(),
  leer: new Set(),
  licht: '',
  takt: 0,
  worauf: '',
  text: '',
  fehl: null,
};
const EB_RUHE = 500,
  EB_LANG = 2500;

// Das Brett, das gerade zu sehen ist: das der Gruppe, das der Aufgaben und der Auswertung oder das große
const ebBrett = () => ['glZb', 'zboard'].map($).find(e => e?.getClientRects().length) || $('board');
const ebFeldNr = f => 'abcdefgh'.indexOf(f[0]) + (8 - +f[1]) * 8;
function ebStellung(fen) {
  return fen
    .split(' ')[0]
    .replace(/\//g, '')
    .replace(/\d/g, n => '.'.repeat(+n));
}
/* Mit dem letzten Zug des Gegners ist die Partie vorbei, auf dem Brett fehlt er aber noch. Er leuchtet wie jeder andere.
   Das gilt nur für die Partie, in der das Brett eben mitspielte. */
function ebSchluss() {
  if (view !== 'spiel' || SPV.sel) return null;
  const g = mode === 'play' ? game : mode === 'match' ? MT.g : mode === 'duo' ? ZZ.g : null,
    id = mode === 'play' ? game : mode === 'duo' ? 'duo-' + ZZ.id : 'freund-' + MT.d?.id;
  return g?.game_over() && EB.id === id && EB.da
    ? {
        id,
        g,
        ich: mode === 'play' ? side : mode === 'duo' || MT.d.table?.[0] === 2 ? g.turn() : MT.d.my,
        schluss: true,
      }
    : null;
}
// Die laufende Partie, in der das Brett mitspielt. dran: Du darfst jetzt ziehen.
function ebSpiel() {
  if (view !== 'spiel' || SPV.sel) return null;
  if (mode === 'play' && game && !PG.over && !game.game_over())
    return {
      id: game,
      g: game,
      ich: side,
      dran: game.turn() === side && !thinking && !pendingPromo && !(coachOn() && (CO.busy || CO.wait)),
      warnung: coachOn() && CO.wait,
      ruhe: EB_RUHE,
      zug: m => doHuman({ from: m.from, to: m.to, promotion: m.promotion }),
    };
  // Gemeinsam üben, jeder am eigenen Gerät: Von hier kommen nur die eigenen Züge, die anderen leuchten zum Nachstellen.
  // Sitzen beide vor demselben Brett, zählen dort die Züge beider Farben (73g-gleichesbrett.js).
  if (mode === 'duo' && ZZ.fern && zzLive() && !gbMeldet())
    return {
      id: 'duo-' + ZZ.id,
      g: ZZ.g,
      ich: ZZ.ich,
      dran: zzDarf(),
      ruhe: EB_RUHE,
      zug: m => zzZug(m.from + m.to + (m.promotion || '')),
    };
  // Zu zweit am Brett kommen die Züge beider Farben von dort. Wer am Zug ist, ist „ich“.
  if (mode === 'duo' && zzLive())
    return {
      id: 'duo-' + ZZ.id,
      g: ZZ.g,
      ich: ZZ.g.turn(),
      dran: !ZZ.lern?.fertig,
      beide: true,
      ruhe: EB_RUHE,
      zug: (m, ms) => (ZZ.fern ? gbZug : zzZug)(m.from + m.to + (m.promotion || ''), ms),
    };
  const d = MT.d;
  if (mode === 'match' && MT.g && d?.status === 'active') {
    const tisch = gbMeldet();
    return {
      // Nach jedem Abruf ist MT.g neu, die Partie aber dieselbe.
      id: 'freund-' + d.id,
      g: MT.g,
      ich: tisch ? MT.g.turn() : d.my,
      dran: (tisch || !!d.myTurn) && !MT.busy,
      beide: tisch,
      // Gegen Menschen gibt es kein Zurücknehmen, deshalb wartet das Brett länger.
      ruhe: 3 * EB_RUHE,
      zug: m => mtZug(m.from + m.to + (m.promotion || ''), tisch),
    };
  }
  return null;
}
/* Was auf jedem Feld stehen darf. Wer keine zweite Dame hat, lässt bei der Umwandlung den Bauern stehen, EB.bauer merkt sich den Halbzug.
   Dort gilt dann beides: der Bauer und die echte Figur, denn oft kommt die Dame erst ein paar Sekunden später (Partie von René, 26.12.2026). */
function ebSoll(g, zusatz) {
  const s = [...ebStellung(zusatz ? zusatz.fen : g.fen())];
  if (!EB.bauer.size) return s;
  const wo = new Map();
  [...g.history({ verbose: true }), ...(zusatz ? [zusatz.m] : [])].forEach((m, i) => {
    const war = wo.get(m.from);
    wo.delete(m.from);
    wo.delete(m.to);
    if (war || EB.bauer.has(i)) wo.set(m.to, m.color === 'w' ? 'P' : 'p');
  });
  for (const [f, p] of wo) s[ebFeldNr(f)] += p;
  return s;
}
// Dieses Brett meldet nur, ob ein Feld besetzt ist.
const ebBlind = ist => ist.includes('?') && !/[a-z]/i.test(ist);
// Felder, auf denen Brett und Partie sich unterscheiden. „?“ heißt besetzt, ohne zu wissen, womit.
const ebAnders = (ist, soll) =>
  [...ist].flatMap((p, i) => (soll[i].includes(p) || (p === '?' && soll[i] !== '.') ? [] : [i]));
function ebZuege(S) {
  if (S.zuege) return S.zuege();
  return S.g.moves({ verbose: true }).map(m => {
    const t = new Chess(S.g.fen());
    t.move({ from: m.from, to: m.to, promotion: m.promotion });
    return { m, fen: t.fen() };
  });
}
/* Was hat der Spieler getan? { zug } fertig gezogen, { felder, soll } eine Rochade oder ein Schlagen im Vorübergehen,
   bei dem noch eine Figur zu bewegen ist, sonst null. */
function ebDeuten(S, ist) {
  const n = S.g.history().length,
    dame = z => z.m.promotion === 'q';
  let fehlt = null;
  for (const z of ebZuege(S)) {
    // Beim Schlagen bleibt das Zielfeld besetzt. Ein Brett ohne Figurenkenntnis zeigt es nur daran, dass es kurz leer war.
    if (ebBlind(ist) && z.m.captured && z.m.flags.includes('c') && !EB.leer.has(ebFeldNr(z.m.to))) continue;
    const a = ebAnders(ist, ebSoll(S.g, z));
    if (!a.length) return { zug: z.m, ruhe: ebTurmZuerst(S, z.m) ? EB_LANG : S.ruhe };
    if (dame(z) && a.length === 1 && a[0] === ebFeldNr(z.m.to) && ist[a[0]] === (S.ich === 'w' ? 'P' : 'p'))
      return { zug: z.m, ruhe: EB_LANG, bauer: n };
    if (/[kqe]/.test(z.m.flags) && a.length <= 2 && ist[ebFeldNr(z.m.to)] !== '.' && ist[ebFeldNr(z.m.from)] === '.')
      fehlt = { felder: a, soll: ebSoll(S.g, z) };
  }
  return ((S.beide || S.weiter) && !ebBlind(ist) && ebSchonWeiter(S, ist)) || fehlt;
}
/* Zu zweit wartet niemand auf den Bildschirm: Der Gegner greift schon zu oder hat schon geantwortet, bevor der Zug galt.
   Dann gilt der Zug, nach dem nur noch eine Figur des Gegners fehlt oder nach dem seine Antwort genau passt. */
function ebSchonWeiter(S, ist) {
  for (const z of ebZuege(S)) {
    const soll = ebSoll(S.g, z),
      a = ebAnders(ist, soll);
    if (a.length > 4) continue;
    if (a.length === 1 && ist[a[0]] === '.' && a[0] !== ebFeldNr(z.m.to)) {
      const p = ebStellung(z.fen)[a[0]];
      if ((p === p.toUpperCase()) !== (z.m.color === 'w')) return { zug: z.m, ruhe: S.ruhe };
    }
    const g = new Chess(z.fen);
    for (const m of g.moves({ verbose: true })) {
      g.move(m);
      const passt = !ebAnders(ist, [...ebStellung(g.fen())]).length;
      g.undo();
      if (passt) return { zug: z.m, ruhe: S.ruhe };
    }
  }
  return null;
}
/* Einen Zug zu früh: Der eigene Zug steht schon da, der davor fehlt auf dem Brett noch. Zurück kommt der fehlende Zug.
   Ist er nachgestellt, gilt der eigene von selbst. S.weiter: Beim Ansehen einer Variante zieht man für beide Seiten. */
function ebZuFrueh(S, ist, letzter) {
  if (!S.dran || !EB.stand || S.zuege || S.beide) return null;
  const nurDort = (g, N) =>
    g.moves({ verbose: true }).some(m => {
      g.move({ from: m.from, to: m.to, promotion: m.promotion });
      const soll = [...ebStellung(g.fen())];
      g.undo();
      return ebAnders(ist, soll).every(i => N.includes(i));
    });
  if (S.weiter) {
    const g = thinkTurn(S.g, S.ich === 'w' ? 'b' : 'w'),
      m = S.weiter && mvUci(new Chess(S.g.fen()), S.weiter);
    return g && m && nurDort(g, []) ? m : null;
  }
  if (!letzter || letzter.color === S.ich || EB.bis === S.g.history().length) return null;
  return nurDort(new Chess(S.g.fen()), ebWege(letzter)) ? letzter : null;
}
// Der Turm zog zuerst: Das kann noch eine Rochade werden, also länger warten.
function ebTurmZuerst(S, m) {
  // In Schach960 kann auch der erste Schritt des Königs oder des Turms schon ein erlaubter Zug für sich sein.
  if (S.g.frc?.())
    return S.g
      .moves({ verbose: true })
      .some(x => x.frc && [x.from + x.frc[0], x.to + x.frc[1]].includes(m.from + m.to));
  if (m.piece !== 'r') return false;
  const r = S.ich === 'w' ? '1' : '8';
  return S.g
    .moves({ verbose: true })
    .some(
      x =>
        (x.flags.includes('k') && m.from + m.to === 'h' + r + 'f' + r) ||
        (x.flags.includes('q') && m.from + m.to === 'a' + r + 'd' + r),
    );
}
// fehl: was auf dem Bildschirm markiert wird (71e-brettfehler.js). Es kommt und geht mit dem Satz.
function ebSagen(text, fehl = null) {
  EB.fehl = fehl;
  efMalen();
  if (EB.text === text) return;
  EB.text = text;
  $('bsSagt').querySelector('span').textContent = text;
  $('bsSagt').classList.toggle('hide', !text);
  edMalen();
}
// Lichter in der Sicht des Bretts. Die Testseite hat Vorrang, danach kommt der Stand der Partie wieder.
function ebLicht(felder) {
  if ($('bgBody')?.getClientRects().length) {
    EB.licht = null;
    return;
  }
  const L = felder.map(f => (typeof f === 'number' ? f : ebFeldNr(f))).map(i => bgFeld(EB.gedreht ? 63 - i : i));
  const k = L.sort().join();
  if (k === EB.licht) return;
  EB.licht = k;
  BG.licht(...L).catch(stErr);
}
function ebRuhe() {
  clearTimeout(EB.takt);
  EB.takt = 0;
  EB.worauf = '';
}
// Wartet, solange Brett und Partie so bleiben. Neuzeichnen allein fängt nicht von vorn an.
function ebWarten(worauf, ms, fn) {
  if (EB.takt && EB.worauf === worauf) return;
  ebRuhe();
  EB.worauf = worauf;
  EB.takt = setTimeout(() => {
    EB.takt = 0;
    fn();
  }, ms);
}
function ebPruefen() {
  const S = BG.zustand === 'an' && BG.stellung ? ebSpiel() || ebSchluss() : null;
  if (!S) {
    ebRuhe();
    ebSagen('');
    if (BG.zustand === 'an' && EB.licht) ebLicht([]);
    return;
  }
  if (EB.id !== S.id)
    Object.assign(EB, {
      id: S.id,
      da: false,
      stand: false,
      bis: -1,
      zahl: 0,
      sperre: '',
      gedreht: false,
      bauer: new Set(),
      leer: new Set(),
    });
  // Zurückgenommen: Auf dem Brett steht der Zug noch. Er darf nicht gleich noch einmal gespielt werden.
  const H = S.g.history({ verbose: true }),
    letzter = H[H.length - 1];
  if (H.length < EB.zahl) {
    EB.sperre = BG.stellung;
    EB.da = false;
    for (const i of EB.bauer) if (i >= H.length) EB.bauer.delete(i);
  }
  if (H.length !== EB.zahl) EB.leer.clear();
  EB.zahl = H.length;
  // Beim Aufstellen zählt nur, wo etwas steht. Acht Damen hat niemand.
  let ist = S.egal ? BG.stellung.replace(/[^.]/g, '?') : BG.stellung;
  const stand = BG.stellung + S.g.fen() + S.dran,
    drehen = s => [...s].reverse().join('');
  let soll = ebSoll(S.g);
  // Liegt das Brett andersherum, passt die Stellung erst gedreht. Das zeigt sich beim Aufbauen, wenn es die Figuren kennt.
  if (!EB.da && !ebBlind(ist)) {
    const a = ebAnders(ist, soll).length,
      b = ebAnders(drehen(ist), soll).length;
    EB.gedreht = b < a && b <= 4;
  }
  if (EB.gedreht) ist = drehen(ist);
  let falsch = ebAnders(ist, soll);
  if (ebBlind(ist)) {
    for (const i of falsch) if (ist[i] === '.') EB.leer.add(i);
    // Schlägt der Gegner, sieht das Feld danach aus wie vorher. Nachgestellt ist es erst, wenn deine Figur wirklich weg war.
    const ziel = letzter && ebFeldNr(letzter.to);
    if (
      !falsch.length &&
      EB.da &&
      EB.bis < H.length &&
      letzter?.color !== S.ich &&
      letzter.captured &&
      letzter.flags.includes('c') &&
      !EB.leer.has(ziel)
    )
      falsch = [ziel];
  }
  // Der Gegner wandelt um und auf dem Brett bleibt der Bauer stehen: Das zählt.
  if (falsch.length === 1 && letzter?.promotion && bgFeld(falsch[0]) === letzter.to && /p/i.test(ist[falsch[0]])) {
    EB.bauer.add(H.length - 1);
    falsch = ebAnders(ist, (soll = ebSoll(S.g)));
  }
  if (!falsch.length) {
    EB.da = EB.stand = true;
    EB.bis = H.length;
    EB.sperre = '';
    EB.leer.clear();
    ebRuhe();
    if (S.warnung && letzter) return ebWarnen(letzter);
    ebSagen('');
    // Ein Tipp des Trainers leuchtet auch auf dem Brett: erst die Figur, dann der ganze Zug.
    const tipp = S.tipp
      ? S.tipp()
      : mode === 'duo'
        ? ZZ.fern && gbMeldet() && !(ZZ.lern && (zlZeigt(ZZ.lern) || (ZZ.lern.l.falle && faPfeil(ZZ.lern))))
          ? ''
          : ZZ.lern?.pfeil || hintSq
        : mode === 'play' && S.dran && (CO.arrows.find(a => a[0] === 'b')?.[1] || hintSq);
    return ebLicht(Array.isArray(tipp) ? tipp : tipp ? tipp.slice(0, 4).match(/../g) : []);
  }
  // Warnt der Trainer und du stellst den Zug auf dem Brett zurück, ist er zurückgenommen.
  if (S.warnung && letzter) {
    const v = new Chess(S.g.fen());
    v.load_pgn(S.g.pgn());
    v.undo();
    if (!ebAnders(ist, ebSoll(v)).length)
      return ebWarten('zurück ' + stand, S.ruhe, () => CO.way?.find(x => x.t === 'Zurücknehmen')?.f());
    // Mit der Figur in der Hand leuchtet der Weg zurück weiter.
    if (EB.nachstellen(S, letzter, falsch)) {
      ebRuhe();
      return ebWarnen(letzter);
    }
  }
  const d = S.dran && (!S.erst || EB.da) && BG.stellung !== EB.sperre ? ebDeuten(S, ist) : null;
  if (d?.zug) {
    ebSagen('');
    ebWarten('zug ' + stand, d.ruhe, () => {
      const jetzt = ebSpiel();
      if (!jetzt?.dran || jetzt.id !== S.id || BG.stellung + jetzt.g.fen() + true !== stand) return ebPruefen();
      if (d.bauer != null) EB.bauer.add(d.bauer);
      EB.da = true;
      VW.k = null;
      sel = null;
      jetzt.zug(d.zug, d.ruhe);
    });
    return;
  }
  // Der Zug des Gegners ist noch nachzustellen: Er leuchtet, bis er auf dem Brett steht.
  const nach = EB.bis !== H.length && letzter && letzter.color !== S.ich && EB.nachstellen(S, letzter, falsch);
  if (nach) {
    ebRuhe();
    ebSagen(T('bs.nach', { m: de(letzter.san) + ' (' + letzter.from + ' → ' + letzter.to + ')' }));
    return ebLicht(nach);
  }
  // Der eigene Zug steht schon da, der des Gegners fehlt noch.
  const davor = !d && ebZuFrueh(S, ist, letzter);
  if (davor)
    return ebWarten('früh ' + stand, EB_RUHE, () => {
      ebSagen(T('bs.frueh', { m: de(davor.san) + ' (' + davor.from + ' → ' + davor.to + ')' }));
      ebLicht(ebWege(davor));
    });
  // Nach der Partie räumst du auf. Dazu gibt es nichts zu sagen.
  if (S.schluss) {
    ebRuhe();
    ebSagen('');
    return ebLicht([]);
  }
  // Fehlen nur Figuren, hält sie jemand in der Hand, etwa beim Schlagen. Dazu gibt es nichts zu sagen.
  // Wird gerade eine falsche Figur umgestellt, bleibt ihr Ziel markiert.
  if (EB.da && !EB.fehl && falsch.every(i => ist[i] === '.') && falsch.length <= 3) {
    ebRuhe();
    ebSagen('');
    return ebLicht([]);
  }
  // Die Übung prüft den Zug noch.
  if (S.uebung && EB.da && BG.stellung === EB.sperre) {
    ebRuhe();
    ebSagen('');
    return ebLicht([]);
  }
  const melden = () => {
    const F = d?.felder || falsch,
      ziel = d?.soll || soll,
      bild = ebStellung(S.g.fen()),
      P = efPaare(F, ist, ziel),
      // Der Zug gehört in die Variante, nur noch nicht jetzt (71j-brettuebung.js).
      spaet = S.spaet?.(),
      // Hat jede falsche Figur ihr Feld und fehlt sonst keine, sagt der Satz den Weg.
      um = P.paare.length && P.paare.length === P.falsch.length && P.paare.length === P.ziele.length;
    ebSagen(
      F.length > 6 || (S.uebung && !EB.stand && F.length > 2)
        ? T('bs.auf')
        : um && !d?.felder
          ? (spaet ? T('ol.later', { m: spaet }) + ' ' : '') +
            T('bs.um', { m: P.paare.map(([a, b]) => efName(ist[a], bgFeld(a)) + ' → ' + bgFeld(b)).join(', ') })
          : T(d?.felder ? 'bs.noch' : 'bs.falsch', { f: F.map(bgFeld).sort().join(', ') }),
      { ...P, ist, soll: ziel, bild, offen: !!d?.felder },
    );
    ebLicht(F);
  };
  // Beim Aufbauen sofort zeigen, was fehlt. Mitten im Zug erst, wenn eine Weile nichts mehr geschieht. Steht der Hinweis schon da, geht er mit.
  if (!EB.da || EB.fehl) {
    ebRuhe();
    melden();
  } else ebWarten('mahnen ' + stand, d?.felder ? EB_RUHE : EB_LANG, melden);
}
// Der Trainer rät, deinen Zug zurückzunehmen: Woher und wohin leuchten, bis du dich entscheidest.
function ebWarnen(m) {
  ebSagen(T('bs.warnt', { m: m.to + ' → ' + m.from }));
  ebLicht([m.from, m.to]);
}
// Alle Felder, die ein Zug verändert, zuerst Start und Ziel
const ebWege = m => {
  const r = m.to[1],
    L = [m.from, m.to];
  if (m.frc) L.push(...m.frc);
  else if (m.flags.includes('k')) L.push('h' + r, 'f' + r);
  else if (m.flags.includes('q')) L.push('a' + r, 'd' + r);
  if (m.flags.includes('e')) L.push(m.to[0] + m.from[1]);
  return L.map(ebFeldNr);
};
// Welche Felder leuchten, solange nur der letzte Zug des Gegners fehlt? null, wenn auf dem Brett auch sonst etwas nicht stimmt.
EB.nachstellen = (S, m, falsch) => {
  const N = ebWege(m);
  return falsch.every(i => N.includes(i)) ? falsch.concat(N.slice(0, 2)).filter((x, i, a) => a.indexOf(x) === i) : null;
};
// Geht das Display aus, friert der Browser die Seite ein und das Brett ist weg. In einer Partie auf dem Brett bleibt es deshalb an (00c-wach.js).
WACH.gruende.brett = () => !!ebSpiel() && (BG.zustand === 'an' || BG.versucht());
WACH.notiz = (art, t) => ebSpiel() && BG.zustand !== 'aus' && bgNotiz(art, t);
BG.hoeren((art, x) => {
  if (art === 'zustand') wachJetzt();
  if (art === 'zustand' && x !== 'an' && x !== 'aus' && ebSpiel()) {
    ebRuhe();
    EB.licht = '';
    return ebSagen(T(BG.versucht() ? 'bg.again' : x === 'weg' ? 'bg.gone' : 'bg.wait'));
  }
  if (art === 'zustand') EB.licht = '';
  if (art === 'zustand' || art === 'stellung') ebPruefen();
});
{
  const d0 = draw,
    v0 = setView;
  draw = function () {
    const r = d0.apply(this, arguments);
    if (BG.zustand === 'an') ebPruefen();
    wachJetzt();
    edOben();
    edMalen();
    return r;
  };
  // Wer die Partie verlässt, lässt kein Licht brennen.
  setView = function () {
    const r = v0.apply(this, arguments);
    if (BG.zustand === 'an') ebPruefen();
    wachJetzt();
    edOben();
    return r;
  };
}
