/* ---------- Brett ---------- */
const sqn = (f, r) => 'abcdefgh'[f] + (r + 1);
/* Zugleiste unter jedem Brett: frühere Stellungen ansehen, ohne die Partie zu ändern */
const VW = { k: null, n: 0, src: null, fens: null, ucis: null, sans: null };
function vwOwn() {
  return (
    mode === 'discuss' ||
    mode === 'gm' ||
    mode === 'study' ||
    mode == 'learn' ||
    mode == 'game' ||
    (mode == 'prep' && PR.mode == 'explore' && !PR.drill) ||
    (mode == 'tactic' && TC.vh && (TC.state == 'solved' || TC.state == 'show'))
  );
}
// Naschspiele blättern nicht: Kuchen und Bärchen stehen in keiner FEN.
function vwG() {
  if (vwOwn() || (mode === 'mini' && MGS.g?.na)) return null;
  if (mode == 'play') return game;
  if (mode == 'drill') return 'line';
  if (EXTM.includes(mode)) return extG();
  return null;
}
function vwLen(g) {
  return g == 'line' ? ply : g ? g.history().length : 0;
}
function vwOk() {
  if (VW.k == null) return false;
  const g = vwG();
  if (!g || g !== VW.src || vwLen(g) != VW.n) {
    VW.k = null;
    return false;
  }
  return true;
}
function vwBuild(g) {
  const n = vwLen(g);
  VW.src = g;
  VW.n = n;
  if (g == 'line') {
    VW.fens = line.fen.slice(0, n + 1).map(f => f.split(' ')[0]);
    VW.ucis = line.uci.slice(0, n);
    VW.sans = line.san.slice(0, n);
    return;
  }
  const c = new Chess();
  try {
    c.load_pgn(g.pgn());
  } catch (e) {
    stErr(e);
  }
  const hv = g.history({ verbose: true });
  VW.ucis = hv.map(m => m.from + m.to + (m.promotion || ''));
  VW.sans = hv.map(m => m.san);
  const f = [g.fen().split(' ')[0]];
  for (let i = 0; i < n; i++) {
    c.undo();
    f.unshift(c.fen().split(' ')[0]);
  }
  VW.fens = f;
  VW.start = c.fen();
}
// Neue Stellung oder neue Aufgabe: Auswahl, Tipp und Fehlerfeld gehören zur alten und müssen gemeinsam weg.
// Wer nur eine Figur abwählt, setzt allein sel zurück. Dann bleibt der Tipp stehen.
function boardClear() {
  sel = hintSq = errSq = null;
}
function vwSet(k) {
  const g = vwG();
  if (!g) return;
  const n = vwLen(g);
  k = Math.max(0, Math.min(n, k));
  if (k >= n) {
    VW.k = null;
    boardClear();
    draw();
    return;
  }
  vwBuild(g);
  VW.k = k;
  boardClear();
  draw();
}
function vwCur() {
  const g = vwG();
  return vwOk() ? VW.k : vwLen(g);
}
function navGo(d) {
  if (mode === 'gm') {
    if (GMR.vr) return aiVarGo(d);
    if (GMR.state !== 'run' && GMR.state !== 'think') gmGo(d === 'f' ? 0 : d === 'l' ? GMR.max : GMR.i + d);
    return;
  }
  if (mode === 'discuss') return rnGo(d === 'f' ? 0 : d === 'l' ? RN.labels.length - 1 : RN.i + d);
  if (mode == 'learn') {
    const max = olLimit();
    ply = d == 'f' ? 0 : d == 'l' ? max : Math.max(0, Math.min(max, ply + d));
    draw();
    return;
  }
  if (mode == 'game') {
    gnav(i => (d == 'f' ? 0 : d == 'l' ? GV.san.length : i + d));
    return;
  }
  if (mode == 'prep' && PR.mode == 'explore' && !PR.drill) {
    if (d == 'f') {
      while (PR.g.history().length) {
        const m = PR.g.undo();
        PR.redo.push(m);
      }
    } else if (d == 'l') {
      while (PR.redo.length) PR.g.move(PR.redo.pop());
    } else prepNav(d);
    boardClear();
    draw();
    return;
  }
  if (mode == 'tactic' && vwOwn()) {
    tacStop();
    tacView(d == 'f' ? 0 : d == 'l' ? tacZuege().length : TC.vi + d);
    return;
  }
  const g = vwG();
  if (!g) return;
  const n = vwLen(g),
    cur = vwCur();
  vwSet(d == 'f' ? 0 : d == 'l' ? n : cur + d);
}
function navUi() {
  const nv = $('nav');
  if (!nv) return;
  if (mode === 'discuss' || mode === 'gm') {
    const shown = mode === 'gm' ? GMR : RN,
      end = mode === 'gm' ? GMR.max : RN.labels.length - 1;
    nv.classList.remove('hide');
    $('vlbl').classList.remove('hide', 'view');
    if (mode === 'gm' && GMR.vr) {
      const v = GMR.study.vars[GMR.vr.k];
      $('vlbl').textContent = aiVarLabel(GMR);
      $('bf').disabled = $('bp').disabled = false;
      $('bn').disabled = $('bl').disabled = GMR.vr.n === v.uci.length;
      navSpur(GMR.vr.n, v.uci.length);
      return;
    }
    $('vlbl').textContent = shown.labels[shown.i];
    $('bf').disabled = $('bp').disabled = !shown.i;
    $('bn').disabled = $('bl').disabled = shown.i === end;
    navSpur(shown.i, end);
    return;
  }
  let k, n, san, q;
  if (mode == 'learn') {
    k = ply;
    n = olLimit();
    san = line.san;
  } else if (mode == 'game') {
    k = GV.i;
    n = GV.san.length;
    san = GV.san;
    if (k && GV.cls.length) q = zgArt(k - 1);
  } else if (mode == 'prep' && vwOwn()) {
    const h = PR.g.history();
    k = h.length;
    n = k + PR.redo.length;
    san = h.concat(
      PR.redo
        .slice()
        .reverse()
        .map(m => m.san),
    );
  } else if (mode == 'tactic' && vwOwn()) {
    // Beim Gegenzug-Probieren zählt die Leiste die selbst gespielten Züge mit.
    san = TC.probe ? [TC.vh[0].san, ...TC.probe.g.history()] : tacZuege().map(m => m.san);
    if (!TC.probe) q = tacZuege()[TC.vi - 1]?.q;
    n = san.length;
    k = TC.probe ? n : TC.vi;
  } else {
    // Lernstellungen und Naschspiele haben keine Züge zum Blättern. Die Leiste steht trotzdem da, damit jedes Brett gleich aussieht.
    const g = vwG();
    n = vwLen(g);
    k = g ? vwCur() : 0;
    san = !g ? [] : vwOk() ? VW.sans : g == 'line' ? line.san.slice(0, n) : g.history();
  }
  const ok = vwOk(),
    gg = vwG(),
    st =
      mode == 'game' || mode == 'learn'
        ? null
        : mode == 'tactic' && vwOwn()
          ? TC.p && TC.p.fen
          : gg && gg != 'line' && gg.header
            ? gg.header().FEN || null
            : null;
  let lbl = 'Start';
  if (k > 0) {
    const f = (st || '').split(' '),
      bl = f[1] == 'b',
      n0 = +f[5] || 1,
      mi = k - 1,
      num = n0 + Math.floor((mi + (bl ? 1 : 0)) / 2),
      w = bl ? mi % 2 == 1 : mi % 2 == 0;
    lbl = `${num}${w ? '.' : '…'} ${de(san[mi] || '')}`;
  }
  $('vlbl').innerHTML = `<span${zgStil(q)}>${esc(lbl)}${zgHtml(q)}</span>` + (ok ? ' <small>· ansehen</small>' : '');
  $('vlbl').classList.toggle('view', ok);
  $('bf').disabled = $('bp').disabled = !k;
  $('bn').disabled = $('bl').disabled = k >= n;
  // Naschspiele zeichnen ihr eigenes Brett, dort gibt es keine Seite zum Drehen.
  $('bflip').disabled = mode === 'mini' && !!MGS.g?.na;
  navSpur(k, n);
  nv.classList.toggle('hide', mode === 'idle');
}
function navSpur(k, n) {
  $('ntrack').innerHTML =
    `<i class="zline"></i><span class="zcur" data-ui="left" style="--ui-left:${n ? (k / n) * 100 : 0}%"></span>`;
  $('ntrack').dataset.n = n;
}
// Tipp auf den Regler: zu diesem Zug springen, in jedem Modus auf seinem eigenen Weg.
function navZu(i) {
  if (mode === 'learn') {
    ply = i;
    return draw();
  }
  if (mode === 'game') return gnav(() => i);
  if (mode === 'discuss') return rnGo(i);
  if (mode === 'gm') {
    if (!GMR.vr && GMR.state !== 'run' && GMR.state !== 'think') gmGo(i);
    return;
  }
  if (mode === 'tactic' && vwOwn()) {
    tacStop();
    return tacView(i);
  }
  if (mode === 'prep' && vwOwn()) {
    navGo('f');
    for (let j = 0; j < i; j++) navGo(1);
    return;
  }
  vwSet(i);
}
function curFen() {
  if (vwOk()) return VW.fens[VW.k];
  if (EXTM.includes(mode)) return extG().fen().split(' ')[0];
  if (mode == 'game') return gCur().split(' ')[0];
  return mode == 'play' && game ? game.fen().split(' ')[0] : line.fen[ply];
}
function lastMove() {
  if (vwOk()) return VW.k > 0 ? VW.ucis[VW.k - 1].slice(0, 4) : null;
  if (EXTM.includes(mode)) {
    const h = extG().history({ verbose: true });
    return h.length ? h[h.length - 1].from + h[h.length - 1].to : null;
  }
  if (mode == 'game') {
    if (GV.sub == 'drill') {
      const d = GV.drill;
      return d && d.solved && d.u ? d.u : null;
    }
    return GV.i > 0 ? GV.uci[GV.i - 1] : null;
  }
  if (mode == 'play' && game) {
    const h = game.history({ verbose: true });
    return h.length ? h[h.length - 1].from + h[h.length - 1].to : null;
  }
  return ply > 0 ? line.uci[ply - 1] : null;
}

/* ---------- Brett: chessground (die Brett-Bibliothek von Lichess) ---------- */
function cgFull(fen, turn) {
  fen = String(fen || '');
  return fen.includes(' ') ? fen : fen + ' ' + (turn || 'w') + ' - - 0 1';
}
const CGI = { k: null, v: null };
function cgInfo(fen) {
  if (CGI.k === fen) return CGI.v;
  CGI.k = fen;
  return (CGI.v = cgInfo0(fen));
}
function cgInfo0(fen) {
  const d = new Map();
  let check = false;
  try {
    const g = new Chess(fen);
    check = g.in_check();
    g.moves({ verbose: true }).forEach(m => {
      if (!d.has(m.from)) d.set(m.from, []);
      d.get(m.from).push(m.to, ...(m.frc ? m.frc.slice(0, 1) : []));
    });
  } catch (e) {
    stErr(e);
  }
  return { d, check };
}
/* Nach einem Zug auf dem Brett: Hat der Handler das Brett nicht sofort neu gezeichnet (z. B. weil er erst
   asynchron auswertet), kurz warten statt den alten Stand zurückzusetzen – sonst springt die Figur zurück und wieder vor. */
function cgRun(el, k, drop) {
  el.__cgQ = (el.__cgQ || 0) + 1;
  setTimeout(() => {
    el.__cgQ--;
    const f = el.__cgTap,
      f0 = el.__cgFen;
    if (f)
      try {
        f(k);
      } catch (e) {
        stErr(e, 'Brett');
      }
    if (drop && el.__cgFen === f0) {
      el.__cgQ++;
      setTimeout(() => {
        el.__cgQ--;
        cgSync(el);
      }, 450);
    } else cgSync(el);
  }, 0);
}
/* Loslassen nach dem Ziehen (Wunsch von René, 28.12.2026). Läuft vor Chessground.
   Kaum bewegt heißt angetippt: Wer am Rand der Figur ein paar Pixel verrutscht, zieht damit nicht ins Nachbarfeld.
   Abgebrochen heißt abgewählt: Legt man die Figur zurück oder lässt sie daneben los, zöge sie sonst beim nächsten Tipp aufs Brett. */
function cgWeit(el, e) {
  const r = el.__cg?.state.draggable.current,
    p = e.changedTouches?.[0] || e;
  if (r && !r.newPiece) r.weit = Math.max(r.weit || 0, Math.hypot(p.clientX - r.origPos[0], p.clientY - r.origPos[1]));
}
function cgLos(el, e) {
  cgWeit(el, e);
  const cg = el.__cg,
    r = cg?.state.draggable.current;
  if (!r || r.newPiece) return;
  const halt = el.__cgHalt === r.orig,
    p = e.changedTouches?.[0] || e,
    b = cg.state.dom.bounds();
  el.__cgHalt = null;
  if (r.weit < Math.min(12, b.width / 32)) {
    r.started = r.keyHasChanged = false;
    r.pos = r.origPos;
  }
  const tipp = !r.started || (!r.keyHasChanged && cg.getKeyAtDomPos([p.clientX, p.clientY]) === r.orig);
  if (tipp && !halt) return;
  setTimeout(() => {
    if (cg.state.pieces.has(r.orig) && el.__cgTap && el.__cgCfg?.selected === r.orig) cgRun(el, r.orig);
  }, 0);
}
function cgSync(el) {
  const cg = el.__cg;
  if (!cg || !el.__cgCfg) return;
  if (cg.state.draggable.current) {
    el.__cgPend = 1;
    return;
  }
  if (el.__cgPend || cg.getFen() !== el.__cgFen) {
    el.__cgPend = 0;
    cg.set(el.__cgCfg);
  }
}
/* Tastaturweg für jedes Brett: ein Tabstopp, Pfeile bewegen den Cursor (passend zur Drehung),
   Eingabe/Leertaste wirken wie ein Tipp aufs Feld (wählen, ziehen, Rochade, Umwandlung über den vorhandenen Dialog),
   Escape hebt die Auswahl auf. Feld, Figur und Zugrecht werden vorgelesen. */
function cgPieceTx(p) {
  if (!p) return stT(['leer', 'empty']);
  const c = p.color == 'white' ? stT(['weiß', 'white']) : stT(['schwarz', 'black']);
  const n = {
    king: ['König', 'King'],
    queen: ['Dame', 'Queen'],
    rook: ['Turm', 'Rook'],
    bishop: ['Läufer', 'Bishop'],
    knight: ['Springer', 'Knight'],
    pawn: ['Bauer', 'Pawn'],
  }[p.role];
  return stT(n) + ' (' + c + ')';
}
function cgSayKbd(el) {
  const k = el.__kbSq,
    cg = el.__cg;
  if (!k || !cg) return;
  const live = el.querySelector(':scope>.cgkbl');
  if (!live) return;
  const cfg = el.__cgCfg || {},
    sel = cfg.selected,
    to = cfg.turnColor == 'black' ? stT(['Schwarz am Zug', 'Black to move']) : stT(['Weiß am Zug', 'White to move']);
  live.textContent = `${k}, ${cgPieceTx(cg.state.pieces.get(k))}${sel ? ' · ' + stT(['gewählt: {s}', 'selected: {s}']).replace('{s}', sel) : ''} · ${to}`;
}
function cgKbdDraw(el) {
  let c = el.querySelector(':scope>.cgkbc');
  const k = el.__kbSq;
  if (!k || !el.__kbOn) {
    if (c) c.remove();
    return;
  }
  if (!c) {
    c = document.createElement('div');
    c.className = 'cgkbc';
    c.setAttribute('aria-hidden', 'true');
    el.appendChild(c);
  }
  const f = k.charCodeAt(0) - 97,
    r = +k[1] - 1,
    fl = el.__cgFlip,
    x = fl ? 7 - f : f,
    y = fl ? r : 7 - r;
  c.style.setProperty('--kx', x);
  c.style.setProperty('--ky', y);
}
function cgKbd(el) {
  if (el.__kbInit) return;
  el.__kbInit = 1;
  el.tabIndex = 0;
  el.setAttribute('role', 'application');
  el.setAttribute('aria-roledescription', stT(['Schachbrett', 'Chessboard']));
  el.setAttribute(
    'aria-label',
    stT([
      'Schachbrett. Pfeiltasten bewegen, Eingabe wählt und zieht, Escape hebt die Auswahl auf.',
      'Chessboard. Arrow keys move, Enter selects and moves, Escape clears the selection.',
    ]),
  );
  const live = document.createElement('div');
  live.className = 'cgkbl vh';
  live.setAttribute('aria-live', 'polite');
  el.appendChild(live);
  el.addEventListener('focus', () => {
    el.__kbOn = 1;
    // Solange niemand den Cursor bewegt hat, richtet er sich nach der Stellung, auch in einer neuen Partie.
    if (!el.__kbEigen) {
      const cfg = el.__cgCfg || {};
      el.__kbSq = cfg.selected || (cfg.lastMove && cfg.lastMove[1]) || (el.__cgFlip ? 'e7' : 'e2');
    }
    cgKbdDraw(el);
    cgSayKbd(el);
  });
  el.addEventListener('blur', () => {
    el.__kbOn = el.__kbTaste = 0;
    cgKbdDraw(el);
  });
  el.addEventListener('keydown', e => {
    if (e.target !== el) return;
    el.__kbTaste = 1;
    el.classList.remove('zhAus');
    const k = el.__kbSq || 'e2',
      fl = el.__cgFlip;
    const d = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (d) {
      e.preventDefault();
      e.stopPropagation();
      const s = fl ? -1 : 1,
        f = Math.max(0, Math.min(7, k.charCodeAt(0) - 97 + d[0] * s)),
        r = Math.max(1, Math.min(8, +k[1] + d[1] * s));
      el.__kbSq = String.fromCharCode(97 + f) + r;
      el.__kbEigen = 1;
      cgKbdDraw(el);
      cgSayKbd(el);
      return;
    }
    if (e.key == 'Enter' || e.key == ' ') {
      e.preventDefault();
      e.stopPropagation();
      const f = el.__cgTap;
      if (f)
        try {
          f(k);
        } catch (x) {
          stErr(x, 'Brett');
        }
      setTimeout(() => {
        cgKbdDraw(el);
        cgSayKbd(el);
      }, 0);
      return;
    }
    if (e.key == 'Escape') {
      const sel = (el.__cgCfg || {}).selected;
      if (sel && el.__cgTap) {
        e.preventDefault();
        e.stopPropagation();
        try {
          el.__cgTap(sel);
        } catch (x) {
          stErr(x, 'Brett');
        }
        setTimeout(() => {
          cgKbdDraw(el);
          cgSayKbd(el);
        }, 0);
      }
    }
  });
}
function cgRender(el, o) {
  if (!el || typeof Chessground != 'function') return;
  let cg = el.__cg;
  if (!cg || !el.contains(cg.__w)) {
    el.innerHTML = '';
    el.classList.add('cgb');
    const w = document.createElement('div');
    w.className = 'cg-wrap';
    el.appendChild(w);
    cg = el.__cg = Chessground(w, {
      coordinates: true,
      animation: { enabled: !REDUCED, duration: 200 },
      highlight: { lastMove: true, check: true },
      draggable: { enabled: true, showGhost: true, distance: 4 },
      premovable: { enabled: false },
      drawable: { enabled: false, visible: false },
      addPieceZIndex: false,
      movable: {
        free: false,
        showDests: true,
        events: {
          after: (a, b) => {
            tonUser(el, a, b, cg.state.stats.dragged);
            if (el.__cgLast !== b) cgRun(el, b, true);
          },
        },
      },
      events: {
        select: k => {
          el.__cgLast = k;
          // Schon gewählt und noch angefasst: Ob abgewählt oder gezogen wird, entscheidet das Loslassen (cgLos).
          if (el.__cgCfg?.selected === k && cg.state.draggable.current?.orig === k) return (el.__cgHalt = k);
          cgRun(el, k);
        },
      },
    });
    cg.__w = w;
    try {
      cgKbd(el);
    } catch (e) {
      stErr(e, 'Brett-Tastatur');
    }
    const clr = () => {
      try {
        cg.state.dom.bounds.clear();
      } catch (e) {
        stErr(e);
      }
    };
    ['touchstart', 'mousedown', 'pointerdown'].forEach(t =>
      el.addEventListener(t, clr, { capture: true, passive: true }),
    );
    const fl = () =>
      setTimeout(() => {
        if (el.__cgPend && !el.__cgQ) cgSync(el);
      }, 60);
    ['pointerup', 'touchend', 'mouseup'].forEach(t => document.addEventListener(t, fl, true));
    ['touchend', 'mouseup'].forEach(t => document.addEventListener(t, e => cgLos(el, e), true));
    ['touchmove', 'mousemove'].forEach(t =>
      document.addEventListener(t, e => cgWeit(el, e), { capture: true, passive: true }),
    );
  }
  if (MEHR.da) blass(el);
  const full = cgFull(o.fen, o.turn),
    place = full.split(' ')[0],
    I = cgInfo(full),
    turn = full.split(' ')[1] == 'b' ? 'black' : 'white',
    prev = el.__cgFen;
  const hl = new Map();
  Object.entries(o.marks || {}).forEach(([k, v]) => {
    if (v) hl.set(k, v);
  });
  const last = o.last
    ? typeof o.last == 'string'
      ? [o.last.slice(0, 2), o.last.slice(2, 4)]
      : [o.last.from || o.last[0], o.last.to || o.last[1]]
    : undefined;
  const can = !!o.onTap && o.move !== false;
  const vorher = el.__cgB;
  el.__cgCfg = {
    fen: place,
    orientation: o.flip ? 'black' : 'white',
    turnColor: turn,
    check: I.check,
    lastMove: last,
    selected: o.sel || undefined,
    highlight: { custom: hl },
    movable: { color: can ? turn : undefined, dests: can ? o.dests || I.d : new Map() },
  };
  el.__cgTap = o.onTap || null;
  el.__cgB = parse(place);
  el.__cgFlip = !!o.flip;
  el.__cgFen = place;
  el.__cgLast = null;
  zhBrett(el, o);
  if (el.__kbOn)
    try {
      cgKbdDraw(el);
      if (last && prev && prev !== place) zugAnsage(el, vorher, last, I.check);
    } catch (e) {
      stErr(e);
    }
  const key = [
    full,
    o.flip ? 1 : 0,
    last ? last.join('') : '',
    o.sel || '',
    [...hl].join(),
    turn,
    can ? 1 : 0,
    o.dests ? [...o.dests].map(([k, v]) => k + v.join('')).join() : '',
  ].join('|');
  if (cg.state.draggable.current) el.__cgPend = 1;
  else if (key !== el.__cgKey || el.__cgPend || cg.getFen() !== place) {
    el.__cgPend = 0;
    cg.set(el.__cgCfg);
  }
  el.__cgKey = key;
  let bl = el.querySelector(':scope>.cgbadges');
  const bd = o.badges || {};
  if (Object.keys(bd).length) {
    if (!bl) {
      bl = document.createElement('div');
      bl.className = 'cgbadges';
      el.appendChild(bl);
    }
    bl.innerHTML = Object.entries(bd)
      .map(([k, h]) => {
        const f = k.charCodeAt(0) - 97,
          r = +k[1] - 1,
          x = o.flip ? 7 - f : f,
          y = o.flip ? r : 7 - r;
        return `<span data-ui="left top" style="--ui-left:${x * 12.5}%;--ui-top:${y * 12.5}%">${h}</span>`;
      })
      .join('');
  } else if (bl) bl.innerHTML = '';
  el.querySelectorAll(':scope>.cgfx>.stay').forEach(d => {
    if (last?.[1] !== d.dataset.sq) d.remove();
  });
  if (prev !== place && el.__fxCb)
    try {
      el.__fxCb();
    } catch (e) {
      stErr(e);
    }
}
/* Bestätigung auf dem Brett: Feld leuchtet grün mit Häkchen.
   kind: 'done' gelöst, das Häkchen bleibt bis zur nächsten Stellung · 'star' allein gelöst, dazu Sterne · 'no' falscher Zug */
function boardOk(el, sq, kind) {
  try {
    if (!el || !/^[a-h][1-8]$/.test(sq || '')) return;
    let fx = el.querySelector(':scope>.cgfx');
    if (!fx) {
      fx = document.createElement('div');
      fx.className = 'cgfx';
      el.appendChild(fx);
    }
    const f = sq.charCodeAt(0) - 97,
      r = +sq[1] - 1,
      fl = !!el.__cgFlip,
      x = fl ? 7 - f : f,
      y = fl ? r : 7 - r,
      d = document.createElement('span');
    d.className = kind === 'no' ? 'cgok no' : kind ? 'cgok stay' : 'cgok';
    d.dataset.sq = sq;
    d.style.left = x * 12.5 + '%';
    d.style.top = y * 12.5 + '%';
    d.innerHTML = '<i>' + icon(kind === 'no' ? 'x' : 'check') + '</i>';
    fx.querySelectorAll('.cgok').forEach(e => e.remove());
    fx.appendChild(d);
    if (d.className !== 'cgok stay') setTimeout(() => d.remove(), kind === 'no' ? 1600 : 1000);
    const show = el.__tonCap && fxLevel() === 'voll' ? 750 : TON_GLEIT;
    ton(kind === 'no' ? 'falsch' : kind === 'star' ? 'stern' : 'richtig', { after: kind === 'no' ? TON_GLEIT : show });
    if (kind === 'star' && fxLevel() === 'voll') {
      const L = fxLayer(el),
        R = L && fxRect(L.b, L.l, sq);
      if (R) setTimeout(() => fxStars(L.l, R.x + R.w / 2, R.y + R.w / 2, 9, R.w * 1.7), show);
    }
  } catch (e) {
    stErr(e);
  }
}
// Falscher Zug: rotes Feld mit Kreuz. Der Grund steht in der Sprechblase.
function boardNo(el, sq) {
  setTimeout(() => boardOk(el, sq, 'no'), 30);
}
// Kurz warten, bis der Zug auf dem Brett steht.
const boardYes = (el, sq, kind) => setTimeout(() => boardOk(el, sq, kind), 30);
// Eröffnungsdaten speichern nur die Figuren. Rochaderechte aus der Zugfolge ermitteln.
const linePositions = new WeakMap();
function lineFullFen(l, k) {
  const place = l.fen[k];
  if (place.includes(' ')) return place;
  let positions = linePositions.get(l);
  if (!positions) {
    const g = new Chess();
    if (l.fen[0].includes(' ')) g.load(l.fen[0]);
    positions = [g.fen()];
    for (const u of l.uci) {
      if (!mvUci(g, u)) break;
      positions.push(g.fen());
    }
    linePositions.set(l, positions);
  }
  return positions[k]?.split(' ')[0] === place ? positions[k] : cgFull(place, k % 2 ? 'b' : 'w');
}
function curFullFen() {
  try {
    if (mode === 'learn' || mode === 'drill') return lineFullFen(line, vwOk() ? VW.k : ply);
    if (vwOk()) return VW.fens[VW.k];
    if (EXTM.includes(mode)) return extG().fen();
    if (mode == 'game') return gCur();
    if (mode == 'play' && game) return game.fen();
  } catch (e) {
    stErr(e);
  }
  return cgFull(curFen(), ply % 2 ? 'b' : 'w');
}
function parse(f) {
  const B = {};
  f.split('/').forEach((row, ri) => {
    let c = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) c += +ch;
      else {
        B[sqn(c, 7 - ri)] = ch;
        c++;
      }
    }
  });
  return B;
}
/* Reise: „einmal mit Erklärung durchspielen“ zählt, sobald das Ende der Variante erreicht ist */
let hjLearnKey = null;
function hjLearnEnd() {
  try {
    if (olActive()) {
      olLearnEnd();
      return;
    }
    if (mode != 'learn' || !line || ply < line.san.length) return;
    const st = hjMis('line');
    if (!st || st.task.mode != 'learn') return;
    const k = st.k + '|' + line.name;
    if (hjLearnKey == k) return;
    hjLearnKey = k;
    hjCount('line', { help: true });
  } catch (e) {
    stErr(e);
  }
}
// Eine Figur und ihre legalen Ziele zeigen, ohne die Brettauswahl zu ändern.
function botLook(g, duration) {
  const board = $('board'),
    level = fxLevel();
  if (level === 'aus' || vwOk() || document.hidden || board.__cg?.state.draggable.current) return;
  const moves = g.moves({ verbose: true });
  const sources = [...new Set(moves.map(m => m.from))];
  if (sources.length < 2) return;
  const from = sources[Math.floor(Math.random() * sources.length)];
  const piece = [...board.querySelectorAll('cg-board piece')].find(p => p.cgKey === from);
  if (!piece) return;
  if (SP.look) SP.look();
  const layer = document.createElement('div');
  layer.className = 'cgfx botLook';
  layer.setAttribute('aria-hidden', 'true');
  const touch = document.createElement('span');
  touch.className = 'botTouch';
  touch.setAttribute('aria-hidden', 'true');
  piece.append(touch);
  const squares = new Set(moves.filter(m => m.from === from).map(m => m.to));
  // Die Felder des Gegners sind dieselbe Hilfe wie die eigenen.
  for (const sq of zhStufe() ? [] : squares) {
    const el = document.createElement('span'),
      x = sq.charCodeAt(0) - 97,
      y = 8 - Number(sq[1]);
    el.className = g.get(sq) ? 'botReach occupied' : 'botReach';
    el.style.left = (board.__cgFlip ? 7 - x : x) * 12.5 + '%';
    el.style.top = (board.__cgFlip ? 7 - y : y) * 12.5 + '%';
    layer.append(el);
  }
  piece.closest('cg-container').append(layer);
  if (level === 'voll' && !REDUCED) piece.classList.add('botLift');
  const clear = () => {
    clearTimeout(timer);
    piece.classList.remove('botLift');
    touch.remove();
    layer.remove();
    if (SP.look === clear) SP.look = null;
  };
  const timer = setTimeout(clear, duration);
  SP.look = clear;
}
function draw() {
  if (SP.look) SP.look();
  olStatus();
  if (olActive()) olLearnEnd();
  else setTimeout(hjLearnEnd, 0);
  const B = parse(curFen()),
    last = lastMove();
  let targets = {};
  const mk = {};
  if (hintSq) mk[hintSq] = 'hint';
  if (errSq) mk[errSq] = 'err';
  const mini = mode == 'mini';
  if (mini) Object.assign(mk, mgMarks());
  cgRender($('board'), {
    fen: curFullFen(),
    flip,
    last,
    sel,
    marks: mk,
    dests: mini ? mgDests() : undefined,
    move: !strategyField() && (mode !== 'duo' || zzDarf()),
    onTap: n => tap(n, parse(curFen())),
  });
  animate(B);
  ['bp', 'bn'].forEach(
    id => ($(id).disabled = mode != 'learn' && mode != 'prep' && !(mode == 'game' && GV.sub == 'review' && GV.loaded)),
  );
  if (mode == 'prep') {
    $('bp').disabled = PR.mode != 'explore' || !PR.g.history().length;
    $('bn').disabled = PR.mode != 'explore' || !PR.redo.length;
  }
  const n = olLimit();
  if (mode == 'game')
    $('stat').textContent = GV.loaded ? (GV.sub == 'review' ? `Halbzug ${GV.i} von ${GV.san.length}` : '') : '';
  else if (mode == 'learn' || EXTM.includes(mode)) $('stat').textContent = '';
  else if (olActive()) $('stat').textContent = '';
  else if (mode == 'drill') $('stat').textContent = `Fortschritt ${ply}/${n} · Fehler: ${errs}`;
  else if (game)
    $('stat').textContent =
      `Zug ${Math.ceil(game.history().length / 2) || 0} · ${book ? 'in der Hauptvariante' : 'freies Spiel'}`;
  $('undo').disabled =
    thinking || !game || game.history().length == 0 || PG.over || (coachOn() && (CO.busy || CO.wait));
  $('newgame').disabled = thinking;
  {
    const sp = view == 'spiel',
      over = !!(game && (game.game_over() || PG.over));
    $('playrow').classList.toggle('p4', sp);
    [
      ['undo', !over],
      ['pdraw', sp && !over],
      ['presign', sp && !over],
      ['newgame', !sp || over],
      ['playchat', sp && over],
      ['playan', !sp || over],
    ].forEach(([id, on]) => $(id).classList.toggle('hide', !on));
    $('pdraw').disabled = $('presign').disabled = thinking || !game || game.history().length < 2;
    if (sp) $('colrow').classList.add('hide');
    document.querySelectorAll('.tch').forEach(x => x.classList.add('hide'));
  }
  try {
    coUi();
  } catch (e) {
    stErr(e);
  }
  if (mode == 'play' && game && (PG.over || game.game_over())) $('cohint').classList.add('hide');
  botToolbar();
  try {
    navUi();
  } catch (e) {
    stErr(e);
  }
  try {
    zenDone();
  } catch (e) {
    stErr(e);
  }
  try {
    ckSync();
  } catch (e) {
    stErr(e);
  }
  renderMoves();
  chap();
  pop();
  overlay();
}
function renderMoves() {
  /* Zugliste steckt im Lernkapitel */
}

/* ---------- Lernkapitel ---------- */
function bookPly() {
  if (mode == 'play' && game) return book ? game.history().length : -1;
  return ply;
}
function chap() {
  const c = line.ch,
    el = $('chap');
  if (!c) {
    el.innerHTML = '';
    return;
  }
  const bp = bookPly();
  el.innerHTML =
    `<p>${c.intro}</p>` +
    c.m
      .slice(0, olLimit())
      .map((x, i) => {
        const hid = (mode == 'drill' && i >= ply) || (mode == 'play' && (bp < 0 ? false : i >= bp));
        return `<div class="st ${i + 1 == bp ? 'cur' : ''} ${hid ? 'hid' : ''}" data-p="${i + 1}"><div class="mvx"><b>${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${de(line.san[i])}</b><small>${i % 2 ? 'Schwarz' : 'Weiß'}</small></div><div class="tx">${x}</div></div>`;
      })
      .join('') +
    `<p data-ui="memory-title">Merksätze</p><ul class="merk">${c.merk.map(x => `<li>${x}</li>`).join('')}</ul>`;
  el.querySelectorAll('.st').forEach(
    s =>
      (s.onclick = () => {
        if (mode != 'learn') return;
        ply = Math.min(olLimit(), +s.dataset.p);
        draw();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
  );
}

/* ---------- Zug-Animation ---------- */
let prevKey = null;
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function moveNow() {
  if (mode == 'game') {
    if (GV.sub == 'drill') {
      const d = GV.drill;
      return { key: 'gd' + GV.id + (d ? d.n : ''), n: d && d.solved ? 1 : 0, u: d && d.u ? d.u : null };
    }
    return { key: 'g' + GV.id, n: GV.i, u: null };
  }
  if (mode == 'play' && game) {
    const h = game.history({ verbose: true });
    return { key: 'p' + mode + line.name, n: h.length, u: h.length ? h[h.length - 1].from + h[h.length - 1].to : null };
  }
  if (EXTM.includes(mode)) {
    const g = extG();
    if (g) {
      const seq = g.history({ verbose: true }).map(m => m.from + m.to);
      return {
        key:
          'x' +
          mode +
          (mode == 'tactic'
            ? TC.p
              ? TC.p.fen
              : ''
            : mode == 'endg'
              ? EG.i
              : mode == 'match'
                ? MT.id
                : mode === 'lichess'
                  ? LG.id
                  : mode === 'duo'
                    ? ZZ.id
                    : PR.mode),
        n: seq.length,
        u: seq[seq.length - 1] || null,
        seq,
      };
    }
  }
  return { key: mode + line.name, n: ply, u: null };
}
function animate(B) {
  const cur = moveNow(),
    pv = prevKey;
  prevKey = cur;
  if (REDUCED || !pv || pv.key != cur.key) return;
  let from, to;
  if (cur.n == pv.n + 1) {
    const u = cur.u || SEQ()[cur.n - 1];
    from = u.slice(0, 2);
    to = u.slice(2, 4);
  } else if (cur.n == pv.n - 1 && mode != 'play') {
    const u = (pv.seq || SEQ())[cur.n];
    if (!u) return;
    from = u.slice(2, 4);
    to = u.slice(0, 2);
  } else return;
  const list = [[from, to]],
    pc = B[to];
  if (pc && pc.toLowerCase() == 'k' && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) == 2) {
    const rk = to[1],
      fwd = to.charCodeAt(0) > from.charCodeAt(0);
    const kingside = to[0] == 'g' || from[0] == 'g';
    list.push(
      kingside
        ? fwd
          ? ['h' + rk, 'f' + rk]
          : ['f' + rk, 'h' + rk]
        : fwd
          ? ['d' + rk, 'a' + rk]
          : ['a' + rk, 'd' + rk],
    );
  }
  const size = $('board').clientWidth / 8,
    col = s => {
      const f = s.charCodeAt(0) - 97;
      return flip ? 7 - f : f;
    },
    row = s => {
      const r = +s[1] - 1;
      return flip ? r : 7 - r;
    };
  list.forEach(([f, t]) => {
    const sq = $('board').querySelector(`.sq[data-s="${t}"]`),
      p = sq && sq.querySelector('.pc');
    if (!p) return;
    sq.style.overflow = 'visible';
    sq.style.zIndex = 5;
    p.style.transition = 'none';
    p.style.transform = `translate(${(col(f) - col(t)) * size}px,${(row(f) - row(t)) * size}px)`;
    void p.offsetWidth;
    p.style.transition = `transform ${EXTM.includes(mode) ? 0.45 : 0.28}s cubic-bezier(.25,.8,.25,1)`;
    p.style.transform = 'translate(0,0)';
    p.addEventListener(
      'transitionend',
      () => {
        sq.style.overflow = '';
        sq.style.zIndex = '';
      },
      { once: true },
    );
  });
}

/* ---------- Pfeile auf dem Brett ---------- */
let arrowsOn = ls.get('ot-arrows', '1') != '0';
const COL = { a: ART.error, p: ART.success, l: ART.muted, x: ART.error, b: ART.success };
/* Pfeilfarben aus dem Designsystem (Brett-Grundwerte), Rückfall auf die festen Werte */
const COLV = { a: '--b-bad', p: '--b-good', l: '--b-plan', x: '--b-bad', b: '--b-good' };
const colOf = k => `var(${COLV[k]},${COL[k]})`;
function xy(s) {
  const f = s.charCodeAt(0) - 97,
    r = +s[1] - 1;
  return [(flip ? 7 - f : f) + 0.5, (flip ? r : 7 - r) + 0.5];
}
function overlay() {
  let sv = $('ov'),
    gm = mode == 'game',
    i = !gm && !EXTM.includes(mode) && line.ann && !(mode == 'play' && !book) ? bookPly() - 1 : -1,
    items = EXTM.includes(mode)
      ? extArrows()
      : gm
        ? arrowsOn
          ? gOverlayItems()
          : []
        : (arrowsOn && i >= 0 && line.ann[i]) || [];
  if (olActive() && ((OTRAIN.stage === 'recall' && !OTRAIN.done) || OTRAIN.frei)) items = [];
  if (mode == 'play' && view == 'spiel') {
    try {
      items = coachOn() ? CO.arrows : [];
    } catch (e) {
      items = [];
    }
  }
  $('legend').classList.toggle(
    'hide',
    gm || EXTM.includes(mode) || !items.length || (mode == 'play' && view == 'spiel'),
  );
  $('glegend').classList.toggle('hide', !gm || !items.length);
  if (!items.length) {
    sv.innerHTML = '';
    return;
  }
  let h =
    '<defs>' +
    Object.entries(COL)
      .map(
        ([k, c]) =>
          `<marker id="m${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${colOf(k)}"/></marker>`,
      )
      .join('') +
    '</defs>';
  items.forEach(([k, v, w]) => {
    if (k == 'k') {
      const [x, y] = xy(v);
      h += `<circle cx="${x}" cy="${y}" r=".42" fill="none" stroke="var(--art-amber53)" stroke-width=".07" opacity=".9"/>`;
      return;
    }
    const [x1, y1] = xy(v.slice(0, 2)),
      [x2, y2] = xy(v.slice(2, 4)),
      dx = x2 - x1,
      dy = y2 - y1,
      L = Math.hypot(dx, dy),
      e = 0.3;
    const ex = x2 - (dx / L) * e,
      ey = y2 - (dy / L) * e;
    h += `<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${colOf(k)}" stroke-width="${w || 0.14}" stroke-linecap="round" opacity="${k == 'l' ? 0.7 : 0.85}" ${k == 'l' ? 'stroke-dasharray=".22 .16"' : k == 'x' || k == 'a' ? 'stroke-dasharray="0 .21"' : ''} marker-end="url(#m${k})"/>`;
  });
  sv.innerHTML = h;
}
function pfeileUm() {
  arrowsOn = !arrowsOn;
  ls.set('ot-arrows', arrowsOn ? '1' : '0');
  draw();
}

function renderAnalysisBoard(options) {
  cgRender($('zboard'), options);
}
