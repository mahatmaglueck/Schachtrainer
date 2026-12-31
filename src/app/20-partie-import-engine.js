/* ================= Meine Partie: Import, Analyse, Fehler üben, Claude-Chat ================= */
const GV = {
  loaded: false,
  id: '',
  headers: {},
  san: [],
  uci: [],
  fens: [],
  i: 0,
  my: ls.get('ot-my', 'w'),
  an: [],
  cls: [],
  sub: 'review',
  drill: null,
  busy: false,
  engineName: '',
  chat: [],
};
const LOG = [];
function log(kind, text) {
  const d = new Date();
  LOG.push({ t: d.toTimeString().slice(0, 8), kind, text });
  if (LOG.length > 200) LOG.shift();
  if (!$('zlogsheet').classList.contains('hide')) renderLog();
}
function renderLog() {
  const el = $('glog');
  if (!el) return;
  el.innerHTML = '';
  LOG.slice()
    .reverse()
    .forEach(e => {
      const d = document.createElement('div');
      d.className = 'lg';
      d.textContent = `${e.t} · ${e.kind} · ${e.text}`;
      el.appendChild(d);
    });
  $('glogn').textContent = `${LOG.length} Einträge`;
}
const SEQ = () => (mode == 'game' ? GV.uci : line.uci);
const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---- PGN einlesen (feste Regeln: chess.js prüft jeden Zug) ---- */
function cleanPgn(t) {
  let s = t.replace(/\r/g, ''),
    out = '',
    depth = 0;
  s = s.replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
  for (const ch of s) {
    if (ch == '(') depth++;
    else if (ch == ')') depth = Math.max(0, depth - 1);
    else if (!depth) out += ch;
  }
  return out
    .replace(/\$\d+/g, ' ')
    .replace(/[?!]+/g, '')
    .replace(/\b0-0-0\b/g, 'O-O-O')
    .replace(/\b0-0\b/g, 'O-O');
}
function parseGamePgn(txt) {
  if (!HAS_CHESS) return 'Schachregeln nicht geladen.';
  const t = (txt || '').trim();
  if (!t) return 'Bitte zuerst ein PGN einfügen.';
  if (t.length > 60000) return 'Das PGN ist zu lang (max. eine Partie).';
  if ((t.match(/\[Event\s/g) || []).length > 1)
    return 'Das PGN enthält mehrere Partien. Bitte nur eine Partie einfügen.';
  const vm = t.match(/\[Variant\s+"([^"]*)"\]/);
  if (vm && !/^(standard|from position|(chess|schach|fischerandom|fischer random).?(960)?)$/i.test(vm[1]))
    return `Variante „${vm[1]}“ wird nicht unterstützt – nur normales Schach.`;
  const res = (cleanPgn(t.replace(/\[[^\]]*\]/g, ' ')).match(/(^|\s)(1-0|0-1|1\/2-1\/2)(?=\s|$)/g) || []).length;
  if (res > 1) return 'Das PGN enthält mehrere Partien. Bitte nur eine Partie einfügen.';
  const headers = {};
  (t.match(/\[(\w+)\s+"([^"]*)"\]/g) || []).forEach(h => {
    const m = h.match(/\[(\w+)\s+"([^"]*)"\]/);
    headers[m[1]] = m[2];
  });
  let body = cleanPgn(t.replace(/\[[^\]]*\]/g, ' '));
  body = body.replace(/\d+\.(\.\.)?/g, ' ').replace(/\b(1-0|0-1|1\/2-1\/2|\*)\s*$/, ' ');
  const toks = body.split(/\s+/).filter(x => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
  const g = new Chess();
  if (headers.FEN && !g.load(headers.FEN)) return 'Die Startstellung (FEN) im PGN ist ungültig.';
  const fens = [g.fen()],
    san = [],
    uci = [];
  for (let k = 0; k < toks.length; k++) {
    const m = g.move(toks[k], { sloppy: true });
    if (!m) return `Zug ${Math.floor(k / 2) + 1}: „${toks[k]}“ ist in dieser Stellung nicht erlaubt. Bitte PGN prüfen.`;
    san.push(m.san);
    uci.push(m.from + m.to + (m.promotion || ''));
    fens.push(g.fen());
  }
  if (!san.length) return 'Im PGN wurden keine Züge gefunden.';
  return { g, t, headers, san, fens, uci };
}
function loadGame(txt) {
  const parsed = parseGamePgn(txt);
  if (typeof parsed === 'string') return parsed;
  const { t, headers, san, fens, uci } = parsed;
  GV.trainerNotes = lpReadNotes(txt);
  GV.clockData = lpReadClocks(txt);
  Object.assign(GV, {
    loaded: true,
    id: hash(fens[0] + san.join(' ')),
    headers,
    san,
    uci,
    fens,
    i: 0,
    an: [],
    cls: [],
    sub: 'review',
    drill: null,
    chat: [],
  });
  GV.srvId = null;
  GV.talks = null;
  GV.op = detectOpening(fens[0], uci, headers);
  if (GV.op)
    log(
      'Eröffnung',
      `${GV.op.line.name} erkannt · ${GV.op.dev === null ? 'Hauptvariante komplett gespielt' : 'Theorie verlassen bei Halbzug ' + (GV.op.dev + 1)}`,
    );
  // Eigene Farbe: über bekannte eigene Namen (zuletzt gewählter Name, Lichess-/Chess.com-Konto) erkennen
  GV.myKnown = false;
  {
    const names = [ls.get('ot-myname', ''), ...(window.__MYNAMES || [])].filter(Boolean).map(x => x.toLowerCase());
    const W = (headers.White || '').toLowerCase(),
      B = (headers.Black || '').toLowerCase();
    if (B && names.includes(B)) {
      GV.my = 'b';
      GV.myKnown = true;
    } else if (W && names.includes(W)) {
      GV.my = 'w';
      GV.myKnown = true;
    }
  }
  const cached = ls.get('ot-an-' + GV.id, '');
  try {
    GV.cm = JSON.parse(ls.get('ot-cm2-' + GV.id, '{}')) || {};
  } catch (e) {
    GV.cm = {};
  }
  if (cached) {
    try {
      const c = JSON.parse(cached);
      if (c.an && c.an.length == fens.length) {
        GV.an = c.an;
        GV.engineName = c.eng || '';
        classify();
      }
    } catch (e) {
      stErr(e);
    }
  }
  ls.set('ot-lastpgn', t);
  log(
    'Import',
    `${san.length} Halbzüge geladen${headers.FEN ? ' (eigene Startstellung)' : ''}${GV.an.length ? ' · gespeicherte Analyse übernommen' : ''}`,
  );
  return '';
}
function detectOpening(f0, uci, headers) {
  if (f0.split(' ')[0] != 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR') return null;
  let best = null;
  DATA.forEach(d =>
    d.lines.forEach(l => {
      let p = 0;
      while (p < l.uci.length && p < uci.length && l.uci[p].slice(0, 4) == uci[p].slice(0, 4)) p++;
      const sc = p * 10 + (headers.Opening == l.name ? 5 : 0) + (l.ch ? 2 : 0);
      if (p >= 4 && (!best || sc > best.sc)) best = { line: l, len: p, sc };
    }),
  );
  if (!best) return null;
  best.dev = best.len < best.line.uci.length && best.len < uci.length ? best.len : null;
  return best;
}
function hash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/* ---- Engine: Stockfish im Hintergrund, Notfall: eingebaute Engine ---- */
const SF = { w: null, ok: null, q: Promise.resolve(), lines: [], onLine: null };
function sfInit() {
  if (SF.ok !== null) return Promise.resolve(SF.ok);
  return new Promise(res => {
    let done = false;
    const fin = v => {
      if (done) return;
      done = true;
      SF.ok = v;
      res(v);
    };
    try {
      SF.w = new Worker('stockfish-19-lite-single.js');
      SF.w.onmessage = e => {
        const l = String(e.data);
        if (l == 'uciok') fin(true);
        if (SF.onLine) SF.onLine(l);
      };
      SF.w.onerror = () => fin(false);
      SF.w.postMessage('uci');
      setTimeout(() => fin(false), 15000);
    } catch (e) {
      fin(false);
    }
  });
}
// In Schach960 heißt die Rochade „König auf Turm“ (vendor/chess.js). Das muss der Rechner vor der Stellung wissen.
function sfFen(fen) {
  const frc = new Chess(fen).frc();
  if (frc !== !!SF.frc) SF.w.postMessage('setoption name UCI_Chess960 value ' + (SF.frc = frc));
  SF.w.postMessage('position fen ' + fen);
}
function parseInfo(l) {
  const sc = l.match(/score (cp|mate) (-?\d+)/),
    pv = l.match(/ pv (.+)$/),
    d = l.match(/ depth (\d+)/);
  return sc ? { t: sc[1], v: +sc[2], pv: pv ? pv[1].trim().split(' ') : [], depth: d ? +d[1] : 0 } : null;
}
/* liefert Bewertung aus Sicht von Weiß: {cp|mate, best, pv, depth, src} */
function evalPos(fen, ms, tief = 16) {
  // Schon mitgerechnet (17d-mitrechnen.js)? Sonst macht leises Rechnen Platz.
  const da = SF.da?.(fen, ms, tief);
  if (da) return Promise.resolve(da);
  SF.frei?.();
  const job = SF.q.then(async () => {
    const g = new Chess(fen),
      stm = g.turn(),
      moves = g.moves();
    if (!moves.length)
      return {
        cp: g.in_checkmate() ? (stm == 'w' ? -10000 : 10000) : 0,
        mate: g.in_checkmate() ? 0 : null,
        best: null,
        pv: [],
        depth: 0,
        src: 'Regel',
        over: true,
      };
    const ok = await sfInit();
    if (ok && !SF.logok) {
      SF.logok = 1;
      log('Engine', 'Stockfish 19 Lite geladen');
    }
    if (ok) {
      return await new Promise(res => {
        let last = null;
        const to = setTimeout(() => {
          SF.w.postMessage('stop');
        }, ms + 4000);
        SF.onLine = l => {
          if (l.startsWith('info') && l.includes(' pv ')) {
            const p = parseInfo(l);
            if (p) last = p;
          }
          if (l.startsWith('bestmove')) {
            clearTimeout(to);
            SF.onLine = null;
            const b = l.split(' ')[1];
            if (!last) {
              res({ cp: 0, mate: null, best: b, pv: [b], depth: 0, src: 'Stockfish' });
              return;
            }
            const sgn = stm == 'w' ? 1 : -1;
            const e = {
              cp: last.t == 'cp' ? last.v * sgn : null,
              mate: last.t == 'mate' ? last.v * sgn : null,
              best: b,
              pv: last.pv,
              depth: last.depth,
              src: 'Stockfish',
            };
            SF.merk?.(fen, ms, tief, e);
            res(e);
          }
        };
        sfFen(fen);
        SF.w.postMessage(`go depth ${tief} movetime ${ms}`);
      });
    }
    if (!SF.logged) {
      SF.logged = 1;
      log('Engine', 'Stockfish nicht verfügbar → eingebaute Engine (eingeschränkt)');
    }
    const r = HAS_ENG ? ENG.best(fen, Math.min(ms, 500), 3) : null;
    if (!r) return { cp: 0, mate: null, best: null, pv: [], depth: 0, src: 'keine' };
    const sgn = stm == 'w' ? 1 : -1,
      u = r.from + r.to + (r.promotion || '');
    const mate = Math.abs(r.score) > 90000 ? Math.sign(r.score) * sgn : null;
    return {
      cp: mate ? null : r.score * sgn,
      mate,
      best: u,
      pv: [u],
      depth: r.depth,
      src: 'eingebaute Engine (eingeschränkt)',
    };
  });
  SF.q = job.catch(() => {});
  return job;
}
const WC = e => {
  if (e.mate !== null && e.mate !== undefined) return e.mate > 0 || (e.mate === 0 && e.cp > 0) ? 1 : -1;
  const c = Math.max(-2000, Math.min(2000, e.cp || 0));
  return 2 / (1 + Math.exp(-0.00368208 * c)) - 1;
};
const fmtEval = e => {
  if (!e) return '–';
  if (e.tb !== undefined) return e.tb > 0 ? '1-0' : e.tb < 0 ? '0-1' : '½-½';
  if (e.mate === 0) return 'Matt';
  if (e.mate !== null && e.mate !== undefined) return (e.mate > 0 ? '+' : '-') + 'M' + Math.abs(e.mate);
  return (e.cp > 0 ? '+' : '') + (e.cp / 100).toFixed(1).replace('.', ',');
};
const isMateFor = (e, c) =>
  e && e.mate !== null && e.mate !== undefined && e.mate !== 0 && (c == 'w' ? e.mate > 0 : e.mate < 0);

/* ---- Nachprüfen: Auffällige Züge vor der Einordnung gründlicher ansehen ----
   Mit höchstens sieben Figuren urteilt die freie Endspieldatenbank von Lichess exakt, sonst rechnet Stockfish länger.
   Gesendet wird nur die Stellung, eine Anfrage nach der anderen. Nach einem Fehler ruht der Dienst eine Minute. */
const TB = { pause: 0, cache: new Map() };
const TB_VAL = {
  win: 1,
  'syzygy-win': 1,
  'maybe-win': 1,
  draw: 0,
  'cursed-win': 0,
  'blessed-loss': 0,
  loss: -1,
  'syzygy-loss': -1,
  'maybe-loss': -1,
};
const tbOn = fen =>
  window.__NC?.tb !== false && TB.pause < Date.now() && (fen.split(' ')[0].match(/[a-z]/gi) || []).length <= 7;
/* Urteil vor und nach dem Zug aus Sicht des Ziehenden: 1 gewonnen, 0 remis, -1 verloren */
function tbJudge(answer, uci) {
  const before = TB_VAL[answer?.category],
    moves = (answer?.moves || []).filter(m => TB_VAL[m.category] !== undefined);
  const played = moves.find(m => m.uci === uci),
    best = moves.filter(m => -TB_VAL[m.category] === before).map(m => m.uci);
  return before === undefined || !played || !best.length ? null : { before, after: 0 - TB_VAL[played.category], best };
}
async function tbAsk(fen, uci) {
  if (!tbOn(fen)) return null;
  try {
    let answer = TB.cache.get(fen);
    if (!answer) {
      const r = await fetch(
        'https://tablebase.lichess.org/standard?fen=' + encodeURIComponent(fen.replace(/ /g, '_')),
        { signal: AbortSignal.timeout?.(6000) },
      );
      if (!r.ok) throw Error(String(r.status));
      answer = await r.json();
      TB.cache.set(fen, answer);
      if (TB.cache.size > 200) TB.cache.delete(TB.cache.keys().next().value);
    }
    return tbJudge(answer, uci);
  } catch (e) {
    TB.pause = Date.now() + 60000;
    return null;
  }
}
async function anRecheck({ fens, uci, ev, own, ms, max = 8, stop = () => false, step = () => {} }) {
  const odd = [];
  for (let i = 0; i < uci.length; i++) {
    const a = ev[i],
      b = ev[i + 1],
      c = fens[i].split(' ')[1];
    if (!own(i) || !a || !b || a.src === 'keine' || b.src === 'keine') continue;
    const drop = (WC(a) - WC(b)) * (c === 'w' ? 1 : -1);
    if (a.best !== uci[i] && (drop >= 0.1 || (isMateFor(a, c) && !isMateFor(b, c) && b.mate !== 0)))
      odd.push({ i, c, drop });
  }
  odd.sort((x, y) => y.drop - x.drop).splice(12);
  for (const [n, { i, c }] of odd.entries()) {
    if (stop()) return;
    step(n + 1, odd.length);
    const a = ev[i],
      b = ev[i + 1],
      sg = c === 'w' ? 1 : -1,
      tb = await tbAsk(fens[i], uci[i]);
    if (tb) {
      const exact = (v, old, best) => ({
        ...old,
        cp: 1500 * v * sg,
        mate: null,
        tb: v * sg || 0,
        best,
        pv: best === old.best ? old.pv : [best],
        depth: Math.max(20, old.depth || 0),
      });
      // Ein kurzes Matt zu übersehen bleibt lehrreich, auch wenn die Stellung gewonnen bleibt.
      if (!(isMateFor(a, c) && (Math.abs(a.mate) <= 3 || tb.after < 1)))
        ev[i] = exact(tb.before, a, tb.best.includes(a.best) ? a.best : tb.best[0]);
      if (b.mate !== 0 && !b.over && !(isMateFor(b, c === 'w' ? 'b' : 'w') && tb.after === -1))
        ev[i + 1] = exact(tb.after, b, b.best);
    } else if (max-- > 0) {
      const x = await evalPos(fens[i], ms),
        y = await evalPos(fens[i + 1], ms);
      if (x.src !== 'keine' && y.src !== 'keine') {
        ev[i] = x;
        ev[i + 1] = y;
      }
    }
  }
}
/* ---- Klassifizierung ---- */
const CL = {
  best: ['Bester Zug'],
  good: ['Gut'],
  inacc: ['Ungenau'],
  mist: ['Fehler'],
  blun: ['Patzer'],
  mmate: ['Matt verpasst'],
};
function classify() {
  GV.cls = GV.san.map((s, i) => {
    const a = GV.an[i],
      b = GV.an[i + 1];
    if (!a || !b) return null;
    const c = i % 2 == 0 ? (GV.fens[0].split(' ')[1] == 'w' ? 'w' : 'b') : GV.fens[0].split(' ')[1] == 'w' ? 'b' : 'w';
    const mover = GV.fens[i].split(' ')[1];
    const v = e => (mover == 'w' ? WC(e) : -WC(e)),
      drop = v(a) - v(b);
    const unsure =
      (a.depth < 10 && a.src != 'Regel') || (b.depth < 10 && b.src != 'Regel') || /eingebaut|keine/.test(a.src + b.src);
    if (a.best && a.best == GV.uci[i]) return { k: 'best', drop: 0, unsure };
    if (isMateFor(a, mover) && !isMateFor(b, mover) && !(b.mate === 0)) return { k: 'mmate', drop, unsure };
    if (drop >= 0.3) return { k: 'blun', drop, unsure };
    if (drop >= 0.2) return { k: 'mist', drop, unsure };
    if (drop >= 0.1) return { k: 'inacc', drop, unsure };
    return { k: 'good', drop, unsure };
  });
}
const myMove = i => GV.fens[i].split(' ')[1] == GV.my;
const pvSan = (fen, pv, n) => {
  const g = new Chess(fen),
    out = [];
  for (const u of pv.slice(0, n || 6)) {
    const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    if (!m) break;
    out.push(m.san);
  }
  return out;
};
const sanNum = (fen, sans) => {
  const p = fen.split(' ');
  let n = +p[5],
    w = p[1] == 'w',
    s = '';
  sans.forEach((x, k) => {
    if (w) s += n + '. ';
    else if (k == 0) s += n + '… ';
    s += de(x) + ' ';
    if (!w) n++;
    w = !w;
  });
  return s.trim();
};

/* ---- Analyse starten (Mensch startet, kann abbrechen) ---- */
let anStop = false;
async function analyse(force) {
  if (GV.busy) return;
  if (GV.an.length && !force) {
    askConfirm('Vorhandene Analyse ersetzen? Die alte bleibt erhalten, falls du abbrichst.', () => analyse(true));
    return;
  }
  GV.busy = true;
  anStop = false;
  const oldAn = GV.an,
    oldCls = GV.cls,
    oldEng = GV.engineName;
  GV.an = [];
  GV.cls = [];
  log('Analyse', 'gestartet');
  $('gprog').classList.remove('hide');
  gRender();
  const t0 = performance.now();
  let src = '';
  for (let i = 0; i < GV.fens.length; i++) {
    if (anStop) break;
    const e = await evalPos(GV.fens[i], 350);
    GV.an[i] = e;
    if (e.src != 'Regel') src = e.src;
    $('gprogbar').style.width = ((i + 1) / GV.fens.length) * 100 + '%';
    $('gprogtx').textContent = `Analysiere Stellung ${i + 1} von ${GV.fens.length}`;
  }
  if (!anStop)
    await anRecheck({
      fens: GV.fens,
      uci: GV.uci,
      ev: GV.an,
      own: i => !GV.myKnown || myMove(i),
      ms: 1200,
      stop: () => anStop,
      step: (a, b) => {
        $('gprogtx').textContent = T('an.recheck', { a, b });
      },
    });
  if (!anStop)
    await szVergleich({
      fens: GV.fens,
      uci: GV.uci,
      ev: GV.an,
      own: i => !GV.myKnown || myMove(i),
      ms: 700,
      stop: () => anStop,
    });
  GV.busy = false;
  $('gprog').classList.add('hide');
  if (anStop) {
    GV.an = oldAn;
    GV.cls = oldCls;
    GV.engineName = oldEng;
    log('Analyse', 'abgebrochen – vorherige Analyse behalten');
    msg(oldAn.length ? 'Analyse abgebrochen – die vorherige Analyse ist weiter da.' : 'Analyse abgebrochen.');
    gRender();
    draw();
    return;
  }
  GV.engineName = src;
  classify();
  ls.set('ot-an-' + GV.id, JSON.stringify({ an: GV.an, eng: src }));
  const unsure = GV.cls.filter(c => c && c.unsure).length,
    depth = Math.round(GV.an.reduce((s, e) => s + (e.depth || 0), 0) / GV.an.length);
  trace(
    `Analyse fertig · ${GV.fens.length} Stellungen · ${src} · Ø Tiefe ${depth} · ${Math.round((performance.now() - t0) / 1000)} s`,
  );
  log(
    'Analyse',
    `fertig · ${src} · Ø Tiefe ${depth} · ${unsure} unsichere Bewertungen · ${Math.round((performance.now() - t0) / 1000)} s`,
  );
  if (/eingebaut/.test(src)) msg('Die Partie wurde nur kurz geprüft. Unsichere Ergebnisse sind markiert.', 'bad');
  gRender();
  if (!/eingebaut/.test(src)) msg('');
  if (window.__SERVER) srvAfterAnalysis();
  if (GV.intent == 'puzzle') openPuzzle();
  else openZen();
}

/* ---- Ansicht ---- */
