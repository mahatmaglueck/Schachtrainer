/* ================= Gegner-Training: aus euren letzten Partien lernen =================
   Ergänzt „Trainieren → Gegner“ um alles, was aus den eigenen Partien gegen diesen Gegner kommt:
   1+2 seine Eröffnungen/Verteidigungen (Baum um eure echten Partien erweitert),
   3 deine Fehler gegen ihn als Aufgaben, 4 seine Fehler (und welche du übersehen hast),
   5 ein Duell-Plan des Trainers und danach direkt die Revanche.
   Partien: Server-Archiv (Quelle „trainer“) und lokal die letzten 10 je Gegner.
   Analyse: Stockfish im Browser, einmal je Partie, Ergebnis in localStorage (ot-gta). */
const GT_N = 10,
  GT_MS = 110,
  GT_PLY = 90;
const GT = { c: null, games: [], busy: false, done: 0, tot: 0, stop: false, gen: 0 };
const gtNameOk = (c, s) => !!s && (s === oppLabel(c) || s.startsWith(c.n + ' (') || s.startsWith(c.n + '-Bot'));
function gtCache() {
  try {
    return JSON.parse(ls.get('ot-gta', '{}')) || {};
  } catch (e) {
    return {};
  }
}
function gtCacheSet(k, v) {
  const C = gtCache();
  C[k] = v;
  const ks = Object.keys(C);
  if (ks.length > 80)
    ks.sort((a, b) => (C[a].t || 0) - (C[b].t || 0))
      .slice(0, ks.length - 80)
      .forEach(x => delete C[x]);
  ls.set('ot-gta', JSON.stringify(C));
}
function gtLocal(id) {
  try {
    return JSON.parse(ls.get('ot-gtg-' + id, '[]')) || [];
  } catch (e) {
    return [];
  }
}
const gtGid = pgn => {
  const m = /\[GameId "([^"]+)"\]/.exec(pgn || '');
  return m ? m[1] : null;
};
function gtParse(pgn) {
  const c = new Chess();
  try {
    if (!c.load_pgn(pgn, { sloppy: true })) return null;
  } catch (e) {
    return null;
  }
  const h = c.history({ verbose: true });
  return h.length ? h.map(m => m.from + m.to + (m.promotion || '')) : null;
}
/* Partien gegen c sammeln: lokal + Server, neueste zuerst, höchstens GT_N */
async function gtGames(c) {
  const C = gtCache(),
    out = [],
    seen = new Set();
  gtLocal(c.id).forEach(x => {
    const gid = gtGid(x.pgn) || hash(x.pgn);
    if (seen.has(gid)) return;
    seen.add(gid);
    const k = 'l' + gid;
    let e = C[k];
    if (!e) {
      const u = gtParse(x.pgn);
      if (!u) return;
      e = { u, my: x.my, res: x.res, t: x.t || 0 };
      gtCacheSet(k, e);
    }
    out.push({ k, ...e });
  });
  if (window.__SERVER) {
    try {
      const r = await api('/api/games?source=trainer&limit=100'),
        L = ((r && r.games) || []).filter(
          g =>
            gtNameOk(c, g.my_color == 'w' ? g.black : g.white) ||
            (!g.my_color && (gtNameOk(c, g.white) || gtNameOk(c, g.black))),
        );
      for (const g of L.slice(0, GT_N * 2)) {
        if (out.length >= GT_N * 2) break;
        const k = 's' + g.id;
        let e = C[k];
        if (!e) {
          try {
            const d = await api('/api/games/' + g.id);
            const gid = gtGid(d.pgn);
            if (gid && seen.has(gid)) continue;
            const u = gtParse(d.pgn);
            if (!u) continue;
            e = {
              u,
              my: g.my_color || (gtNameOk(c, g.black) ? 'w' : 'b'),
              res: g.result,
              t: (g.played_at || 0) * 1000,
              gid,
            };
            gtCacheSet(k, e);
          } catch (x) {
            stErr(x);
            continue;
          }
        }
        if (e.gid && seen.has(e.gid)) continue;
        if (e.gid) seen.add(e.gid);
        out.push({ k, ...e });
      }
    } catch (e) {
      stErr(e);
    }
  }
  return out.sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, GT_N);
}
const gtPh = (i, fen) =>
  i < 20 ? 'eroeffnung' : (fen.split(' ')[0].match(/[qrbnQRBN]/g) || []).length <= 6 ? 'endspiel' : 'mittelspiel';
/* Eine Partie mit Stockfish durchgehen: Fehler beider Seiten */
async function gtAnalyse(e, isCur) {
  const g = new Chess(),
    fens = [g.fen()],
    sans = [];
  for (const u of e.u.slice(0, GT_PLY)) {
    const m = mvUci(g, u);
    if (!m) break;
    sans.push(m.san);
    fens.push(g.fen());
  }
  const ev = [];
  for (const f of fens) {
    if (!isCur()) return null;
    ev.push(await evalPos(f, GT_MS));
  }
  const me = [],
    his = [],
    dd = [];
  for (let i = 0; i < sans.length; i++) {
    const a = ev[i],
      b = ev[i + 1],
      mover = fens[i].split(' ')[1];
    if (!a || !b || a.src == 'keine' || b.src == 'keine') {
      dd.push(0);
      continue;
    }
    const d = pov(a, mover) - pov(b, mover);
    dd.push(d);
    if (d < 0.15 || !a.best) continue;
    const mine = mover == e.my,
      best = uciSan(new Chess(fens[i]), a.best),
      ph = gtPh(i, fens[i]);
    if (mine) {
      const hang = ownHang(fens[i], fens[i + 1], b.best);
      me.push({ kind: 'me', fen: fens[i], san: sans[i], refute: a.best, best, loss: Math.round(d * 100), ph, hang, i });
    } else if (b.best)
      his.push({
        kind: 'his',
        fen: fens[i + 1],
        san: sans[i],
        refute: b.best,
        best,
        loss: Math.round(d * 100),
        ph,
        i: i + 1,
      });
  }
  his.forEach(x => {
    x.missed = (dd[x.i] || 0) >= 0.12;
  });
  return { me, his, t: Date.now() };
}
async function gtLoad(c) {
  const gen = ++GT.gen;
  GT.c = c;
  GT.games = [];
  GT.busy = true;
  GT.done = 0;
  GT.tot = 0;
  gtRefresh();
  let L = [];
  try {
    L = await gtGames(c);
  } catch (e) {
    stErr(e);
  }
  if (GT.gen != gen) return;
  GT.games = L;
  gtBook(c);
  GT.tot = L.filter(x => !x.an).length;
  gtRefresh();
  const isCur = () => GT.gen == gen && mode == 'prep' && PR.c && PR.c.id == c.id;
  for (const e of L) {
    if (e.an) continue;
    if (!isCur()) break;
    try {
      const an = await gtAnalyse(e, isCur);
      if (!an) break;
      e.an = an;
      const { k, ...rest } = e;
      gtCacheSet(k, rest);
    } catch (x) {
      stErr(x);
    }
    GT.done++;
    if (isCur()) gtRefresh();
  }
  if (GT.gen == gen) {
    GT.busy = false;
    gtRefresh();
  }
}
/* Bausteine 1+2: eure echten Partien in seinen Eröffnungsbaum einrechnen (erste 16 Halbzüge) */
function gtBook(c) {
  if (!PR.data || !PR.data.book || PR.c !== c) return;
  const B = PR.data.book;
  if (B.__gt) return;
  B.__gt = 1;
  B.me = B.me || {};
  B.opp = B.opp || {};
  GT.games.forEach(e => {
    const g = new Chess(),
      his = e.my == 'w' ? 'b' : 'w',
      sc = e.res == '1/2-1/2' ? 0.5 : e.res == (his == 'w' ? '1-0' : '0-1') ? 1 : 0;
    for (const u of e.u.slice(0, 16)) {
      const k = prepKey(g);
      if (g.turn() == his) {
        (B.me[k] = B.me[k] || {})[u] = (B.me[k][u] || 0) + 1;
      } else {
        const o = (B.opp[k] = B.opp[k] || {});
        o[u] = o[u] || [0, 0];
        o[u][0]++;
        o[u][1] += sc;
      }
      if (!mvUci(g, u)) break;
    }
  });
}
function gtRefresh() {
  try {
    if (view == 'gegner' && mode == 'prep') {
      renderTrainList();
      if (PR.gtPlan) draw();
    }
  } catch (e) {
    stErr(e);
  }
}
const gtAll = k => GT.games.flatMap(e => (e.an && e.an[k]) || []);
function gtList(k) {
  return gtAll(k)
    .slice()
    .sort((a, b) => (b.missed ? 1 : 0) - (a.missed ? 1 : 0) || b.loss - a.loss)
    .slice(0, 12);
}
/* ---------- Einstieg in die Liste unter „Trainieren → Gegner“ ---------- */
{
  const r0 = renderTrainList;
  renderTrainList = function () {
    r0.apply(this, arguments);
    try {
      gtTrainRows();
    } catch (e) {
      stErr(e);
    }
  };
}
function gtTrainRows() {
  const box = $('gtrain') && $('gtrain').querySelector('.tbox'),
    c = PR.c;
  if (!box || !c) return;
  if (GT.c !== c && !GT.busy) return;
  const s = gstat(),
    st = k => (s[k] && s[k].n ? `${s[k].ok}/${s[k].n} ${stT(['richtig', 'correct'])}` : '');
  const me = gtAll('me'),
    his = gtAll('his'),
    miss = his.filter(x => x.missed).length,
    n = GT.games.length;
  const row = (t, sub, btn, ex) =>
    `<div class="trow gtrow"><div class="tgh"><b>${esc(t)}</b><small>${esc(sub)}${ex ? ' · ' + esc(ex) : ''}</small></div><div class="tgb">${btn}</div></div>`;
  const bt = (k, t) =>
    `<button class="btn tl sm gt${PR.gtKey == k && (PR.gtPlan || (PR.drill && PR.drill.key == 'gt:' + k)) ? ' on' : ''}" data-gt="${k}">${esc(t)}</button>`;
  const prog = GT.busy
    ? GT.tot
      ? stT(['Analysiere eure Partien … {a} von {b}', 'Analysing your games … {a} of {b}'])
          .replace('{a}', Math.min(GT.done + 1, GT.tot))
          .replace('{b}', GT.tot)
      : stT(['Lade eure Partien …', 'Loading your games …'])
    : '';
  let h = row(
    stT(['Duell-Plan', 'Duel plan']),
    n == 1
      ? stT(['Aus eurer letzten Partie', 'From your last game'])
      : n
        ? stT(['Aus euren letzten {n} Partien', 'From your last {n} games']).replace('{n}', n)
        : stT(['Noch keine Partien gegeneinander', 'No games against each other yet']),
    bt('plan', stT(['Ansehen', 'View'])),
    prog,
  );
  if (n) {
    h += row(
      stT(['Deine Fehler gegen {n}', 'Your mistakes against {n}']).replace('{n}', c.n),
      me.length
        ? (Math.min(me.length, 12) == 1
            ? stT(['1 Stellung', '1 position'])
            : stT(['{k} Stellungen', '{k} positions'])
          ).replace('{k}', Math.min(me.length, 12))
        : GT.busy
          ? '…'
          : stT(['Keine groben Fehler gefunden', 'No big mistakes found']),
      me.length ? bt('me', stT(['Lösen', 'Solve'])) : '',
      st('gt:me'),
    );
    h += row(
      stT(['Fehler von {n} in euren Partien', '{n}’s mistakes in your games']).replace('{n}', c.n),
      his.length
        ? (Math.min(his.length, 12) == 1
            ? stT(['1 Stellung, {m} davon übersehen', '1 position, {m} of them missed'])
            : stT(['{k} Stellungen, {m} davon übersehen', '{k} positions, {m} of them missed'])
          )
            .replace('{k}', Math.min(his.length, 12))
            .replace('{m}', miss)
        : GT.busy
          ? '…'
          : stT(['Keine groben Fehler gefunden', 'No big mistakes found']),
      his.length ? bt('his', stT(['Bestrafen', 'Punish'])) : '',
      st('gt:his'),
    );
  }
  box.insertAdjacentHTML('afterbegin', h);
  box.querySelectorAll('[data-gt]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.gt;
        ksZu();
        if (k == 'plan') gtPlanOpen();
        else gtDrill(k);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
  );
}
/* ---------- Bausteine 3+4: Aufgaben aus euren Partien (nutzt den vorhandenen Drill) ---------- */
function gtDrill(k) {
  const list = gtList(k);
  if (!list.length) return;
  PR.gtPlan = false;
  PR.gtKey = k;
  PR.mode = 'drill';
  PR.drill = { list, i: 0, state: 'try', hinted: false, msg: '', ok: 0, key: 'gt:' + k };
  $('nav').classList.add('hide');
  pdLoad();
  renderTrainList();
}
{
  const g0 = gstatAdd;
  gstatAdd = function (k, ok) {
    if (k == 'drill' && PR.drill && PR.drill.key) k = PR.drill.key;
    if (ok && PR.drill && PR.drill.key) gtMark('prep');
    return g0(k, ok);
  };
}
{
  const d0 = drillCard;
  drillCard = function () {
    const d = PR.drill,
      x = d && d.list[d.i];
    if (!x || !x.kind) return d0.apply(this, arguments);
    gtDrillCard(d, x);
  };
}
function gtBub(tx, kind) {
  const co = coach();
  return `<div class="cobub one gtbub ${kind || ''}" data-voice="${co.id}"><span class="coav"${hjAv(co.id)}>${co.e}</span><div class="cotx"><b>${esc(co.n)}</b>${tx}</div></div>`;
}
const GT_PH = () => ({
  eroeffnung: stT(['Eröffnung', 'Opening']),
  mittelspiel: stT(['Mittelspiel', 'Middlegame']),
  endspiel: stT(['Endspiel', 'Endgame']),
});
function gtDrillCard(d, x) {
  const c = PR.c,
    sol = () => esc(de(uciSan(new Chess(x.fen), x.refute)));
  let tx, lb;
  if (x.kind == 'me') {
    lb =
      d.state == 'ok'
        ? stT(['Richtig!', 'Correct!'])
        : d.state == 'show'
          ? stT(['Lösung', 'Solution'])
          : stT(['Finde den besseren Zug', 'Find the better move']);
    tx =
      esc(
        stT([
          'In eurer Partie hast du hier {m} gespielt – das hat dich etwa {p} % Gewinnchance gekostet.',
          'In your game you played {m} here – it cost you about {p} % winning chance.',
        ])
          .replace('{m}', de(x.san))
          .replace('{p}', x.loss),
      ) +
      (x.hang ? ' ' + esc(stT(['Danach hing eine Figur.', 'After that a piece was hanging.'])) : '') +
      ' ' +
      (d.state == 'ok'
        ? esc(stT(['Genau: {m} war besser.', 'Exactly: {m} was better.']).replace('{m}', '\u0001')).replace(
            '\u0001',
            '<b>' + sol() + '</b>',
          )
        : d.state == 'show'
          ? esc(stT(['Besser war {m}.', '{m} was better.']).replace('{m}', '\u0001')).replace(
              '\u0001',
              '<b>' + sol() + '</b>',
            )
          : esc(stT(['Was wäre besser gewesen?', 'What would have been better?'])));
  } else {
    lb =
      d.state == 'ok'
        ? stT(['Richtig!', 'Correct!'])
        : d.state == 'show'
          ? stT(['Lösung', 'Solution'])
          : stT(['Bestrafe den Fehler', 'Punish the mistake']);
    tx =
      esc(
        stT([
          'In eurer Partie spielte {n} hier {m} (≈ {p} % Gewinnchance verschenkt).',
          'In your game {n} played {m} here (≈ {p} % winning chance thrown away).',
        ])
          .replace('{n}', c.n)
          .replace('{m}', de(x.san))
          .replace('{p}', x.loss),
      ) +
      (x.missed ? ' <b>' + esc(stT(['Du hast es damals übersehen.', 'You missed it back then.'])) + '</b>' : '') +
      ' ' +
      (d.state == 'ok'
        ? esc(stT(['Genau: {m} nutzt das aus.', 'Exactly: {m} exploits it.']).replace('{m}', '\u0001')).replace(
            '\u0001',
            '<b>' + sol() + '</b>',
          )
        : d.state == 'show'
          ? esc(stT(['Die Strafe wäre {m}.', 'The punishment would be {m}.']).replace('{m}', '\u0001')).replace(
              '\u0001',
              '<b>' + sol() + '</b>',
            )
          : esc(stT(['Finde den Zug, der das ausnutzt.', 'Find the move that exploits it.'])));
  }
  if (d.msg) tx += `<br><small>${esc(d.msg)}</small>`;
  $('onum').textContent = `${d.i + 1}/${d.list.length}`;
  $('olabel').textContent = lb;
  $('oside').textContent = GT_PH()[x.ph] || '';
  $('otext').innerHTML = gtBub(`<p>${tx}</p>`, d.state == 'ok' ? 'praise' : '');
  extRow(
    d.state == 'try' ? (d.hinted ? stT(['Lösung', 'Solution']) : stT(['Tipp', 'Hint'])) : stT(['Nochmal', 'Again']),
    d.i + 1 < d.list.length ? stT(['Weiter', 'Next']) : stT(['Fertig', 'Done']),
  );
  $('prepa').disabled = false;
}
/* ---------- Baustein 5: Duell-Plan ---------- */
function gtPlanOpen() {
  PR.gtPlan = true;
  PR.gtKey = 'plan';
  PR.drill = null;
  PR.mode = 'explore';
  PR.q = null;
  PR.g = new Chess();
  PR.redo = [];
  boardClear();
  gtMark('prep');
  draw();
  renderTrainList();
}
{
  const a = prepExplore;
  prepExplore = function () {
    PR.gtPlan = false;
    PR.gtKey = null;
    return a.apply(this, arguments);
  };
}
{
  const a = startQuiz;
  startQuiz = function () {
    PR.gtPlan = false;
    PR.gtKey = null;
    return a.apply(this, arguments);
  };
}
{
  const a = startRep;
  startRep = function () {
    PR.gtPlan = false;
    PR.gtKey = null;
    return a.apply(this, arguments);
  };
}
{
  const a = startPdrill;
  startPdrill = function () {
    PR.gtPlan = false;
    PR.gtKey = null;
    return a.apply(this, arguments);
  };
}
{
  const ar = prepArrows;
  prepArrows = function () {
    return PR.gtPlan && !PR.drill ? [] : ar.apply(this, arguments);
  };
}
{
  const c0 = prepCard;
  prepCard = function () {
    if (PR.gtPlan && !PR.drill) return gtPlanCard();
    return c0.apply(this, arguments);
  };
}
{
  const a0 = prepA,
    b0 = prepB;
  prepA = function () {
    if (PR.gtPlan && !PR.drill) {
      const k = gtAll('me').length ? 'me' : gtAll('his').length ? 'his' : null;
      if (k) gtDrill(k);
      else startQuiz(hasCol('w') ? 'w' : 'b');
      return;
    }
    return a0.apply(this, arguments);
  };
  prepB = function () {
    if (PR.gtPlan && !PR.drill) {
      gtRematch();
      return;
    }
    return b0.apply(this, arguments);
  };
}
function gtRematch() {
  const c = PR.c;
  if (!c) return;
  PR.gtPlan = false;
  SP.c = c.id;
  ls.set('ot-char', c.id);
  SP.startMoves = null;
  setView('spiel');
  try {
    newBotGame(curChar());
  } catch (e) {
    stErr(e);
  }
}
function gtTop(arr) {
  const m = {};
  arr.forEach(x => {
    if (x) m[x] = (m[x] || 0) + 1;
  });
  return Object.entries(m).sort((a, b) => b[1] - a[1])[0] || null;
}
function gtPlanText() {
  const c = PR.c,
    L = GT.games,
    out = [],
    ph = {
      eroeffnung: stT(['in der Eröffnung', 'in the opening']),
      mittelspiel: stT(['im Mittelspiel', 'in the middlegame']),
      endspiel: stT(['im Endspiel', 'in the endgame']),
    };
  if (!L.length) {
    out.push(
      stT([
        'Ihr habt noch keine Partien gegeneinander. Spiel eine Partie gegen {n} – danach mache ich dir aus euren Partien einen genauen Plan.',
        'You haven’t played each other yet. Play a game against {n} – afterwards I’ll build an exact plan from your games.',
      ]).replace('{n}', c.n),
    );
    if ((c.ow || []).length)
      out.push(
        stT(['Mit Weiß spielt {n} gern {o}.', 'With White {n} likes to play {o}.'])
          .replace('{n}', c.n)
          .replace('{o}', c.ow.slice(0, 2).join(' / ')),
      );
    if ((c.ob || []).length)
      out.push(
        stT(['Mit Schwarz greift {n} gern zu {o}.', 'With Black {n} likes to choose {o}.'])
          .replace('{n}', c.n)
          .replace('{o}', c.ob.slice(0, 2).join(' / ')),
      );
    return {
      out,
      todo: [
        stT(['Lerne die Eröffnungen von {n} (oben „Lernen“).', 'Learn {n}’s openings (“Learn” above).']).replace(
          '{n}',
          c.n,
        ),
      ],
    };
  }
  const res = e => (e.res == '1/2-1/2' ? 'd' : e.res == (e.my == 'w' ? '1-0' : '0-1') ? 'w' : 'l'),
    W = L.filter(e => res(e) == 'w').length,
    D = L.filter(e => res(e) == 'd').length,
    Lo = L.length - W - D;
  out.push(
    L.length == 1
      ? stT(['Eure bisher einzige Partie: {r}.', 'Your only game so far: {r}.']).replace(
          '{r}',
          W ? stT(['Sieg', 'Win']) : D ? stT(['Remis', 'Draw']) : stT(['Niederlage', 'Loss']),
        )
      : stT([
          'Eure letzten {n} Partien: {w} Siege, {d} Remis, {l} Niederlagen.',
          'Your last {n} games: {w} wins, {d} draws, {l} losses.',
        ])
          .replace('{n}', L.length)
          .replace('{w}', W)
          .replace('{d}', D)
          .replace('{l}', Lo),
  );
  const opName = (e, col) => (e.my != col ? null : ((detectOpening(START_FEN, e.u, {}) || {}).line || {}).name);
  const ow = gtTop(L.map(e => opName(e, 'b'))),
    ob = gtTop(L.map(e => opName(e, 'w')));
  if (ow)
    out.push(
      stT(['Hatte {n} Weiß, wurde es meist {o}.', 'When {n} had White, it mostly became {o}.'])
        .replace('{n}', c.n)
        .replace('{o}', ow[0]),
    );
  if (ob)
    out.push(
      stT(['Hatte {n} Schwarz, wurde es meist {o}.', 'When {n} had Black, it mostly became {o}.'])
        .replace('{n}', c.n)
        .replace('{o}', ob[0]),
    );
  const an = L.filter(e => e.an),
    me = gtAll('me'),
    his = gtAll('his'),
    todo = [];
  if (!an.length) {
    out.push(
      stT([
        'Die Analyse eurer Partien läuft noch – gleich weiß ich mehr.',
        'The analysis of your games is still running – I’ll know more shortly.',
      ]),
    );
    return { out, todo };
  }
  const pm = gtTop(me.map(x => x.ph)),
    hang = me.filter(x => x.hang).length;
  if (pm)
    out.push(
      stT(['Deine meisten Fehler passieren {p} ({k} von {m}).', 'Most of your mistakes happen {p} ({k} of {m}).'])
        .replace('{p}', ph[pm[0]])
        .replace('{k}', pm[1])
        .replace('{m}', me.length),
    );
  if (hang >= 2)
    out.push(
      stT([
        '{k}-mal stand danach eine Figur ungeschützt. Frag dich vor jedem Zug: Was greift {n} an, was hängt?',
        '{k} times a piece was left unprotected afterwards. Before every move ask: what is {n} attacking, what is hanging?',
      ])
        .replace('{k}', hang)
        .replace('{n}', c.n),
    );
  const phh = gtTop(his.map(x => x.ph)),
    miss = his.filter(x => x.missed).length;
  if (phh)
    out.push(
      stT(['{n} patzt am ehesten {p}.', '{n} slips up most often {p}.']).replace('{n}', c.n).replace('{p}', ph[phh[0]]),
    );
  if (miss)
    out.push(
      stT([
        '{k} Fehler von {n} hast du nicht bestraft – da lagen Punkte auf dem Brett.',
        'You didn’t punish {k} of {n}’s mistakes – there were points on the board.',
      ])
        .replace('{n}', c.n)
        .replace('{k}', miss),
    );
  if (me.length)
    todo.push(
      stT(['Löse deine {k} Fehlerstellungen gegen {n}.', 'Solve your {k} mistake positions against {n}.'])
        .replace('{k}', Math.min(me.length, 12))
        .replace('{n}', c.n),
    );
  if (miss)
    todo.push(
      stT([
        'Übe „Bestrafen“ – genau die Chancen, die du verpasst hast.',
        'Practise “Punish” – exactly the chances you missed.',
      ]),
    );
  if ((pm && pm[0] == 'eroeffnung') || Lo > W)
    todo.push(
      stT([
        'Lerne die Eröffnungen von {n}, damit du nicht schon früh schlechter stehst.',
        'Learn {n}’s openings so you aren’t worse early on.',
      ]).replace('{n}', c.n),
    );
  return { out, todo };
}
function gtPlanCard() {
  const c = PR.c;
  if (!c) return;
  const P = gtPlanText();
  $('otitle').textContent = `${c.e} ${stT(['Duell-Plan gegen {n}', 'Duel plan against {n}']).replace('{n}', c.n)}`;
  $('oprogtx').textContent = '';
  try {
    $('otrack').innerHTML = '';
  } catch (e) {}
  $('onum').textContent = '';
  $('olabel').textContent = stT(['Dein Plan für die Revanche', 'Your plan for the rematch']);
  $('oside').textContent = GT.busy ? '…' : '';
  const tx =
    `<p>${P.out.map(esc).join(' ')}</p>` +
    (P.todo.length
      ? `<p><b>${esc(stT(['So bereitest du dich vor:', 'How to prepare:']))}</b></p><ol class="gtodo">${P.todo.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`
      : '');
  $('otext').innerHTML = gtBub(tx, '');
  const hasDrill = gtAll('me').length || gtAll('his').length;
  extRow(
    hasDrill ? stT(['Fehler üben', 'Practise mistakes']) : stT(['Eröffnungen lernen', 'Learn openings']),
    stT(['Revanche spielen', 'Play rematch']),
  );
  $('prepa').disabled = false;
  $('prepb').disabled = false;
  $('preprow').classList.remove('hide');
}
/* Daten laden, sobald ein Gegner in der Vorbereitung geöffnet ist */
{
  const o0 = openPrep;
  openPrep = async function (id) {
    PR.gtPlan = false;
    PR.gtKey = null;
    const r = await o0.apply(this, arguments);
    try {
      if (PR.c && mode == 'prep') {
        if (GT.c !== PR.c || (!GT.games.length && !GT.busy)) gtLoad(PR.c);
        else {
          gtBook(PR.c);
          renderTrainList();
        }
      }
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
/* ---------- Nach der Partie: Partie merken, nach Niederlage das Training anbieten, Erfolg „Gut vorbereitet“ ---------- */
function gtMark(k) {
  const c = PR.c || GT.c;
  if (!c || !HJ.s) return;
  HJ.s.gt = HJ.s.gt || {};
  const o = (HJ.s.gt[c.id] = HJ.s.gt[c.id] || {});
  o[k] = Date.now();
  try {
    hjSave();
  } catch (e) {
    stErr(e);
  }
}
{
  const ce = coEnd;
  coEnd = function () {
    const r = ce.apply(this, arguments);
    try {
      gtAfterGame();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
function gtAfterGame() {
  if (view != 'spiel' || mode != 'play' || !game) return;
  const c = curChar(),
    res = hjEloRes();
  if (!res || !c || String(c.id).startsWith('ex_') || game.__start) return;
  try {
    const pgn = trainerPgn(),
      L = gtLocal(c.id),
      gid = gtGid(pgn);
    if (!L.some(x => gtGid(x.pgn) == gid)) {
      L.unshift({ pgn, my: side, res, t: Date.now() });
      ls.set('ot-gtg-' + c.id, JSON.stringify(L.slice(0, GT_N)));
    }
  } catch (e) {
    stErr(e);
  }
  if (GT.c && GT.c.id == c.id) {
    GT.c = null;
    GT.games = [];
  }
  const won = res == (side == 'w' ? '1-0' : '0-1'),
    o = (HJ.s.gt || {})[c.id];
  if (won && o && o.prep && Date.now() - o.prep < 14 * 864e5 && !o.win) {
    o.win = Date.now();
    HJ.s.xp = (HJ.s.xp || 0) + 30;
    try {
      hjSave();
    } catch (e) {
      stErr(e);
    }
    try {
      hjToast(stT(['Gut vorbereitet: Sieg gegen {n}!', 'Well prepared: win against {n}!']).replace('{n}', c.n), 30);
    } catch (e) {
      stErr(e);
    }
    return;
  }
}
function gtOpenFor(c) {
  guard(() => {
    ls.set('ot-gegner', c.id);
    ls.set('ot-usub', 'gegner');
    setView('gegner');
    setTimeout(() => {
      try {
        if (!PR.c || PR.c.id != c.id) openPrep(c.id).then(() => gtPlanOpen());
        else gtPlanOpen();
      } catch (e) {
        stErr(e);
      }
    }, 50);
  });
}
