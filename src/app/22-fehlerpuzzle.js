/* ================= Fehler-Puzzle (gleicher Fokus-Rahmen wie die Analyse) ================= */
const P = {
  list: [],
  n: 0,
  res: {},
  k: null,
  fen: null,
  pv: [],
  step: 0,
  state: 'try',
  tries: 0,
  hint: null,
  usedHelp: false,
  sel: null,
  busy: false,
  msg: '',
  bad: false,
  last: null,
  anim: null,
  why: false,
};
function puzzleList() {
  return GV.cls
    .map((c, k) => k)
    .filter(
      k =>
        myMove(k) &&
        GV.cls[k] &&
        (isBook(k) ||
          (!GV.cls[k].unsure &&
            ['mmate', 'blun', 'mist'].includes(kind(k)) &&
            GV.an[k]?.best &&
            GV.an[k].pv?.[0] === GV.an[k].best &&
            reviewLine(GV.fens[k], GV.an[k], 1).m)),
    );
}
function loadPRes() {
  try {
    P.res = JSON.parse(ls.get('ot-pz-' + GV.id, '{}')) || {};
  } catch (e) {
    P.res = {};
  }
}
function savePRes() {
  ls.set('ot-pz-' + GV.id, JSON.stringify(P.res));
  if (window.__SERVER) srvSave({ puzzles: P.res, summary: srvSummary() });
}
// Hilfen und Fehlversuche über Navigation und Neuladen hinweg erhalten.
// Die Sperre gilt lokal 24 Stunden je Partie und Halbzug, unabhängig vom Langzeitstand.
function pRecent(k) {
  const key = 'ot-pz-context-' + GV.id + '-' + k;
  const [at, status] = ls.get(key, '').split('|');
  return Date.now() - Number(at) < 86400000 ? status : null;
}
function pRemember(k, status) {
  if (status === 'retry' && pRecent(k) === 'help') return;
  ls.set('ot-pz-context-' + GV.id + '-' + k, Date.now() + '|' + status);
}
function pHelp() {
  P.usedHelp = true;
  pRemember(P.k, 'help');
}
function pMiss() {
  P.tries++;
  pRemember(P.k, 'retry');
}
function pResult() {
  return P.usedHelp ? 'help' : P.tries || P.previousMiss ? 'retry' : 'ok';
}
const pStates = ['ok', 'retry', 'help', 'seen', 'skip'];
function pSummary() {
  const counts = { ok: 0, retry: 0, help: 0, seen: 0, skip: 0 };
  for (const k of P.list) counts[P.round[k] || 'skip']++;
  return pStates
    .filter(r => counts[r])
    .map(r => T('audit.result.' + r) + ' × ' + counts[r])
    .join(' · ');
}
function openPuzzle(onlyFailed, k = null, repeat = false) {
  if (!GV.cls.length) return;
  loadPRes();
  let L = puzzleList();
  if (onlyFailed) {
    const f = repeat
      ? P.list.filter(i => !['ok', 'retry', 'help'].includes(P.round[i]) && L.includes(i))
      : L.filter(i => P.res[i] !== 'ok');
    if (f.length) L = f;
  }
  if (!L.length) {
    $('gstarthint').textContent = 'Keine Fehler-Puzzles – in dieser Partie gibt es keine klaren Fehler.';
    return;
  }
  // Ein gezielter Einstieg beginnt beim gewählten Zug und lässt keine früheren Aufgaben aus.
  const i = L.indexOf(k);
  if (i > 0) L = L.slice(i).concat(L.slice(0, i));
  zSetMode('puzzle');
  Z.open = true;
  Z.flip = GV.my == 'b';
  P.list = L;
  P.round = {};
  startP(0);
  log('Puzzle', `${L.length} Puzzles gestartet`);
}
// Jede geöffnete Aufgabe erhält eine eigene Kennung für verspätete Antworten.
function pCurrent(turn) {
  return P.turn === turn && Z.open && Z.mode === 'puzzle' && P.state === 'try';
}
function startP(n) {
  P.turn = {};
  const k = P.list[n];
  Object.assign(P, {
    hinted: false,
    n,
    k,
    fen: GV.fens[k],
    pv: isBook(k) ? GV.op.line.uci.slice(k) : GV.an[k].pv.slice(),
    step: 0,
    state: 'try',
    tries: 0,
    hint: null,
    usedHelp: false,
    sel: null,
    busy: false,
    msg: '',
    bad: false,
    last: k > 0 ? GV.uci[k - 1] : null,
    anim: null,
    why: false,
  });
  P.usedHelp = pRecent(k) === 'help';
  P.previousMiss = pRecent(k) === 'retry';
  renderPuzzle();
}
const pMe = () => GV.fens[P.k].split(' ')[1];
const pMate = () => kind(P.k) == 'mmate';
function pApply(u) {
  const g = new Chess(P.fen);
  const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  if (!m) return null;
  P.fen = g.fen();
  P.last = u;
  P.anim = u;
  return { g, m };
}
async function pTap(n, promotion) {
  if (P.state != 'try' || P.busy) return;
  bdPromoEnd();
  const g = new Chess(P.fen),
    p = g.get(n);
  if (p && p.color == g.turn()) {
    P.sel = P.sel == n ? null : n;
    renderPuzzle();
    return;
  }
  if (!P.sel) return;
  const legal = g.moves({ square: P.sel, verbose: true }).filter(m => m.to == n);
  if (!legal.length) {
    P.sel = null;
    renderPuzzle();
    return;
  }
  if (!promotion && legal.some(x => x.promotion)) {
    const turn = P.turn,
      from = P.sel,
      fen = P.fen;
    return bdPromo(n, g.turn(), k => {
      if (pCurrent(turn) && P.sel === from && P.fen === fen) pTap(n, k);
    });
  }
  const m = g.move({ from: P.sel, to: n, promotion }),
    u = m.from + m.to + (m.promotion || '');
  P.sel = null;
  const expected = P.pv[P.step];
  let ok = u == expected || g.in_checkmate();
  if (!ok && isBook(P.k) && u != GV.uci[P.k]) {
    pMiss();
    P.msg = `${de(m.san)} ist nicht der Theoriezug.${P.tries >= 2 ? ' Nimm einen Tipp.' : ' Versuch es nochmal.'}`;
    P.bad = true;
    renderPuzzle();
    return;
  }
  if (!ok && P.step == 0 && u == GV.uci[P.k]) {
    pMiss();
    P.msg = trRaw('Das war dein Zug aus der Partie – such einen besseren.') + ' ' + mentorRetry(P.fen, u, coach().id);
    P.bad = true;
    renderPuzzle();
    return;
  }
  if (!ok) {
    P.busy = true;
    P.msg = 'Prüfe deinen Zug …';
    P.bad = false;
    renderPuzzle();
    const turn = P.turn;
    let e;
    try {
      e = await evalPos(g.fen(), 500);
    } catch (err) {
      stErr(err);
    }
    if (!pCurrent(turn)) return;
    P.busy = false;
    if (!e || e.src == 'keine' || (e.depth < 8 && e.src != 'Regel')) {
      P.msg = 'Dein Zug konnte nicht sicher geprüft werden – bitte nochmal.';
      P.bad = true;
      log('Puzzle', 'Prüfung unsicher → nicht gewertet');
      renderPuzzle();
      return;
    }
    const me = pMe(),
      ref = P.step == 0 ? GV.an[P.k] : null;
    if (pMate()) ok = isMateFor(e, me) || e.mate === 0;
    else if (ref) ok = pov(ref, me) - pov(e, me) < 0.08;
    if (ok) {
      P.pv = P.pv
        .slice(0, P.step)
        .concat([u])
        .concat(e.pv || []);
    }
  }
  if (!ok) {
    pMiss();
    P.msg = mentorRetry(P.fen, u, coach().id);
    P.bad = true;
    renderPuzzle();
    boardNo($('zboard'), m.to);
    coFly('nachdenklich', m.to, {
      board: $('zboard'),
      flip: Z.flip,
      text: L2(`${de(m.san)} ist es nicht – nochmal?`, `${m.san} isn't it – again?`),
    });
    return;
  }
  const r = pApply(u);
  P.step++;
  P.hinted = false;
  P.msg = '';
  P.bad = false;
  P.hint = null;
  const end = !pMate() || r.g.in_checkmate();
  boardYes($('zboard'), u.slice(2, 4), !end ? '' : pResult() === 'ok' ? 'star' : 'done');
  if (end) {
    pDone(true);
    return;
  }
  if (P.step >= P.pv.length) {
    P.msg = T('audit.incomplete');
    P.state = 'incomplete';
    renderPuzzle();
    return;
  }
  // Antwort des Gegners
  P.busy = true;
  P.msg = 'Richtig! Der Gegner antwortet …';
  renderPuzzle();
  const turn = P.turn;
  setTimeout(async () => {
    if (!pCurrent(turn)) return;
    let rep = P.pv[P.step];
    if (!rep) {
      const e = await evalPos(P.fen, 400);
      if (!pCurrent(turn)) return;
      rep = e.best;
      P.pv = P.pv.concat(e.pv || []);
    }
    if (!rep || !pApply(rep) || !P.pv[++P.step]) {
      P.busy = false;
      P.state = 'incomplete';
      P.msg = T('audit.incomplete');
      renderPuzzle();
      return;
    }
    P.busy = false;
    P.msg = 'Und jetzt?';
    renderPuzzle();
  }, 550);
}
function pDone(solved) {
  P.state = solved ? 'solved' : 'failed';
  P.why = false;
  try {
    cofCancel();
    P.mood = solved ? (pResult() !== 'ok' ? 'stolz' : 'begeistert') : 'besorgt';
  } catch (e) {
    stErr(e);
  }
  const result = solved ? pResult() : 'seen';
  // Pro Stellung zählt das erste abgeschlossene Ergebnis dieser Runde.
  P.round[P.k] ??= result;
  P.result = result;
  pRemember(P.k, result === 'seen' || result === 'help' ? 'help' : 'retry');
  P.res[P.k] = result === 'seen' ? 'fail' : result === 'ok' ? 'ok' : 'retry';
  savePRes();
  log('Puzzle', `Puzzle ${P.n + 1} · ${T('audit.result.' + result)}`);
  renderPuzzle();
  if (isBook(P.k)) claudeComment(P.k);
}
function pHint() {
  if (P.state != 'try' || P.busy) return;
  const u = P.pv[P.step];
  if (!u) return;
  if (P.hint) {
    pSolution();
    return;
  }
  pHelp();
  P.bad = false;
  if (!P.hinted) {
    P.hinted = true;
    const g = new Chess(P.fen),
      id = coach().id;
    P.msg = mentorClue(g, u, id) || thinkText(g, id) || T('think.q4');
  } else {
    P.hint = u.slice(0, 2);
    P.msg = T('lesson.square', { sq: P.hint });
  }
  renderPuzzle();
}
function pSolution() {
  if (P.state != 'try' || P.busy) return;
  pHelp();
  P.busy = true;
  P.hint = null;
  P.sel = null;
  const steps = pMate() ? P.pv.slice(P.step) : [P.pv[P.step]];
  let i = 0;
  const turn = P.turn;
  const tick = () => {
    if (!pCurrent(turn)) return;
    if (i >= steps.length) {
      P.busy = false;
      pDone(false);
      return;
    }
    if (!pApply(steps[i])) {
      P.busy = false;
      pDone(false);
      return;
    }
    P.step++;
    i++;
    renderPuzzle();
    setTimeout(tick, 650);
  };
  tick();
}
function pNext() {
  if (P.n + 1 < P.list.length) startP(P.n + 1);
  else {
    P.state = 'done';
    renderPuzzle();
    log('Puzzle', 'Runde beendet');
  }
}
function renderPuzzle() {
  if (!Z.open || Z.mode != 'puzzle') return;
  setTimeout(zVoice, 0);
  if (!$('zsheet').classList.contains('hide')) renderChat();
  const done = P.state == 'done',
    fen = done ? GV.fens[P.list[P.list.length - 1]] : P.fen,
    B = parse(fen.split(' ')[0]);
  const bdg = {};
  if ((P.state == 'solved' || P.state == 'failed') && P.last)
    bdg[P.last.slice(2, 4)] =
      `<span class="badge" data-ui="background" style="--ui-background:${P.state == 'solved' ? ART.success : ART.error}">${P.state == 'solved' ? '✓' : '✗'}</span>`;
  const mk = {};
  if (P.hint) mk[P.hint] = 'hint';
  renderAnalysisBoard({
    fen,
    flip: Z.flip,
    last: !done && P.last ? P.last : null,
    sel: P.sel,
    marks: mk,
    badges: bdg,
    onTap: pTap,
  });
  const zb = $('zboard');
  $('zov').innerHTML = '';
  if (P.anim && !REDUCED) {
    const u = P.anim;
    P.anim = null;
    const size = zb.clientWidth / 8,
      col = s => {
        const f = s.charCodeAt(0) - 97;
        return Z.flip ? 7 - f : f;
      },
      row = s => {
        const r = +s[1] - 1;
        return Z.flip ? r : 7 - r;
      };
    const sq = zb.querySelector(`.sq[data-s="${u.slice(2, 4)}"]`),
      pc = sq && sq.querySelector('.pc');
    if (pc) {
      sq.style.overflow = 'visible';
      sq.style.zIndex = 5;
      pc.style.transition = 'none';
      pc.style.transform = `translate(${(col(u.slice(0, 2)) - col(u.slice(2, 4))) * size}px,${(row(u.slice(0, 2)) - row(u.slice(2, 4))) * size}px)`;
      void pc.offsetWidth;
      pc.style.transition = 'transform .28s cubic-bezier(.25,.8,.25,1)';
      pc.style.transform = 'translate(0,0)';
    }
  } else P.anim = null;
  // Bewertungsbalken im Puzzle verbergen (würde die Lösung verraten)
  $('zeval').style.visibility = P.state == 'try' ? 'hidden' : 'visible';
  if (P.state != 'try' && !done) {
    const e = GV.an[P.k],
      v = pov(e, GV.my);
    $('zevalfill').style.width = ((v + 1) / 2) * 100 + '%';
    $('zevaltx').textContent = fmtEval({
      cp: e.cp === null || e.cp === undefined ? null : GV.my == 'w' ? e.cp : -e.cp,
      mate: e.mate === null || e.mate === undefined ? null : GV.my == 'w' ? e.mate : -e.mate,
    });
  }
  // Karte
  const ic = $('zicon'),
    lb = $('zlabel'),
    tx = $('ztext'),
    src = $('zsrc'),
    num = $('znum');
  $('zev').textContent = '';
  const N = P.list.length;
  if (done) {
    $('zcoav')?.classList.add('hide');
    ic.innerHTML = icon('chart');
    ic.style.background = 'transparent';
    num.textContent = '';
    lb.textContent = T('audit.end');
    renderCommentP(tx, { kurz: pSummary() });
    src.textContent = '';
  } else {
    num.textContent = `${P.n + 1}/${N}`;
    const me = pMe() == 'w' ? 'Weiß' : 'Schwarz';
    if (P.state === 'incomplete') {
      lb.textContent = P.msg;
      tx.textContent = '';
      src.textContent = '';
    } else if (P.state == 'try') {
      ic.textContent = '?';
      ic.style.background = 'var(--art-info)';
      lb.textContent = `${me} am Zug`;
      const a = GV.an[P.k],
        mate = pMate() && a.mate ? Math.abs(a.mate) : 0;
      {
        const av = $('zcoav');
        if (av) av.classList.add('hide');
      }
      renderCommentP(tx, {
        kurz:
          P.msg ||
          (isBook(P.k)
            ? `Finde den Theoriezug (${GV.op.line.name}).`
            : mate
              ? `Finde das Matt in ${mate}.`
              : 'Finde den besten Zug.'),
        bad: P.bad,
        besser: '',
        warum: `In deiner Partie hast du hier ${sanNum(GV.fens[P.k], [GV.san[P.k]])} gespielt – ${LABEL[kind(P.k)]}.`,
      });
      src.textContent = P.tries ? `${P.tries} Fehlversuch${P.tries > 1 ? 'e' : ''}` : '';
    } else {
      const s = P.state == 'solved';
      ic.textContent = s ? '✓' : '✗';
      ic.style.background = s ? ART.success : ART.error;
      lb.textContent = T('audit.result.' + P.result);
      // Reaktion des Trainers im Ergebnisfeld neben „Gelöst!“ – nie über der Stellung.
      {
        let av = $('zcoav');
        if (!av) {
          lb.insertAdjacentHTML('afterend', '<span class="zcoav" id="zcoav" aria-hidden="true"></span>');
          av = $('zcoav');
        }
        const id = coach().id;
        av.style.backgroundImage = `url(${HJ_IMG}p-${id}-${P.mood || 'stolz'}.jpg),url(${HJ_IMG}p-${id}.jpg)`;
        av.classList.remove('hide');
      }
      const c = isBook(P.k) ? GV.cm[P.k] : null,
        cc = c && c.src == 'claude' ? c : autoComment(P.k),
        fen0 = GV.fens[P.k];
      const lehr = mateExplanation(pEndFen());
      renderCommentP(tx, {
        kurz: isBook(P.k) ? cc.kurz : T('audit.game', { move: sanNum(fen0, [GV.san[P.k]]) }),
        lehr,
        folge: cc.folge,
        besser: sanNum(fen0, pvSan(fen0, P.pv, pMate() ? P.step : 3)),
        warum: cc.warum === lehr ? '' : cc.warum,
      });
      if (P.result !== 'skip') lpAsk(tx);
      if (!isBook(P.k)) mentorRecap(tx, fen0, P.pv[0]);
      src.textContent =
        c && c.src == 'claude'
          ? 'Kommentar: Claude · geprüft mit Stockfish'
          : GV.cmPending === P.k
            ? 'Claude schreibt einen Kommentar …'
            : 'Automatischer Kommentar aus Stockfish-Daten';
    }
  }
  // Fortschritt
  const col = { ok: ART.success, retry: ART.gold, help: ART.gold, seen: ART.info };
  $('ztrack').innerHTML =
    `<i class="zline"></i>` +
    P.list
      .map(
        (k, i) =>
          `<button class="zdot pz" data-n="${i}" data-ui="left background opacity" style="--ui-left:${N == 1 ? 50 : (i / (N - 1)) * 100}%;--ui-background:${col[P.round[k]] || 'var(--mute)'};--ui-opacity:${P.round[k] ? 1 : 0.35}" aria-label="Puzzle ${i + 1}"></button>`,
      )
      .join('') +
    (done ? '' : `<span class="zcur" data-ui="left" style="--ui-left:${N == 1 ? 50 : (P.n / (N - 1)) * 100}%"></span>`);
  $('ztrack')
    .querySelectorAll('.zdot')
    .forEach(
      b =>
        (b.onclick = () => {
          if (!P.busy) startP(+b.dataset.n);
        }),
    );
  $('zprev').disabled = done || P.n == 0 || P.busy;
  $('znext').disabled = done || P.n >= N - 1 || P.busy;
  zNavLbl();
  // Knöpfe
  const t = P.state == 'try';
  $('zshow').textContent = done ? 'Alle nochmal' : P.hint ? 'Lösung' : P.hinted ? T('lesson.piece') : 'Tipp';
  $('zbetter').textContent = done ? 'Nur ungelöste' : 'Chat';
  $('zgo').textContent = done ? 'Schließen' : trRaw('Weiter');
  $('zbetter').classList.toggle('hide', !done || P.list.every(k => ['ok', 'retry', 'help'].includes(P.round[k])));
  $('zshow').disabled = !done && (!t || P.busy);
  $('zbetter').disabled = !done && !SAMPLE;
  $('zbetter').classList.toggle('on', !done && !$('zsheet').classList.contains('hide'));
  $('zgo').disabled = P.busy;
  $('zgo').classList.toggle('pri', !t || done);
  zTools(done ? 'undo' : 'bulb', done ? 'x' : t ? 'skip' : 'forward', done);
}
// Erst nach bestätigtem Matt. Beim Königszug wird das Ausgangsfeld frei.
function mateExplanation(fen) {
  const g = new Chess();
  if (!fen || !g.load(fen) || !g.in_checkmate()) return '';
  const side = g.turn(),
    king = studyFind(g, p => p.color === side && p.type === 'k')[0];
  if (!king) return '';
  const attackers = studyFind(g, (p, s) => p.color !== side && studyHits(g, s, king));
  if (!attackers.length) return '';
  // In Worten, die man ohne Brettkoordinaten versteht: wer Schach gibt, warum niemand hilft, warum der König nicht wegkommt.
  const a = attackers[0],
    near = studyHits(g, king, a),
    lines = [T(attackers.length > 1 ? 'mate.two' : 'mate.' + g.get(a).type)];
  if (attackers.length === 1 && near) lines.push(T('mate.guard'));
  if (attackers.length === 1 && !near && g.get(a).type !== 'n') lines.push(T('mate.help'));
  const blocked = [];
  let covered = 0;
  for (const s of STUDY_SQ) {
    if (!studyHits(g, king, s) || attackers.includes(s)) continue;
    if (g.get(s)?.color === side) blocked.push(g.get(s).type);
    else covered++;
  }
  if (blocked.length)
    lines.push(T((blocked.every(t => t === 'p') ? 'mate.pawns' : 'mate.own') + (covered ? 'rest' : '')));
  else if (covered) lines.push(T('mate.all'));
  return lines.join(' ');
}
function pEndFen() {
  try {
    const g = new Chess(GV.fens[P.k]);
    for (const u of P.pv || []) {
      if (g.in_checkmate()) break;
      if (!mvUci(g, u)) break;
    }
    return g.fen();
  } catch (e) {
    stErr(e);
    return '';
  }
}
function renderCommentP(el, c) {
  c = { ...c, kurz: zAnrede(c.kurz), folge: zAnrede(c.folge), warum: zAnrede(c.warum) };
  el.innerHTML = '';
  const p = document.createElement('p');
  p.className = 'zk' + (c.bad ? ' bad' : '');
  p.textContent = c.kurz;
  el.appendChild(p);
  if (c.lehr) {
    const l = document.createElement('p');
    l.className = 'zlehr';
    l.textContent = c.lehr;
    el.appendChild(l);
  }
  zFolge(el, c.folge);
  if (c.besser) {
    const b = document.createElement('p');
    b.className = 'zbt';
    const l = document.createElement('span');
    l.className = 'zl';
    l.textContent = 'Lösung';
    b.appendChild(l);
    b.appendChild(document.createTextNode(c.besser));
    el.appendChild(b);
  }
  if (c.warum) {
    const w = document.createElement('p');
    w.className = 'zw' + (P.why ? '' : ' hide');
    w.textContent = c.warum;
    const t = document.createElement('button');
    t.className = 'zwhy';
    t.textContent = P.why ? 'Weniger' : P.state == 'try' ? 'Was war in der Partie?' : 'Warum?';
    t.onclick = () => {
      if (P.state === 'try') pHelp();
      P.why = !P.why;
      renderPuzzle();
    };
    if (P.why) {
      el.appendChild(w);
      el.appendChild(t);
    } else {
      el.appendChild(t);
      el.appendChild(w);
    }
  }
}

let SAMPLE = null;
(async () => {
  try {
    const c = window.claude;
    if (c && c.use) {
      SAMPLE = await c.use('sample');
    }
  } catch (e) {
    SAMPLE = null;
  }
  $('gchat').classList.toggle('hide', !SAMPLE);
  $('gchatoff').classList.toggle('hide', !!SAMPLE);
})();
function asciiBoard(fen) {
  const B = parse(fen.split(' ')[0]);
  let s = '';
  for (let r = 7; r >= 0; r--) {
    s += r + 1 + ' ';
    for (let f = 0; f < 8; f++) s += (B[sqn(f, r)] || '.') + ' ';
    s += '\n';
  }
  return s + '  a b c d e f g h';
}
function gContext() {
  const i = GV.sub == 'drill' && GV.drill ? GV.drill.i : GV.i,
    fen = GV.fens[i],
    a = GV.an[i];
  const prev =
    i > 0
      ? `Letzter Zug: ${sanNum(GV.fens[i - 1], [GV.san[i - 1]])}${GV.cls[i - 1] ? ' (Bewertung der Analyse: ' + CL[GV.cls[i - 1].k][0] + ')' : ''}`
      : 'Startstellung';
  const nxt =
    i < GV.san.length
      ? `In der Partie folgte: ${sanNum(fen, [GV.san[i]])}${GV.cls[i] ? ' (' + CL[GV.cls[i].k][0] + ')' : ''}`
      : 'Partie zu Ende';
  const eng = a
    ? `Stockfish: ${fmtEval(a)} (Sicht Weiß), bester Zug ${a.best ? sanNum(fen, pvSan(fen, [a.best], 1)) : '–'}, Hauptlinie ${sanNum(fen, pvSan(fen, a.pv, 6))}`
    : 'Keine Engine-Bewertung vorhanden (Tool engine_analyse nutzen).';
  const from = Math.max(0, i - 10),
    moves = (from > 0 ? '… ' : '') + sanNum(GV.fens[from], GV.san.slice(from, i));
  return `Spieler: Weiß ${GV.headers.White || '?'} (${GV.headers.WhiteElo || '?'}), Schwarz ${GV.headers.Black || '?'} (${GV.headers.BlackElo || '?'}). Der Nutzer spielt ${GV.my == 'w' ? 'Weiß' : 'Schwarz'}.\nLetzte Züge bis hier: ${moves || '(keine)'}\nAktuelle Stellung (FEN): ${fen}\n${asciiBoard(fen)}\n${prev}\n${nxt}\n${eng}`;
}
const SYS = aiLang(
  'Du bist ein geduldiger Schachtrainer für einen Anfänger (ca. 800 Elo). Antworte auf Deutsch, sehr kurz: höchstens 2 Sätze, maximal 40 Wörter, kein Einleitungssatz, mit deutscher Notation (K, D, T, L, S, Bauernzüge ohne Buchstaben). Stütze jede Aussage über Züge und Bewertungen auf die mitgelieferten Engine-Daten oder rufe das Tool engine_analyse auf – erfinde keine Varianten. Wenn die Rechentiefe gering ist oder du dir unsicher bist, sag das ausdrücklich. Du kannst nichts auf dem Brett verändern, nur erklären. Erkläre Ideen (Drohung, Plan, Figur hängt, Matt-Muster) statt nur Züge aufzuzählen.',
);
const chatTools = [
  {
    name: 'engine_analyse',
    description:
      'Bewertet eine Schachstellung mit Stockfish. Eingabe: fen (FEN-String), optional zug (Zug in SAN oder UCI, der vorher ausgeführt wird). Liefert Bewertung aus Sicht von Weiß, besten Zug und Hauptlinie in SAN.',
    inputSchema: {
      type: 'object',
      properties: { fen: { type: 'string' }, zug: { type: 'string' } },
      required: ['fen'],
    },
    execute: async inp => {
      if (GV.toolCalls >= 4) throw new Error('Limit: höchstens 4 Engine-Abfragen pro Frage');
      const g = new Chess();
      if (!g.load(String(inp.fen || ''))) throw new Error('Ungültige FEN');
      GV.toolFens.push(g.fen());
      if (inp.zug) {
        const m = g.move(String(inp.zug), { sloppy: true });
        if (!m) throw new Error('Zug nicht erlaubt: ' + inp.zug);
      }
      GV.toolCalls++;
      const tt = performance.now(),
        e = await evalPos(g.fen(), 600);
      GV.toolLog.push(
        `engine_analyse(${inp.zug ? esc(String(inp.zug)) + ' in ' : ''}…${g.fen().split(' ')[0].slice(-14)}) → ${fmtEval(e)} · ${Math.round(performance.now() - tt)} ms`,
      );
      log('Tool', GV.toolLog[GV.toolLog.length - 1]);
      return {
        fen: g.fen(),
        bewertung_weiss: fmtEval(e),
        bester_zug: e.best ? pvSan(g.fen(), [e.best], 1)[0] : null,
        hauptlinie: pvSan(g.fen(), e.pv, 6).join(' '),
        rechentiefe: e.depth,
        quelle: e.src,
      };
    },
  },
];
const DE2EN = { K: 'K', D: 'Q', T: 'R', L: 'B', S: 'N' };
function verifyMoves(text, i) {
  const toks = [
    ...new Set(
      (
        text.match(
          /(?:^|[\s(,;:„"'])((?:[KDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[DTLS])?|[a-h][18]=[DTLS]|O-O(?:-O)?|0-0(?:-0)?)[+#]?)/g,
        ) || []
      ).map(s => s.trim().replace(/^[\s(,;:„"']+/, '')),
    ),
  ];
  if (!toks.length) return { ok: [], bad: [] };
  const fens = new Set();
  const add = f => f && fens.add(f);
  for (let k = Math.max(0, i - 3); k <= Math.min(GV.fens.length - 1, i + 3); k++) add(GV.fens[k]);
  [i - 1, i, i + 1].forEach(k => {
    const a = GV.an[k];
    if (a && a.pv) {
      const g = new Chess(GV.fens[k]);
      a.pv.slice(0, 8).forEach(u => {
        if (g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })) add(g.fen());
      });
    }
  });
  (GV.toolFens || []).forEach(add);
  const ok = [],
    bad = [];
  toks.forEach(tk => {
    const en = tk
      .replace(/^[KDTLS]/, c => DE2EN[c])
      .replace(/=([DTLS])/, (m, c) => '=' + DE2EN[c])
      .replace(/0/g, 'O');
    let legal = false;
    for (const f of fens) {
      const g = new Chess(f);
      if (g.move(en, { sloppy: true })) {
        legal = true;
        break;
      }
    }
    (legal ? ok : bad).push(tk);
  });
  return { ok, bad };
}
let chatAbort = null;
const MAXQ = 3;
// Fragen zählen je Zug (Stellung): beim Weiterklicken in der Analyse gibt es für den nächsten Zug wieder neue Fragen
function ctxIdx() {
  return Z.open ? (Z.mode == 'puzzle' ? P.k : Z.st == 'view' ? Z.i : Z.k) : GV.i;
}
function ctxKey() {
  return Z.open && Z.mode == 'puzzle' ? 'p' + P.k : 'a' + ctxIdx();
}
const qLeft = () => MAXQ - GV.chat.filter(m => m.role == 'user' && !m.failed && m.key == ctxKey()).length;
async function ask(q) {
  q = (q || '').trim();
  if (!q || !SAMPLE || chatAbort) return;
  if (qLeft() <= 0) {
    renderChat();
    return;
  }
  if (q.length > 600) q = q.slice(0, 600);
  const i = GV.sub == 'drill' && GV.drill ? GV.drill.i : GV.i,
    where = i > 0 ? 'nach ' + sanNum(GV.fens[i - 1], [GV.san[i - 1]]) : 'Startstellung';
  const turn = P.turn,
    fen = P.fen,
    puzzle = pCurrent(turn);
  const visibleHelp = text => {
    if (puzzle && pCurrent(turn) && P.fen === fen && text?.trim() && !$('zsheet').classList.contains('hide')) pHelp();
  };
  const key = ctxKey();
  GV.chat.push({ role: 'user', content: q, shown: q.replace(/^\(Puzzle-Modus:[^)]*\)\s*/, ''), where, key });
  const ctx = gContext(),
    hist = GV.chat.filter(m => m.key == key).slice(-6);
  const msgs = hist.map((m, k) => ({
    role: m.role,
    content:
      m.role == 'user' && k == hist.length - 1
        ? `${SYS}${coPersona()}\n\n--- Partie-Kontext ---\n${ctx}\n--- Frage ---\n${m.content}`
        : m.role == 'assistant'
          ? m.content.slice(0, 400)
          : m.content,
  }));
  const ctxChars = msgs.reduce((s, m) => s + m.content.length, 0);
  const ans = { role: 'assistant', content: '', shown: 'Denke nach …', pending: true, where, key };
  GV.chat.push(ans);
  renderChat();
  chatAbort = new AbortController();
  GV.toolCalls = 0;
  GV.toolLog = [];
  GV.toolFens = [];
  const t0 = performance.now();
  let timedOut = false;
  const to = setTimeout(() => {
    timedOut = true;
    chatAbort && chatAbort.abort();
  }, 180000);
  log('Claude', `Frage gesendet · ${ctxChars} Zeichen Kontext · ${hist.length} Nachrichten`);
  try {
    const r = await SAMPLE(msgs, {
      signal: chatAbort.signal,
      cache: false,
      tools: chatTools,
      modelTier: 'default',
      onText: ({ text }) => {
        ans.shown = text;
        renderChat(true);
        visibleHelp(text);
      },
    });
    if (!r.text?.trim()) throw new Error('Empty reply');
    ans.content = clip((r.text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || [r.text]).slice(0, 2).join(''), 280);
    ans.shown = ans.content;
    visibleHelp(ans.content);
    const v = verifyMoves(r.text, i);
    ans.check = v;
    const dt = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',');
    ans.meta = `${dt} s · ${GV.toolCalls} Engine-Abfrage${GV.toolCalls == 1 ? '' : 'n'} · ${ctxChars} Zeichen Kontext${r.modelApplied ? ' · ' + r.modelApplied : ''}`;
    ans.trace = [
      ...GV.toolLog,
      `Züge in der Antwort geprüft: ${v.ok.length} legal${v.bad.length ? ', ' + v.bad.length + ' nicht bestätigt' : ''}`,
      'Tokenkosten: von der Seite nicht messbar',
    ];
    log('Claude', `Antwort · ${dt} s · ${GV.toolCalls} Tool-Aufrufe · ${v.bad.length} unbestätigte Züge`);
  } catch (e) {
    const code = e && e.code;
    if (timedOut || code == 'aborted' || (e && e.name == 'AbortError')) {
      ans.content = ans.shown == 'Denke nach …' ? '' : ans.shown;
      ans.shown =
        (ans.content || '') + (timedOut ? ' (Ich habe zu lange gebraucht – frag gern nochmal.)' : ' (Abgebrochen.)');
      log('Claude', timedOut ? 'Zeitüberschreitung (60 s)' : 'vom Nutzer abgebrochen');
    } else {
      log('Claude', `Fehler: ${code || 'unbekannt'}`);
      if (code == 'not_granted') {
        GV.chat.pop();
        GV.chat.pop();
        SAMPLE = null;
        $('gchat').classList.add('hide');
        $('gchatoff').classList.remove('hide');
      } else {
        ans.failed = true;
        GV.chat[GV.chat.length - 2].failed = true;
        ans.content = '';
        ans.shown = code == 'rate_limited' ? 'Gerade ist viel los – frag gleich nochmal.' : coach().off;
      }
    }
  }
  clearTimeout(to);
  ans.pending = false;
  chatAbort = null;
  renderChat();
}
function renderChat(streaming) {
  const el = $('gmsgs');
  el.innerHTML = '';
  const key = ctxKey(),
    left = qLeft();
  $('gtitle').textContent = `${coach().e} ${coach().n}`;
  if (!SAMPLE) {
    $('gleft').textContent = '';
    const puzzle = Z.open && Z.mode === 'puzzle',
      fen = puzzle ? P.fen : ZV?.g?.fen() || zFen();
    if (fen) mentorPractice($('gchatoff'), fen, puzzle && P.state === 'try' ? pHelp : null, puzzle ? P.turn : null);
    return;
  }
  GV.chat
    .filter(m => m.key == key)
    .forEach(m => {
      if (m.role == 'user') {
        const u = document.createElement('p');
        u.className = 'cqu';
        u.textContent = 'Du (' + m.where + '): ' + m.shown;
        el.appendChild(u);
        return;
      }
      const w = document.createElement('div');
      w.innerHTML = coBubHTML(esc(m.shown), m.pending ? 'think' : '');
      const d = w.firstChild.querySelector('.cotx');
      if (m.check && m.check.bad.length) {
        const w = document.createElement('div');
        w.className = 'warn';
        w.textContent =
          '⚠ Nicht bestätigt: ' +
          m.check.bad.join(', ') +
          ' – diese Züge sind in den betrachteten Stellungen nicht legal oder nicht eindeutig. Im Zweifel gilt Stockfish.';
        d.appendChild(w);
      }
      if (m.meta) {
        const det = document.createElement('details');
        det.className = 'tr';
        const s = document.createElement('summary');
        s.textContent = m.meta;
        det.appendChild(s);
        (m.trace || []).forEach(x => {
          const l = document.createElement('div');
          l.textContent = x;
          det.appendChild(l);
        });
        d.appendChild(det);
      }
      el.appendChild(w.firstChild);
    });
  $('gsend').textContent = chatAbort ? 'Stopp' : 'Fragen';
  const lock = left <= 0 && !chatAbort;
  if ($('gleft')) $('gleft').textContent = left > 0 ? `${left}/${MAXQ} Fragen übrig` : 'Limit erreicht';
  $('gquick').classList.toggle('hide', lock);
  $('gq').disabled = lock;
  $('gq').placeholder = lock ? 'Limit erreicht – weiter zur nächsten Stellung' : 'Deine Frage …';
  document.querySelectorAll('#gquick button').forEach(b => (b.disabled = lock || !!chatAbort));
  $('gsend').disabled = lock;
  if (!el.children.length) {
    const h = document.createElement('div');
    h.className = 'hint';
    h.innerHTML = coBubHTML(esc(coach().ask));
    el.appendChild(h.firstChild);
  }
  if (!streaming) el.scrollTop = el.scrollHeight;
}
