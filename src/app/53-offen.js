/* Offene Aufgaben (1.69.0): „Du bist am Zug. Was würdest du spielen?“ Vor dem ersten Zug verrät nichts das Motiv.
   Bewertung nur, wo sie sich an der Stellung prüfen lässt (Matt, Material, Sicherheit). Sonst eine Erklärung ohne Fehlwertung.
   Erste eigene Entscheidung, Hilfe und späterer Erfolg werden getrennt gespeichert (HJ.s.study.mixed). */
const OPEN_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
// Weiß am Zug. Die schwarze Fassung entsteht durch Spiegeln (gleiche Stellung, vertauschte Farben).
const OPEN_SRC = [
  { id: 'o-mate', theme: 'mate', fen: '6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1' },
  { id: 'o-defend', theme: 'defend', fen: '3r2k1/5ppp/n7/8/8/8/5PPP/R5K1 w - - 0 1' },
  { id: 'o-save', theme: 'save', fen: '6k1/3p1ppp/8/8/4N3/8/5PPP/6K1 b - - 0 1', moves: ['d7d5'] },
  { id: 'o-win', theme: 'win', fen: '6k1/3b1ppp/p7/1n6/8/8/1Q3PPP/3R2K1 w - - 0 1' },
  { id: 'o-trade', theme: 'exchange', fen: '3q1rk1/5ppp/8/8/8/8/5PPP/3Q1RK1 w - - 0 1' },
  // Strategische Aufgaben: nur geprüfte, gleichwertige Züge gelten als gut, andere sichere Züge bleiben ohne Wertung.
  {
    id: 'o-develop',
    theme: 'develop',
    moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6'],
    good: ['f1c4', 'f1b5', 'b1c3', 'd2d4'],
  },
  {
    id: 'o-castle',
    theme: 'castle',
    moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'd2d3', 'g8f6'],
    good: ['e1g1'],
  },
];
const OPEN_THEMES = OPEN_SRC.map(x => x.theme);
function openMirrorFen(fen) {
  const [b, t, c, e, h, n] = fen.split(' ');
  const sw = x => (x === x.toUpperCase() ? x.toLowerCase() : x.toUpperCase());
  const board = b
    .split('/')
    .reverse()
    .map(r => [...r].map(x => (/[a-z]/i.test(x) ? sw(x) : x)).join(''))
    .join('/');
  const cas =
    c === '-'
      ? '-'
      : [...c]
          .map(sw)
          .sort((x, y) => 'KQkq'.indexOf(x) - 'KQkq'.indexOf(y))
          .join('');
  return [board, t === 'w' ? 'b' : 'w', cas, e === '-' ? '-' : e[0] + (9 - +e[1]), h || 0, n || 1].join(' ');
}
const openMirrorUci = u => u.slice(0, 1) + (9 - +u[1]) + u.slice(2, 3) + (9 - +u[3]) + u.slice(4);
const OPEN = {};
for (const x of OPEN_SRC) {
  const g = new Chess(x.fen || START_FEN),
    moves = x.moves || [];
  for (const u of moves.slice(0, -1)) mvUci(g, u);
  const pre = g.fen(),
    last = moves[moves.length - 1] || null;
  OPEN[x.id + '-w'] = { id: x.id + '-w', theme: x.theme, pre, last, good: x.good || null, fam: x.id, lvl: 1 };
  OPEN[x.id + '-b'] = {
    id: x.id + '-b',
    theme: x.theme,
    pre: openMirrorFen(pre),
    last: last && openMirrorUci(last),
    good: x.good ? x.good.map(openMirrorUci) : null,
    fam: x.id,
    lvl: 1,
  };
}
// 1.72.0: eigenständige Stellungen (tools/offene-stellungen.cjs), ohne Farbspiegelung. Gesperrte Prüfstellungen fehlen dort bereits.
for (const x of OPEN_MORE)
  OPEN[x.id] = {
    id: x.id,
    theme: x.theme,
    verified: x.ok,
    pre: x.fen,
    last: null,
    good: x.good || null,
    fam: x.id,
    lvl: x.lvl,
    src: x.src,
  };
function openBoard(id) {
  const o = OPEN[id],
    g = new Chess(o.pre);
  if (o.last) mvUci(g, o.last);
  return g;
}
// chess.js kennzeichnet Mattzüge in der SAN mit „#“.
function openMate(g) {
  return g.moves({ verbose: true }).find(x => x.san.endsWith('#'));
}
/* 1.71.0: Schlagabtausch auf einem Feld (SEE) mit legalen Zügen: der jeweils billigste Schläger zuerst, jede Seite darf aufhören.
   Gefesselte Verteidiger zählen damit nicht. Ergebnis aus Sicht der Seite am Zug. */
const OPEN_ORDER = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
function openSee(g, sq) {
  const caps = g.moves({ verbose: true }).filter(x => x.to === sq && x.captured);
  if (!caps.length) return 0;
  const x = caps.sort((p, q) => OPEN_ORDER[p.piece] - OPEN_ORDER[q.piece])[0],
    b = new Chess(g.fen());
  b.move(x.san);
  return Math.max(0, OPEN_VAL[x.captured] - openSee(b, sq));
}
// Größter Materialgewinn des Gegners durch einen Schlag, mit allen Rückschlägen auf dem Feld verrechnet.
function openWorst(a) {
  let loss = 0,
    line = null;
  for (const x of a.moves({ verbose: true }).filter(x => x.captured)) {
    const b = new Chess(a.fen());
    b.move(x.san);
    const gain = OPEN_VAL[x.captured] - openSee(b, x.to);
    if (gain > loss) {
      loss = gain;
      line = x.from + x.to;
    }
  }
  return { loss, line };
}
// Bester eigener Gewinn mit einem Zug (Schlag oder Umwandlung), nach vollständigem Schlagabtausch.
function openBack(b) {
  let best = 0;
  for (const x of b.moves({ verbose: true }).filter(x => x.captured || x.promotion)) {
    const c = new Chess(b.fen());
    c.move(x.san);
    const gain =
      (x.captured ? OPEN_VAL[x.captured] : 0) + (x.promotion ? OPEN_VAL[x.promotion] - 1 : 0) - openSee(c, x.to);
    if (gain > best) best = gain;
  }
  return best;
}
// Erzwungenes Matt in zwei: jede legale Antwort erlaubt ein Matt in einem Zug.
function openMate2(a) {
  const r = a.moves({ verbose: true });
  return (
    r.length > 0 &&
    r.every(x => {
      const b = new Chess(a.fen());
      b.move(x.san);
      return !!openMate(b);
    })
  );
}
/* good | bad | unclear, mit Grund und – nur wenn belegt – einer Gegenantwort.
   „bad“ nur bei sicherem Nachweis: zugelassenes Matt, verpasstes vorhandenes Matt oder Materialverlust nach vollständigem Schlagabtausch,
   ohne eigene Mattantwort (Zwischenzug, Gegenangriff). Alles Übrige bleibt ohne Fehlwertung. */
function openJudge(g, o, u) {
  if (o.verified) {
    const j = openJudge(g, { ...o, verified: null }, u);
    return j?.r === 'good' && !o.verified.includes(u) ? { r: 'unclear' } : j;
  }
  const a = new Chess(g.fen()),
    m = mvUci(a, u);
  if (!m) return null;
  if (a.in_checkmate()) return { r: 'good', why: 'mate' };
  const mt = openMate(a);
  if (mt) return { r: 'bad', why: 'mate', reply: mt.from + mt.to };
  const w = openWorst(a),
    net = (m.captured ? OPEN_VAL[m.captured] : 0) - w.loss;
  // Opfer mit Mattfolge: jede Antwort erlaubt Matt.
  if ((net < 0 || o.theme === 'mate') && openMate2(a)) return { r: 'good', why: 'mate' };
  if (o.theme === 'mate')
    return openMate(g) ? { r: 'bad', why: 'miss', reply: w.line } : { r: 'unclear', reply: w.line };
  if (w.loss > 0 && net < 0) {
    // Nach dem besten Schlag des Gegners ein eigenes Matt oder ein Rückgewinn (Ablenkung, Zwischenzug, Umwandlung):
    // zu verwickelt für ein sicheres Urteil.
    // Schach und Umwandlung erzwingen Antworten, die ein Schlagabtausch nicht abbildet. Ebenso ein eigenes Schach danach.
    const b = new Chess(a.fen());
    mvUci(b, w.line);
    const far = m.piece === 'p' && (m.color === 'w' ? +m.to[1] >= 6 : +m.to[1] <= 3);
    if (
      a.in_check() ||
      m.promotion ||
      far ||
      openMate(b) ||
      net + openBack(b) >= 0 ||
      b.moves({ verbose: true }).some(x => x.san.includes('+'))
    )
      return { r: 'unclear', reply: w.line };
    return { r: 'bad', why: 'loss', reply: w.line };
  }
  const reply = w.line;
  if (o.good) return o.good.includes(u) ? { r: 'good', why: o.theme, reply } : { r: 'unclear', reply };
  if (o.theme === 'defend' || o.theme === 'save') return { r: 'good', why: o.theme, reply };
  if (o.theme === 'win') return net > 0 ? { r: 'good', why: 'win', reply } : { r: 'unclear', reply };
  if (o.theme === 'exchange')
    return m.captured && net >= 0 ? { r: 'good', why: 'exchange', reply } : { r: 'unclear', reply };
  return { r: 'unclear', reply };
}
// Eine Entscheidung je Aufgabentyp – für Bewertung und Hilfe gleichermaßen (Partieketten: chainJudge).
function openDecide(g, o, u) {
  return o.chain ? chainJudge(g, o, u) : openJudge(g, o, u);
}
function openMoves(g) {
  return g.moves({ verbose: true }).map(x => x.from + x.to + (x.promotion || ''));
}
function openSplit(g, o) {
  const out = { good: [], bad: [], unclear: [] };
  for (const u of openMoves(g)) out[openDecide(g, o, u).r].push(u);
  // Ein belegter Analysezug steht vorn.
  if (o.chain && out.good.includes(o.chain.best))
    out.good = [o.chain.best, ...out.good.filter(x => x !== o.chain.best)];
  // Verlockende Fehler zuerst: Schläge und Schachgebote.
  const lure = u => {
    const c = new Chess(g.fen()),
      m = mvUci(c, u);
    return m && (m.captured || c.in_check()) ? 0 : 1;
  };
  out.bad.sort((x, y) => lure(x) - lure(y));
  return out;
}
// Drei Aufgaben mit gemischten Themen, Farben im Wechsel. Kein Thema im Titel.
// Erster Versuch bleibt unverändert. Spätere Lerntage haben einen eigenen Verlauf.
function openLast(r) {
  return r?.last || [r?.day, r?.solved, r?.solo].filter(Boolean).sort().pop() || '';
}
function openDue(r) {
  if (r?.due) return r.due;
  if (!openLast(r)) return '';
  return studyAddDay(openLast(r), (r.solo && r.solo >= openLast(r)) || (!r.help && r.first === 'good') ? 4 : 2);
}
function openRecord(r, day, solo) {
  if (r.last === day) return;
  r.last = day;
  r.attempts = (r.attempts || (r.day && r.day < day ? 1 : 0)) + 1;
  r.streak = solo ? Math.min(4, (r.streak || 0) + 1) : 0;
  r.due = studyAddDay(day, [2, 4, 8, 16, 30][r.streak]);
}
function openWhy(id, today = hjToday()) {
  const m = HJ.s.study?.mixed || {},
    fam = OPEN[id].fam;
  if (!Object.keys(m).some(k => OPEN[k]?.fam === fam)) return 'new';
  const due = openDue(m[id]);
  return due && due <= today ? 'due' : 'known';
}
function openRound(today = hjToday()) {
  const log = (HJ.s.study ||= {}),
    n = log.mixedN || 0,
    m = log.mixed || {};
  const prev = new Set((log.mixedLast || []).map(id => OPEN[id]?.fam)),
    recent = new Map();
  for (const [id, r] of Object.entries(m)) {
    const fam = OPEN[id]?.fam;
    if (fam && openLast(r) > (recent.get(fam) || '')) recent.set(fam, openLast(r));
  }
  log.mixedN = n + 1;
  const ids = [];
  for (let k = 0; k < 3; k++) {
    const theme = OPEN_THEMES[(n * 3 + k) % OPEN_THEMES.length],
      side = (n + k) % 2 ? 'b' : 'w';
    const pool = Object.keys(OPEN).filter(id => OPEN[id].theme === theme && !prev.has(OPEN[id].fam));
    const last = id => recent.get(OPEN[id].fam) || '';
    const oldest = (a, b) => last(a).localeCompare(last(b)) || openLast(m[a]).localeCompare(openLast(m[b]));
    const ready = pool.filter(id => !last(id) || studyAddDay(last(id), 2) <= today);
    const due = ready
      .filter(id => openWhy(id, today) === 'due')
      .sort((a, b) => openDue(m[a]).localeCompare(openDue(m[b])) || oldest(a, b));
    const nu = ready
      .filter(id => !last(id))
      .sort(
        (a, b) =>
          (openBoard(a).turn() === side ? 0 : 1) - (openBoard(b).turn() === side ? 0 : 1) ||
          OPEN[a].lvl - OPEN[b].lvl ||
          a.localeCompare(b),
      );
    // Bei ausgeschöpftem Vorrat im freien Training zuerst die am längsten ruhende Stellung.
    ids.push((k === 2 && due[0]) || nu[0] || due[0] || ready.sort(oldest)[0] || pool.sort(oldest)[0]);
  }
  log.mixedLast = ids;
  return ids;
}
function openAnswer(u) {
  const s = STUDY,
    o = OPEN[s.id];
  if (s.done || s.follow) return;
  sel = null;
  const j = openDecide(s.g, o, u);
  if (!j) return;
  // Erste eigene Entscheidung, unabhängig von späteren Versuchen. Partieketten speichern getrennt (HJ.s.chain).
  if (s.kind === 'chain') s.chainFirst ||= j.r;
  else {
    const log = (HJ.s.study ||= {}),
      r = ((log.mixed ||= {})[s.id] ||= {});
    if (!r.first) {
      r.first = j.r;
      r.day = hjToday();
      r.help = !!s.help;
    }
    if (r.last !== hjToday()) {
      openRecord(r, hjToday(), j.r === 'good' && !s.help && !s.wrong);
      hjSave();
    }
  }
  s.tried = true;
  if (j.r === 'good') {
    boardYes($('board'), u.slice(2, 4), s.help || s.wrong ? 'done' : 'star');
    mvUci(s.g, u);
    s.actual = u;
    s.why = j.why;
    s.err = j.reply ? [j.reply] : null;
    studyFinish();
    return;
  }
  if (j.r === 'bad') {
    boardNo($('board'), u.slice(2, 4));
    s.wrong = true;
    s.misses++;
    s.note = T('open.bad.' + j.why, { m: j.reply ? studyMove(j.reply) : '' });
    if (s.kind === 'chain' && (s.misses > 1 || s.chain?.step === 'again')) s.note += ' ' + mentorCue(studyCoach().id);
    s.err = j.reply && j.why !== 'miss' ? [u, j.reply] : null;
  } else {
    s.note = T('open.unclear');
    s.err = null;
  }
  hintSq = null;
  draw();
}
// Methodische Hilfe nur auf Wunsch. Jeder Mentor auf seine Art, die Bewertung bleibt dieselbe.
function openHelp() {
  const s = STUDY,
    o = OPEN[s?.id];
  // Nur in Lernaufgaben, nie in Live- oder Freundespartien.
  if (view !== 'study' || !o || s.done || s.follow || s.helped) return;
  s.help = s.helped = true;
  const id = studyCoach().id,
    sp = openSplit(s.g, o),
    good = sp.good[0],
    m = studyMove;
  // Ohne sicher gute Lösung keine erfundene Empfehlung: dann nur die Denkfrage.
  if (!good) s.note = thinkText(s.g, '');
  else if (id === 'erna') {
    s.note = T('help.erna', { m: m(good) });
    hintSq = good.slice(0, 2);
    s.shownMove = good;
  } else if (id === 'theo') {
    const pair = [good, sp.bad[0] || sp.good[1] || sp.unclear[0]].filter(Boolean).sort();
    s.note = T('help.theo', { a: m(pair[0]), b: m(pair[1] || pair[0]) });
  } else if (id === 'fridolin') s.note = T('help.fridolin', { a: m(sp.bad[0] || good) });
  else if (id === 'gustav' && s.g.history().length) {
    const h = s.g.history({ verbose: true }).pop();
    s.note = T('help.gustav', { m: m(h.from + h.to) });
  } else if (id === 'irina') s.note = T('help.irina');
  else s.note = thinkText(s.g, '');
  s.err = null;
  draw();
}
function openCard(s) {
  const ot = $('otext'),
    last = s.i + 1 === s.ids.length,
    solo = !s.help && !s.wrong;
  $('otitle').textContent = T('open.title');
  $('olabel').textContent = s.done
    ? solo
      ? T('learn.clean')
      : s.help
        ? trRaw('Gelöst – mit Hilfe.')
        : T('proof.corrected')
    : T('open.ask');
  const btn = (t, f) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn studyFollow';
    b.textContent = t;
    b.onclick = f;
    const p = document.createElement('p');
    p.append(b);
    ot.append(p);
  };
  if (s.follow) return studyPreview(s);
  if (s.done) {
    ot.textContent = T('open.good.' + s.why, { m: studyMove(s.actual) });
    if (s.err) btn(T('open.reply'), studyFollow);
    lpReport(ot, s.reportFen, s.actual);
    extRow('', last ? (s.kind === 'chain' ? chainEnd(s) : trainingEnd()).t : T('train.next'), 'b');
    $('prepa').classList.add('hide');
  } else {
    ot.textContent = s.note || '';
    if (s.note && s.err) btn(T('err.follow'), studyFollow);
    extRow(T('open.help'), '', 'none');
    $('prepb').classList.add('hide');
    $('prepa').classList.toggle('hide', !!s.helped);
  }
  $('prepa').disabled = $('prepb').disabled = false;
}
