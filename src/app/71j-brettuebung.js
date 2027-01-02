/* ================= Üben auf dem elektronischen Brett (#305) =================
   In allen Übungen allein kommen die Züge auch vom elektronischen Brett. Es gibt dafür nur diese eine Stelle: Jedes Übungsbrett läuft
   durch cgRender (03-brett.js) und kennt dort seine Stellung, die erlaubten Zielfelder und die Zugannahme. Das E-Brett tippt darauf,
   erst Start, dann Ziel. So zählt, prüft und erklärt jede Übung einen Zug vom Brett genau wie einen vom Bildschirm.
   Alles andere macht 71c-brettspiel.js: Aufbauen mit Lichtern, Züge erkennen, die Antwort des Gegners nachstellen.

   Anders als in einer Partie:
   - Ein Zug zählt erst, wenn das Brett einmal genau so stand (erst). Sonst wäre eine Figur, die beim Aufbauen danebensteht, eine
     falsche Antwort.
   - Nach einem falschen Zug muss die Figur erst zurück. Bis dahin zählt nichts.
   - Wer am Zug ist, ist „ich“: Hier wechselt die Seite je nach Übung.
   Wo Tippen eine Antwort ist und kein Zug (Feld am Brett), bleibt das E-Brett still. Endspiele gegen die Uhr sind ausgenommen: Das
   Aufbauen kostet mehr Zeit, als die Übung dauert. */
const UB = { n: 0, g: null, art: '', pro: null };
const UB_AUS = ['play', 'duo', 'match', 'discuss', 'idle'];
// Nach so langer Zeit hat jede Übung einen angenommenen Zug gezeigt. Steht er dann nicht da, war er falsch.
const UB_WARTE = 900;
const ubGleich = (a, b) => a.split(' ', 2).join() === b.split(' ', 2).join();
/* Die Übungen führen ihren Verlauf jede für sich. Hier entsteht er aus dem, was am Bildschirm zu sehen ist: ein oder zwei Züge weiter,
   Züge zurück, sonst eine neue Aufgabe. Die braucht einen neuen Aufbau. */
function ubVerlauf(fen, letzter, art) {
  const zug = m => ({ from: m.from, to: m.to, promotion: m.promotion }),
    vor = (g, tief) => {
      for (const m of g.moves({ verbose: true })) {
        if (tief === 1 && letzter && (m.from !== letzter[0] || m.to !== letzter[1])) continue;
        g.move(zug(m));
        if (tief === 1 ? ubGleich(g.fen(), fen) : vor(g, tief - 1)) return true;
        g.undo();
      }
      return false;
    };
  if (UB.g && UB.art === art) {
    const g = UB.g;
    if (ubGleich(g.fen(), fen) || vor(g, 1)) return g;
    const weg = [];
    for (let m = g.undo(); m; m = g.undo()) {
      weg.push(m);
      if (ubGleich(g.fen(), fen)) return g;
    }
    for (const m of weg.reverse()) g.move(zug(m));
    if (vor(g, 2)) return g;
  }
  const g = new Chess();
  if (!g.load(fen)) return null;
  Object.assign(UB, { g, art, n: UB.n + 1 });
  return g;
}
// Darf hier gerade jemand ziehen? Beim Ansehen einer Eröffnung geht der nächste Zug der Variante auch vom Brett aus weiter.
function ubDran(zen) {
  if (zen) return P.k != null && P.state === 'try' ? !P.busy : !Z.busy;
  if (vwOk()) return false;
  if (mode === 'learn') return ply < Math.min(olLimit(), line.uci.length);
  if (mode === 'drill') return myDrill() && !busy;
  if (mode === 'tactic') return !strategyField() && (!!TC.probe || (TC.state === 'try' && !TC.busy));
  if (mode === 'study') return !STUDY.done && !STUDY.follow;
  if (mode === 'endg') return EG.state === 'try';
  if (mode === 'gm') {
    const q = GMR.quiz?.quiz.q[GMR.k];
    return GMR.i === GMR.max && (GMR.quiz ? GMR.state === 'qask' && q?.k === 'move' : GMR.state === 'ask');
  }
  if (mode === 'prep')
    return PR.drill ? PR.drill.state === 'try' && !PR.drill.busy : PR.mode === 'explore' || PR.q?.state === 'try';
  return true;
}
function ubSpiel() {
  if (BG.zustand !== 'an' && !BG.versucht()) return null;
  const el = ebBrett(),
    gruppe = el.id === 'glZb',
    zen = el.id !== 'board',
    c = el.__cgCfg;
  if (!c || !el.__cgKey || !el.getClientRects().length || (SEITEN.stack.length && !gruppe)) return null;
  // Ist der eigene Zug an die Gruppe geschickt, bleibt er auf dem Brett stehen.
  if (gruppe && !el.__cgTap) return null;
  if (!zen && mode === 'mini') return ubMini(el);
  // Live auf Lichess ist eine Partie gegen Menschen: Es gibt kein Zurück, deshalb wartet das Brett länger.
  if (!zen && mode === 'lichess')
    return lgLive()
      ? {
          id: 'lichess-' + LG.id,
          g: LG.g,
          ich: LG.me,
          dran: !LG.busy && !LG.lost && LG.g.turn() === LG.me,
          ruhe: 3 * EB_RUHE,
          zug: m => ubZug(el, LG.g, m),
        }
      : null;
  if (!zen && (UB_AUS.includes(mode) || timedEnd)) return null;
  // Beim Blättern bleibt das E-Brett, wo es ist.
  if (!zen && vwOk() && UB.g) return null;
  const g = ubVerlauf(el.__cgKey.split('|')[0], c.lastMove, zen ? el.id : mode);
  if (!g) return null;
  const dran = (gruppe || ubDran(zen)) && !!el.__cgTap;
  return {
    id: 'ub-' + UB.n,
    g,
    ich: g.turn(),
    uebung: true,
    erst: true,
    dran,
    // Beim Ansehen einer Eröffnung zieht man für beide Seiten: der Zug, der jetzt dran ist
    weiter: !zen && mode === 'learn' && dran ? line.uci[ply] : '',
    spaet: () => (UB.spaet?.fen === g.fen() ? UB.spaet.m : ''),
    // In einer Prüfung ist jeder Zug endgültig.
    ruhe: (epRun ? 3 : 1) * EB_RUHE,
    tipp: () => {
      if (!zen && mode === 'learn') return dran ? line.uci[ply] : '';
      return [...(c.highlight?.custom || [])]
        .filter(x => x[1] === 'hint')
        .map(x => x[0])
        .join('');
    },
    zug: m => ubZug(el, g, m),
  };
}
/* ---------- Minispiele ----------
   Sie haben ihre eigenen Regeln und führen ihren Verlauf selbst. Was es auf einem echten Brett nicht gibt, leuchtet: Naschereien,
   Fahnen, Ziele und die Felder, die noch fehlen. Mauern und gewürfelte Figuren stehen auf dem Bildschirm.
   Wo man Figuren aufstellt statt zu ziehen (KN.tap), zählt, auf welchem Feld etwas steht. Hinstellen ist wie Antippen, Wegnehmen auch. */
function ubMini(el) {
  const M = MGS,
    g = M.g;
  if (view !== 'mini' || !g || M.res) return null;
  const stellt = !!KN[M.id]?.tap,
    dran = mgMyTurn() && !(M.id === 'wuerfel' && !M.die);
  return {
    id: 'mini-' + M.rid,
    g,
    // Zu zweit an einem Gerät ziehen beide, sonst nur die eigene Farbe.
    ich: ubFarbe(M),
    uebung: true,
    erst: true,
    dran,
    egal: stellt,
    ruhe: EB_RUHE,
    zuege: () => (stellt ? ubFelder(g) : mgMoves(M.id, g, M.die)).map(m => ({ m, fen: ubNach(g, m, stellt) })),
    tipp: () => (dran ? ubLeuchtet(M) : ''),
    zug: m => ubZug(el, g, m),
  };
}
// An zwei Geräten die eigene, am gemeinsamen Brett beide
const ubFarbe = M => (M.zwei ? (!gbMeldet() && M.zwei.fern?.d.my) || M.g.turn() : 'w');
const ubFelder = g => g.free.map(q => ({ from: naKey(q), to: naKey(q), piece: '', color: 'w', flags: 'n' }));
// Die Stellung nach einem Zug, als 64 Zeichen. Nur diese Spiele: Wer zieht, steht danach auf dem Zielfeld.
function ubNach(g, m, stellt) {
  if (!g.na) {
    const t = g.move({ from: m.from, to: m.to, promotion: m.promotion }),
      f = g.fen();
    if (t) g.undo();
    return f;
  }
  const s = [...ebStellung(g.fen())],
    a = ebFeldNr(m.from),
    b = ebFeldNr(m.to);
  if (stellt) s[a] = s[a] === '.' ? 'Q' : '.';
  else [s[a], s[b]] = ['.', s[a]];
  return s.join('');
}
function ubLeuchtet(M) {
  const S = M.g.na;
  if (M.id === 'huegel') return MG_CENTER;
  if (!S) return '';
  if (S.kind === 'wache') return M.g.open().map(naKey);
  if (S.kind === 'reise') return M.g.free.filter(q => !S.asked.has(q) && q !== S.men[0].q).map(naKey);
  if (S.home?.length)
    return S.home.filter(h => !S.men.some(m => m.q === h.q && m.t === h.t && m.c === h.c)).map(h => naKey(h.q));
  return [...S.food].filter(([, c]) => !S.own || c === ubFarbe(M)).map(([q]) => naKey(q));
}

/* ---------- Welche Aufgabe kommt als Nächstes? ----------
   Vor jeder Aufgabe wird aufgebaut. Deshalb kommt am E-Brett die zuerst, für die am wenigsten umzustellen ist: Auf dem leeren Brett ist
   das die mit den wenigsten Figuren, danach die, die der letzten am ähnlichsten sieht. */
const ubWeg = fen =>
  ebAnders(EB.gedreht ? [...BG.stellung].reverse().join('') : BG.stellung, [...ebStellung(fen)]).length;
const ubAn = () => BG.zustand === 'an' && !!BG.stellung;
ubNaechste = (L, i, fen) => {
  if (!ubAn() || i >= L.length - 1) return;
  // Nur unter den nächsten fünf, damit das Wichtige vorn bleibt
  const k = [...L.keys()].slice(i, i + 5).sort((a, b) => ubWeg(fen(L[a])) - ubWeg(fen(L[b])) || a - b)[0];
  L.splice(i, 0, ...L.splice(k, 1));
};
ubHol = async url => {
  if (!ubAn()) return api(url);
  const L = await Promise.allSettled([1, 2, 3, 4].map(() => api(url))),
    da = L.filter(x => x.status === 'fulfilled').map(x => x.value);
  if (!da.length) throw L[0].reason;
  return da.sort((a, b) => ubWeg(a.fen) - ubWeg(b.fen))[0];
};
// Läuft eine Partie von selbst weiter, wartet sie auf den, der sie auf dem Brett mitzieht.
ubHinten = () => {
  const S = ubAn() && ebSpiel();
  return !!S?.uebung && EB.id === S.id && EB.stand && EB.bis !== S.g.history().length;
};

function ubZug(el, g, m) {
  const fen = g.fen(),
    brett = BG.stellung;
  EB.sperre = brett;
  if (m.from === m.to) el.__cgTap(m.from);
  else if (el.id === 'board' && mode === 'learn') {
    if (line.uci[ply]?.slice(0, 4) === m.from + m.to) {
      // Steht der nächste Zug auch schon da, zählt er gleich mit.
      EB.sperre = '';
      return $('bn').click();
    }
    UB.spaet = olSpaeter(line, ply, m.from + m.to) ? { fen, m: de(m.san) } : null;
  } else {
    if (el.__cgCfg.selected !== m.from) el.__cgTap(m.from);
    if (el.__cgCfg.selected === m.from) {
      UB.pro = m.promotion || null;
      try {
        el.__cgTap(m.to);
      } finally {
        UB.pro = null;
      }
    }
  }
  // Nicht angenommen: Die Figur muss zurück, und das Brett zeigt gleich, wohin. Rechnet die Übung noch, bleibt es so lange still.
  const nachsehen = () => {
    const S = ebSpiel();
    if (!S?.uebung || S.g !== g || g.fen() !== fen || BG.stellung !== brett || EB.sperre !== brett) return;
    if (!S.dran) return void setTimeout(nachsehen, UB_WARTE);
    EB.da = false;
    ebPruefen();
  };
  setTimeout(nachsehen, UB_WARTE);
}
{
  const s0 = ebSpiel,
    p0 = bdPromo,
    t0 = ebSagen;
  ebSpiel = function () {
    return s0() || ubSpiel();
  };
  // Welche Figur es wird, steht schon auf dem Brett. Dann fragt der Bildschirm nicht noch einmal.
  bdPromo = function (to, color, choose) {
    if (UB.pro) return void choose(UB.pro);
    return p0.apply(this, arguments);
  };
  // Der Hinweis steht immer unter dem Brett, das gerade zu sehen ist.
  const sagt = $('bsSagt'),
    heim = sagt.previousElementSibling;
  ebSagen = function () {
    const el = ebBrett(),
      box = el.id === 'board' ? heim : el.closest('.bbox,.zbbox') || el.parentElement;
    if (sagt.previousElementSibling !== box) box.after(sagt);
    return t0.apply(this, arguments);
  };
  // Schließt die Seite der Gruppe, kommt der Hinweis zurück, und das E-Brett meint wieder das Brett darunter.
  const g0 = glSeite;
  glSeite = function (id, body, zu) {
    heim.after(sagt);
    return g0(id, body, () => {
      zu?.();
      heim.after(sagt);
      setTimeout(ebPruefen, 0);
    });
  };
  // Das Aufgabenbrett zeichnet sich ohne draw.
  const r0 = cgRender;
  cgRender = function (el) {
    const r = r0.apply(this, arguments);
    if (el?.id !== 'board' && BG.zustand === 'an') {
      clearTimeout(UB.takt);
      UB.takt = setTimeout(ebPruefen, 0);
    }
    return r;
  };
}
