/* ================= Schachuhr (Spielen gegen Bots) ================= */
const CK = { tc: ls.get('ot-tc', 'off'), t: { w: 0, b: 0 }, inc: 0, run: null, last: 0, n: 0, iv: null };
function ckOn() {
  return view == 'spiel' && mode == 'play' && CK.tc != 'off' && !!game;
}
function ckReset() {
  const [m, i] = CK.tc == 'off' ? [0, 0] : CK.tc.split('+').map(Number);
  CK.t = { w: m * 60000, b: m * 60000 };
  CK.inc = i * 1000;
  CK.run = null;
  CK.last = 0;
  CK.n = 0;
  clearInterval(CK.iv);
  CK.iv = null;
}
function ckLeft(c) {
  let t = CK.t[c];
  if (CK.run == c) t -= performance.now() - CK.last;
  return Math.max(0, t);
}
// Zielzeit ab Beginn des Zuges. Rechenzeit und Serverlaufzeit zählen mit.
// Für eine typische Partie bis Zug 40 planen, danach mit einer Reserve weiterspielen.
function ckBotBudget(left, inc, ply, choices, check, book, id, random = Math.random()) {
  if (left <= 0 || !ply) return 0;
  const move = Math.floor(ply / 2) + 1;
  const pace = { lotte: 0.76, kai: 0.82, mira: 1.04, vera: 1.1 }[id] || 1;
  const phase =
    choices === 1
      ? 0.12
      : book
        ? 0.26
        : check
          ? 1.25
          : move <= 5
            ? 0.48
            : choices >= 36
              ? 1.25
              : choices < 10
                ? 0.72
                : 1;
  const spend = (left / Math.max(6, 41 - move)) * phase * pace;
  const bonus = inc * (choices === 1 ? 0.28 : book ? 0.65 : 1);
  return Math.round(Math.min(left * 0.25, Math.max(0, left - 250), (spend + bonus) * (0.68 + 0.64 * random)));
}
function ckFmt(ms) {
  const s = Math.ceil(ms / 1000);
  return s >= 60
    ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
    : ms < 10000
      ? (ms / 1000).toFixed(1)
      : '0:' + String(s).padStart(2, '0');
}
function ckHtml() {
  if (!ckOn()) return '';
  const c = curChar(),
    me = side,
    op = side == 'w' ? 'b' : 'w',
    f = x =>
      `<span class="ck${CK.run == x ? ' run' : ''}${ckLeft(x) < 20000 ? ' low' : ''}" data-ck="${x}">${x == me ? 'Du' : esc(c.n)} ${ckFmt(ckLeft(x))}</span>`;
  return f(me) + f(op);
}
function ckSync() {
  if (!ckOn()) {
    if (CK.iv) {
      clearInterval(CK.iv);
      CK.iv = null;
    }
    return;
  }
  const over = game.game_over() || PG.over,
    n = game.history().length,
    now = performance.now();
  if (n != CK.n) {
    const times = (game.__times ||= []);
    if (n < CK.n) times.length = n;
    if (CK.run && n === CK.n + 1) {
      CK.t[CK.run] -= now - CK.last;
      CK.t[CK.run] += CK.inc;
      times[n - 1] = Math.max(0, Math.round(CK.t[CK.run] / 1000));
    }
    CK.n = n;
    CK.run = n > 0 && !over ? game.turn() : null;
    CK.last = now;
  }
  if (over && CK.run) {
    CK.t[CK.run] -= now - CK.last;
    CK.run = null;
  }
  if (CK.run && !CK.iv) CK.iv = setInterval(ckTick, 200);
  if (!CK.run && CK.iv) {
    clearInterval(CK.iv);
    CK.iv = null;
  }
}
/* Läuft eine Uhr ab, gewinnt der andere nur, wenn er überhaupt noch mattsetzen könnte. Sonst ist es remis (FIDE-Regel 6.9).
   Ein Springer allein braucht dafür fremde Figuren, die dem König Felder nehmen, Läufer einer Farbe ebenso. */
function ckKannMatt(g, farbe) {
  const F = g
      .board()
      .flatMap((r, y) => r.flatMap((p, x) => (p && p.type !== 'k' ? [{ ...p, hell: (x + y) % 2 }] : []))),
    mein = F.filter(p => p.color === farbe),
    hat = (L, t) => L.some(p => t.includes(p.type));
  if (!mein.length) return false;
  if (hat(mein, 'pqr')) return true;
  if (hat(mein, 'n'))
    return (
      mein.length > 1 ||
      hat(
        F.filter(p => p.color !== farbe),
        'prbn',
      )
    );
  return hat(F, 'pn') || new Set(F.filter(p => p.type === 'b').map(p => p.hell)).size > 1;
}
function ckTick() {
  if (!ckOn() || !CK.run) {
    clearInterval(CK.iv);
    CK.iv = null;
    return;
  }
  const c = CK.run;
  if (ckLeft(c) <= 0) {
    CK.t[c] = 0;
    CK.run = null;
    clearInterval(CK.iv);
    CK.iv = null;
    reqId++;
    thinking = false;
    const ch = curChar(),
      remis = !ckKannMatt(game, c == 'w' ? 'b' : 'w');
    PG.over = { res: remis ? '1/2-1/2' : c == 'w' ? '0-1' : '1-0', why: 'time' };
    if (remis) {
      SP.say = fillSay(pickOne(sayList(ch, 'draw')), ch, null);
      msg('Zeit abgelaufen – remis. Zum Mattsetzen fehlen Figuren.');
    } else if (c == side) {
      SP.say = fillSay(pickOne(sayList(ch, 'win')), ch, null);
      msg('Zeit abgelaufen – ' + ch.n + ' gewinnt.', 'bad');
    } else {
      SP.say = 'Oh nein, meine Zeit!';
      msg('Zeit abgelaufen – du gewinnst!', 'ok');
    }
    draw();
    try {
      if (!remis) fxScene(c == side ? 'jubel' : 'matt');
    } catch (e) {
      stErr(e);
    }
    try {
      finishTrainerGame();
    } catch (e) {
      stErr(e);
    }
    return;
  }
  document.querySelectorAll('#oside [data-ck]').forEach(el => {
    const x = el.dataset.ck,
      l = ckLeft(x);
    el.lastChild.textContent !== undefined;
    el.textContent = (x == side ? 'Du' : curChar().n) + ' ' + ckFmt(l);
    el.classList.toggle('low', l < 20000);
  });
}
(() => {
  const t = $('tcs');
  const mark = () => t.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t == CK.tc));
  mark();
  t.querySelectorAll('button').forEach(
    b =>
      (b.onclick = () => {
        if (game && game.history().length > (side == 'b' ? 1 : 0)) return;
        CK.tc = b.dataset.t;
        ls.set('ot-tc', CK.tc);
        mark();
        ckReset();
        draw();
      }),
  );
})();
/* ================= Analysebrett: eigene Varianten mit Stockfish ================= */
let ZV = null;
function zVarStartFen() {
  return Z.mode == 'plain' ? GV.fens[Z.i] : zFen();
}
function zVarExit() {
  ZV = null;
  renderZen();
}
async function zVarEval() {
  if (!ZV) return;
  const g = ZV.g,
    f = g.fen(),
    me = GV.my;
  ZV.ev = null;
  ZV.busy = true;
  renderZen();
  let e = null;
  try {
    e = await evalPos(f, 600);
  } catch (x) {}
  if (!ZV || ZV.g.fen() != f) return;
  ZV.busy = false;
  ZV.ev = e;
  renderZen();
}
function zVarTap(n) {
  if (!GV.loaded) return;
  if (!ZV) ZV = { base: Z.i, g: new Chess(zVarStartFen()), sel: null, ev: null, busy: false };
  const g = ZV.g,
    p = g.get(n);
  if (p && p.color == g.turn()) {
    ZV.sel = ZV.sel == n ? null : n;
    renderZen();
    return;
  }
  if (!ZV.sel) {
    if (!g.history().length) ZV = null;
    return;
  }
  const legal = g.moves({ square: ZV.sel, verbose: true }).filter(m => m.to == n);
  if (!legal.length) {
    ZV.sel = null;
    renderZen();
    return;
  }
  g.move({ from: ZV.sel, to: n, promotion: legal.some(x => x.promotion) ? 'q' : undefined });
  ZV.sel = null;
  zVarEval();
}
function renderVar() {
  const g = ZV.g,
    fen = g.fen(),
    B = parse(fen.split(' ')[0]),
    hv = g.history({ verbose: true }),
    lm = hv.length ? hv[hv.length - 1] : null;
  let targets = {};
  renderAnalysisBoard({ fen, flip: Z.flip, last: lm, sel: ZV.sel, onTap: zVarTap });

  // Pfeil: bester Zug in der Stellung
  const e = ZV.ev,
    sv = $('zov');
  if (e && e.best) {
    const pt = s => {
        const f = s.charCodeAt(0) - 97,
          r = +s[1] - 1;
        return [(Z.flip ? 7 - f : f) + 0.5, (Z.flip ? r : 7 - r) + 0.5];
      },
      [x1, y1] = pt(e.best.slice(0, 2)),
      [x2, y2] = pt(e.best.slice(2, 4));
    sv.innerHTML = `<defs><marker id="zvb" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${COL.b}"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COL.b}" stroke-width=".16" stroke-linecap="round" marker-end="url(#zvb)" opacity=".85"/>`;
  } else sv.innerHTML = '';
  if (e) {
    const mine = {
        cp: e.cp == null ? null : GV.my == 'w' ? e.cp : -e.cp,
        mate: e.mate == null ? null : GV.my == 'w' ? e.mate : -e.mate,
      },
      v = pov(e, GV.my);
    $('zevalfill').style.width = ((v + 1) / 2) * 100 + '%';
    $('zevaltx').textContent = fmtEval(mine);
  }
  // Karte
  const f0 = new Chess(GV.fens[ZV.base]).fen().split(' '),
    bl = f0[1] == 'b',
    n0 = +f0[5] || 1;
  const mv = hv
    .map((m, i) => {
      const n = n0 + Math.floor((i + (bl ? 1 : 0)) / 2),
        w = bl ? i % 2 == 1 : i % 2 == 0;
      return (w || i == 0 ? (w ? n + '. ' : n + '… ') : '') + de(m.san);
    })
    .join(' ');
  $('zicon').textContent = '';
  $('zicon').style.background = 'transparent';
  $('znum').textContent = '';
  $('zlabel').textContent = T('var.title');
  $('zev').textContent = '';
  $('zsrc').textContent = '';
  let best = '';
  if (e && e.best && !g.game_over()) {
    try {
      best = de(uciSan(new Chess(fen), e.best));
    } catch (x) {}
  }
  const tx = $('ztext');
  tx.className = 'ztext';
  tx.innerHTML =
    (mv ? `<p data-ui="caption"><b>${esc(mv)}</b></p>` : '') +
    `<p data-ui="muted-caption">${ZV.busy ? esc(T('var.calc')) : e ? esc(T('var.eval', { v: fmtEval({ cp: e.cp == null ? null : GV.my == 'w' ? e.cp : -e.cp, mate: e.mate == null ? null : GV.my == 'w' ? e.mate : -e.mate }) })) + (best ? ' · ' + esc(T('var.best', { m: best })) : '') : ''}</p>` +
    `<div class="zplainbtns"><button class="btn" data-zv="u">${esc(T('var.undo'))}</button><button class="btn pri" data-zv="x">${esc(T('var.back'))}</button></div>`;
  tx.querySelectorAll('[data-zv]').forEach(
    b =>
      (b.onclick = () => {
        if (b.dataset.zv == 'x') {
          zVarExit();
          return;
        }
        $('zprev').click();
      }),
  );
  zNavLbl();
}
/* ================= „Neue Partie“: Farbe und Bedenkzeit in einem Fenster ================= */
const NG = { col: ls.get('ot-ngcol', 'w'), tc: CK.tc, cb: null };
function ngOpen(o) {
  NG.cb = o.go;
  NG.col = o.col || ls.get('ot-ngcol', 'w');
  NG.tc = CK.tc;
  $('ngtitle').textContent = o.title || T('ng.title');
  $('ngtime').classList.toggle('hide', !!o.noTime);
  $('nghint').textContent = o.hint || '';
  $('nggo').textContent = o.btn || T('ng.go');
  ngMark();
  const w = $('ngw'),
    old = document.activeElement;
  w.__done?.();
  hjBindDialog(w, old && old !== document.body ? old : null, null, $('ngx'));
}
function ngClose() {
  $('ngw').__close?.();
}
function ngMark() {
  $('ngcol')
    .querySelectorAll('button')
    .forEach(b => b.classList.toggle('on', b.dataset.c == NG.col));
  $('ngtc')
    .querySelectorAll('button')
    .forEach(b => b.classList.toggle('on', b.dataset.t == NG.tc));
}
$('ngcol')
  .querySelectorAll('button')
  .forEach(
    b =>
      (b.onclick = () => {
        NG.col = b.dataset.c;
        ngMark();
      }),
  );
$('ngtc')
  .querySelectorAll('button')
  .forEach(
    b =>
      (b.onclick = () => {
        NG.tc = b.dataset.t;
        ngMark();
      }),
  );
$('ngno').onclick = ngClose;
$('nggo').onclick = () => {
  ls.set('ot-ngcol', NG.col);
  const col = NG.col == 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : NG.col;
  CK.tc = NG.tc;
  ls.set('ot-tc', CK.tc);
  ngClose();
  if (NG.cb) NG.cb(col, NG.col);
};
function newBotGame(c) {
  ngOpen({
    title: T('ng.vs', { n: c.n }),
    go: col =>
      spGuard(() => {
        SP.c = c.id;
        ls.set('ot-char', c.id);
        side = col;
        if (view != 'spiel') setView('spiel');
        setMode('play', true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
  });
}
/* ================= Zen-Modus =================
   Das Brett bleibt, wo es ist. Alles andere wird nur unsichtbar (der Platz bleibt),
   deshalb verschiebt sich nichts und das Brett kennt immer seine Position.
   Ein: Knopf oben rechts. Aus: derselbe Knopf, Esc,
   Tabwechsel oder Ende von Partie/Endspiel/Match.
   Spielt ein elektronisches Brett mit, macht der zweite Klick den Bildschirm dunkel (71d-brettdunkel.js). */
const ZEN = { on: false, host: null, marks: [] };
function zenAllowed() {
  return ls.get('ot-zen', '1') != '0';
}
function zenHost() {
  const z = $('zen');
  if (z && !z.classList.contains('hide') && z.offsetParent) return z;
  return document.querySelector('.bwrap');
}
function zenOn() {
  if (ZEN.on) return;
  const h = zenHost();
  if (!h) return;
  const keep = [...h.querySelectorAll('.bbox,.zbbox,#nav,#znav,.lgBar')].filter(e => e.offsetParent);
  if (!keep.length) return;
  keep.push($('zentop'));
  if (h.classList.contains('bwrap') && mode == 'play' && ckOn()) keep.push($('ocard'));
  clearTimeout(ZEN.t);
  zenUnmark();
  ZEN.on = true;
  ZEN.host = h;
  keep.forEach(k => {
    k.classList.add('zkeep');
    for (let p = k; p && p !== document.body; p = p.parentElement) {
      if (!p.classList.contains('zk')) {
        p.classList.add('zk');
        ZEN.marks.push(p);
      }
    }
  });
  try {
    $('zmenu').classList.add('hide');
  } catch (e) {
    stErr(e);
  }
  document.body.classList.add('zfocus');
  zenLabel();
}
function zenUnmark() {
  ZEN.marks.forEach(e => e.classList.remove('zk', 'zkeep'));
  ZEN.marks = [];
}
function zenOff() {
  if (!ZEN.on) return;
  ZEN.on = false;
  ZEN.host = null;
  document.body.classList.remove('zfocus');
  zenLabel();
  clearTimeout(ZEN.t);
  ZEN.t = setTimeout(zenUnmark, 400);
}
function zenToggle() {
  ZEN.on ? zenOff() : zenOn();
}
/* Am Ende von Partie, Endspiel oder Match Zen verlassen, damit Ergebnis und Knöpfe sichtbar sind */
function zenDone() {
  if (!ZEN.on) return;
  const fin =
    (mode == 'play' && game && (game.game_over() || PG.over)) ||
    (mode == 'endg' && EG.state && /done|won|lost|end/.test(EG.state)) ||
    (mode == 'match' && MT.d && MT.d.status != 'active');
  if (fin) zenOff();
}
function zenLabel() {
  const b = $('zentop');
  const mond = edBereit(),
    text = mond ? T('ed.an') : ZEN.on ? trRaw('Zen-Modus beenden') : trRaw('Zen-Modus: nur das Brett');
  ZEN.bild ||= b.innerHTML;
  if (ZEN.mond !== mond) b.innerHTML = mond ? icon('moon') : ZEN.bild;
  ZEN.mond = mond;
  b.title = text;
  b.setAttribute('aria-label', text);
  b.setAttribute('aria-pressed', String(ZEN.on));
}
// Beide Brettansichten haben denselben Platz für den Fokusknopf.
function syncTopAction() {
  const board =
    (!$('grid').classList.contains('hide') && !document.body.classList.contains('spsel')) ||
    !$('zen').classList.contains('hide');
  const focus = board && zenAllowed();
  $('zentop').classList.toggle('hide', !focus);
  if ($('zmenub')) {
    $('zmenub').setAttribute('aria-haspopup', 'true');
    $('zmenub').title = trRaw('Einstellungen');
    $('zmenub').setAttribute('aria-label', $('zmenub').title);
  }
  $('zmenu').classList.add('hide');
  zenLabel();
  // Die eigenständige Version hat zusätzliche Werkzeuge im Brettmenü.
  if (!window.__NC) {
    const more = $('zmore');
    if (more) {
      more.classList.toggle('hide', !board);
      if (board) $('bdTitle')?.after(more);
    }
  }
}
function setZenAllowed(on) {
  ls.set('ot-zen', on ? '1' : '0');
  $('zzenon').checked = on;
  if (!on) zenOff();
  syncTopAction();
  edOben();
}
$('zentop').onclick = e => {
  e.stopPropagation();
  edBereit() ? edAuf() : zenToggle();
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && ZEN.on) zenOff();
});
$('zzenon').checked = zenAllowed();
$('zzenon').onchange = e => setZenAllowed(e.target.checked);
