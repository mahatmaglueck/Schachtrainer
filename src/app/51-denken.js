/* Denkroutine (1.63.0): eine passende Leitfrage je Stellung, Mentoren mit eigenem Schwerpunkt, Fehler zuerst erklären.
   Nur für Übungen und Partien gegen Bots. Keine Zugberatung in Live- oder Freundespartien. */
const THINK_FADE = 5,
  THINK_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 };
// Der alte globale Zähler bleibt Lesebestand. Je Motiv höchstens fünf verschiedene Stellungen.
function thinkKey() {
  if (mode === 'study' && STUDY) return STUDY.goal;
  if (mode === 'endg') return 'end-' + ENDG[EG.i].id;
  if (mode === 'tactic') return 'tac-' + String(TC.own?.t || TC.focus || TC.p?.themes || 'mixed').split(' ')[0];
  return 'game';
}
function thinkState(key = thinkKey()) {
  const all = HJ.s?.guidance;
  return all?.[key] || { positions: [], off: false };
}
function thinkFen(fen) {
  return fen.split(' ').slice(0, 4).join(' ');
}
function thinkCount(solo, key = thinkKey(), fen) {
  if (!HJ.s || key === 'game') return;
  const all = (HJ.s.guidance ||= {});
  if (solo && !fen) return;
  const t = (all[key] ||= { positions: [], off: false });
  // Ein Ergebnis pro Aufgabe. Zwei Fehler in den letzten drei aktivieren die Frage erneut.
  t.recent = [...(t.recent || []), solo].slice(-3);
  if (!solo) {
    if (t.recent.filter(ok => !ok).length >= 2) thinkRestore(t);
    return;
  }
  const pos = thinkFen(fen);
  if (!t.off && !t.positions.includes(pos)) t.positions.push(pos);
  t.off = t.positions.length >= THINK_FADE;
}
function thinkRestore(t) {
  t.off = false;
  t.positions = t.positions.slice(-3);
  t.recent = [];
}
function thinkOn() {
  thinkRestore(thinkState());
  hjSave();
}
function thinkTurn(g, c) {
  const f = g.fen().split(' ');
  f[1] = c;
  f[3] = '-';
  const t = new Chess();
  return t.load(f.join(' ')) ? t : null;
}
function thinkDefended(g, sq) {
  const p = g.get(sq);
  return !!p && STUDY_SQ.some(x => x !== sq && g.get(x)?.color === p.color && studyHits(g, x, sq));
}
// Situation: Schach und Drohungen zuerst, dann ungedeckte Ziele, gedeckte Schläge, letzter Zug, Kandidaten.
// Auch beim Auswählen eines Feldes wird neu gezeichnet. Nur die letzte Stellung zwischenspeichern.
let thinkLast;
function thinkPick(g) {
  const key = thinkFen(g.fen()) + '|' + !!g.history().length;
  if (thinkLast?.key !== key) thinkLast = { key, value: thinkQuestion(g) };
  return thinkLast.value;
}
function thinkQuestion(g) {
  const me = g.turn(),
    foe = me === 'w' ? 'b' : 'w';
  if (g.in_check()) return 2;
  const opp = thinkTurn(g, foe);
  if (g.moves().some(m => m.endsWith('#'))) return 6;
  if (opp && opp.moves().some(m => m.endsWith('#'))) return 7;
  if (
    opp &&
    opp
      .moves({ verbose: true })
      .some(
        m =>
          m.captured && m.captured !== 'k' && (!thinkDefended(g, m.to) || THINK_VAL[m.piece] < THINK_VAL[m.captured]),
      )
  )
    return 2;
  const caps = g.moves({ verbose: true }).filter(m => m.captured);
  if (caps.some(m => !thinkDefended(g, m.to))) return 3;
  if (caps.length) return 5;
  if (g.history().length) return 1;
  return 4;
}
/* 1.72.0 (28): eine Denkroutine über alle Stufen.
   1 Was hat sich durch den letzten Zug verändert? · 2 Was droht mir? · 3 Was kann ich gewinnen? · 4 Wie könnte mein Gegner antworten? · 5 Ist mein Zug danach sicher?
   Je Situation genau eine Frage (thinkStep). Schach und Matt zuerst, ohne bekannten letzten Zug entfällt Schritt 1.
   Mentoren setzen ihren Schwerpunkt innerhalb der Routine: Gustav 1, Theo 3, Fridolin 4 (Sie-Form), Erna und Irina 5. */
const THINK_STEP = { 1: 1, 2: 2, 7: 2, 3: 3, 6: 3, 4: 3, 5: 4 };
function thinkStep(g, mentor) {
  const k = thinkPick(g);
  if (k === 2 || k === 6 || k === 7 || !mentor) return THINK_STEP[k];
  const caps = g.moves({ verbose: true }).some(m => m.captured);
  if (mentor === 'gustav' && g.history().length) return 1;
  if (mentor === 'erna' && caps) return 5;
  return { theo: 3, fridolin: 4, irina: 5 }[mentor] || THINK_STEP[k];
}
// Fridolin siezt – auch bei den allgemeinen Fragen.
const thinkQ = (k, mentor) => T('think.q' + k + (mentor === 'fridolin' ? '.sie' : ''));
function thinkText(g, mentor) {
  const k = thinkPick(g);
  // Abwehr hat Vorrang, auch vor dem Schwerpunkt des Mentors.
  if (k === 2 || k === 6 || k === 7 || !mentor) return thinkQ(k, mentor);
  const all = g.moves({ verbose: true }),
    caps = all.filter(m => m.captured);
  if (mentor === 'gustav' && g.history().length) return T('think.gustav');
  if (mentor === 'erna' && caps.length) {
    const t = caps[0].piece;
    return T(t === 'r' ? 'think.erna.r' : t === 'q' ? 'think.erna.q' : 'think.erna');
  }
  if (mentor === 'theo')
    return T(all.filter(m => m.captured || /[+#]/.test(m.san)).length >= 2 ? 'think.theo2' : 'think.theo');
  if (mentor === 'fridolin') return T('think.fridolin');
  if (mentor === 'irina') return T(caps.length ? 'think.irina.x' : 'think.irina');
  return thinkQ(k, mentor);
}
function thinkHTML(g, mentor) {
  if (thinkState().off)
    return `<span class="thinkQ"><button type="button" class="btn thinkShow" data-think>${esc(T('think.show'))}</button></span>`;
  const state = thinkState(),
    n = thinkStep(g, mentor);
  // Zwischen konkreter Frage und freier Entscheidung steht nur noch die kurze Selbstfrage.
  const brief = state.positions.length >= 3 && state.recent?.length === 3 && state.recent.every(Boolean);
  const question = brief ? T('think.step' + n) : thinkText(g, mentor);
  const steps = [1, 2, 3, 4, 5]
    .map(i => `<li${i === n ? ' aria-current="step"' : ''}>${esc(T('think.step' + i))}</li>`)
    .join('');
  return `<details class="openingMore thinkRoutine"><summary title="${esc(T('path.routine'))}"><span class="thinkQ" data-step="${n}">${esc(question)}</span></summary><small class="thinkStep" title="${esc(T('think.step' + n))}">${esc(T('think.of', { n }))}</small><ol>${steps}</ol></details>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-think]');
  if (!b) return;
  e.preventDefault();
  thinkOn();
  draw();
});
// Übersehene Wirkung eines Zugs, nur mit legalen Antworten aus der Bibliothek.
// Was antwortet der Gegner konkret? Nur Matt oder ein Verlust ab zwei Bauern zählt. Gegenschläge sind
// abgezogen, ein abgetauschter Läufer ist also kein Verlust. Sonst null, dann bleibt die Frage der Lehrperson.
function replyExplain(fen, u) {
  const a = new Chess(fen),
    m = mvUci(a, u);
  if (!m || a.game_over()) return null;
  const replies = a.moves({ verbose: true }),
    uci = x => x.from + x.to + (x.promotion || '');
  const mate = replies.find(x => x.san.endsWith('#'));
  if (mate) return { text: T('reply.mate', { m: de(m.san), r: de(mate.san) }), line: [uci(m), uci(mate)] };
  const won = m.captured ? THINK_VAL[m.captured] : 0;
  let best = null;
  for (const x of replies) {
    if (!x.captured || x.captured === 'p') continue;
    const gain = THINK_VAL[x.captured] - won;
    if (gain < 2 || (best && gain <= best.net)) continue;
    const b = new Chess(a.fen());
    mvUci(b, uci(x));
    let back = 0;
    for (const y of b.moves({ verbose: true })) {
      if (y.san.endsWith('#')) {
        back = 99;
        break;
      }
      if (!y.captured || THINK_VAL[y.captured] <= back) continue;
      const c = new Chess(b.fen());
      mvUci(c, uci(y));
      back = Math.max(
        back,
        THINK_VAL[y.captured] - (c.moves({ verbose: true }).some(z => z.to === y.to) ? THINK_VAL[y.piece] : 0),
      );
    }
    if (gain - back >= 2 && (!best || gain - back > best.net)) best = { net: gain - back, x };
  }
  return (
    best && {
      text: T('reply.' + best.x.captured, { m: de(m.san), r: de(best.x.san), t: best.x.to }),
      line: [uci(m), uci(best.x)],
    }
  );
}
function errExplain(g, u) {
  const a = new Chess(g.fen()),
    m = mvUci(a, u);
  if (!m || a.in_checkmate()) return null;
  const rep = a
    .moves({ verbose: true })
    .filter(x => x.to === m.to)
    .sort((x, y) => THINK_VAL[x.piece] - THINK_VAL[y.piece])[0];
  if (!rep) return null;
  return {
    text: T((m.captured ? 'err.cover.' : 'err.att.') + rep.piece, { d: rep.from, t: m.to }),
    line: [m.from + m.to + (m.promotion || ''), rep.from + rep.to + (rep.promotion || '')],
  };
}
