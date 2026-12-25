/* ================= Zugqualität, Stufen, Signaturzüge, Sterbe-Ebene, Drama-Leiste ================= */
const FXQ = {
  '??': [ART.red41, 1],
  '?': [ART.red52, 1],
  '?!': [ART.amber41, 1],
  '': [ART.grey52, 1],
  '!': [ART.lime25, 2],
  '!!': [ART.pine25, 3],
};
function fxFen() {
  try {
    if (view == 'spiel' && mode == 'play' && game) return game.fen();
    if (mode == 'prep' && PR && PR.g) return PR.g.fen();
  } catch (e) {
    stErr(e);
  }
  return null;
}
function fxBlitz() {
  try {
    const t = String(CK.tc || 'off');
    if (t == 'off') return false;
    return parseFloat(t) < 5;
  } catch (e) {
    return false;
  }
}
function fxHeur(d) {
  const gain = FX_V[d.captured] - FX_V[d.piece];
  try {
    if (mode == 'tactic' && TC.p && TC.p.fen) {
      const solver = TC.p.fen.split(' ')[1] == 'w' ? 'b' : 'w';
      if (d.color == solver) return TC.done && TC.state == 'solved' ? '!!' : '!';
      return '';
    }
  } catch (e) {
    stErr(e);
  }
  return gain >= 3 ? '!' : gain <= -3 ? '?' : '';
}
/* Stockfish bewertet den Schlag (nur im Spiel); sonst Faustregel. Höchstens ~0,8 s warten. */
async function fxClassify(d, before, after) {
  if (fxLevel() == 'aus') return '';
  if (!(view == 'spiel' && mode == 'play') || !before || !after || typeof evalPos != 'function') return fxHeur(d);
  const u = d.from + d.to;
  const job = (async () => {
    const a = await evalPos(before, 150),
      b = await evalPos(after, 150);
    const W = e => (d.color == 'w' ? WC(e) : -WC(e));
    const drop = W(a) - W(b),
      best = a.best && a.best.slice(0, 4) == u;
    const g = new Chess(after);
    if (g.in_checkmate()) return '!!';
    if (drop >= 0.3) return '??';
    if (drop >= 0.2) return '?';
    if (drop >= 0.1) return '?!';
    const sac = FX_V[d.piece] > FX_V[d.captured] && g.moves({ verbose: true }).some(m => m.to == d.to);
    if (best && sac && drop < 0.05) return '!!';
    if (best && (FX_V[d.captured] - FX_V[d.piece] >= 2 || W(b) - W(a) > 0.15)) return '!';
    return '';
  })();
  return await Promise.race([job.catch(() => fxHeur(d)), new Promise(r => setTimeout(() => r(fxHeur(d)), 800))]);
}
function fxFinish(b) {
  const l = (b.parentElement || b).querySelector(':scope>.fxl');
  if (!l) return;
  l.querySelectorAll('.fxp,.fxbad,.fxdr').forEach(e => {
    try {
      e.getAnimations().forEach(a => a.finish());
    } catch (x) {}
    e.remove();
  });
}
function fxBoardRect(b, l) {
  const r = b.getBoundingClientRect(),
    o = l.getBoundingClientRect();
  return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
}
function fxBadge(l, cx, cy, w, s, pulse) {
  if (!s) return;
  const c = FXQ[s][0],
    e = fxEl(l, { left: cx + w * 0.22 + 'px', top: cy - w * 0.85 + 'px', background: c }, 'fxbad');
  e.textContent = s;
  fxA(e, [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: 0.6 }, { transform: 'scale(1)' }], {
    duration: 400,
  });
  if (pulse)
    setTimeout(() => {
      try {
        e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], {
          duration: 450,
          iterations: 2,
        });
      } catch (x) {}
    }, 450);
  setTimeout(() => {
    try {
      fxA(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, rm: 1 });
    } catch (x) {}
  }, 2200);
}
function fxParts(l, cx, cy, n, css, dist, dur) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + Math.random() * 0.5,
      d = dist * (0.6 + Math.random() * 0.6),
      e = fxEl(l, Object.assign({ left: cx + 'px', top: cy + 'px' }, css));
    fxA(
      e,
      [
        { transform: 'translate(-50%,-50%)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) rotate(${300 + Math.random() * 300}deg)`,
          opacity: 0,
        },
      ],
      { duration: dur || 700, easing: 'cubic-bezier(.2,.7,.3,1)', rm: 1 },
    );
  }
}
const FX_STAR = 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)';
/* Sterbe-Ebene: Treffer, Risse, Farbe weicht, Kippen, Seele steigt auf */
function fxDie(l, vic, cx, cy, w, mine, tier, val) {
  const f = (mine ? 1.4 : 1) * (tier == 1 ? 0.7 : 1);
  const fl = fxEl(l, {
    left: cx - w * 0.45 + 'px',
    top: cy - w * 0.45 + 'px',
    width: w * 0.9 + 'px',
    height: w * 0.9 + 'px',
    borderRadius: '50%',
    background: ART.white,
  });
  fxA(
    fl,
    [
      { opacity: 0.9, transform: 'scale(.6)' },
      { opacity: 0, transform: 'scale(1.3)' },
    ],
    { duration: 240, rm: 1 },
  );
  const n = Math.max(1, Math.min(4, Math.round(val / 3 + tier)));
  const cr = fxEl(l, { left: cx - w * 0.5 + 'px', top: cy - w * 0.5 + 'px', width: w + 'px', height: w + 'px' });
  cr.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 40 40"><g stroke="var(--art-grey17)" stroke-width="1.6" fill="none" stroke-linecap="round">${[
    'M20 4 L17 14 L22 20 L18 30',
    'M20 20 L30 16 L35 22',
    'M22 20 L12 26 L8 34',
    'M17 14 L8 10',
  ]
    .slice(0, n)
    .map(d => `<path d="${d}"/>`)
    .join('')}</g></svg>`;
  fxA(cr, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], {
    duration: 800 * f,
    rm: 1,
  });
  const pc = vic.querySelector('.pc');
  if (pc) {
    pc.style.transition = 'filter .35s';
    pc.style.filter = 'grayscale(1) brightness(1.3) opacity(.85)';
  }
  fxA(
    vic,
    [
      { transform: 'rotate(0)', opacity: 1 },
      { transform: 'rotate(-7deg)', offset: 0.3 },
      { transform: `rotate(78deg) translate(${w * 0.12}px,${w * 0.08}px)`, opacity: 0 },
    ],
    { duration: 620 * f, easing: 'cubic-bezier(.5,0,.8,.5)', delay: 120, rm: 1 },
  );
  const so = fxEl(l, {
    left: cx - w * 0.2 + 'px',
    top: cy - w * 0.3 + 'px',
    width: w * 0.4 + 'px',
    height: w * 0.5 + 'px',
    borderRadius: '50% 50% 40% 40%',
    background: 'rgba(230,241,251,.85)',
    border: '1px solid var(--art-sky72)',
  });
  fxA(
    so,
    [
      { transform: 'translateY(0) scale(.6)', opacity: 0 },
      { transform: `translateY(${-w * 0.25}px) scale(1)`, opacity: 0.85, offset: 0.3 },
      { transform: `translate(${w * 0.1}px,${-w * 1.1}px) scale(.9)`, opacity: 0 },
    ],
    { duration: 900 * f, delay: 250, rm: 1 },
  );
}
/* Signaturzüge: klein (Stufe 2) oder über das ganze Brett (Stufe 3) */
function fxSig(l, b, a, cx, cy, w, full) {
  const B = fxBoardRect(b, l);
  if (a == 'b') {
    const len = full ? B.w * 1.5 : w * 3;
    const ln = fxEl(l, {
      left: cx - len / 2 + 'px',
      top: cy - 2 + 'px',
      width: len + 'px',
      height: '4px',
      background: ART.white,
      borderRadius: '2px',
    });
    fxA(
      ln,
      [
        { transform: 'rotate(-45deg) scaleX(0)', opacity: 1 },
        { transform: 'rotate(-45deg) scaleX(1)', opacity: 1, offset: 0.35 },
        { transform: 'rotate(-45deg) scaleX(1)', opacity: 0 },
      ],
      { duration: full ? 900 : 500, rm: 1 },
    );
    if (full) {
      const k = cy - B.y + (cx - B.x);
      const mk = (cl, dx) => {
        const e = fxEl(l, {
          left: B.x + 'px',
          top: B.y + 'px',
          width: B.w + 'px',
          height: B.h + 'px',
          background: 'rgba(0,0,0,.16)',
          clipPath: cl,
        });
        fxA(
          e,
          [
            { transform: 'none', opacity: 0 },
            { transform: `translate(${dx}px,${dx}px)`, opacity: 1, offset: 0.45 },
            { transform: 'none', opacity: 0 },
          ],
          { duration: 900, delay: 180, rm: 1 },
        );
      };
      mk(`polygon(0 0,${Math.min(k, B.w * 2)}px 0,0 ${Math.min(k, B.h * 2)}px)`, -6);
      mk(`polygon(${Math.min(k, B.w * 2)}px 0,100% 0,100% 100%,0 100%,0 ${Math.min(k, B.h * 2)}px)`, 6);
    }
  }
  if (a == 'r') {
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].forEach(([dx, dy], i) => {
      const ang = Math.atan2(dy, dx) * 57.3,
        d = full ? B.w * 0.6 : w * 1.4;
      const ar = fxEl(l, {
        left: cx - w * 0.25 + 'px',
        top: cy - w * 0.11 + 'px',
        width: w * 0.5 + 'px',
        height: w * 0.22 + 'px',
        background: ART.amber41,
        clipPath: 'polygon(0 35%,65% 35%,65% 0,100% 50%,65% 100%,65% 65%,0 65%)',
      });
      fxA(
        ar,
        [
          { transform: `rotate(${ang}deg) translateX(0)`, opacity: 1 },
          { transform: `rotate(${ang}deg) translateX(${d}px)`, opacity: 0 },
        ],
        { duration: full ? 600 : 400, delay: i * 60, easing: 'ease-in', rm: 1 },
      );
    });
    if (full) {
      const pole = fxEl(l, {
          left: cx + w * 0.1 + 'px',
          top: cy - w * 0.95 + 'px',
          width: '2px',
          height: w * 0.95 + 'px',
          background: ART.grey26b,
          transformOrigin: '50% 100%',
        }),
        fl = fxEl(l, {
          left: cx + w * 0.1 + 2 + 'px',
          top: cy - w * 0.95 + 'px',
          width: w * 0.5 + 'px',
          height: w * 0.32 + 'px',
          background: ART.red41,
          transformOrigin: '0 50%',
        });
      fxA(
        pole,
        [
          { transform: 'scaleY(0)' },
          { transform: 'scaleY(1)', offset: 0.2 },
          { transform: 'scaleY(1)', offset: 0.85 },
          { transform: 'scaleY(1)', opacity: 0 },
        ],
        { duration: 1500, delay: 500, rm: 1 },
      );
      fxA(
        fl,
        [
          { transform: 'scaleX(0)' },
          { transform: 'scaleX(1)', offset: 0.3 },
          { transform: 'scaleX(.8)', offset: 0.5 },
          { transform: 'scaleX(1)', offset: 0.85 },
          { opacity: 0 },
        ],
        { duration: 1400, delay: 650, rm: 1 },
      );
    }
  }
  if (a == 'n') {
    const steps = full
      ? [
          [0, 2],
          [0, 1],
          [1, 1],
          [1, 0],
          [0, 0],
        ]
      : [
          [0, 1],
          [0, 0],
        ];
    steps.forEach((p, i) => {
      const t = fxEl(l, {
        left: cx - w / 2 - p[0] * w + 'px',
        top: cy - w / 2 + p[1] * w + 'px',
        width: w + 'px',
        height: w + 'px',
        background: ART.amber55bb,
      });
      fxA(t, [{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0 }], { duration: 500, delay: i * 100, rm: 1 });
    });
    fxParts(
      l,
      cx,
      cy + w * 0.3,
      full ? 8 : 3,
      { width: '6px', height: '6px', borderRadius: '50%', background: ART.grey68 },
      w * (full ? 1.4 : 0.6),
      600,
    );
  }
  if (a == 'q') {
    for (let i = 0; i < 8; i++) {
      const h = full ? B.w * 0.7 : w * 1.4,
        r = fxEl(l, {
          left: cx - 1.5 + 'px',
          top: cy - h + 'px',
          width: '3px',
          height: h + 'px',
          background: ART.amber55bb,
          transformOrigin: '50% 100%',
        });
      fxA(
        r,
        [
          { opacity: 0, transform: `rotate(${i * 45}deg) scaleY(.1)` },
          { opacity: 0.9, transform: `rotate(${i * 45}deg) scaleY(1)`, offset: 0.4 },
          { opacity: 0, transform: `rotate(${i * 45}deg) scaleY(1)` },
        ],
        { duration: full ? 900 : 500, rm: 1 },
      );
    }
  }
  if (a == 'k') {
    const rg = fxEl(l, {
      left: cx - w * 0.55 + 'px',
      top: cy - w * 0.55 + 'px',
      width: w * 1.1 + 'px',
      height: w * 1.1 + 'px',
      borderRadius: '50%',
      border: '3px solid var(--art-amber41)',
    });
    fxA(
      rg,
      [
        { transform: 'scale(.4)', opacity: 1 },
        { transform: `scale(${full ? 8 : 2})`, opacity: 0 },
      ],
      { duration: full ? 900 : 500, rm: 1 },
    );
    if (full) {
      const me = b.querySelectorAll(`piece.${fxBoardSide(b) == 'w' ? 'white' : 'black'}`);
      me.forEach((p, i) => {
        try {
          p.animate([{ scale: '1' }, { scale: '1 .86', offset: 0.4 }, { scale: '1' }], {
            duration: 700,
            delay: 250 + i * 25,
          });
        } catch (x) {}
      });
    }
  }
  if (a == 'p') {
    if (full) {
      const row = Math.round((cy - B.y) / w - 0.5);
      for (let x = 0; x < 8; x++) {
        const gx = B.x + x * w;
        if (Math.abs(gx + w / 2 - cx) < w / 2) continue;
        const g = fxEl(l, { left: gx + 'px', top: B.y + row * w + 'px', width: w + 'px', height: w + 'px' });
        g.innerHTML = `<span class="pc w pp" data-ui="highlight"></span>`;
        fxA(
          g,
          [
            { transform: `translateY(${w * 0.5}px)`, opacity: 0 },
            { transform: 'translateY(0)', opacity: 1, offset: 0.4 },
            { transform: `translateY(${-w * 0.3}px)`, opacity: 0 },
          ],
          { duration: 900, delay: (Math.abs(gx - cx) / w) * 60, rm: 1 },
        );
      }
    } else {
      const p = fxEl(l, {
        left: cx - w * 0.4 + 'px',
        top: cy - w * 0.4 + 'px',
        width: w * 0.8 + 'px',
        height: w * 0.8 + 'px',
        borderRadius: '50%',
        border: '2px solid var(--art-grey80)',
      });
      fxA(
        p,
        [
          { transform: 'scale(.3)', opacity: 1 },
          { transform: 'scale(1.3)', opacity: 0 },
        ],
        { duration: 400, rm: 1 },
      );
    }
  }
}
function fxBoardSide(b) {
  try {
    if (view == 'spiel' && mode == 'play') return side;
  } catch (e) {
    stErr(e);
  }
  return 'w';
}
function fxFlash(l, b, col, op, dur) {
  const B = fxBoardRect(b, l);
  const e = fxEl(l, {
    left: B.x + 'px',
    top: B.y + 'px',
    width: B.w + 'px',
    height: B.h + 'px',
    background: col,
    borderRadius: '6px',
  });
  fxA(e, [{ opacity: 0 }, { opacity: op }, { opacity: 0 }], { duration: dur, rm: 1 });
}
/* Hauptablauf eines Schlags */
function fxCap(r, by, bd, q) {
  if (!r || !r.captured) return;
  const lv = fxLevel();
  if (lv == 'aus') return;
  const inGame = view == 'spiel' && mode == 'play';
  const L = fxLayer(bd);
  if (!L) return;
  const { b, l } = L;
  const R = fxRect(b, l, r.to);
  if (!R) return;
  const w = R.w,
    cx = R.x + w / 2,
    cy = R.y + w / 2,
    col = r.color == 'w' ? 'b' : 'w';
  q = q || '';
  let tier = FXQ[q] ? FXQ[q][1] : 1;
  if (lv == 'dezent' || fxBlitz()) tier = 1;
  const mine = inGame && by == 'bot',
    val = FX_V[r.captured] || 1;
  const vic = fxGhost(l, R, col, r.captured);
  if (r.konter) fxFlash(l, b, ART.red59b, 0.38, 560);
  else if (mine && lv == 'voll') fxFlash(l, b, ART.red59b, 0.16, 480);
  if (q == '??') fxFlash(l, b, ART.grey36, 0.28, 800);
  fxDie(l, vic, cx, cy, w, mine, tier, val);
  const th = inGame && !mine ? fxTheme() : '';
  tonCapture(r, tier, val, Math.round((R.x - fxBoardRect(b, l).x) / w), th === 'storm');
  const sc = th == 'ice' ? ART.sky83 : th == 'shadow' ? ART.grey17 : col == 'w' ? ART.amber94 : ART.grey10;
  if (tier >= 2) {
    fxSig(l, b, r.piece, cx, cy, w, tier == 3);
    fxParts(
      l,
      cx,
      cy,
      tier == 3 ? 10 : 7,
      { width: w * 0.28 + 'px', height: w * 0.28 + 'px', background: sc, clipPath: 'polygon(50% 0,100% 100%,0 70%)' },
      w * (tier == 3 ? 2 : 1.4),
    );
    fxParts(
      l,
      cx,
      cy,
      tier == 3 ? 9 : 5,
      { width: '13px', height: '13px', background: ART.amber55bb, clipPath: FX_STAR },
      w * (tier == 3 ? 1.8 : 1.2),
      1000,
    );
    if (th == 'storm') fxBolt(l, cx, cy, w);
    if (lv == 'voll') fxShake(b);
    if (inGame && !mine && val >= 5) fxMini('schreck');
  } else if (q == '?' && lv == 'voll') {
    try {
      (b.parentElement || b).animate(
        [
          { transform: 'none' },
          { transform: 'translate(-2px,1px)' },
          { transform: 'translate(2px,-1px)' },
          { transform: 'none' },
        ],
        { duration: 300 },
      );
    } catch (x) {}
  }
  // In Aufgaben steht dort schon das Häkchen.
  if (!b.querySelector(':scope>.cgfx>.cgok')) fxBadge(l, cx, cy, w, q, q == '!!');
  if (inGame && by == 'me') {
    const qm = { '!!': 'q_bb', '!': 'q_b', '??': 'q_xx', '?': 'q_x' }[q];
    try {
      if (qm) hjAcc(qm);
      if (r.konter) hjAcc('konter');
    } catch (x) {}
  }
  if (
    inGame &&
    lv == 'voll' &&
    !fxBlitz() &&
    !game.__fxdr &&
    ((mine && val >= 5 && ['', '!', '!!'].includes(q)) || (!mine && r.captured == 'q' && ['!', '!!'].includes(q)))
  ) {
    game.__fxdr = 1;
    setTimeout(() => fxDrama(l, b, r.captured, mine), tier == 3 ? 350 : 150);
  }
}
/* Drama-Leiste unter dem Brett: letzte Worte, Herzmonitor fällt auf Rot */
const FX_LAST = {
  de: {
    me: {
      q: [
        'Ich habe dich bis hierher beschützt … pass auf den König auf.',
        'Ohne mich … musst du jetzt stark sein.',
        'Es war mir eine Ehre … an deiner Seite.',
      ],
      r: [
        'Meine Mauern … haben gehalten, solange sie konnten.',
        'Die Linie … gehört jetzt dir allein.',
        'Ich falle … aber die Burg steht noch.',
      ],
      n: ['Ich bin gesprungen … aber nicht weit genug.', 'Mein Pferd … reitet ohne mich weiter.'],
      b: ['Ich sah die Diagonale … nur nicht diese.', 'Mein Licht … geht aus.'],
      p: ['Ich wollte nur … einmal Dame werden.', 'Für die Reihe!'],
    },
    opp: {
      q: ['Nein! Meine Dame!', 'Das … das kann nicht sein!'],
      r: ['Mein Turm … das tut weh.'],
      n: ['Mein Springer!'],
      b: ['Mein Läufer!'],
      p: ['Na und – ein Bauer.'],
    },
    ch: {
      lotte: 'Meine Dame! Die war doch erst unterwegs!',
      ben: 'Das war ein Opfer! … oder?',
      mira: 'Das … war nicht eingeplant.',
      kai: 'Blitz und Donner – meine Dame!',
      vera: 'Hm. Ein Umweg mehr.',
      turm: 'Bemerkenswert.',
      frost: 'Mein Eis … bricht.',
      schatten: '…',
    },
  },
  en: {
    me: {
      q: [
        'I protected you this far … now guard the king.',
        'Without me … you must be strong now.',
        'It was an honour … at your side.',
      ],
      r: [
        'My walls … held as long as they could.',
        'The file … is yours alone now.',
        'I fall … but the castle still stands.',
      ],
      n: ['I jumped … just not far enough.', 'My horse … rides on without me.'],
      b: ['I saw the diagonal … just not this one.', 'My light … goes out.'],
      p: ['I only wanted … to become a queen once.', 'For the rank!'],
    },
    opp: {
      q: ['No! My queen!', 'That … that can’t be!'],
      r: ['My rook … that hurts.'],
      n: ['My knight!'],
      b: ['My bishop!'],
      p: ['So what – a pawn.'],
    },
    ch: {
      lotte: 'My queen! She had only just set off!',
      ben: 'That was a sacrifice! … wasn’t it?',
      mira: 'That … was not planned.',
      kai: 'Thunder and lightning – my queen!',
      vera: 'Hm. One more detour.',
      turm: 'Remarkable.',
      frost: 'My ice … is breaking.',
      schatten: '…',
    },
  },
};
function fxDrama(l, b, v, mine) {
  ton('herz');
  try {
    hjAcc(mine ? 'dramaLoss' : 'dramaWin');
  } catch (x) {}
  const T = FX_LAST[HJ_DE() ? 'de' : 'en'],
    pick = a => a[Math.floor(Math.random() * a.length)];
  let txt,
    who = '';
  if (mine) {
    txt = '„' + pick(T.me[v] || T.me.p) + '“';
  } else {
    const c = curChar() || {};
    txt = '„' + ((v == 'q' && T.ch[c.id]) || pick(T.opp[v] || T.opp.p)) + '“';
    who = c.n || '';
  }
  const B = fxBoardRect(b, l),
    el = fxEl(l, { left: B.x + 'px', top: B.y + B.h + 4 + 'px', width: B.w + 'px' }, 'fxdr');
  el.innerHTML = `<span class="fxdri"><span class="pc ${mine ? fxBoardSide(b) : fxBoardSide(b) == 'w' ? 'b' : 'w'} p${v}"></span></span><span class="fxdrt">${who ? `<b>${esc(who)}</b> ` : ''}${esc(txt)}</span><svg width="46" height="20" viewBox="0 0 46 20" aria-hidden="true"><path d="M0 10 L10 10 L13 3 L16 17 L19 10 L46 10" stroke="var(--art-pine58)" stroke-width="2" fill="none"/></svg>`;
  fxA(
    el,
    [
      { opacity: 0, transform: 'translateY(-6px)' },
      { opacity: 1, transform: 'none', offset: 0.12 },
      { opacity: 1, transform: 'none', offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: 2400, rm: 1 },
  );
  setTimeout(() => {
    const p = el.querySelector('path');
    if (p) {
      p.setAttribute('d', 'M0 10 L46 10');
      p.setAttribute('stroke', ART.red59b);
    }
  }, 900);
}
{
  const st = document.createElement('style');
  st.textContent = `.fxbad{position:absolute;min-width:22px;height:22px;padding:0 calc(var(--sp-1) * 1.25);border-radius:var(--r-m);font:600 var(--fs-s)/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;color:var(--art-white);border:2px solid var(--art-white);pointer-events:none;z-index:2}
.fxdr{position:absolute;display:flex;align-items:center;gap:calc(var(--sp-1) * 2.5);height:40px;padding:0 calc(var(--sp-1) * 2.5);box-sizing:border-box;border-radius:var(--r-m);background:var(--art-grey17);color:var(--art-gold93);pointer-events:none;z-index:3}
.fxdri{position:relative;width:28px;height:28px;flex:0 0 28px;filter:grayscale(1)}.fxdri .pc{position:absolute;inset:0}
.fxdrt{flex:1;min-width:0;font-style:italic;font-size:var(--fs-s);line-height:1.25;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.fxdrt b{font-style:normal;color:var(--art-amber72b)}`;
  document.head.appendChild(st);
}

{
  const st = document.createElement('style');
  st.textContent = `.tvmini{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:calc(var(--sp-1) * 2.5);margin:calc(var(--sp-1) * 2.5) 0}
.tvmt{display:flex;align-items:center;gap:calc(var(--sp-1) * 2.5);text-align:left;background:var(--surf,var(--card));border:0;border-radius:var(--r-l);padding:calc(var(--sp-1) * 2.5) var(--sp-3);cursor:pointer;color:var(--ink);font:inherit;min-width:0}
.tvmt .crest{width:40px;height:46px;flex:0 0 40px}.tvmtx{display:flex;flex-direction:column;min-width:0;flex:1}.tvmtx small{font-size:var(--fs-xs);color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tvmtx b{font-size:var(--fs-m);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tvmpr{display:block;height:4px;border-radius:var(--r-xs);background:var(--line);margin:var(--sp-1) 0 calc(var(--sp-1) * 0.5);overflow:hidden}.tvmpr i{display:block;height:100%;background:var(--ok,var(--art-pine49))}
.tvmtab{width:100%;border-collapse:collapse;margin:calc(var(--sp-1) * 2.5) 0}.tvmtab td{padding:calc(var(--sp-1) * 1.75) var(--sp-1);border-bottom:1px solid var(--line)}.tvmtab td:last-child{text-align:right;font-weight:var(--fw-b)}
#tview .tvmini{order:8}.hjav2{background-size:cover;background-position:center}`;
  document.head.appendChild(st);
}
