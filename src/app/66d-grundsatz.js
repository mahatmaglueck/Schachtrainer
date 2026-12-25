/* ================= Grundsätze zu eigenen Fehlern =================
   Kostet ein Zug in der Botpartie deutlich, sucht grRule die Faustregel (lp.rule0–21), gegen die er verstieß. Genannt wird sie nur,
   wenn beides stimmt: Der Zug war klar schlechter, und die Stellung zeigt den Verstoß. Passt nichts eindeutig, schweigt der Trainer.
   Nach der Partie sagt er höchstens zwei, die teuersten zuerst. Sie leiten danach das Training ein, mit der eigenen Stellung.
   HJ.s.gr = {g:Partien mit Trainer, r:{Regel:{n,g,day,d,x:[Stellungen],ok}}}. */
const GR_DROP = 0.2,
  GR_KEEP = 3,
  GR_DAYS = 14;
// Bauer direkt vor dem rochierten König, der ohne zu schlagen vorrückt
function grShield(g, m) {
  if (m.piece !== 'p' || m.captured || m.from[1] !== (m.color === 'w' ? '2' : '7')) return false;
  const king = studyFind(g, p => p.type === 'k' && p.color === m.color)[0],
    home = m.color === 'w' ? '1' : '8';
  return (
    !!king && king[1] === home && 'abcgh'.includes(king[0]) && Math.abs(king.charCodeAt(0) - m.from.charCodeAt(0)) <= 1
  );
}
// Freibauern einer Farbe: kein gegnerischer Bauer davor, auch nicht auf den Nachbarlinien
function grPassed(g, color) {
  const up = color === 'w' ? 1 : -1,
    foe = studyFind(g, p => p.type === 'p' && p.color !== color);
  return studyFind(g, p => p.type === 'p' && p.color === color).filter(
    s => !foe.some(t => Math.abs(t.charCodeAt(0) - s.charCodeAt(0)) < 2 && (t[1] - s[1]) * up > 0),
  );
}
// Quadratregel: Läuft ein gegnerischer Freibauer durch, ohne dass der König ihn einholt? Nur im reinen Bauernendspiel. turn: wer jetzt zieht
function grRuns(g, color) {
  const foe = color === 'w' ? 'b' : 'w',
    end = foe === 'w' ? 8 : 1,
    king = studyFind(g, p => p.type === 'k' && p.color === color)[0],
    own = studyFind(g, p => p.type === 'k' && p.color === foe)[0];
  return grPassed(g, foe).some(s => {
    if (own[0] === s[0] && (own[1] - s[1]) * (end - s[1]) > 0) return false;
    const steps = Math.abs(end - s[1]) - (s[1] === (foe === 'w' ? '2' : '7') ? 1 : 0),
      far = Math.max(Math.abs(king.charCodeAt(0) - s.charCodeAt(0)), Math.abs(king[1] - end));
    return far > steps + (g.turn() === color ? 1 : 0);
  });
}
// Eigene Figuren, die der Gegner mit seiner Antwort neu angreift: mehr wert als der Angreifer oder ungedeckt
function grAims(g, ans, color) {
  return studyFind(g, p => p.color === color && 'nbrq'.includes(p.type)).filter(
    s => studyHits(g, ans.to, s) && (THINK_VAL[g.get(s).type] > THINK_VAL[g.get(ans.to).type] || !thinkDefended(g, s)),
  );
}
/* fen: Stellung vor dem eigenen Zug, pre: gegnerischer Zug davor, mine und best in UCI, reply: beste Antwort des Gegners (fehlt sie,
   zählt der größte ungedeckte Verlust), mated: Der Gegner kann danach mattsetzen. Ergebnis: Nummer der Regel oder null. */
function grRule({ fen, pre = '', mine, best, reply = '', ply = 99, mated = false }) {
  const g = new Chess(fen),
    a = new Chess(fen),
    b = new Chess(fen),
    m = mine && mvUci(a, mine),
    w = best && mvUci(b, best);
  if (!m || !w || mine === best) return null;
  const V = THINK_VAL,
    home = m.color === 'w' ? '1' : '8',
    from = pre.slice(2, 4),
    foe = thinkTurn(g, m.color === 'w' ? 'b' : 'w');
  const now = openMate(a);
  if (now) return foe && openMate(foe) ? 1 : grShield(g, m) ? 15 : 11;
  if (b.in_checkmate()) return 11;
  if (mated) return grShield(g, m) ? 15 : reply ? 11 : null;
  // Der Springer auf f3 oder f6 deckte h2 oder h7. Er zog weg, und genau dort schlägt der Gegner.
  if (
    m.piece === 'n' &&
    m.from === (m.color === 'w' ? 'f3' : 'f6') &&
    reply.slice(2, 4) === (m.color === 'w' ? 'h2' : 'h7') &&
    g.get('g' + home)?.type === 'k' &&
    g.get('g' + home).color === m.color &&
    g.get(reply.slice(2, 4))?.type === 'p'
  )
    return 19;
  // Eine Figur stand frei, und man ließ sie stehen
  if (w.captured && 'nbrq'.includes(w.captured) && !m.captured && !b.moves({ verbose: true }).some(r => r.to === w.to))
    return 2;
  const replies = a.moves({ verbose: true }).filter(r => r.captured),
    uci = r => r.from + r.to + (r.promotion || '');
  const hit = reply
    ? replies.find(r => uci(r) === reply)
    : replies.filter(r => ownLoose(a.fen(), uci(r))).sort((x, y) => V[y.captured] - V[x.captured])[0];
  if (hit) {
    const loose = ownLoose(a.fen(), uci(hit)),
      lost = V[hit.captured] - (loose ? 0 : V[hit.piece]);
    if (m.captured && hit.to === m.to) {
      if (lost > V[m.captured]) return 12;
    } else if (!m.captured && lost >= 2) {
      if (hit.to !== m.to && from && hit.from === from) return 1;
      if (hit.to === m.to && m.piece === 'q' && ply < 20) return 6;
      return loose ? 2 : 11;
    }
  }
  if (/[kq]/.test(w.flags) && !/[kq]/.test(m.flags) && ply <= 30) return 7;
  if (grShield(g, m) && !(w.piece === 'p' && w.from === m.from)) return 15;
  if (m.piece === 'q' && !m.captured && ply < 20 && reply && !hit) {
    const c = new Chess(a.fen()),
      r = mvUci(c, reply);
    if (r && 'nbp'.includes(r.piece) && studyHits(c, r.to, m.to)) return 6;
  }
  // Ruhige Grundsätze nennt der Trainer nur, wenn der Gegner auch ruhig antwortet. Sonst war es eine Taktik, und der Hinweis führte in die Irre.
  const c2 = new Chess(a.fen()),
    ans = reply && mvUci(c2, reply);
  if (ans) ans.aims = grAims(c2, ans, m.color);
  const calm = !hit && !(ans && (ans.captured || /[+#]/.test(ans.san)));
  const quiet = !m.captured && !a.in_check(),
    bare = !studyFind(g, p => 'nbrq'.includes(p.type)).length;
  // Reines Bauernendspiel: Nach dem eigenen Zug läuft der gegnerische Freibauer durch, nach dem besten nicht.
  if (bare && w.piece === 'k' && grRuns(a, m.color) && !grRuns(b, m.color)) return 21;
  if (quiet && (b.in_check() || (w.captured && 'nbrq'.includes(w.captured)))) return 11;
  // Springer an den Rand, obwohl derselbe Springer besser in die Mitte ginge
  if (
    m.piece === 'n' &&
    quiet &&
    calm &&
    'ah'.includes(m.to[0]) &&
    w.piece === 'n' &&
    w.from === m.from &&
    !w.captured &&
    'cdef'.includes(w.to[0])
  )
    return 8;
  if (ply < 20 && quiet && 'nb'.includes(w.piece) && w.from[1] === home) {
    const hunted = foe?.moves({ verbose: true }).some(r => r.captured && r.to === m.from);
    if ('nb'.includes(m.piece) && m.from[1] !== home && !hunted) return 5;
    if (m.piece === 'p' && 'abfgh'.includes(m.from[0])) return 14;
  }
  const big = studyFind(g, p => 'nbrq'.includes(p.type)),
    queens = big.filter(s => g.get(s).type === 'q');
  if (!queens.length && big.length <= 6 && w.piece === 'k' && m.piece !== 'k' && !g.in_check()) return 9;
  // Endspiel: Der Freibauer hätte laufen sollen
  if (
    quiet &&
    calm &&
    big.length <= 6 &&
    w.piece === 'p' &&
    !w.captured &&
    m.piece !== 'p' &&
    grPassed(g, m.color).includes(w.from)
  )
    return 20;
  return grForced(m, ans);
}
// Nichts Genaueres passt, aber der Gegner hatte eine zwingende Antwort: Schach, Schlag oder Angriff auf Figuren. Das hätte man vor dem Zug gesehen.
function grForced(m, ans) {
  if (!ans) return null;
  // Schlägt er nur zurück, war es ein Tausch. Ob der falsch gerechnet war, hat Regel 12 oben schon geprüft.
  if (ans.captured) return m.captured && ans.to === m.to ? null : 11;
  return /[+#]/.test(ans.san) || ans.aims?.length ? 11 : null;
}
const grText = i => T('lp.rule' + i);
// Was in dieser Partie passiert ist, in einem Satz. Den besseren Zug verrät er nicht, den findet man gleich selbst.
function grSay(i, x) {
  const g = new Chess(x.fen);
  if (!mvUci(g, x.pre)) return '';
  const a = new Chess(g.fen()),
    b = new Chess(g.fen()),
    m = mvUci(a, x.mine),
    w = mvUci(b, x.best),
    o = { n: Math.floor(x.ply / 2) + 1, m: de(m.san), o: de(uciSan(new Chess(x.fen), x.pre)) };
  if (i === 2) {
    if (w?.captured && !m.captured && !b.moves({ verbose: true }).some(r => r.to === w.to))
      return T('gr.s2b', { ...o, s: w.to });
    const hit = x.reply && mvUci(new Chess(a.fen()), x.reply);
    return T('gr.s2', { ...o, s: hit?.captured ? hit.to : m.to });
  }
  if (i === 11 && x.reply && !b.in_checkmate()) {
    const c = new Chess(a.fen()),
      r = mvUci(c, x.reply),
      aims = r ? grAims(c, r, m.color) : [];
    if (r && /[+#]/.test(r.san)) return T(c.in_checkmate() ? 'gr.s11m' : 'gr.s11s', o);
    if (r?.captured) return T('gr.s11x', { ...o, s: r.to });
    if (aims.length) return T(aims.length > 1 ? 'gr.s11f' : 'gr.s11a', { ...o, s: aims[0] });
  }
  return T('gr.s' + i, o);
}
const grState = () => {
  const S = (HJ.s.gr ||= {});
  S.g ||= 0;
  S.r ||= {};
  return S;
};
// Nach jedem bewerteten eigenen Zug: Verstoß an der Partie merken
function grNote(g, last) {
  if (!last || !(last.drop >= GR_DROP) || !last.best || g.__start) return;
  const p = last.fb.split(' '),
    ply = (+p[5] - 1) * 2 + (p[1] === 'b' ? 1 : 0),
    h = g.history({ verbose: true }),
    m = h[ply],
    u = x => x.from + x.to + (x.promotion || '');
  if (!m || ply < 1) return;
  const x = new Chess();
  h.slice(0, ply - 1).forEach(y => x.move(y));
  const pre = u(h[ply - 1]),
    mine = u(m),
    opp = side === 'w' ? 'b' : 'w',
    mated = isMateFor(last.b, opp);
  const i = grRule({ fen: last.fb, pre, mine, best: last.best, reply: last.b.best || '', ply, mated });
  if (i == null) return;
  (g.__gr ||= []).push({
    i,
    ply,
    d: last.drop,
    san: m.san,
    x: {
      fen: x.fen(),
      pre,
      best: last.best,
      mine,
      reply: last.b.best || '',
      ply,
      t: mated ? 'mated' : isMateFor(last.a, side) ? 'mate' : [1, 2, 6, 12].includes(i) ? 'hang' : 'other',
      opp: curChar().n,
      day: hjToday(),
    },
  });
}
// Nach der Partie: höchstens zwei Grundsätze, die teuersten zuerst. Zurückgenommene Züge zählen nicht.
function grEnd(g) {
  const u = x => x.from + x.to + (x.promotion || ''),
    h = g.history({ verbose: true }),
    sum = new Map(),
    S = grState();
  for (const e of g.__gr || [])
    if (h[e.ply] && u(h[e.ply]) === e.x.mine) {
      const r = sum.get(e.i) || { i: e.i, d: 0, max: 0, say: '', x: [] };
      if (r.x.some(y => y.ply === e.ply)) continue;
      if (e.d > r.max) {
        r.max = e.d;
        r.say = grSay(e.i, e.x);
      }
      r.d += e.d;
      r.x.push(e.x);
      sum.set(e.i, r);
    }
  if ((CO.stats?.acc.length || 0) < 5 && !sum.size) return { top: [], kept: null };
  S.g++;
  for (const r of sum.values()) {
    const old = S.r[r.i],
      xs = [...r.x, ...(old?.x || [])].filter((y, k, L) => L.findIndex(z => mistKey(z) === mistKey(y)) === k);
    S.r[r.i] = { n: (old?.n || 0) + 1, g: S.g, day: hjToday(), d: r.d, x: xs.slice(0, 3) };
  }
  // Drei Partien ohne denselben Verstoß: einmal sagen, dass es besser geworden ist
  mistKeep();
  const kept = Object.keys(S.r)
    .map(Number)
    .find(i => !S.r[i].ok && !S.r[i].ext && S.g - S.r[i].g >= GR_KEEP);
  if (kept != null) S.r[kept].ok = 1;
  hjSave();
  return { top: [...sum.values()].sort((a, b) => b.d - a.d).slice(0, 2), kept: kept ?? null };
}
// Was zu einem Grundsatz zu üben ist: die eigenen Stellungen, dann die Übung zur Regel
function grSteps(i) {
  const r = grState().r[i],
    ok = mistState().ok;
  const own = (r?.x || []).map(x => ({ x, done: !!ok[mistKey(x)] }));
  return [...own, { done: (lpLoad().rules?.[i]?.day || '') >= (r?.day || '9') }];
}
// Offene Grundsätze, die jüngste Partie zuerst, darin der teuerste
function grOpen() {
  const S = HJ.s?.gr;
  if (!S?.r) return [];
  return Object.keys(S.r)
    .map(Number)
    .filter(i => i >= 0 && i < 22 && !S.r[i].ok && S.r[i].day >= hjToday(GR_DAYS) && grSteps(i).some(s => !s.done))
    .sort((a, b) => S.r[b].g - S.r[a].g || S.r[b].d - S.r[a].d);
}
function grAdvice() {
  const i = grOpen()[0];
  if (i == null) return null;
  return { id: 'advice', art: biKraft('bulb'), t: grText(i), why: T('gr.why'), go: () => grPage(i) };
}
// Eine eigene Stellung oder, ohne x, die Aufgabe zur Regel. Gemeinsamer Start für Seite und Ergebniskarte.
function grStart(i, x) {
  const back = TR.game;
  trainingLaunch({
    go: () => {
      if (!x) return lpExample(i);
      TC.inject = null;
      TC.mt = null;
      TC.p = null;
      TC.own = { t: x.t, list: [x], i: 0 };
      ls.set('ot-lsub', 'taktik');
      if (view === 'taktik') tacOpen();
      else guard(() => setView('taktik'));
    },
  });
  if (back) {
    TR.game = back;
    trainingBar(view);
  }
}
/* Der Trainer nennt den Grundsatz, dann kommen die eigenen Stellungen und zuletzt eine frische Übung. Golden ist der nächste Schritt. */
function grPage(i, back = T('tab.train')) {
  const steps = grSteps(i),
    next = steps.find(s => !s.done),
    game = naFor(i),
    co = coach(),
    more = grOpen().find(j => j !== i);
  const li = (s, k) => {
    const g = s.x && new Chess(s.x.fen);
    if (g) mvUci(g, s.x.pre);
    const h = s.x ? T('gr.pos', { n: Math.floor(s.x.ply / 2) + 1, m: de(uciSan(g, s.x.mine)) }) : T('gr.ex'),
      t = T(s.x ? 'gr.again' : 'lw.start');
    return `<li${s === next ? ' aria-current="step"' : ''}>${tdArt(biKraft(s.x ? BI_MIST[s.x.t] : 'sparkle'))}<div><h3>${s.done ? icon('check') : ''}${esc(h)}</h3><small>${esc(s.x ? T('today.game', { n: s.x.opp }) : T('gr.exsub'))}</small></div><button type="button" class="btn${s === next ? ' pri' : ''}" data-gr="${k}" aria-label="${esc(t + ': ' + h)}">${esc(t)}</button></li>`;
  };
  const w = hjPage(
    'grW',
    esc(grText(i)),
    `<div class="geCo grCo"><span class="geFace" role="img" aria-label="${esc(co.n)}"${hjAv(co.id)}></span><p>${esc(T('gr.intro'))} ${esc(T('lp.mind', { t: T('lp.limit' + i) }))}</p></div><ol class="miList lwSteps">${steps.map(li).join('')}${game ? `<li>${tdArt(naArt(game))}<div><h3>${esc(mgT(MG[game].t))}</h3><small>${esc(T('na.why'))}</small></div><button type="button" class="btn" id="grGame" data-game="${game}" aria-label="${esc(T('na.play', { t: mgT(MG[game].t) }))}">${esc(T('tab.play'))}</button></li>` : ''}</ol>${more != null ? `<p class="trMore"><button type="button" class="pvlink" id="grMore">${esc(grText(more))} ${icon('chevron', 'tdRight')}</button></p>` : ''}`,
    null,
    back,
  );
  w.querySelectorAll('[data-gr]').forEach(
    b =>
      (b.onclick = () => {
        const s = steps[+b.dataset.gr];
        pgClear();
        TR.back = { td: 'classRule', y: 0, gr: i };
        grStart(i, s.x);
      }),
  );
  if (game)
    w.querySelector('#grGame').onclick = () => {
      pgClear();
      naPlay(game, {
        t: T('train.back'),
        go: () => {
          TR.back = { td: 'classRule', y: 0, gr: i };
          goTab('train');
        },
      });
    };
  if (more != null) w.querySelector('#grMore').onclick = () => grPage(more, back);
}
// Der häufigste Grundsatz einer Fehlerart, ab zwei Belegen. Regel 11 ist die allgemeinste, sie kommt erst nach den genaueren. Aus den ersten zwanzig Stellungen, einmal gerechnet.
const GR_MOST = new WeakMap();
function grMost(list) {
  if (GR_MOST.has(list)) return GR_MOST.get(list);
  const n = {};
  for (const x of list.slice(0, 20))
    try {
      const g = new Chess(x.fen);
      if (!mvUci(g, x.pre)) continue;
      const i = grRule({
        fen: g.fen(),
        pre: x.pre,
        mine: x.mine,
        best: x.best,
        reply: x.reply || '',
        ply: x.ply ?? 99,
        mated: x.t === 'mated',
      });
      if (i != null) n[i] = (n[i] || 0) + 1;
    } catch (e) {
      stErr(e);
    }
  const top = Object.entries(n)
      .filter(x => x[1] >= 2)
      .sort((a, b) => (a[0] === '11') - (b[0] === '11') || b[1] - a[1])[0],
    out = top ? +top[0] : null;
  GR_MOST.set(list, out);
  return out;
}
// Auch Online-Partien und Importe zeigen, was sich wiederholt: Ist gerade kein Grundsatz offen, kommt der häufigste aus den
// Fehlern der letzten zwei Wochen dazu, ab zwei Belegen. ext: Ob es besser wird, zählt der Trainer nur in Botpartien, hier behauptet er nichts.
function grFromGames() {
  if (!MISTS.by || grOpen().length) return;
  const S = grState(),
    by = {},
    since = Date.now() / 1000 - GR_DAYS * 86400;
  for (const y of Object.values(MISTS.by)
    .flat()
    .filter(y => y.at > since && y.mine)
    .sort((a, b) => b.at - a.at)
    .slice(0, 40))
    try {
      const g = new Chess(y.fen),
        p = y.fen.split(' '),
        ply = y.ply ?? (+p[5] - 1) * 2 + (p[1] === 'b' ? 1 : 0) + 1;
      if (!mvUci(g, y.pre)) continue;
      const i = grRule({
        fen: g.fen(),
        pre: y.pre,
        mine: y.mine,
        best: y.best,
        reply: y.reply || '',
        ply,
        mated: y.t === 'mated',
      });
      if (i != null)
        (by[i] ||= []).push({
          fen: y.fen,
          pre: y.pre,
          best: y.best,
          mine: y.mine,
          reply: y.reply || '',
          ply,
          t: y.t,
          opp: y.opp || '?',
          day: hjDayOf(y.at * 1000),
          loss: y.loss || 0,
        });
    } catch (e) {
      stErr(e);
    }
  const top = Object.entries(by)
    .filter(([i, L]) => L.length >= 2 && (S.r[i]?.day || '') < L[0].day)
    .sort(
      (a, b) =>
        (a[0] === '11') - (b[0] === '11') || b[1].length - a[1].length || b[1][0].day.localeCompare(a[1][0].day),
    )[0];
  if (!top) return;
  const [i, L] = top;
  S.r[i] = {
    n: (S.r[i]?.n || 0) + 1,
    g: S.g,
    day: L[0].day,
    d: L.reduce((n, y) => n + y.loss, 0) / 100,
    x: L.slice(0, 3).map(({ loss, ...y }) => y),
    ext: 1,
  };
  hjSave();
}
// Zwei Geräte: Es gilt der Stand mit mehr Partien.
const grMerge = (a, b) => (!a || !b ? a || b : (b.g || 0) > (a.g || 0) ? b : a);
{
  const c0 = coReview;
  coReview = async function () {
    const g = game,
      old = CO.last,
      r = await c0.apply(this, arguments);
    try {
      if (game === g && CO.last !== old && !EX.on) grNote(g, CO.last);
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
// Vor der nächsten Partie ein Satz zur Erinnerung, solange der Grundsatz noch offen ist
{
  const s0 = spStart;
  spStart = function () {
    const r = s0.apply(this, arguments);
    try {
      const S = HJ.s?.gr,
        i =
          S?.r &&
          Object.keys(S.r)
            .map(Number)
            .filter(i => !S.r[i].ok && S.r[i].day >= hjToday(GR_DAYS))
            .sort((a, b) => S.r[b].g - S.r[a].g || S.r[b].d - S.r[a].d)[0];
      if (i != null && coachOn() && mode === 'play' && !EX.on && !game?.__start)
        coSay(T('gr.mind', { r: grText(i) }), '');
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
