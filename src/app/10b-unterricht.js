/* Stellung lesen, ohne die Lösungsvariante zu kennen. Auch bei einer Umwandlung
   zählt jedes Feld nur einmal. Nur Übungsbretter und die abgeschlossene Analyse. */
function mentorScan(fen, id) {
  const g = new Chess(fen),
    moves = g.moves({ verbose: true });
  if (!moves.length) return { end: T(g.in_checkmate() ? 'mt.reason.mate' : 'mt.reason.stalemate') };
  const fields = {
    erna: m => m.captured && (m.flags.includes('e') ? m.to[0] + m.from[1] : m.to),
    gustav: m => /^[de][45]$/.test(m.to) && m.to,
    theo: m => /[+#]/.test(m.san) && m.to,
    fridolin: m => m.from,
    irina: m => m.piece === 'k' && Math.abs(m.from.charCodeAt(0) - m.to.charCodeAt(0)) <= 1 && m.to,
  };
  const squares = [...new Set(moves.map(fields[id] || fields.erna).filter(Boolean))].sort();
  return { side: T(g.turn() === 'w' ? 'pick.white' : 'pick.black'), question: T('scan.' + id), squares };
}
/* Derselbe Moment, fünf Stimmen: Zu k hat jeder Trainer eigene Sätze (k.erna), für häufige Momente mehrere (k.erna.2, k.erna.3).
   Welcher kommt, hängt an der Stellung. So steht beim Neuzeichnen derselbe Satz, bei der nächsten Aufgabe oft ein anderer.
   Ohne Trainer bleibt der allgemeine Satz (k). Die Sätze nennen weder Zug noch Feld, damit sie auch gesprochen vollständig sind. */
const tnZahl = s => [...String(s || '')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
function tnWahl(k, fen) {
  const da = [k, k + '.2', k + '.3'].filter(x => T(x) !== x);
  return da.length ? T(da[tnZahl(fen) % da.length]) : '';
}
function tnT(k, fen, v) {
  return (coOnL() && tnWahl(k + '.' + coach().id, fen)) || T(k, v);
}
// Was kostet der Zug u? 'mattweg' heißt Matt, 'allein.q' eine ungedeckte Dame, 'oh' alles andere.
function tnFall(fen, u, hit) {
  const a = new Chess(fen);
  mvUci(a, u);
  const m = mvUci(new Chess(a.fen()), hit.line[1]);
  if (!m?.captured || m.san.endsWith('#')) return 'mattweg';
  return !m.flags.includes('e') && !thinkDefended(a, m.to) ? 'allein.' + m.captured : 'oh';
}
// Eigener Satz des Trainers, sonst alt. Für Stellen, die auch ohne nachgeladene Texte etwas sagen müssen.
const tnOder = (k, fen, alt, m) => tnWahl(k + '.' + coach().id, fen).replace('{m}', m) || alt;
/* Nach dem Zug u kostet die Antwort des Gegners etwas (hit aus replyExplain). Steht die Figur wirklich ungedeckt, sagt der Trainer
   genau das. Sonst nennt er nach einem eigenen Ausruf Zug und Antwort. */
function tnWeh(fen, u, hit) {
  if (!coOnL()) return hit.text;
  const id = coach().id,
    fall = tnFall(fen, u, hit);
  if (fall !== 'oh') return tnWahl('tn.' + fall + '.' + id, fen) || hit.text;
  return (tnWahl('tn.oh.' + id, fen) + ' ' + hit.text).trim();
}
// „Turm auf a8“ statt nur „a8“
const pieceAt = (g, s) => T('at.' + g.get(s).type, { s });
// Nach dem Versuch den eigenen Zug prüfen. Keine Alternative verraten, keine Wertung ändern.
function mentorLook(fen, u, id) {
  if (!fen || !u) return null;
  const g = new Chess(fen),
    m = mvUci(g, u);
  if (!m) return null;
  const moves = g.moves({ verbose: true }),
    mate = !moves.length && g.in_check();
  const question = T((mate && id !== 'fridolin' ? 'finish.' : 'look.') + id, { m: de(m.san), f: m.from, t: m.to });
  if (!moves.length && !mate) return { question: de(m.san), answer: T('mt.reason.stalemate') };
  if (mate && (id === 'erna' || id === 'gustav')) {
    const king = studyFind(g, p => p.color === g.turn() && p.type === 'k')[0];
    const attackers = studyFind(g, (p, s) => p.color !== g.turn() && studyHits(g, s, king));
    const paths = attackers.map(s => [s, ...studyBetween(s, king), king].join(' → '));
    return { question, answer: id === 'erna' ? attackers.map(s => pieceAt(g, s)).join(' · ') : paths.join(' · ') };
  }
  if (id === 'fridolin' && mate)
    return { question: T('look.finish', { m: de(m.san) }), answer: mateExplanation(g.fen()) };
  let list;
  if (id === 'fridolin' || mate) {
    list = new Chess(fen)
      .moves({ verbose: true })
      .filter(
        x =>
          x.san !== m.san &&
          (id === 'fridolin' ? x.from === m.from : id === 'theo' ? /[+#]/.test(x.san) : x.san.endsWith('#')),
      );
    if (id === 'fridolin' && !list.length)
      return { question: T('scan.fridolin'), answer: mentorScan(fen, id).squares.join(' · ') };
  } else if (id === 'irina') return { question, answer: String(moves.length) };
  else if (id === 'theo') list = moves.filter(x => /[+#]/.test(x.san));
  else if (id === 'gustav') list = moves.filter(x => x.to === m.from);
  else list = moves.filter(x => x.to === m.to && x.captured);
  return { question, answer: list.map(x => de(x.san)).join(' · ') || T('look.none') };
}
function mateMissed(fen, u) {
  const g = new Chess(fen);
  return g.moves().some(x => x.endsWith('#')) && !!mvUci(g, u) && !g.in_checkmate();
}
function mentorRetry(fen, u, id) {
  // Ein direktes Matt hat Vorrang vor der üblichen Methode. Bei einem
  // Fehlversuch die verpasste Gelegenheit erklären, ohne das Zielfeld zu nennen.
  if (mateMissed(fen, u)) {
    const move = de(uciSan(new Chess(fen), u));
    return tnWahl('goal.mate1' + (id === 'theo' ? '' : '.' + id), fen) || T('audit.missed', { move });
  }
  // Eine konkrete Antwort des Gegners erklärt mehr als jede allgemeine Frage.
  const hit = replyExplain(fen, u);
  // Zum Ausruf des Trainers gehört hier immer der Beleg: der eigene Zug und die Antwort darauf.
  const mitAntwort = () => {
    const satz = tnWeh(fen, u, hit);
    return satz.includes(hit.text) ? satz : satz + ' ' + hit.text;
  };
  if (id === 'fridolin') {
    const pos = new Chess(fen),
      move = mvUci(pos, u);
    if (!move) return T('learn.wrong');
    const replies = pos.moves({ verbose: true });
    const finish = replies.find(x => x.san.endsWith('#'));
    if (finish) return hit ? mitAntwort() : T('look.mated', { m: de(finish.san) });
    const danger = errExplain(new Chess(fen), u);
    if (hit && hit.line[1] !== danger?.line[1]) return mitAntwort();
    if (danger) return T('look.take', { a: danger.line[1].slice(0, 2), b: move.to });
    return replies.some(x => x.san.includes('+')) ? thinkQ(5, id) : T('lesson.fridolin');
  }
  if (hit) return mitAntwort();
  const look = mentorLook(fen, u, id);
  return look ? look.question : T('learn.wrong');
}
function mentorPractice(el, fen, onHelp, turn = null) {
  const id = coach().id,
    key = id + '|' + fen + '|' + LANG + '|' + !!onHelp;
  if (el.dataset.scan === key && el.scanTurn === turn) return;
  el.scanTurn = turn;
  el.dataset.scan = key;
  const r = mentorScan(fen, id);
  el.replaceChildren();
  if (r.end) {
    el.textContent = r.end;
    return;
  }
  const q = document.createElement('p'),
    b = document.createElement('button'),
    answer = document.createElement('p');
  q.textContent = r.side + ' · ' + r.question;
  b.type = 'button';
  b.className = 'btn';
  b.textContent = T(onHelp ? 'scan.hint' : 'scan.check');
  answer.setAttribute('aria-live', 'polite');
  b.onclick = () => {
    if (b.disabled) return;
    if (onHelp) onHelp();
    b.disabled = true;
    answer.textContent = r.squares.length ? r.squares.join(' · ') : T('scan.none');
  };
  el.append(q, b, answer);
}
