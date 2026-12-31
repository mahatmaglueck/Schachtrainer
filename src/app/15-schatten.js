/* ================= Dein Schatten: gebaut aus deinen eigenen Partien =================
   Eröffnungen: deine Züge aus deinen Partien (erste 12 Züge), bevorzugt Wege, auf denen du
   mit der anderen Farbe schlecht abgeschnitten hast. Fallen: Stellungen, in denen du laut
   Auswertung schon danebenlagst. Fehler: so oft wie du, je Partiephase, und von deiner Art
   (lässt z. B. Figuren hängen, wenn du das oft tust). Stärke: deine aktuelle Elo. */
const SH = { d: null, busy: null, none: false, t: 0 };
function shElo() {
  let e = null;
  try {
    e = (HJ.s && HJ.s.elo) || hjRating();
  } catch (x) {}
  return Math.round(e || 1200);
}
function shLoad() {
  if (SH.d && Date.now() - SH.t < 3e5) return Promise.resolve(SH.d);
  if (SH.busy) return SH.busy;
  if (!window.__SERVER || typeof api != 'function') return Promise.resolve(null);
  SH.busy = (async () => {
    let j;
    try {
      j = await api('/api/shadow');
    } catch (e) {
      SH.busy = null;
      stErr(e, 'Schatten');
      return SH.d;
    }
    const book = {},
      sc = {},
      traps = new Set(),
      ph = { o: [0, 0, 0, 0], m: [0, 0, 0, 0], e: [0, 0, 0, 0] },
      mot = { hang: 0, mate: 0, mated: 0, other: 0 };
    let n = 0,
      an = 0;
    (j.games || []).forEach(G => {
      const g = new Chess(),
        us = String(G.u || '')
          .split(' ')
          .filter(Boolean);
      if (us.length < 6) return;
      n++;
      const win = G.c == 'w' ? '1-0' : '0-1',
        pts = G.r == '1/2-1/2' ? 0.5 : G.r == win ? 1 : G.r && G.r != '*' ? 0 : null;
      for (let i = 0; i < us.length && i < 30; i++) {
        if (g.turn() == G.c) {
          const k = prepKey(g);
          if (i < 24) {
            const b = (book[k] = book[k] || {});
            b[us[i]] = (b[us[i]] || 0) + 1;
          }
          if (pts != null) {
            const t = (sc[k] = sc[k] || [0, 0]);
            t[0]++;
            t[1] += pts;
          }
        }
        if (!mvUci(g, us[i])) break;
      }
      if (G.ph) {
        an++;
        ['o', 'm', 'e'].forEach(x => {
          if (Array.isArray(G.ph[x])) for (let q = 0; q < 4; q++) ph[x][q] += +G.ph[x][q] || 0;
        });
      }
      if (G.mot) for (const q in mot) mot[q] += +G.mot[q] || 0;
      (G.ex || []).forEach(e => {
        try {
          const t = new Chess();
          if (t.load(e.fen) && mvUci(t, e.pre)) traps.add(prepKey(t));
        } catch (x) {}
      });
    });
    SH.d = { book, sc, traps, ph, mot, n, an };
    SH.t = Date.now();
    SH.busy = null;
    SH.none = n < 5;
    const c = CHARS.find(x => x.id == 'schatten');
    if (c && !SH.none) {
      c.elo = shElo();
      c.d = `Spielt deine Eröffnungen und macht deine Fehler – gebaut aus ${n} deiner Partien${an ? ` (${an} ausgewertet)` : ''}.`;
    }
    return SH.d;
  })();
  return SH.busy;
}
function shadowMove(d, play) {
  if (game.history().length <= 1 || !SH.g) SH.g = { book: 0, trap: 0, err: 0 };
  const fen = game.fen(),
    k = prepKey(game),
    ms = game.moves({ verbose: true }),
    ply = game.history().length,
    PHN = { o: 'in der Eröffnung', m: 'im Mittelspiel', e: 'im Endspiel' };
  const after = m => {
    const t = new Chess(fen);
    return mvUci(t, typeof m == 'string' ? m : m.from + m.to + (m.promotion || '')) ? t : null;
  };
  // 1) Deine Eröffnungszüge – lieber dorthin, wo du mit der anderen Farbe schlecht stehst
  const b = d.book[k];
  if (b) {
    const c = Object.entries(b)
      .map(([u, n]) => {
        const t = after(u);
        if (!t) return null;
        const k2 = prepKey(t),
          r = d.sc[k2];
        let w = n * (r && r[0] >= 2 ? 1.6 - r[1] / r[0] : 1);
        if (d.traps.has(k2)) w *= 4;
        return [u, w];
      })
      .filter(Boolean);
    if (c.length) {
      const u = weighted(c);
      SH.g.book++;
      return setTimeout(
        () => play(u, `Schatten: dein Zug aus ${b[u]} eigenen Partie${b[u] == 1 ? '' : 'n'}`, '', true),
        450,
      );
    }
  }
  // 2) Fallen: Stellungen, in denen du schon danebenlagst
  const tr = ms.filter(m => {
    const t = after(m);
    return t && d.traps.has(prepKey(t));
  });
  if (tr.length && Math.random() < 0.75 && ++SH.g.trap)
    return setTimeout(
      () =>
        play(
          tr[0],
          'Schatten: steuert in eine Stellung, in der du schon einmal danebenlagst',
          ply > 2 && !SP.said.trap ? ((SP.said.trap = 1), 'Diese Stellung kennst du doch.') : '',
        ),
      500,
    );
  // 3) Fehler wie du, je Partiephase
  const pc = (fen.split(' ')[0].match(/[qrbnQRBN]/g) || []).length,
    pk = ply < 20 ? 'o' : pc <= 6 ? 'e' : 'm',
    P = d.ph[pk],
    N = P[3],
    ok = d.an && N >= 15;
  const br = ok ? Math.min(0.35, P[0] / N) : 0.06,
    mr = ok ? Math.min(0.35, P[1] / N) : 0.06,
    r = Math.random();
  if (r < br && ms.length > 1) {
    SH.g.err++;
    const tot = Object.values(d.mot).reduce((a, x) => a + x, 0),
      hang = tot ? d.mot.hang / tot : 0.5;
    let pool = ms,
      kind = 'Patzer';
    if (Math.random() < hang) {
      const h = ms.filter(
        m =>
          m.piece != 'p' &&
          m.piece != 'k' &&
          !m.captured &&
          (() => {
            const t = after(m);
            return t && t.moves({ verbose: true }).some(x => x.to == m.to);
          })(),
      );
      if (h.length) {
        pool = h;
        kind = 'lässt eine Figur hängen';
      }
    }
    const m = pool[Math.floor(Math.random() * pool.length)];
    return setTimeout(
      () => play(m, `Schatten: ${kind} – wie du (${Math.round(br * 100)} % deiner Züge ${PHN[pk]})`),
      500,
    );
  }
  if (r < br + mr && ++SH.g.err)
    return think(fen, 120, mv => play(mv, `Schatten: ungenau wie du (${Math.round(mr * 100)} % ${PHN[pk]})`));
  // 4) Sonst so stark wie du
  const elo = shElo();
  if (elo >= 1800 && !GV.busy) {
    const sk = Math.max(0, Math.min(20, Math.round((elo - 1500) / 45)));
    return sfMove(fen, sk, 800).then(u => {
      if (u) play(u, `Schatten: spielt auf deiner Stärke (≈ ${elo})`);
      else think(fen, 800, mv => play(mv, TRACE));
    });
  }
  think(fen, Math.min(1500, Math.max(150, (elo - 400) / 1.5)), mv =>
    play(mv, `Schatten: spielt auf deiner Stärke (≈ ${elo})`),
  );
}
setTimeout(() => {
  try {
    shLoad();
  } catch (e) {
    stErr(e);
  }
}, 4000);
/* Nach der Partie gegen den Schatten: kurze Auswertung – wie oft hast du heute Figuren hängen lassen, wie passt das zu deinen Partien */
function shHangCount(g, me) {
  let n = 0;
  const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 },
    h = g.history({ verbose: true }),
    t = new Chess();
  h.forEach(m => {
    t.move(m);
    if (m.color != me || t.game_over()) return;
    const bad = t.moves({ verbose: true }).some(x => {
      if (!x.captured || V[x.captured] < 3) return false;
      const u = new Chess(t.fen());
      u.move(x);
      const re = u.moves({ verbose: true }).some(y => y.to == x.to);
      return !re || V[x.captured] - V[x.piece] >= 2;
    });
    if (bad) n++;
  });
  return n;
}
function shDebrief() {
  try {
    if (view != 'spiel' || SP.c != 'schatten' || !game) return;
    const d = SH.d,
      G = SH.g || { book: 0, trap: 0, err: 0 },
      hang = shHangCount(game, side),
      de = LDE();
    const tot = d ? Object.values(d.mot).reduce((a, x) => a + x, 0) : 0,
      hp = tot ? Math.round((d.mot.hang / tot) * 100) : null;
    const won = game.in_checkmate() && game.turn() != side;
    const lines = [];
    if (hang)
      lines.push(
        de
          ? `Du hast heute ${hang}× eine Figur ungedeckt stehen lassen${hp != null ? ` – in deinen Partien sind ${hp} % deiner Fehler genau das` : ''}.`
          : `Today you left a piece hanging ${hang}×${hp != null ? ` – in your games that is ${hp} % of your mistakes` : ''}.`,
      );
    else
      lines.push(
        de
          ? 'Heute hast du keine Figur hängen lassen. Das kenne ich von dir gar nicht.'
          : 'You left no piece hanging today. That is not like you.',
      );
    if (G.book)
      lines.push(
        de
          ? `${G.book} meiner Züge kamen direkt aus deinen eigenen Partien.`
          : `${G.book} of my moves came straight from your own games.`,
      );
    if (G.trap)
      lines.push(
        de
          ? `${G.trap}× habe ich dich in eine Stellung gelockt, in der du schon mal danebenlagst.`
          : `${G.trap}× I lured you into a position where you once went wrong.`,
      );
    lines.push(
      won
        ? de
          ? 'Du hast dich selbst geschlagen. Merk dir, wie.'
          : 'You beat yourself. Remember how.'
        : de
          ? 'Vor jedem Zug: Was steht ungedeckt – bei dir und bei mir?'
          : 'Before every move: what is undefended – yours and mine?',
    );
    const last = (game.history({ verbose: true }).slice(-1)[0] || {}).to || 'e4';
    setTimeout(
      () =>
        coAsk(
          won ? 'matt' : 'jubel',
          last,
          lines.join(' '),
          [{ t: de ? 'Schließen' : 'Close', sm: true, f: () => {} }],
          { id: 'schatten', n: de ? 'Dein Schatten' : 'Your shadow', e: '👤' },
        ),
      1800,
    );
  } catch (e) {
    stErr(e, 'Schatten-Auswertung');
  }
}
// Zusätzliche Chance auf eine flüchtige Zugwahl. Das ist ein Spielmodell,
// keine empirische Fehlerquote. Ein Zuschlag entschärft die Zeitnot.
function botRushChance(left, inc, elo) {
  const pressure = Math.max(0, 1 - left / 60000);
  const skill = Math.max(0, Math.min(1, ((elo || 1200) - 600) / 2000));
  return (pressure * pressure * (0.56 - 0.48 * skill)) / (1 + inc / 5000);
}
function botRushMove(fen, mv, elo) {
  const g = new Chess(fen),
    moves = g.moves({ verbose: true });
  const key = m => m.from + m.to + (m.promotion || '');
  const u = typeof mv === 'string' ? mv : key(mv);
  const planned = moves.find(m => key(m) === u);
  if (!planned || moves.length < 2 || planned.san.endsWith('#') || planned.promotion) return mv;
  // Nur wenige naheliegende Alternativen prüfen. Unter Zeitdruck fallen etwa
  // ein ruhiger Zwischenzug oder eine bessere Deckung aus der Berechnung.
  const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const candidates = moves.filter(m => key(m) !== u && !m.promotion);
  const rank = m => (value[m.captured] || 0) + (m.san.includes('+') ? 1 : 0) + (m.from === planned.from ? 0.5 : 0);
  const pool = candidates.map(m => ({ m, score: rank(m) + Math.random() })).sort((a, b) => b.score - a.score);
  for (const { m } of pool.slice(0, 5)) {
    g.move(m);
    const replies = g.moves({ verbose: true });
    g.undo();
    if (!replies.length || replies.some(r => r.san.endsWith('#'))) continue;
    const loss = Math.max(0, ...replies.map(r => value[r.captured] || 0)) - (value[m.captured] || 0);
    if (loss > (elo >= 1800 ? 1 : elo >= 1200 ? 3 : 5)) continue;
    return m;
  }
  return mv;
}
// Eigene, rein visuelle Auswahl ohne Zugriff auf den berechneten Zug.
function botLookChance(elo, hard, left, inc) {
  const novice = Math.max(0, Math.min(1, (1900 - (elo || 1200)) / 1300));
  const rush = Math.max(0, 1 - left / 60000) / (1 + inc / 10000);
  return Math.min(0.9, 0.06 * Number(hard) + 0.43 * novice + 0.11 * Number(hard) * novice + 0.55 * rush);
}
function charMove() {
  const c = curChar(),
    g0 = game,
    t0 = performance.now();
  const token = (SP.moveToken = {}),
    fen0 = game.fen(),
    color = game.turn();
  const active = () =>
    mode === 'play' &&
    view === 'spiel' &&
    game === g0 &&
    SP.moveToken === token &&
    thinking &&
    !PG.over &&
    game.turn() === color &&
    game.fen() === fen0;
  const timed = ckOn() && CK.run === color;
  const start = timed ? CK.last : t0,
    ply = game.history().length;
  const choices = timed ? game.moves().length : 0;
  const play = (mv, info, say, bookMove = false) => {
    if (!active()) return;
    const target = timed ? ckBotBudget(CK.t[color], CK.inc, ply, choices, game.in_check(), bookMove, c.id) : 0;
    if (timed && !bookMove && choices > 1 && Math.random() < botRushChance(ckLeft(color), CK.inc, c.elo)) {
      const rushed = botRushMove(fen0, mv, c.elo);
      if (rushed !== mv) {
        mv = rushed;
        say = '';
        info = c.n + ' · ' + ckFmt(ckLeft(color));
      }
    }
    const delay = target - (performance.now() - start);
    if (timed && delay >= 600 && choices > 1 && !bookMove) {
      const left = ckLeft(color),
        hard = game.in_check() || choices >= 36 || game.moves().filter(s => /[x+]/.test(s)).length >= 4;
      if (Math.random() < botLookChance(c.elo, hard, left, CK.inc)) {
        const duration = Math.min(left < 15000 ? 480 : 1150, delay * 0.53);
        const wait = Math.min(delay * 0.32, 4000);
        setTimeout(() => {
          if (active() && performance.now() + duration < start + target && ckLeft(color) > duration)
            botLook(game, duration);
        }, wait);
      }
    }
    if (delay > 0) setTimeout(() => commit(mv, info, say), delay);
    else commit(mv, info, say);
  };
  const commit = (mv, info, say) => {
    if (!active()) return;
    if (SP.look) SP.look();
    if (timed && ckLeft(color) <= 0) {
      ckTick();
      return;
    }
    const r = game.move(
      typeof mv == 'string'
        ? { from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] || 'q' }
        : { from: mv.from, to: mv.to, promotion: mv.promotion || 'q' },
    );
    if (!r) {
      thinking = false;
      draw();
      return;
    }
    SP.say = say || pickSay(c, r, 'bot') || SP.react || '';
    SP.react = '';
    trace(info);
    thinking = false;
    if (!afterMove()) {
      draw();
      coPrefetch();
    }
  };
  // Aus einer eigenen Startstellung helfen weder Eröffnungen noch der Server, der von der Grundstellung aus rechnet.
  const eigen = !!game.__start;
  if (
    !eigen &&
    c.id == 'schatten' &&
    (!SH.none || Date.now() - SH.t > 3e5) &&
    window.__SERVER &&
    typeof api == 'function'
  ) {
    shLoad().then(d => {
      if (!active()) return;
      if (d && !SH.none) shadowMove(d, play);
      else {
        SH.none = true;
        SH.t = SH.t || Date.now();
        charMove();
      }
    });
    return;
  }
  const bk = c.bot || eigen ? null : charBook(c);
  if (!bk && !eigen && window.__SERVER && typeof api == 'function') {
    const moves = game.history({ verbose: true }).map(m => m.from + m.to + (m.promotion || ''));
    api('/api/play/move', {
      method: 'POST',
      body: JSON.stringify(
        c.bot
          ? Object.assign({ moves, bot: c.bot }, CUST[c.id] && CUST[c.id].elo ? { elo: c.elo } : {})
          : { moves, elo: c.elo },
      ),
      signal: AbortSignal.timeout?.(30000),
    })
      .then(j => {
        if (!active()) return;
        const say =
          j.src == 'buch' && !SP.said.book
            ? ((SP.said.book = 1), `So spiele ich das auch im echten Leben (${j.note}).`)
            : '';
        setTimeout(
          () =>
            play(
              j.uci,
              `${c.n}: ${j.src == 'maia' ? 'Maia (menschlicher Zug)' : j.src} · ${j.ms} ms`,
              say,
              j.src === 'buch',
            ),
          Math.max(0, 350 - j.ms),
        );
      })
      .catch(e => {
        log('Spiel', 'Server-Zug fehlgeschlagen: ' + e.message + ' → lokale Engine');
        localMove();
      });
    return;
  }
  localMove();
  function localMove() {
    if (!active()) return;
    if (bk) {
      setTimeout(() => {
        if (!active()) return;
        const nm = bk.l?.name;
        let say = '';
        if (nm && game.history().length >= 2 && !SP.said[nm]) {
          SP.said[nm] = 1;
          say = `${nm} – meine Lieblingseröffnung.`;
        }
        play(bk.u, `${c.n}: Buchzug · ${Math.round(performance.now() - t0)} ms`, say, true);
      }, 500);
      return;
    }
    const fen = game.fen(),
      ms = new Chess(fen).moves({ verbose: true }),
      bl = c.bl !== undefined ? c.bl : Math.max(0.02, (1800 - c.elo) / 3000);
    if (bl && Math.random() < bl && ms.length > 1) {
      setTimeout(() => {
        const m = ms[Math.floor(Math.random() * ms.length)];
        play(m, `${c.n}: unbedachter Zug (Spielstärke ≈ ${c.elo})`);
      }, 500);
      return;
    }
    const sf = c.sf || (eigen && c.elo >= 1800 && Math.max(0, Math.min(20, Math.round((c.elo - 1500) / 45))));
    if (sf && !GV.busy) {
      sfMove(fen, sf, c.ms || 800).then(u => {
        if (!active()) return;
        if (u) play(u, `${c.n}: Stockfish-Stufe ${sf} · ${Math.round(performance.now() - t0)} ms`);
        else think(fen, c.ms || 800, mv => play(mv, TRACE));
      });
      return;
    }
    think(fen, c.ms || Math.min(1500, Math.max(150, (c.elo - 400) / 1.5)), mv => play(mv, TRACE));
  }
}
// Was im Hintergrund geschah, steht nur im Protokoll. Am Brett hat es nichts zu suchen (Wunsch von René, 28.12.2026).
let TRACE = '';
function trace(t) {
  TRACE = t;
  if (t) log('Spiel', t);
}
function fallbackMove(fen, why) {
  const g = new Chess(fen),
    ms = g.moves({ verbose: true });
  const caps = ms.filter(m => m.captured);
  const m = (caps.length ? caps : ms)[Math.floor(Math.random() * (caps.length ? caps : ms).length)];
  trace('Computer: Notfallzug (' + why + ')');
  return m;
}
function think(fen, ms, cb) {
  const id = ++reqId;
  let done = false;
  const finish = (mv, info) => {
    if (done || id != reqId) return;
    done = true;
    clearTimeout(to);
    trace(info);
    cb(mv);
  };
  const to = setTimeout(() => {
    finish(fallbackMove(fen, 'Zeitüberschreitung'), TRACE);
  }, ms + 3000);
  if (!HAS_ENG) {
    finish(fallbackMove(fen, 'Engine nicht geladen'), 'Computer: Notfallzug (Engine nicht geladen)');
    return;
  }
  try {
    if (!worker) {
      const src =
        $('lib').textContent +
        '\n' +
        $('eng').textContent +
        '\nonmessage=function(e){var r=ENG.best(e.data.fen,e.data.ms);postMessage({id:e.data.id,r:r})};';
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      worker.onerror = () => {
        worker = false;
      };
    }
    if (worker) {
      worker.onmessage = e => {
        const r = e.data.r;
        if (!r) {
          const m = fallbackMove(fen, 'kein Ergebnis');
          finish(m, TRACE);
          return;
        }
        finish(r, `Computer: berechnet · Tiefe ${r.depth} · ${r.nodes} Stellungen · ${r.ms} ms`);
      };
      worker.postMessage({ id, fen, ms });
      return;
    }
  } catch (e) {
    worker = false;
  }
  setTimeout(() => {
    try {
      const r = ENG.best(fen, Math.min(ms, 600), 3);
      finish(r, `Computer: berechnet ohne Hintergrundprozess · Tiefe ${r.depth} · ${r.ms} ms`);
    } catch (e) {
      finish(fallbackMove(fen, 'Engine-Fehler'), 'Computer: Notfallzug (Engine-Fehler)');
    }
  }, 30);
}
// Wunsch von René, 27.12.2026: Wer ganz neu anfängt, lernt die Züge beim Spielen. Nimmt er eine Figur zum ersten Mal in die Hand,
// sagt Lotte in einem Satz, wie sie zieht. Wer in der Probe etwas allein gelöst hat oder schon gewertet spielt, hört nichts davon.
function lotteZug(t) {
  const seen = ls.get('ot-lotte') || '';
  if (view != 'spiel' || curChar().id != 'lotte' || seen.includes(t)) return;
  if (HJ.s?.from !== 'new' || lpLoad().probe?.right || strategyElo() != null) return;
  ls.set('ot-lotte', seen + t);
  SP.say = T('lotte.' + t);
}
function playTap(n) {
  if (PG.over) return;
  if (view == 'spiel' && !chosen()) {
    spSelEnter();
    spSetup();
    return;
  }
  if (coachOn() && CO.wait && game && !game.game_over()) {
    coWaitShow(true);
    return;
  }
  if (
    !game ||
    thinking ||
    pendingPromo ||
    game.game_over() ||
    game.turn() != side ||
    (coachOn() && (CO.busy || CO.wait))
  )
    return;
  const p = game.get(n);
  if (p && p.color == side && !zugTurm(game, sel, n)) {
    sel = sel == n ? null : n;
    if (sel) {
      lotteZug(p.type);
      const neu = zhAnsage();
      if (neu) coachOn() ? coSay(neu) : hjToast(coach().n, neu);
    }
    draw();
    return;
  }
  if (!sel) return;
  const legal = zugAuf(game, sel, n);
  if (!legal.length) {
    sel = null;
    draw();
    return;
  }
  if (legal.some(m => m.promotion)) {
    askPromo(sel, n);
    return;
  }
  doHuman({ from: sel, to: n });
}
/* Umwandlung: Der Trainer kommt zum Feld und hält dir die Figuren hin – seine Empfehlung leuchtet. */
function promoPick(from, to) {
  const sc = {};
  ['q', 'r', 'b', 'n'].forEach(p => {
    const t = new Chess(game.fen()),
      m = t.move({ from, to, promotion: p });
    if (!m) {
      sc[p] = -1e3;
      return;
    }
    let v = { q: 9, r: 5, b: 3.2, n: 3 }[p];
    if (t.in_checkmate()) v = 100;
    else if (t.in_stalemate() || t.in_draw()) v = -100;
    else if (p == 'n' && t.in_check()) {
      const f = to.charCodeAt(0) - 97,
        r = +to[1] - 1,
        opp = t.turn();
      const fork = [
        [1, 2],
        [2, 1],
        [-1, 2],
        [-2, 1],
        [1, -2],
        [2, -1],
        [-1, -2],
        [-2, -1],
      ].some(([df, dr]) => {
        const ff = f + df,
          rr = r + dr;
        if (ff < 0 || ff > 7 || rr < 0 || rr > 7) return false;
        const q = t.get(String.fromCharCode(97 + ff) + (rr + 1));
        return q && q.color == opp && 'qr'.includes(q.type);
      });
      if (fork) v = 12;
    }
    sc[p] = v;
  });
  const best = Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0];
  return { best, sc };
}
const PROMO_OPP = {
  lotte: 'Waaas? Noch eine Dame? … Na, was nimmst du?',
  ben: 'Na los, verwandel ihn! Dann opfer ich eben noch was.',
  mira: 'Hm. Dann wähl mal mit Bedacht.',
  kai: 'Schnell, schnell – welche Figur?',
  vera: 'Ein Bauer am Ziel. Wofür entscheidest du dich?',
  turm: 'Wähle. Und wähle klug.',
  frost: 'Brr … welche Figur soll mich jetzt jagen?',
  schatten: 'Ich weiß längst, was du nehmen wirst …',
};
function coPromo(from, to, cb) {
  try {
    const opp = !coachOn() && view == 'spiel' ? curChar() : null,
      pk = promoPick(from, to),
      col = game.turn() == 'w' ? 'white' : 'black',
      N = { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' },
      NM = LDE()
        ? { q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer' }
        : { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' };
    const why = LDE()
      ? pk.sc[pk.best] >= 100
        ? `${NM[pk.best]} – und es ist Matt!`
        : pk.best == 'n'
          ? 'Ein Springer! Schach – und gleich eine Gabel.'
          : pk.best == 'r'
            ? 'Lieber ein Turm – die Dame wäre Patt!'
            : 'Nimm die Dame, Kind – die stärkste Figur.'
      : pk.sc[pk.best] >= 100
        ? `${NM[pk.best]} – and it's mate!`
        : pk.best == 'n'
          ? 'A knight! Check – and a fork.'
          : pk.best == 'r'
            ? 'Better a rook – a queen would be stalemate!'
            : 'Take the queen – the strongest piece.';
    const say = coach().id == 'irina' ? why.replace(', Kind', '') : why;
    const ok = opp
      ? coAsk(
          'schreck',
          to,
          LDE()
            ? PROMO_OPP[opp.id] || 'Dein Bauer ist durch – was soll’s werden?'
            : 'Your pawn made it – what will it be?',
          [],
          { id: opp.id, n: opp.n, e: opp.e },
        )
      : coAsk(pk.best == 'q' ? 'stolz' : 'begeistert', to, say, []);
    if (!ok) return false;
    const bx = COF.el.querySelector('.cofbt');
    bx.classList.add('cofpro');
    ['q', 'r', 'b', 'n'].forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cofpc' + (!opp && p == pk.best ? ' tip' : '');
      b.title = NM[p];
      b.innerHTML = `<span class="cg-wrap cofpw"><piece class="${N[p]} ${col}"></piece></span>${!opp && p == pk.best ? `<small>${L2('Tipp', 'Tip')}</small>` : ''}`;
      b.onclick = e => {
        e.stopPropagation();
        cofCancel();
        cb(p);
      };
      bx.appendChild(b);
    });
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'btn sm cofpx';
    x.textContent = L2('Abbrechen', 'Cancel');
    x.onclick = e => {
      e.stopPropagation();
      cofCancel();
      cb('');
    };
    bx.appendChild(x);
    return true;
  } catch (e) {
    stErr(e, 'Umwandlung');
    return false;
  }
}
function askPromo(from, to) {
  pendingPromo = { from, to };
  if (
    coPromo(from, to, p => {
      const pp = pendingPromo;
      pendingPromo = null;
      if (!p || !pp) {
        sel = null;
        draw();
        return;
      }
      doHuman({ from: pp.from, to: pp.to, promotion: p });
    })
  )
    return;
  const el = $('promo');
  el.classList.remove('hide');
  el.innerHTML =
    '<span class="hint">Umwandeln in:</span>' +
    [
      ['q', 'Dame'],
      ['r', 'Turm'],
      ['b', 'Läufer'],
      ['n', 'Springer'],
    ]
      .map(([k, t]) => `<button class="btn" data-p="${k}">${t}</button>`)
      .join('') +
    '<button class="btn" data-p="">Abbrechen</button>';
  el.querySelectorAll('button').forEach(
    b =>
      (b.onclick = () => {
        const p = b.dataset.p;
        el.classList.add('hide');
        const pp = pendingPromo;
        pendingPromo = null;
        if (!p) {
          sel = null;
          draw();
          return;
        }
        doHuman({ from: pp.from, to: pp.to, promotion: p });
      }),
  );
}
function doHuman(m) {
  if (ckOn() && CK.run === side && ckLeft(side) <= 0) {
    ckTick();
    return;
  }
  cofCancel();
  const fb = game.fen(),
    r = game.move(m);
  boardClear();
  if (!r) {
    draw();
    return;
  }
  draw(); // Brett sofort auf den neuen Stand – sonst setzt das Nachsynchronisieren die gezogene Figur kurz zurück
  CO.arrows = [];
  if (view == 'spiel') {
    const c = curChar();
    SP.react = pickSay(c, r, 'me');
    SP.say = SP.react;
  }
  trace('');
  if (book) msg('');
  if (afterMove()) return;
  if (coachOn()) {
    coReview(fb, r).then(pause => {
      if (!pause && game && !game.game_over() && game.turn() != side && !thinking) computer();
    });
    return;
  }
  computer();
}
$('undo').onclick = () => {
  if (!game || thinking) return;
  if (view == 'spiel' && CK.tc != 'off' && !PG.over && !game.game_over()) {
    msg(LANG == 'de' ? 'Mit Uhr gibt es kein Zurücknehmen.' : 'No takebacks with a clock.');
    return;
  }
  if (coachOn() && !coach().take) return;
  CO.gen++;
  CO.busy = CO.wait = false;
  CO.arrows = [];
  coSay('');
  reqId++;
  game.undo();
  if (game.turn() != side) game.undo();
  boardClear();
  if (game.__notes) game.__notes = botValidNotes(game.__notes, game.history().length);
  game.__botDrafts = {};
  spSave();
  if (game.history().length === 0 && side == 'b') {
    draw();
    computer();
    return;
  }
  book = bookMatches();
  msg('Zug zurückgenommen.');
  trace('');
  draw();
};
$('pdraw').onclick = playDraw;
$('presign').onclick = playResign;
// Ergebnis und Züge vor dem Wechsel der Ansicht festhalten. Die Analyse
// derselben Schlussstellung verwendet exakt dasselbe PGN (Server-Duplikatschutz).
function trainerClock(g, i) {
  const n = g.__times?.[i];
  if (!Number.isInteger(n) || n < 0) return '';
  const pad = x => String(x).padStart(2, '0');
  return ' {[%clk ' + Math.floor(n / 3600) + ':' + pad(Math.floor(n / 60) % 60) + ':' + pad(n % 60) + ']}';
}
function trainerPgn() {
  const result = hjEloRes() || '*',
    hu = side === 'w',
    bot = view === 'spiel';
  const opp = bot ? oppLabel(curChar()) : 'Computer';
  const event = bot ? 'Partie gegen ' + curChar().n : 'Trainer-Partie: ' + line.name;
  const moves = game
    .history()
    .map((san, i) => (i % 2 ? san : i / 2 + 1 + '. ' + san) + (bot ? trainerClock(game, i) : ''))
    .join(' ');
  const last = game.__archive;
  if (last && last.moves === moves && last.result === result) return last.pgn;
  const now = new Date().toISOString(),
    date = now.slice(0, 10).replace(/-/g, '.');
  const headers = {
    Event: event,
    Site: 'Schachtrainer',
    Date: date,
    UTCDate: date,
    UTCTime: now.slice(11, 19),
    Round: '-',
    White: hu ? 'Ich' : opp,
    Black: hu ? opp : 'Ich',
    Result: result,
    GameId: crypto.randomUUID?.() || String(Date.now()),
  };
  if (bot && CK.tc !== 'off' && /^\d+\+\d+$/.test(CK.tc)) {
    const [minutes, bonus] = CK.tc.split('+').map(Number);
    headers.TimeControl = String(minutes * 60) + '+' + bonus;
  }
  if (!bot) headers.Opening = line.name;
  if (game.__start) {
    headers.SetUp = '1';
    headers.FEN = game.__start;
    if (neunVon(game.__odds) !== null) headers.Variant = 'Chess960';
  }
  const tags = Object.entries(headers)
    .map(([k, v]) => '[' + k + ' "' + v.replace(/["\\\r\n\[\]]/g, ' ') + '"]')
    .join('\n');
  const pgn = tags + '\n\n' + moves + ' ' + result + '\n';
  game.__archive = { moves, result, pgn };
  return pgn;
}
function finishTrainerGame() {
  const finished = game;
  if (!finished || finished.__finished) return;
  finished.__finished = true;
  setTimeout(() => {
    if (game === finished && view === 'spiel') coEnd();
  }, 0);
  if (view !== 'spiel' || mode !== 'play' || !hjEloRes()) return;
  ls.set('ot-spsave', '');
  if (window.__SERVER && finished.history().length) {
    const pgn = trainerPgn();
    srvArchiveTrainer(pgn, side, finished.__archive, finished.__notes);
  }
}
$('playan').onclick = () => {
  if (!game || thinking) return;
  if (game.history().length < 4) {
    msg('Spiel erst ein paar Züge – dann lohnt sich die Analyse.', 'bad');
    return;
  }
  const pgnTxt = trainerPgn(),
    saved = game.__archive.saved;
  // Die Analyse führt dorthin zurück, wo die Partie begann, nicht nach „Trainieren“.
  GV.from = spFrom() || { t: trRaw('Zur Spielauswahl'), go: () => goTab('spielen') };
  partieAnalysieren(pgnTxt, side, 'trainer', saved);
};
// Eine eben gespielte Partie auswerten. saved: So liegt sie schon auf dem Server.
function partieAnalysieren(pgnTxt, mySide, quelle, saved) {
  mode = 'learn';
  game = null;
  setView('game');
  const err = loadGame(pgnTxt);
  if (err) {
    msg(err, 'bad');
    return;
  }
  GV.my = mySide;
  GV.myKnown = true;
  GV.showImport = false;
  $('gpgn').value = pgnTxt;
  log('Import', 'Partie aus „Spielen“ übernommen');
  if (window.__SERVER) srvAddCurrent(quelle, pgnTxt, saved);
  if (GV.an.length) classify();
  gRender();
  if (GV.cls.length) {
    openZen();
    return;
  }
  GV.intent = 'analysis';
  analyse();
}
$('playchat').onclick = () => coChat();
