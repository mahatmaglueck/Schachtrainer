/* Wiederholung nach Lernbedarf (1.68.0). Je Motiv: nächster lokaler Übungstag, Stufe, letztes bewertetes Ergebnis.
   Lerntage 1, 2, 4, 8, 15, 30: Abstände 1, 2, 4, 7, 15 Tage, gerechnet ab dem tatsächlichen Übungstag.
   Hilfe oder Fehler: am Folgetag wieder. Höchstens ein Ergebnis je Motiv und Tag, Zusatzrunden zählen nicht. */
const STUDY_GAPS = [1, 2, 4, 7, 15],
  STUDY_GOALS = ['take', 'hold', 'mate'],
  STUDY_UP = 3;
// Lokale Kalendertage. new Date(y,m,d+n) bleibt bei Zeitumstellung und Monatswechsel richtig.
function studyAddDay(day, n) {
  const [y, m, d] = day.split('-').map(Number),
    t = new Date(y, m - 1, d + n);
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
}
// Alte Spielstände ohne Termine: alle drei Motive heute fällig, Grundstufe, ohne rückwirkende Nachweise.
function studySchedAll() {
  const log = HJ.s.study;
  if (!log?.intro) return null;
  if (!log.sched) {
    log.sched = {};
    for (const g of STUDY_GOALS) log.sched[g] = { next: hjToday(), step: 0, lvl: 0, last: null, day: null };
    hjSave();
  }
  return log.sched;
}
function studyDue() {
  const S = studySchedAll(),
    today = hjToday();
  if (!S) return [];
  return STUDY_GOALS.filter(g => !S[g] || S[g].next <= today).sort((a, b) =>
    (S[a]?.next || '').localeCompare(S[b]?.next || ''),
  );
}
// Ein Ergebnis je Aufgabe: help (Fehler, Tipp, Vorführung) oder clean (erster bewertbarer Versuch richtig, ohne Hilfe).
function studySchedule(s, log, today) {
  if (s.entry || !STUDY_GOALS.includes(s.goal) || exDef(s.kind) || s.kind === 'hoe1') return;
  const S = (log.sched ||= {}),
    e = (S[s.goal] ||= { next: today, step: 0, lvl: 0, last: null, day: null });
  if (e.day === today) return;
  const res = s.help || s.shown ? 'help' : 'clean',
    due = !e.next || e.next <= today || s.kind === 'intro';
  if (res === 'help') {
    e.step = 0;
    e.next = studyAddDay(today, 1);
    e.last = res;
    e.day = today;
    return;
  }
  // Eine freiwillige richtige Lösung verschiebt keinen Termin.
  if (!due) return;
  e.step = Math.min(e.step + 1, STUDY_GAPS.length);
  e.next = studyAddDay(today, STUDY_GAPS[e.step - 1]);
  if (
    e.step >= STUDY_UP &&
    e.lvl < STUDY_TIERS[s.goal].length - 1 &&
    studyLevel(s.id) >= studyLevel(STUDY_TIERS[s.goal][e.lvl][0])
  ) {
    e.lvl++;
  }
  e.last = res;
  e.day = today;
}
// Drei Aufgaben, je Motiv eine. Unbekannte Stellungen der aktuellen Stufe bevorzugen (Transfer), sonst
// unbekannte der unteren Stufen, sonst die am längsten nicht gesehene bekannte (Wiederholung).
function studyRoundIds() {
  const log = HJ.s.study || {},
    S = studySchedAll() || {},
    side = log.side === 'w' ? 'b' : 'w';
  log.side = side;
  return STUDY_GOALS.map(g => studyPick(g, S[g]?.lvl || 0, side, log));
}
function studyPick(goal, lvl, side, log) {
  const tiers = STUDY_TIERS[goal],
    ok = id => STUDY_BANK[id][0].endsWith(' ' + side) && studyValid(id);
  const fresh = id => !studySeen(log, studyPosition(id));
  for (let t = Math.min(lvl, tiers.length - 1); t >= 0; t--) {
    const f = tiers[t].filter(id => ok(id) && fresh(id));
    if (f.length) return f[0];
  }
  const known = tiers[Math.min(lvl, tiers.length - 1)].filter(ok);
  return known.sort((a, b) => (log.last?.[a] || '').localeCompare(log.last?.[b] || ''))[0] || tiers[0][0];
}
// Unklare Stellungen werden nicht gewertet: legale Stellung, Zugrecht, Musterzug, Antwort und Ziel müssen stimmen.
const STUDY_OK = {};
function studyValid(id) {
  if (id in STUDY_OK) return STUDY_OK[id];
  return (STUDY_OK[id] = (() => {
    try {
      return !!studyInfo(id).valid;
    } catch (e) {
      return false;
    }
  })());
}
// Alles, was eine Aufgabe ausmacht, aus der Stellung abgeleitet.
function studyInfo(id) {
  const [fen, mv, goal, reply] = STUDY_BANK[id],
    meta = STUDY_META[id] || {},
    line = Array.isArray(mv) ? mv : [mv];
  const g = new Chess(fen + ' - - 0 1'),
    side = fen.slice(-1),
    info = { id, goal, side, lvl: studyLevel(id), move: line[0], valid: false };
  if (g.turn() !== side || g.in_check() || g.in_checkmate()) return info;
  const a = new Chess(g.fen()),
    m = mvUci(a, line[0]);
  if (!m) return info;
  const legal = g.moves({ verbose: true }).map(x => x.from + x.to + (x.promotion || ''));
  const mateIn1 = b =>
    b.moves({ verbose: true }).find(x => {
      const c = new Chess(b.fen());
      c.move(x.san);
      return c.in_checkmate();
    });
  const val = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  if (goal === 'take' || goal === 'hold') {
    const rec = a
        .moves({ verbose: true })
        .filter(x => x.to === m.to)
        .sort((x, y) => val[x.piece] - val[y.piece])[0],
      threat = mateIn1(a);
    const gain = val[m.captured] - (rec ? val[m.piece] : 0);
    // Legale Gegenantwort: Matt, Rückschlag oder sonst der erste legale Zug (ohne Wertung).
    const any = a.moves({ verbose: true })[0];
    info.reply = threat ? threat.from + threat.to : rec ? rec.from + rec.to : any ? any.from + any.to : null;
    info.alts = [goal === 'take' ? line[0] : 'pass'];
    info.wrong = goal === 'take' ? 'pass' : line[0];
    info.why = meta.trade ? 'learn.trade' : meta.taboo ? 'learn.taboo' : 'learn.' + goal;
    // Schlagen ist richtig, wenn kein Matt droht und der Tausch nichts kostet.
    info.valid =
      !!m.captured && (goal === 'take') === (!threat && gain > 0) && (!reply || info.reply === reply) && !!info.reply;
  } else if (goal === 'mate') {
    info.alts = legal.filter(u => {
      const c = new Chess(g.fen());
      mvUci(c, u);
      return c.in_checkmate();
    });
    info.wrong =
      meta.lure ||
      legal.find(
        u =>
          !info.alts.includes(u) &&
          /x|\+/.test(new Chess(g.fen()).move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: 'q' })?.san || ''),
      ) ||
      null;
    info.why = 'learn.sol.mate';
    info.reply = null;
    info.valid =
      info.alts.includes(line[0]) && (!meta.lure || (legal.includes(meta.lure) && !info.alts.includes(meta.lure)));
  } else {
    info.alts = [line[0]];
    info.valid = true;
  }
  return info;
}
