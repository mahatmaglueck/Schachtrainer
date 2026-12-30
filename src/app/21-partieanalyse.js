/* ================= Partieanalyse im Fokus-Modus ================= */
/* Startseite der Partie-Ansicht: Import → Farbe → Analyse → Fokus-Modus */
function gCur() {
  return GV.loaded ? GV.fens[0] : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
}
function gOverlayItems() {
  return [];
}
function gameTap() {}
function analysisSides() {
  const box = $('gplayers'),
    h = GV.headers || {};
  box.replaceChildren();
  if (!GV.loaded) return;
  for (const [color, key] of [
    ['w', 'White'],
    ['b', 'Black'],
  ]) {
    const el = document.createElement(GV.myKnown && GV.my === color ? 'strong' : 'span');
    el.textContent =
      T(color === 'w' ? 'pick.white' : 'pick.black') +
      ' · ' +
      (h[key] || '?') +
      (h[key + 'Elo'] ? ' (' + h[key + 'Elo'] + ')' : '');
    box.append(el);
  }
}
function gRender() {
  aiButton();
  analysisSides();
  const has = GV.loaded;
  $('gready').classList.toggle('hide', !has);
  $('gempty').classList.toggle('hide', has);
  if (!has) {
    zSync();
    return;
  }
  const H = GV.headers,
    me = GV.myKnown ? GV.my : null;

  $('gmeta').textContent = [
    H.Result,
    GV.op
      ? `Eröffnung: ${GV.op.line.name} – ${GV.op.dev === null ? 'Hauptvariante bis zum Ende gespielt' : 'Theorie verlassen in Zug ' + GV.fens[GV.op.dev].split(' ')[5] + (myMove(GV.op.dev) ? ' (von dir)' : ' (vom Gegner)')}`
      : H.Opening,
    `${Math.ceil(GV.san.length / 2)} Züge`,
  ]
    .filter(Boolean)
    .join(' · ');
  $('gcolor')
    .querySelectorAll('button')
    .forEach(b => b.classList.toggle('on', b.dataset.c == me));
  {
    const sh = !!me;
    $('gcolor').classList.add('hide');
    if ($('gcolor').previousElementSibling) $('gcolor').previousElementSibling.classList.add('hide');
    $('gstart').classList.toggle('hide', !sh || !!GV.cls.length);
  }
  const ready = !!GV.cls.length;
  $('gstart').disabled = !me || GV.busy;
  $('gstarthint').textContent = !me ? '' : ready ? '' : 'Beim ersten Öffnen wird die Partie ausgewertet (ca. 30–60 s).';
  if (ready) {
    const c = countMine();
    $('gstats').innerHTML = ['mmate', 'blun', 'mist', 'inacc']
      .map(
        k =>
          `<span><i data-ui="background" style="--ui-background:${BADGE[k][1]}"></i>${CL[k][0]}: <b>${c[k] || 0}</b></span>`,
      )
      .join('');
  } else $('gstats').innerHTML = '';
  zSync();
}
function countMine() {
  const c = {};
  GV.cls.forEach((x, i) => {
    if (x && myMove(i)) c[x.k] = (c[x.k] || 0) + 1;
  });
  return c;
}

/* ---- Schlüsselmomente: deine Fehler + starke Züge ---- */
const BADGE = {
  book: ['T', 'var(--acc)'],
  best: ['★', zgFarbe()],
  good: ['✓', zgFarbe()],
  ...Object.fromEntries(Object.entries(ZGT_ART).map(([k, q]) => [k, [q, zgFarbe(q)]])),
};
const LABEL = {
  ...Object.fromEntries(Object.entries(CL).map(([k, v]) => [k, v[0]])),
  great: 'Stark',
  good: 'Solide',
  book: 'Theorie verlassen',
};
const pov = (e, c) => (c == 'w' ? WC(e) : -WC(e));
function kind(k) {
  const c = GV.cls[k];
  if (!c) return null;
  if (GV.op && GV.op.dev === k && myMove(k) && !['mmate', 'blun', 'mist'].includes(c.k)) return 'book';
  if (c.k == 'best' && k > 0 && GV.an[k - 1] && myMove(k)) {
    const me = GV.fens[k].split(' ')[1];
    if (pov(GV.an[k], me) - pov(GV.an[k - 1], me) >= 0.2) return 'great';
  }
  return c.k;
}
function keyMoves() {
  return GV.cls
    .map((c, k) => k)
    .filter(k => myMove(k) && ['book', 'mmate', 'blun', 'mist', 'inacc', 'great'].includes(kind(k)));
}
const isBook = k => kind(k) == 'book';
const tgt = k => (isBook(k) ? GV.op.line.uci[k] : GV.an[k].best);
const theoryLine = (k, n) => sanNum(GV.fens[k], GV.op.line.san.slice(k, k + (n || 4)));
const isErr = k => k !== null && k >= 0 && myMove(k) && ['book', 'mmate', 'blun', 'mist', 'inacc'].includes(kind(k));

/* ---- Kommentare: sofort automatisch aus Stockfish-Daten, dann (optional) von Claude ---- */
GV.cm = {};
// Nur legale, durch die konkrete Variante belegte Folgen benennen.
function reviewLine(fen, e, limit = 4) {
  const g = new Chess(fen),
    moves = [];
  if (e?.best && e.src !== 'keine') {
    const line = e.pv?.[0] === e.best ? e.pv : [e.best];
    for (const u of line.slice(0, limit)) {
      if (typeof u !== 'string' || !/^([a-h][1-8]){2}[qrbn]?$/.test(u)) break;
      const m = mvUci(g, u);
      if (!m) break;
      moves.push(m);
      if (g.in_checkmate()) break;
    }
  }
  return {
    g,
    m: moves[0],
    san: sanNum(
      fen,
      moves.map(m => m.san),
    ),
  };
}
/* Ein Satz der Analyse: erst der des Trainers (ana.<k>.<id>), dann der für alle (ana.<k>), sonst der alte Text. Hier spricht immer der
   Trainer, auch wer ihn in der Partie abgeschaltet hat, sieht seine Blase. Jeder Satz ist auch ohne den Zug dahinter vollständig.
   Solange es zu einem neuen Satz keine Aufnahme gibt, spricht die Stimme den alten (VL_ALT). */
const ANA_ALT = {
  fork: 'why.fork',
  stark: 'vl.stark',
  loesung: 'vl.loesung',
  theorie: 'vl.theorie',
};
function ana(k, v) {
  const id = coach().id,
    alt = T(ANA_ALT[k] || 'audit.' + k, v),
    key = ['ana.' + k + '.' + id, 'ana.' + k].find(x => T(x) !== x);
  return key ? vlAlt(T(key, v), alt) : alt;
}
// Angriffe beschreiben, ohne aus einer Gabel einen Materialgewinn abzuleiten.
function reviewIdea(g, m, before) {
  const targets = studyFind(g, (p, s) => p.color !== m.color && p.type !== 'p' && studyHits(g, m.to, s));
  if (targets.length >= 2) return ana('fork', { l: targets.map(s => pieceAt(g, s)).join(', ') });
  if (m.piece === 'k' && /[kq]/.test(m.flags)) return T('audit.castle');
  if ('nb'.includes(m.piece) && m.from[1] === (m.color === 'w' ? '1' : '8') && m.to[1] !== m.from[1])
    return T('audit.develop');
  const sq = ['e4', 'd4', 'e5', 'd5'].find(s => studyHits(g, m.to, s) && !studyHits(before, m.from, s));
  return sq ? ana('center', { b: sq }) : '';
}
// Reihenfolge wie ein Trainer am Brett: dein Fehler (kurz), was der Gegner damit macht (folge), der bessere Zug (besser), warum er besser ist (warum).
function reviewLesson(k) {
  const fen = GV.fens[k],
    played = sanNum(fen, [GV.san[k]]);
  const best = reviewLine(fen, GV.an[k]),
    after = reviewLine(GV.fens[k + 1], GV.an[k + 1], 1);
  const neutral = { kurz: T('audit.game', { move: played }), warum: T('audit.compare'), besser: '' };
  if (GV.cls[k]?.unsure || !best.m) return neutral;
  const mate = kind(k) === 'mmate';
  const c = {
    kurz: ana(mate ? 'missed' : kind(k) === 'inacc' ? 'inexact' : 'played', { move: played }),
    besser: best.san,
    warum: T('audit.compare'),
  };
  if (mate) {
    const finish = reviewLine(fen, GV.an[k], 32);
    c.warum = mateExplanation(finish.g.fen()) || T('audit.checks');
    return c;
  }
  const m = after.m;
  if (!m) return c;
  const key = after.g.in_checkmate() ? 'mate' : after.g.in_check() ? 'check' : m.captured ? 'capture' : 'reply';
  const before = new Chess(fen),
    now = new Chess(GV.fens[k + 1]);
  const from = GV.uci[k].slice(0, 2),
    to = GV.uci[k].slice(2, 4);
  const lost =
    m.captured &&
    before.get(m.to)?.color === before.turn() &&
    now.get(m.to)?.color === before.turn() &&
    studyHits(before, from, m.to) &&
    !studyHits(now, to, m.to);
  // Einen legalen Rückschlag konkret zeigen, ohne damit den Tausch zu bewerten.
  const back = m.captured && after.g.moves({ verbose: true }).find(x => x.captured && x.to === m.to);
  const alternative = reviewLine(fen, GV.an[k], 1).g;
  const idea = reviewIdea(alternative, best.m, before);
  c.folge = [
    // Wer zurückschlagen kann, hat die Figur noch gedeckt.
    lost && !back ? ana('lost', { p: pieceAt(now, m.to) }) : '',
    ana(key, { move: after.san }),
    back ? ana('back', { m: de(back.san) }) : '',
  ]
    .filter(Boolean)
    .join(' ');
  c.warum = idea || T(m.captured ? 'audit.guard' : 'audit.compare');
  if (key !== 'reply') c.marks = { [m.from]: 'hint', [m.to]: 'hint' };
  return c;
}
function autoComment(k) {
  if (isBook(k)) {
    const L = GV.op.line,
      ex = zugText(L, k);
    return {
      label: 'Theorie',
      kurz: `Hier verlässt du die Hauptvariante ${L.name}.`,
      besser: theoryLine(k, 3),
      warum: ex ? `Der Theoriezug: ${ex}` : ana('theorie', { m: sanNum(GV.fens[k], [L.san[k]]) }) + ' ' + T('vl.lern'),
    };
  }
  if (isErr(k)) return reviewLesson(k);
  const kd = kind(k),
    b = GV.an[k + 1],
    fen = GV.fens[k],
    me = fen.split(' ')[1],
    played = sanNum(fen, [GV.san[k]]);
  const ev = x => {
    const v = pov(x, me);
    return v > 0.6 ? 'pp' : v > 0.2 ? 'p' : v > -0.2 ? 'o' : v > -0.6 ? 'm' : 'mm';
  };
  if (kd == 'great')
    return {
      kurz: ana('stark', { m: played }) + ' ' + T('vl.strafe'),
      besser: '',
      warum: T('vl.stand.' + ev(b)),
    };
  return { kurz: kd == 'best' ? `${played} ist der beste Zug.` : `${played} ist solide.`, besser: '', warum: '' };
}
/* Kürzt auf ganze Sätze innerhalb einer Zeichengrenze (feste Regel außerhalb des Modells) */
function clip(s, max) {
  s = String(s || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length <= max) return s;
  const parts = s.match(/[^.!?]+[.!?]+/g) || [s];
  let out = '';
  for (const p of parts) {
    if ((out + p).length > max) break;
    out += p;
  }
  return (out || s.slice(0, max - 1) + '…').trim();
}
function parseComment(txt) {
  let o = null;
  const m = String(txt).match(/\{[\s\S]*\}/);
  if (m) {
    try {
      o = JSON.parse(m[0]);
    } catch (e) {
      stErr(e);
    }
  }
  if (!o) {
    const L = k => {
      const x = String(txt).match(new RegExp(k + '\\s*:\\s*(.+)', 'i'));
      return x ? x[1] : '';
    };
    o = { kurz: L('kurz'), besser: L('besser'), warum: L('warum') };
  }
  if (!o.kurz) return null;
  return { kurz: clip(o.kurz, 110), besser: clip(o.besser, 140), warum: clip(o.warum, 240) };
}
async function claudeComment(k) {
  if (!SAMPLE || (GV.cm[k] && GV.cm[k].src != 'auto') || GV.cmPending) return;
  GV.cmPending = k;
  renderZen();
  const fen = GV.fens[k],
    a = GV.an[k],
    b = GV.an[k + 1],
    kd = kind(k);
  const bookInfo = isBook(k)
    ? `\nWICHTIG: Mit diesem Zug verlässt der Nutzer die Eröffnungs-Hauptvariante „${GV.op.line.name}“. Theoriezug wäre ${sanNum(fen, [GV.op.line.san[k]])}, Theorie-Fortsetzung ${theoryLine(k, 4)}. Erkläre die Idee des Theoriezugs; nenne ihn unter „besser“.`
    : '';
  const data = `Zug des Nutzers: ${sanNum(fen, [GV.san[k]])} – Analyse: ${LABEL[kd]}.\nStellung vor dem Zug (FEN): ${fen}\n${asciiBoard(fen)}\nBewertung vor dem Zug: ${fmtEval(a)} (Sicht Weiß), beste Fortsetzung ${sanNum(fen, pvSan(fen, a.pv || [a.best], 5))}\nBewertung nach dem Zug: ${fmtEval(b)}, beste Antwort des Gegners ${b && b.pv ? sanNum(GV.fens[k + 1], pvSan(GV.fens[k + 1], b.pv, 3)) : '–'}\nLetzte Züge: ${sanNum(GV.fens[Math.max(0, k - 6)], GV.san.slice(Math.max(0, k - 6), k))}${bookInfo}`;
  const prompt = `${SYS}\n\nKommentiere diesen Zug für eine Partieanalyse auf dem Handy. Antworte NUR mit JSON in genau dieser Form:\n{"kurz":"…","besser":"…","warum":"…"}\n- kurz: EIN Satz, höchstens 12 Wörter, die Kernaussage (z. B. was der Zug übersieht).\n- besser: der bessere Zug mit höchstens 2 Folgezügen und einem Halbsatz zur Idee, höchstens 15 Wörter. Leer bei starken Zügen.\n- warum: höchstens 2 kurze Sätze, du-Form, die Idee dahinter.\nNenne nur Züge aus den Daten unten. Erwähne keine Rechentiefe und keine Zahlenbewertung.\n\n${data}`;
  const t0 = performance.now();
  try {
    const ac = new AbortController(),
      to = setTimeout(() => ac.abort(), 30000);
    const r = await SAMPLE(prompt, { signal: ac.signal, modelTier: 'default' });
    clearTimeout(to);
    const pc = parseComment(r.text),
      dt = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',');
    const v = pc ? verifyMoves([pc.kurz, pc.besser, pc.warum].join(' '), k + 1) : { bad: ['Format'], ok: [] };
    if (!pc) {
      log('Claude', `Kommentar zu Zug ${k + 1} verworfen – falsches Format`);
    } else if (v.bad.length) {
      log('Claude', `Kommentar zu Zug ${k + 1} verworfen – unbestätigte Züge: ${v.bad.join(', ')}`);
    } else {
      GV.cm[k] = { ...pc, src: 'claude', meta: `${dt} s · ${v.ok.length} Züge geprüft` };
      ls.set('ot-cm2-' + GV.id, JSON.stringify(GV.cm));
      if (window.__SERVER) srvSave({ comments: GV.cm });
      log('Claude', `Kommentar zu Zug ${k + 1} · ${dt} s · ${prompt.length} Zeichen Kontext`);
    }
  } catch (e) {
    log(
      'Claude',
      `Kommentar nicht verfügbar (${(e && e.code) || (e && e.name) || 'Fehler'}) – automatischer Kommentar bleibt`,
    );
    if (e && e.code == 'not_granted') SAMPLE = null;
  }
  GV.cmPending = null;
  renderZen();
}

/* ---- Fokus-Modus ---- */
const Z = { open: false, i: 0, st: 'view', k: null, sel: null, tries: 0, fen: null, flip: false, prev: null, msg: '' };
function zSetMode(m) {
  setTimeout(aiButton, 0);
  analysisSides();
  Z.summary = false;
  Z.busy = false;
  Z.check = null;
  ZV = Z.weg = null;
  $('zshow').classList.remove('hide', 'pri');
  $('zgo').classList.add('pri');
  $('zgo').disabled = false;
  sheet(null);
  $('zen').classList.remove('reviewSummary');
  $('zeval').style.visibility = 'visible';
  $('zen').classList.toggle('zPuzzle', m === 'puzzle');
  Z.mode = m;
  if (typeof renderList == 'function' && window.__SERVER) setTimeout(renderList, 0);
  $('zen').classList.toggle('plain', m == 'plain');
  $('zx').style.visibility = m == 'puzzle' ? 'visible' : 'hidden';
  $('ztitletx').textContent = m == 'puzzle' ? 'Fehler-Puzzle' : m == 'analysis' ? 'Partieanalyse' : 'Partie';
}
function openZen(passive) {
  if (!GV.cls.length) {
    zPlain();
    return;
  }
  zSetMode('analysis');
  $('zeval').style.visibility = 'visible';
  Z.open = view == 'game';
  Z.flip = GV.my == 'b';
  Z.prev = null;
  const keys = keyMoves(),
    target = zReviewTarget();
  // Schon besprochen: nicht wieder von vorn, sondern mit dem Merksatz.
  if (P.res.ende && keys.length) {
    Z.open = true;
    goPos(GV.san.length, 'schon');
    Z.open = view == 'game';
    return;
  }
  if (passive || !keys.length) {
    Z.open = true;
    goPos(target ?? 0, true);
    Z.open = view == 'game';
    return;
  }
  goMove(moStart() ?? keys[0]);
  log('Fokus', 'Fehleranalyse geöffnet');
}
function closeZen() {
  if (chatAbort) chatAbort.abort();
  P.busy = false;
  sheet(null);
  if (GV.cls.length && GV.myKnown) openZen(true);
  else zPlain();
  gRender();
}
function goMove(k) {
  ZV = Z.weg = null;
  Z.summary = false;
  Z.check = null;
  Z.busy = false;
  Z.hinted = false;
  Z.why = true;
  Z.hint = null;
  Z.erklaert = Z.rf = null;
  Z.st = 'view';
  Z.k = k;
  Z.i = k + 1;
  Z.sel = null;
  Z.tries = 0;
  Z.msg = '';
  Z.fen = null;
  renderZen();
  if (isBook(k) || kind(k) == 'great') claudeComment(k);
}
function zNavLbl() {
  if (ZV) {
    $('zprev').disabled = false;
    $('zfirst').disabled = false;
    $('znext').disabled = !Z.eigen?.us[ZV.g.history().length];
    $('zlast').disabled = false;
    $('zvlbl').textContent = T('var.lbl', { n: ZV.g.history().length });
    return;
  }
  $('zfirst').disabled = $('zprev').disabled;
  $('zlast').disabled = $('znext').disabled;
  let t = '',
    q = '',
    u = '';
  if (Z.mode == 'puzzle') {
    const N = (P.list || []).length;
    t = N ? `Puzzle ${P.n + 1} / ${N}` : '';
  } else {
    const i = Z.i || 0;
    t = i ? `${Math.floor((i - 1) / 2) + 1}${(i - 1) % 2 ? '…' : '.'} ${de(GV.san[i - 1] || '')}` : 'Start';
    if (i && GV.cls.length) {
      q = zgArt(i - 1);
      // Solange der Trainer fragt, steht seine Vermutung nirgends.
      u = rfDran(Z.k) ? '' : uwHtml(uwZug(i - 1));
    }
  }
  $('zvlbl').innerHTML = `<span${zgStil(q)}>${esc(t)}${zgHtml(q)}${u}</span>`;
}
function goPos(i, summary = false) {
  ZV = Z.weg = null;
  Z.summary = summary;
  Z.check = null;
  Z.busy = false;
  Z.why = true;
  Z.hinted = false;
  Z.hint = null;
  Z.rf = null;
  i = Math.max(0, Math.min(GV.san.length, i));
  Z.st = 'view';
  Z.i = i;
  // Die Zugliste zum Fehler bleibt stehen, solange man in ihren Zügen blättert.
  if (Z.ast != null && (summary || i < zAstVor() || i > Z.ast + ZL_WEIT)) Z.ast = Z.eigen = null;
  Z.k = i > 0 ? i - 1 : null;
  Z.sel = null;
  Z.msg = '';
  Z.fen = null;
  renderZen();
}
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function zPlain() {
  if (chatAbort) chatAbort.abort();
  sheet(null);
  zSetMode('plain');
  Z.st = 'view';
  Z.k = null;
  Z.fen = null;
  Z.sel = null;
  Z.flip = GV.my == 'b';
  Z.i = Math.max(0, Math.min(GV.loaded ? GV.san.length : 0, Z.i || 0));
  Z.open = view == 'game';
  renderPlain();
}
function zSync() {
  if (view != 'game') return;
  Z.open = true;
  const ready = GV.loaded && GV.cls.length && GV.myKnown && !GV.busy;
  if (Z.gid !== (GV.loaded ? GV.id : '')) {
    Z.gid = GV.loaded ? GV.id : '';
    Z.i = 0;
    if (ready) openZen(true);
    else zPlain();
    return;
  }
  if (Z.mode == 'plain') {
    if (ready) openZen(true);
    else renderPlain();
    return;
  }
  if (!ready) {
    zPlain();
    return;
  }
  renderZen();
}
function renderPlain() {
  rfReihe('');
  if (!Z.open) return;
  const has = GV.loaded,
    n = has ? GV.san.length : 0,
    fen = has ? GV.fens[Z.i] : START_FEN,
    B = parse(fen.split(' ')[0]),
    last = has && Z.i > 0 ? GV.uci[Z.i - 1] : null;
  renderAnalysisBoard({
    fen,
    flip: Z.flip,
    last,
    onTap: n => {
      if (has && GV.myKnown && !GV.busy) zVarTap(n);
    },
  });
  $('zov').innerHTML = '';
  $('zevaltx').textContent = has ? `${Z.i}/${n}` : '';
  $('zevalfill').style.width = '0';
  const ic = $('zicon'),
    num = $('znum'),
    lb = $('zlabel'),
    tx = $('ztext'),
    src = $('zsrc');
  ic.textContent = '';
  ic.style.background = 'transparent';
  $('zev').textContent = '';
  src.textContent = '';
  tx.className = 'ztext';
  num.textContent =
    has && Z.i > 0 ? GV.fens[Z.i - 1].split(' ')[5] + (GV.fens[Z.i - 1].split(' ')[1] == 'w' ? '.' : '…') : '';
  if (!has) {
    lb.textContent = stT(['Noch keine Partie geöffnet', 'No game open yet']);
    tx.innerHTML = `${esc(stT(['Wähle eine Partie für die Analyse.', 'Choose a game to analyse.']))} <button type="button" class="btn sm" data-pvgo="">${esc(stT(['Meine Partien', 'My games']))}</button>`;
  } else if (!GV.myKnown) {
    lb.textContent = Z.i > 0 ? de(GV.san[Z.i - 1]) : 'Welche Farbe hattest du?';
    tx.innerHTML = `${Z.i > 0 ? 'Welche Farbe hattest du? ' : ''}Dann schaue ich mir deine Züge an.<div class="zplainbtns"><button class="btn" data-zc="w">♔ Weiß</button><button class="btn" data-zc="b">♚ Schwarz</button></div>`;
    tx.querySelectorAll('[data-zc]').forEach(
      b =>
        (b.onclick = () => {
          const t = $('gcolor').querySelector(`[data-c=${b.dataset.zc}]`);
          if (t) t.click();
        }),
    );
  } else if (GV.busy) {
    lb.textContent = 'Partie wird ausgewertet …';
    tx.textContent = 'Das dauert beim ersten Mal ca. 30–60 Sekunden. Den Fortschritt siehst du unten.';
  } else {
    lb.textContent = Z.i > 0 ? de(GV.san[Z.i - 1]) : 'Startstellung';
    tx.innerHTML = `Mit ‹ › gehst du durch die Partie.`;
  }
  $('ztrack').innerHTML =
    `<i class="zline"></i>` +
    (has ? `<span class="zcur" data-ui="left" style="--ui-left:${n ? (Z.i / n) * 100 : 0}%"></span>` : '');
  $('zprev').disabled = !has || Z.i == 0;
  $('znext').disabled = !has || Z.i == n;
  zNavLbl();
}
function zFen() {
  return Z.fen || GV.fens[Z.i];
}
function zLast() {
  if (Z.st == 'try') return null;
  if (Z.st == 'show' || Z.st == 'solved') return Z.u;
  return Z.i > 0 ? GV.uci[Z.i - 1] : null;
}
// Am Anfang und nach dem letzten Moment bleibt die Lösung verdeckt.
function zOverview() {
  return Z.mode === 'analysis' && (Z.k === null || Z.summary);
}
function zReviewTarget(list = puzzleList()) {
  loadPRes();
  const offen = k => list.includes(k) && P.res[k] !== 'ok';
  return momente().find(offen) ?? list.find(offen) ?? list[0];
}
/* Der Trainer spricht zum Überblick, zu deinen Fehlern und starken Zügen und beim Üben. Beim bloßen Durchblättern schweigt er. */
function zVoice() {
  const card = document.querySelector('#zen .zcard'),
    on =
      Z.open &&
      !ZV &&
      (Z.mode === 'puzzle' ||
        zOverview() ||
        (Z.mode === 'analysis' &&
          Z.st === 'view' &&
          Z.k !== null &&
          myMove(Z.k) &&
          (isErr(Z.k) || kind(Z.k) === 'great')));
  if (on) card.dataset.voice = coach().id;
  else delete card.dataset.voice;
  // Was unter dem Brett steht, sagt der Trainer in seiner Sprechblase, auch wenn er beim Blättern keine Stimme hat.
  blasePaint(
    'zcob',
    !!Z.open && ['analysis', 'puzzle'].includes(Z.mode),
    coach(),
    Z.mode === 'puzzle' && P.state !== 'try' ? P.mood || 'stolz' : '',
  );
}
// Fridolin siezt. Die Texte der Analyse sind feste Sätze, deshalb genügen diese Stellen (Prüfung: tests/analysestimmen-browser.cjs).
const Z_SIE = [
  ['Hier verlässt du', 'Hier verlassen Sie'],
  ['Dein Fehler', 'Ihr Fehler'],
  ['Dein Gegner', 'Ihr Gegner'],
  ['greifst du', 'greifen Sie'],
  ['bestrafst du', 'bestrafen Sie'],
  ['steht dein König', 'steht Ihr König'],
  ['kontrollierst du', 'kontrollieren Sie'],
  ['hast du', 'haben Sie'],
  ['Du hast', 'Sie haben'],
  ['Du kannst', 'Sie können'],
  ['Vergleiche,', 'Vergleichen Sie,'],
  ['Prüfe zuerst', 'Prüfen Sie zuerst'],
  ['Prüfe vor', 'Prüfen Sie vor'],
  ['Achte darauf', 'Achten Sie darauf'],
  ['Lern die', 'Lernen Sie die'],
  ['Finde ', 'Finden Sie '],
  ['such einen', 'suchen Sie einen'],
  ['Versuch es', 'Versuchen Sie es'],
  ['Nimm ', 'Nehmen Sie '],
  ['Vor deinem', 'Vor Ihrem'],
  ['In deiner', 'In Ihrer'],
  ['dein Gegner', 'Ihr Gegner'],
  ['deines Gegners', 'Ihres Gegners'],
  ['deinen König', 'Ihren König'],
  ['Deine Stellung', 'Ihre Stellung'],
  ['Dein Zug', 'Ihr Zug'],
  ['dein Zug', 'Ihr Zug'],
  ['deinen Zug', 'Ihren Zug'],
];
function zAnrede(t) {
  return HJ_DE() && coach().id === 'fridolin' ? Z_SIE.reduce((s, [a, b]) => s.replaceAll(a, b), String(t || '')) : t;
}
function zReviewCard() {
  const list = puzzleList(),
    next = zReviewTarget(list);
  const message = !list.length ? 'clear' : isBook(next) ? 'book' : kind(next) === 'mmate' ? 'mate' : 'focus';
  $('zicon').innerHTML = icon('chart');
  $('zicon').style.background = 'transparent';
  $('znum').textContent = '';
  $('zlabel').textContent = T('review.title');
  $('zev').textContent = '';
  $('ztext').className = 'ztext';
  $('ztext').textContent = zAnrede(
    T((message === 'clear' ? 'review.' : 'audit.overview.') + message, {
      n: next === undefined ? '' : GV.fens[next].split(' ')[5],
    }),
  );
  $('zsrc').textContent = T('review.count', { n: momente().length, m: list.length });
  $('zshow').classList.toggle('hide', !list.length);
  $('zshow').classList.toggle('pri', !!list.length);
  $('zshow').disabled = !list.length;
  $('zshow').textContent = T('audit.practice') + (list.length ? ` (${list.length})` : '');
  $('zgo').classList.toggle('pri', !list.length);
  $('zgo').textContent = list.length ? T('review.explain') : trRaw('Weiter');
}
function zAdvance() {
  if (rfUeberspringen()) return;
  if (Z.weg && zWegGeh(1)) return;
  if (['ende', 'schon'].includes(Z.summary)) return zZiel().go();
  if (zOverview()) {
    const first = moStart() ?? keyMoves()[0];
    if (first !== undefined) goMove(first);
    else goPos(1);
    return;
  }
  if (moErklaert()) return;
  const next = nextKey();
  if (next === null) zSchluss();
  else goMove(next);
}
function renderZen() {
  const fragt = rfDran(Z.k);
  rfReihe(fragt ? rfArt(Z.k) : '');
  // Was der Dozent zu dieser Stelle geschrieben hat (65f-partie-besprechen.js)
  $('zpb').replaceChildren();
  if (GV.talks?.length) pbZug();
  uwKopf(
    Z.open && !ZV && !Z.weg && Z.mode === 'analysis' && GV.cls.length && !zOverview() && !rfDran(Z.k) ? Z.k : null,
  );
  if (ZV && Z.open && Z.mode != 'puzzle') {
    renderVar();
    return;
  }
  if (Z.open && !chatAbort && !$('zsheet').classList.contains('hide') && Z.mode != 'puzzle') {
    const i = ctxIdx();
    if (i != null && i !== GV.i) {
      GV.i = i;
      setTimeout(() => renderChat(), 0);
    }
  }
  if (!Z.open) return;
  if (Z.weg) return zWegZeig();
  if (Z.mode == 'plain') {
    renderPlain();
    return;
  }
  if (!$('zsheet').classList.contains('hide')) {
    GV.i = Z.mode == 'puzzle' ? P.k : Z.st == 'view' ? Z.i : Z.k;
    renderChat();
  }
  if (Z.mode == 'puzzle') {
    renderPuzzle();
    return;
  }
  setTimeout(zVoice, 0);
  const fen = zFen(),
    B = parse(fen.split(' ')[0]),
    last = zLast();
  // Brett
  const badgeSq = !zOverview() && Z.st == 'view' && Z.k !== null ? GV.uci[Z.k].slice(2, 4) : null,
    bk = Z.k !== null ? kind(Z.k) : null;
  const bdg = {};
  if (badgeSq && bk && BADGE[bk] && bk != 'good')
    bdg[badgeSq] =
      `<span class="badge" data-ui="background" style="--ui-background:${BADGE[bk][1]}">${BADGE[bk][0]}</span>` +
      (bk === 'mist' || fragt ? '' : uwBrett(uwZug(Z.k), fen, badgeSq, Z.flip));
  const lesson = !zOverview() && isErr(Z.k) && !isBook(Z.k) ? reviewLesson(Z.k) : null;
  const mk = (!fragt && lesson?.marks) || {};
  renderAnalysisBoard({ fen, flip: Z.flip, last, sel: Z.sel, marks: mk, badges: bdg, onTap: zTap });
  const zb = $('zboard');
  zAnimate();
  // Pfeile: Rot ist gepunktet, damit sich beide auch ohne Farbe unterscheiden
  let arrows = [];
  if (Z.st == 'show' && Z.k !== null)
    arrows = [
      ['x', GV.uci[Z.k].slice(0, 4)],
      ['b', tgt(Z.k).slice(0, 4)],
    ];
  const sv = $('zov');
  sv.innerHTML = arrows.length
    ? '<defs>' +
      ['x', 'b']
        .map(
          k =>
            `<marker id="z${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${COL[k]}"/></marker>`,
        )
        .join('') +
      '</defs>' +
      arrows
        .map(([k, v]) => {
          const p = s => {
            const f = s.charCodeAt(0) - 97,
              r = +s[1] - 1;
            return [(Z.flip ? 7 - f : f) + 0.5, (Z.flip ? r : 7 - r) + 0.5];
          };
          const [x1, y1] = p(v.slice(0, 2)),
            [x2, y2] = p(v.slice(2, 4)),
            dx = x2 - x1,
            dy = y2 - y1,
            L = Math.hypot(dx, dy);
          return `<line x1="${x1}" y1="${y1}" x2="${x2 - (dx / L) * 0.3}" y2="${y2 - (dy / L) * 0.3}" stroke="${COL[k]}" stroke-width=".14" stroke-linecap="round" opacity=".85" ${k === 'x' ? 'stroke-dasharray="0 .21"' : ''} marker-end="url(#z${k})"/>`;
        })
        .join('')
    : '';
  // Bewertung (aus deiner Sicht)
  $('zeval').style.visibility = Z.st === 'try' || (zOverview() && Z.i === zReviewTarget()) ? 'hidden' : 'visible';
  const e = Z.st == 'try' ? GV.an[Z.k] : GV.an[Z.i];
  if (e) {
    const v = pov(e, GV.my);
    $('zevalfill').style.width = ((v + 1) / 2) * 100 + '%';
    const mine = {
      cp: e.cp === null || e.cp === undefined ? null : GV.my == 'w' ? e.cp : -e.cp,
      mate: e.mate === null || e.mate === undefined ? null : GV.my == 'w' ? e.mate : -e.mate,
    };
    $('zevaltx').textContent = fmtEval(mine);
  }
  // Karte
  $('zen').classList.toggle('reviewSummary', zOverview());
  if (!zOverview()) {
    if (lesson) Z.ast = Z.k;
    if (fragt) rfZeig(Z.k);
    else {
      zCard(lesson);
      zZugliste();
    }
  }
  // Zeitleiste
  const n = GV.san.length,
    keys = keyMoves();
  $('ztrack').innerHTML =
    `<i class="zline"></i>` +
    keys
      .map(
        k =>
          `<button class="zdot${momente().includes(k) ? '' : ' klein'}" data-k="${k}" data-ui="left background" style="--ui-left:${((k + 1) / n) * 100}%;--ui-background:${BADGE[kind(k)][1]}" aria-label="Zug ${GV.fens[k].split(' ')[5]}: ${LABEL[kind(k)]}"></button>`,
      )
      .join('') +
    `<span class="zcur" data-ui="left" style="--ui-left:${(Z.i / n) * 100}%"></span>`;
  $('ztrack')
    .querySelectorAll('.zdot')
    .forEach(b => (b.onclick = () => goMove(+b.dataset.k)));
  // Knöpfe
  $('zbetter').classList.add('hide');
  $('zsolvet').textContent = trRaw('Fehler-Puzzle');
  const ende = ['ende', 'schon'].includes(Z.summary);
  if (ende) zEndCard();
  else if (zOverview()) zReviewCard();
  else {
    const canTry = puzzleList().includes(Z.k);
    $('zshow').classList.toggle('hide', !canTry);
    $('zshow').classList.remove('pri');
    $('zshow').disabled = !canTry || !!Z.busy;
    $('zshow').textContent = trRaw('Lösen');
    $('zgo').classList.add('pri');
    $('zgo').textContent = nextKey() === null ? trRaw('Fertig') : trRaw('Weiter');
    const dran = momente(),
      index = dran.indexOf(Z.k);
    if (index >= 0)
      $('znum').textContent = T('review.index', { n: index + 1, m: dran.length }) + ' · ' + $('znum').textContent;
  }
  zTools(ende ? 'neustart' : 'puzzle', 'forward', ende);
  if (ende) toolCaption('zbetter', 'swords', trRaw('Neue Partie'));
  $('zprev').disabled = Z.st != 'view' || Z.i == 0;
  $('znext').disabled = Z.st != 'view' || Z.i == n;
  zNavLbl();
}
function zTools(first, last, done = false) {
  boardTools($('ztools'), 'review');
  const tools = [
    ['zshow', first],
    ['zshare', 'link'],
    ['zchatb', 'message'],
    ['zbetter', 'undo'],
    ['zgo', last],
  ];
  for (const [id, symbol] of tools) {
    const b = $(id);
    if (id === 'zshare' || id === 'zchatb') b.classList.toggle('hide', done || (id === 'zshare' && !window.__SERVER));
    if (b.classList.contains('hide')) continue;
    const label = id === 'zshare' ? trRaw('Teilen') : id === 'zchatb' ? T('mx.chat') : trRaw(b.textContent);
    const detail =
      id === 'zchatb'
        ? trRaw('Trainer fragen')
        : id === 'zgo' && last === 'skip'
          ? label + ' · ' + trRaw('Überspringen')
          : label;
    toolCaption(id, symbol, label, detail);
  }
}
// Zugnummer, Einstufung und Bewertung über dem Text
function zKopf(k) {
  const ic = $('zicon'),
    lb = $('zlabel'),
    num = $('znum'),
    ev = $('zev');
  const kd = kind(k) || 'good',
    fen = GV.fens[k],
    mine = myMove(k);
  num.textContent = fen.split(' ')[5] + (fen.split(' ')[1] == 'w' ? '.' : '…');
  ic.textContent = BADGE[kd][0];
  ic.style.background = BADGE[kd][1];
  lb.textContent = mine ? LABEL[kd] : 'Zug des Gegners';
  ev.textContent =
    Z.st == 'view' && GV.an[k + 1]
      ? fmtEval({
          cp: GV.an[k + 1].cp === null ? null : GV.my == 'w' ? GV.an[k + 1].cp : -GV.an[k + 1].cp,
          mate: GV.an[k + 1].mate === null ? null : GV.my == 'w' ? GV.an[k + 1].mate : -GV.an[k + 1].mate,
        })
      : '';
}
function zCard(lesson) {
  const k = Z.k,
    tx = $('ztext'),
    src = $('zsrc');
  if (k === null || Z.summary) return;
  zKopf(k);
  const fen = GV.fens[k];
  tx.className = 'ztext';
  if (!myMove(k)) {
    tx.textContent = `${sanNum(fen, [GV.san[k]])}${GV.op && GV.op.dev === k ? ' – dein Gegner verlässt hier die Hauptvariante ' + GV.op.line.name + '.' : ''}${GV.cls[k] && ['blun', 'mist', 'mmate'].includes(GV.cls[k].k) ? ' – ein Fehler deines Gegners. Achte darauf, ihn zu bestrafen.' : ''}`;
    src.textContent = '';
    return;
  }
  const c = lesson ? null : GV.cm[k],
    cc = lesson || (c && c.src == 'claude' ? { ...c, label: isBook(k) ? 'Theorie' : '' } : autoComment(k));
  if (cc.besser && isErr(k) && Z.open) pRemember(k, 'help');
  if (lesson && rfSatz(k)) cc.kurz = rfSatz(k);
  // Bei einem Fehler führt „Warum?“ Zug für Zug durch die bessere Folge.
  renderComment(tx, lesson && cc.besser ? { ...cc, liste: true, warum: '', weg: () => zWegAuf(k) } : cc);
  lpReport(tx, fen, GV.uci[k], k);
  lpShowNotes(tx, GV.trainerNotes?.[k]);
  if (c && c.src == 'claude') {
    src.textContent = 'Kommentar: Claude · geprüft';
  } else {
    src.textContent =
      GV.cmPending === k
        ? 'Claude schreibt einen Kommentar …'
        : GV.cls[k] && GV.cls[k].unsure
          ? 'Bewertung unsicher'
          : '';
  }
}
// Was der Gegner nach deinem Zug tun kann. Steht immer offen da, es ist der Kern der Erklärung.
function zFolge(el, t) {
  if (t) {
    const p = document.createElement('p');
    p.className = 'zfolge';
    p.textContent = t;
    el.append(p);
  }
}
function zWarum(el, go) {
  if (!go) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'zwhy';
  b.textContent = T('weg.why');
  b.onclick = go;
  el.append(b);
}
function renderComment(el, c) {
  el.innerHTML = '';
  c = { ...c, kurz: zAnrede(c.kurz), folge: zAnrede(c.folge), warum: zAnrede(c.warum) };
  const p = document.createElement('p');
  p.className = 'zk';
  p.textContent = c.kurz;
  el.appendChild(p);
  zFolge(el, c.folge);
  if (c.besser) {
    const b = document.createElement('p');
    // Steht der bessere Zug schon in der Zugliste, wird der Satz nur gesprochen.
    b.className = c.liste ? 'zbt vh' : 'zbt';
    const l = document.createElement('span');
    l.className = 'zl';
    l.textContent = c.label || 'Besser';
    b.appendChild(l);
    b.appendChild(document.createTextNode(c.besser.replace(/^besser( war)?:?\s*/i, '')));
    el.appendChild(b);
  }
  zWarum(el, c.weg);
  if (c.warum) {
    const open = Z.why;
    const w = document.createElement('p');
    w.className = 'zw' + (open ? '' : ' hide');
    w.textContent = c.warum;
    const t = document.createElement('button');
    t.className = 'zwhy';
    t.setAttribute('aria-expanded', String(!!open));
    t.textContent = open ? 'Weniger' : 'Warum?';
    t.onclick = () => {
      Z.why = !Z.why;
      renderComment(el, c);
      el.querySelector('.zwhy')?.focus({ preventScroll: true });
    };
    if (open) {
      el.appendChild(w);
      el.appendChild(t);
    } else {
      el.appendChild(t);
      el.appendChild(w);
    }
  }
}
function nextKey() {
  const cur = Z.k === null ? -1 : Z.k;
  const nx = momente().find(k => k > cur);
  return nx === undefined ? null : nx;
}
/* Animation für den Fokus-Modus */
function zAnimate() {
  const key = Z.st + '|' + Z.k,
    now = { key, i: Z.i, u: zLast() },
    pv = Z.prev;
  Z.prev = now;
  if (REDUCED || !pv || !now.u) return;
  let from, to;
  if (Z.st == 'view' && pv.key.startsWith('view') && now.i == pv.i + 1) {
    from = now.u.slice(0, 2);
    to = now.u.slice(2, 4);
  } else if ((Z.st == 'show' || Z.st == 'solved') && pv.key != key) {
    from = now.u.slice(0, 2);
    to = now.u.slice(2, 4);
  } else return;
  const size = $('zboard').clientWidth / 8,
    col = s => {
      const f = s.charCodeAt(0) - 97;
      return Z.flip ? 7 - f : f;
    },
    row = s => {
      const r = +s[1] - 1;
      return Z.flip ? r : 7 - r;
    };
  const sq = $('zboard').querySelector(`.sq[data-s="${to}"]`),
    p = sq && sq.querySelector('.pc');
  if (!p) return;
  sq.style.overflow = 'visible';
  sq.style.zIndex = 5;
  p.style.transition = 'none';
  p.style.transform = `translate(${(col(from) - col(to)) * size}px,${(row(from) - row(to)) * size}px)`;
  void p.offsetWidth;
  p.style.transition = 'transform .28s cubic-bezier(.25,.8,.25,1)';
  p.style.transform = 'translate(0,0)';
  p.addEventListener(
    'transitionend',
    () => {
      sq.style.overflow = '';
      sq.style.zIndex = '';
    },
    { once: true },
  );
}
// Eine einzige Eingabe- und Wertungslogik, auch nach dem Wechsel aus der Analyse.
function zBetter() {
  if (zOverview()) openPuzzle(true);
  else if (puzzleList().includes(Z.k)) openPuzzle(false, Z.k);
}
function zTap(n) {
  if (!Z.busy) zVarTap(n);
}
/* Bodenblätter: Chat, Protokoll */
function sheet(id) {
  $('zsheet').classList.toggle('hide', id != 'zsheet');
  $('zen').classList.toggle('chat-on', id == 'zsheet');
  $('zmenu').classList.add('hide');
  if (id == 'zsheet') renderChat();
}
// Das Protokoll ist eine Seite mit Rückweg (33b-seite.js).
function logOpen() {
  $('zmenu').classList.add('hide');
  renderLog();
  if (window.__SERVER) srvUsage();
  pgBind($('zlogsheet'), document.activeElement, null, $('zlogx'));
}
