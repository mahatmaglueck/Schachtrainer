/* ================= Üben → Gegner: Vorbereitung und Trainings ================= */
const PR = { c: null, data: null, g: new Chess(), redo: [], mode: 'explore', drill: null, q: null };
function prepKey(g) {
  const f = g.fen().split(' ');
  if (f[3] != '-' && !g.moves({ verbose: true }).some(m => m.flags.includes('e'))) f[3] = '-';
  return f.slice(0, 4).join(' ');
}
function pseudoBook(c) {
  const me = {},
    opp = {};
  [
    ['w', c.ow],
    ['b', c.ob],
  ].forEach(([col, prefs]) =>
    prefLines(prefs || []).forEach(l => {
      const g = new Chess();
      for (const u of l.uci) {
        const k = prepKey(g);
        if (g.turn() == col) {
          (me[k] = me[k] || {})[u] = (me[k][u] || 0) + 1;
        } else {
          const o = (opp[k] = opp[k] || {});
          o[u] = o[u] || [0, 0];
          o[u][0]++;
          o[u][1] += 0.5;
        }
        if (!mvUci(g, u)) break;
      }
    }),
  );
  return { me, opp };
}
function gegnerList() {
  return allOpp().filter(c => !c.bot || c.status == 'ready');
}
function gstat() {
  try {
    return JSON.parse(ls.get('ot-gt-' + (PR.c && PR.c.id), '{}')) || {};
  } catch (e) {
    return {};
  }
}
function gstatAdd(k, ok) {
  const s = gstat(),
    e = s[k] || { ok: 0, n: 0 };
  e.n++;
  if (ok) e.ok++;
  s[k] = e;
  ls.set('ot-gt-' + PR.c.id, JSON.stringify(s));
}
function hasCol(col) {
  if (!PR.data) return false;
  const me = PR.data.book.me || {};
  return Object.keys(me).some(k => k.split(' ')[1] == col);
}
function renderTrainList() {
  if (!PR.c) {
    $('gtrain').innerHTML = '';
    return;
  }
  const c = PR.c,
    s = gstat(),
    st = k => (s[k] && s[k].n ? `<small>${s[k].ok}/${s[k].n} richtig</small>` : ''),
    ms = (PR.data && PR.data.profile && PR.data.profile.analysis && PR.data.profile.analysis.mistakes) || [];
  const cur = PR.drill
    ? 'drill'
    : PR.mode == 'quiz'
      ? 'quiz:' + PR.q.col
      : PR.mode == 'rep'
        ? 'rep:' + PR.q.my
        : PR.mode;
  const sx = (a, b) =>
    [s[a] && s[a].n ? `Lernen ${s[a].ok}/${s[a].n}` : '', s[b] && s[b].n ? `Üben ${s[b].ok}/${s[b].n}` : '']
      .filter(Boolean)
      .join(' · ');
  const bt = (k, t) => `<button class="btn tl sm${k == cur ? ' on' : ''}" data-t="${k}">${t}</button>`;
  const grp = (t, sub, btns, ex) =>
    `<div class="trow"><div class="tgh"><b>${t}</b><small>${esc(sub)}${ex ? ' · ' + ex : ''}</small></div><div class="tgb">${btns}</div></div>`;
  $('gtrain').innerHTML =
    '<div class="tbox">' +
    (hasCol('w')
      ? grp(
          esc(T('sub.openings')),
          T('pick.white') + ' · ' + c.n,
          bt('quiz:w', 'Lernen') + bt('rep:b', 'Üben'),
          sx('quiz:w', 'rep:b'),
        )
      : '') +
    (hasCol('b')
      ? grp(
          esc(T('theme.defensiveMove')),
          T('pick.black') + ' · ' + c.n,
          bt('quiz:b', 'Lernen') + bt('rep:w', 'Üben'),
          sx('quiz:b', 'rep:w'),
        )
      : '') +
    (c.bot
      ? grp(
          esc(T('prep.errors', { n: c.n })),
          ms.length ? `${ms.length} Stellungen` : 'Bot neu bauen',
          bt('drill', 'Bestrafen'),
        )
      : '') +
    '</div>' +
    `<p class="hint tgx">Lernen: Du tippst, was ${esc(c.n)} spielt. · Üben: Du spielst gegen das Repertoire.</p>`;
  $('gtrain')
    .querySelectorAll('.tl')
    .forEach(
      b =>
        (b.onclick = () => {
          const k = b.dataset.t;
          if (k == 'explore') prepExplore();
          else if (k.startsWith('quiz')) startQuiz(k.split(':')[1]);
          else if (k.startsWith('rep')) startRep(k.split(':')[1]);
          else if (k == 'drill') startPdrill();
          renderGegner();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }),
    );
}
async function openPrep(id) {
  const c = gegnerList().find(x => x.id == id) || gegnerList()[0];
  if (!c) return;
  PR.c = c;
  PR.greet = 1;
  PR.data = null;
  PR.g = new Chess();
  PR.redo = [];
  PR.mode = 'explore';
  PR.drill = null;
  PR.q = null;
  if (c.id == id) ls.set('ot-gegner', c.id);
  extEnter('prep');
  flip = side == 'b';
  extRow('Trainer fragen', 'Spielen ab hier');
  $('nav').classList.remove('hide');
  draw();
  renderGegner();
  renderPrepInfo();
  if (c.bot) {
    try {
      PR.data = await api(`/api/bots/${c.bot}/prep`);
    } catch (e) {
      $('prepinfo').innerHTML = `<p class="hint">Vorbereitung nicht verfügbar: ${esc(e.message)}</p>`;
      return;
    }
  } else PR.data = { profile: null, book: pseudoBook(c) };
  if (mode != 'prep' || PR.c !== c) return;
  draw();
  renderGegner();
  renderPrepInfo();
  log('Vorbereitung', `gegen ${c.n} geöffnet`);
}
function prepExplore() {
  PR.greet = 1;
  PR.mode = 'explore';
  PR.drill = null;
  PR.q = null;
  PR.g = new Chess();
  PR.redo = [];
  boardClear();
  flip = side == 'b';
  extRow('Trainer fragen', 'Spielen ab hier');
  $('nav').classList.remove('hide');
  draw();
}
function hisCol() {
  return PR.mode == 'quiz' ? PR.q.col : PR.mode == 'rep' ? PR.q.his : side == 'w' ? 'b' : 'w';
}
function bookStats(g, his) {
  if (!PR.data) return null;
  const k = prepKey(g),
    b = PR.data.book;
  if (his) {
    const c = (b.me || {})[k];
    if (!c) return null;
    const tot = Object.values(c).reduce((a, x) => a + x, 0);
    return {
      his: true,
      tot,
      list: Object.entries(c)
        .map(([u, n]) => ({ u, n, p: n / tot }))
        .sort((a, b) => b.n - a.n),
    };
  }
  const c = (b.opp || {})[k];
  if (!c) return null;
  const tot = Object.values(c).reduce((a, x) => a + x[0], 0);
  return {
    his: false,
    tot,
    list: Object.entries(c)
      .map(([u, x]) => ({ u, n: x[0], p: x[0] / tot, score: x[0] ? x[1] / x[0] : null }))
      .sort((a, b) => b.n - a.n),
  };
}
function prepStats() {
  return bookStats(PR.g, PR.g.turn() == hisCol());
}
function prepArrows() {
  if (PR.drill) {
    const d = PR.drill,
      x = d.list[d.i];
    if (!x) return [];
    return d.state == 'show' || d.state == 'ok' ? [['b', x.refute.slice(0, 4)]] : [];
  }
  if (PR.mode == 'quiz' || PR.mode == 'rep') {
    const q = PR.q;
    return q.arrow ? [[q.arrowK || 'b', q.arrow.slice(0, 4)]] : [];
  }
  const st = prepStats();
  if (!st) return [];
  return st.list.slice(0, 4).map(m => [st.his ? 'x' : 'b', m.u.slice(0, 4), Math.max(0.06, 0.22 * m.p)]);
}
function prepSide() {
  const x = PR.drill?.list[PR.drill.i];
  const col = x ? (x.fen.split(' ')[1] === 'w' ? 'b' : 'w') : hisCol();
  return T(col === 'w' ? 'pick.white' : 'pick.black') + ' · ' + PR.c.n;
}
function prepCard() {
  const c = PR.c,
    g = PR.g,
    h = g.history();
  if (!c) return;
  if (CO.chat && (PR.mode != 'explore' || PR.drill || CO.cfen != g.fen())) coSay('');
  $('otitle').textContent = prepSide();
  $('oprogtx').textContent = h.length ? `Zug ${Math.ceil(h.length / 2)}` : '';
  $('otrack').innerHTML = '';
  let num = '',
    lb = '',
    sd = '',
    tx = '';
  if (h.length) {
    const i = h.length - 1;
    num = `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'}`;
    lb = de(h[i]);
  } else lb = 'Startstellung';
  if (PR.drill) {
    drillCard();
    return;
  }
  if (PR.mode == 'quiz' || PR.mode == 'rep') {
    const q = PR.q;
    sd = q.n ? (PR.mode == 'quiz' ? `Runde: ${q.ok}/${q.n}` : `Richtig: ${q.ok}/${q.n}`) : '';
    if (CO.on) {
      const co = coach();
      let t = q.msg || '';
      if (q.k == 'ask') t = PR.mode == 'quiz' ? esc(co.qz.replace('{n}', c.n)) : t.replace('Dein Zug.', esc(co.rp));
      if (q.k == 'ok') t = esc(coPick(co.pr)) + ' ' + t;
      if (PR.mode == 'rep' && !q.n && q.title) t = esc(q.title) + '<br>' + t;
      tx = t ? coBubHTML(t, q.k == 'ok' ? 'praise' : q.k == 'bad' ? 'crit' : '') : '';
    } else
      tx =
        (q.title ? `<b>${esc(q.title)}</b><br>` : '') +
        (q.k == 'ok' && PR.mode == 'quiz' ? 'Richtig! ' : '') +
        (q.msg || '');
    $('onum').textContent = num;
    $('olabel').textContent = lb;
    $('oside').textContent = sd;
    $('otext').innerHTML = tx;
    extRow(
      q.state == 'end' ? '—' : q.state == 'show' || q.state == 'ok' ? 'Tipp' : q.hinted ? 'Lösung' : 'Tipp',
      q.state == 'end' ? 'Neue Runde' : q.state == 'show' ? 'Weiter' : 'Neue Runde',
    );
    $('prepa').disabled = q.state != 'try';
    return;
  }
  $('prepa').disabled = false;
  if (h.length) PR.greet = 0;
  if (!PR.data) tx = 'Lade Daten …';
  else {
    const st = prepStats(),
      his = g.turn() == hisCol();
    sd = his ? c.n : 'Du';
    if (!st)
      tx = his
        ? `Hier hat ${esc(c.n)} keine Partien mehr – ab hier spielt der Bot nach Gefühl.`
        : 'Dazu gibt es in den Partien keine Daten. Zieh selbst auf dem Brett.';
    else if (st.his)
      tx =
        `${esc(c.n)} spielt hier${c.bot ? ` (${st.tot} Partien)` : ''}: ` +
        st.list
          .slice(0, 5)
          .map(
            m =>
              `<button class="pmv" data-u="${m.u}">${esc(de(uciSan(g, m.u)))} <small>${Math.round(m.p * 100)} %</small></button>`,
          )
          .join(' ');
    else
      tx = coPrepHTML(
        c,
        `${c.bot ? ` (${st.tot} Partien)` : ''}: ` +
          st.list
            .slice(0, 5)
            .map(
              m =>
                `<button class="pmv" data-u="${m.u}">${esc(de(uciSan(g, m.u)))} <small>${c.bot ? `${m.n}× · ${esc(c.n)} ${Math.round((m.score || 0) * 100)} %` : ''}</small></button>`,
            )
            .join(' '),
        '<br><small>Oder zieh selbst auf dem Brett.</small>',
      );
  }
  if (PR.greet && PR.data) tx = prepGreet() + (CO.on && tx && !/^<p/.test(tx) ? `<p class="pmoves">${tx}</p>` : tx);
  else if (CO.on && tx && !/^<p/.test(tx)) tx = `<p class="pmoves">${tx}</p>`;
  if (CO.on && tx) {
    const co = coach(),
      ask =
        SAMPLE && PR.data
          ? `<div class="coask pq"><input id="pqin" placeholder="Frag ${esc(co.n)} …" autocomplete="off"><button class="btn" id="pqgo">Fragen</button></div><button type="button" class="pqx" id="pqx">Erklär mir die Züge</button>`
          : '';
    const here = h.length
      ? `<button type="button" class="btn pri pqplay" id="pqplay">Ab hier gegen ${esc(c.n)} spielen</button>`
      : '';
    tx = `<div class="cobub one" data-ui="flush-left"><span class="coav"${hjAv(co.id)}>${co.e}</span><div class="cotx"><b>${esc(co.n)}</b>${tx}${here}${ask}</div></div>`;
  }
  $('onum').textContent = num;
  $('olabel').textContent = lb;
  $('oside').textContent = sd;
  $('otext').innerHTML = tx;
  bindGreet();
  $('otext')
    .querySelectorAll('.pmv')
    .forEach(
      b =>
        (b.onclick = e => {
          e.stopPropagation();
          prepPush(b.dataset.u);
        }),
    );
  {
    const qi = $('pqin'),
      go = () => {
        const q = (qi.value || '').trim();
        if (q) coChat(q);
      };
    if (qi) {
      qi.onkeydown = e => {
        if (e.key == 'Enter') go();
      };
      $('pqgo').onclick = go;
      $('pqx').onclick = () =>
        coChat(
          `Erklär mir kurz die Idee hinter den Zügen, die gegen ${PR.c.n} hier gespielt werden, und worauf ich achten muss.`,
        );
    }
  }
  extRow('Trainer fragen', 'Spielen ab hier');
  if (CO.on && PR.data) {
    $('preprow').classList.add('hide');
    if ($('pqplay'))
      $('pqplay').onclick = e => {
        e.stopPropagation();
        prepB();
      };
  }
}
function prepPush(u) {
  if (mvUci(PR.g, u)) {
    PR.redo = [];
    boardClear();
    draw();
  }
}
function prepTap(n) {
  if (PR.drill) {
    pdrillTap(n);
    return;
  }
  if (PR.mode == 'quiz') {
    quizTap(n);
    return;
  }
  if (PR.mode == 'rep') {
    repTap(n);
    return;
  }
  const r = extSel(n);
  if (r) prepPush(r.u);
}
function prepNav(d) {
  if (PR.mode != 'explore') return true;
  if (d < 0) {
    const m = PR.g.undo();
    if (m) PR.redo.push(m);
  } else {
    const m = PR.redo.pop();
    if (m) PR.g.move(m);
  }
  boardClear();
  draw();
  return true;
}
function prepA() {
  if (PR.drill) {
    drillA();
    return;
  }
  if (PR.mode == 'quiz') quizA();
  else if (PR.mode == 'rep') repA();
  else coChat();
}
function prepB() {
  if (PR.drill) {
    drillB();
    return;
  }
  if (PR.mode == 'quiz') {
    if (PR.q.state == 'show') {
      PR.q.state = 'wait';
      quizAdvance(PR.q.shown);
      return;
    }
    startQuiz(PR.q.col);
    return;
  }
  if (PR.mode == 'rep') {
    startRep(PR.q.my);
    return;
  }
  const moves = PR.g.history({ verbose: true }).map(m => m.from + m.to + (m.promotion || ''));
  spGuard(() => {
    SP.c = PR.c.id;
    ls.set('ot-char', SP.c);
    SP.startMoves = moves;
    setView('spiel');
  });
}
/* --- Seine Züge lernen (Quiz) --- */
function startQuiz(col) {
  PR.drill = null;
  PR.mode = 'quiz';
  PR.g = new Chess();
  PR.redo = [];
  PR.q = { col, state: 'wait', hinted: false, msg: '', ok: 0, n: 0, title: `Was spielt ${PR.c.n} hier?` };
  flip = col == 'b';
  boardClear();
  $('nav').classList.add('hide');
  draw();
  setTimeout(quizStep, 300);
}
function quizStep() {
  const q = PR.q,
    g = PR.g;
  if (PR.mode != 'quiz' || PR.q !== q) return;
  q.arrow = null;
  if (g.turn() != q.col) {
    const o = bookStats(g, false);
    if (!o || !o.list.length) {
      quizEnd('Hier enden die Partien zu dieser Stellung.');
      return;
    }
    const u = weighted(o.list.map(m => [m.u, m.n]));
    setTimeout(() => {
      if (PR.q !== q) return;
      mvUci(g, u);
      draw();
      quizStep();
    }, 450);
    return;
  }
  const st = bookStats(g, true);
  if (!st || st.tot < (PR.c.bot ? 2 : 1)) {
    quizEnd(`Ab hier hat ${PR.c.n} zu wenige Partien – Runde geschafft.`);
    return;
  }
  q.state = 'try';
  q.k = 'ask';
  q.hinted = false;
  q.counted = false;
  q.msg = `${g.turn() == 'w' ? 'Weiß' : 'Schwarz'} (${esc(PR.c.n)}) ist am Zug. Tippe den häufigsten Zug.`;
  boardClear();
  draw();
}
function quizEnd(t) {
  const q = PR.q;
  q.state = 'end';
  q.k = 'end';
  q.arrow = null;
  q.msg = `${esc(t)}<br><b>${q.ok} von ${q.n}</b> richtig erkannt.`;
  gstatAdd('quiz:' + q.col, q.n && q.ok / q.n >= 0.7);
  renderTrainList();
  draw();
}
function quizTap(n) {
  const q = PR.q;
  if (q.state != 'try') return;
  const r = extSel(n);
  if (!r) return;
  const st = bookStats(PR.g, true),
    f = st.list.find(m => m.u.slice(0, 4) == r.u.slice(0, 4)),
    top = st.list[0],
    san = de(r.mv.san);
  if (!q.counted) {
    q.n++;
    q.counted = true;
  }
  if (f && (f.p >= 0.2 || f === top)) {
    q.ok += q.hinted ? 0 : 1;
    q.state = 'ok';
    q.k = 'ok';
    boardClear();
    q.msg = `<b>${esc(san)}</b> spielt ${esc(PR.c.n)} in ${Math.round(f.p * 100)} %${f !== top ? ` – noch häufiger: ${esc(de(uciSan(PR.g, top.u)))} (${Math.round(top.p * 100)} %)` : ''}.`;
    mvUci(PR.g, r.u);
    draw();
    setTimeout(() => {
      if (PR.q === q) {
        q.state = 'wait';
        quizStep();
      }
    }, 900);
    return;
  }
  q.k = 'bad';
  q.msg = `${esc(san)} spielt ${esc(PR.c.n)} ${f ? `nur in ${Math.round(f.p * 100)} %` : 'hier nie'}. Versuch es nochmal oder nimm einen Tipp.`;
  draw();
  boardNo($('board'), r.u.slice(2, 4));
  coFly('nachdenklich', r.u.slice(2, 4), {
    text: f
      ? L2('Selten gespielt – nochmal?', 'Rarely played – again?')
      : L2('Noch nie gespielt – nochmal?', 'Never played – again?'),
  });
}
function quizA() {
  const q = PR.q;
  if (q.state != 'try') return;
  const top = bookStats(PR.g, true).list[0];
  if (!q.hinted) {
    q.hinted = true;
    q.k = 'hint';
    hintSq = top.u.slice(0, 2);
    q.msg = 'Tipp: Diese Figur zieht am häufigsten.';
    draw();
    return;
  }
  if (!q.counted) {
    q.n++;
    q.counted = true;
  }
  q.state = 'show';
  q.k = 'show';
  hintSq = null;
  q.arrow = top.u;
  q.arrowK = 'x';
  q.shown = top.u;
  q.msg = `Am häufigsten gespielt <b>${esc(de(uciSan(PR.g, top.u)))}</b> (${Math.round(top.p * 100)} %).`;
  draw();
}
function quizAdvance(u) {
  boardClear();
  PR.q.arrow = null;
  mvUci(PR.g, u);
  draw();
  setTimeout(quizStep, 300);
}
/* --- Eigene Eröffnung/Verteidigung gegen seine Züge üben --- */
function startRep(my) {
  PR.drill = null;
  PR.mode = 'rep';
  PR.g = new Chess();
  PR.redo = [];
  PR.q = {
    my,
    his: my == 'w' ? 'b' : 'w',
    state: 'wait',
    hinted: false,
    msg: '',
    ok: 0,
    n: 0,
    title:
      my == 'w'
        ? `Du eröffnest – ${PR.c.n} verteidigt wie in den Partien.`
        : `${PR.c.n} eröffnet wie in den Partien – du antwortest.`,
  };
  flip = my == 'b';
  boardClear();
  $('nav').classList.add('hide');
  draw();
  setTimeout(repStep, 300);
}
function repStep() {
  const q = PR.q,
    g = PR.g;
  if (PR.mode != 'rep' || PR.q !== q) return;
  q.arrow = null;
  if (g.history().length >= 24) {
    repEnd('Stark – 12 Züge gegen das Repertoire geschafft.');
    return;
  }
  if (g.turn() == q.his) {
    const st = bookStats(g, true);
    if (!st || !st.list.length) {
      repEnd(`Ab hier hat ${PR.c.n} keine Partien mehr – Runde geschafft.`);
      return;
    }
    const u = weighted(st.list.map(m => [m.u, m.n]));
    setTimeout(() => {
      if (PR.q !== q) return;
      const m = mvUci(g, u);
      q.lastHis = m && m.san;
      draw();
      repStep();
    }, 500);
    return;
  }
  q.state = 'try';
  q.k = 'ask';
  q.hinted = false;
  q.counted = false;
  q.msg = (q.lastHis ? `${esc(PR.c.n)} spielt <b>${esc(de(q.lastHis))}</b>. ` : '') + 'Dein Zug.';
  boardClear();
  draw();
}
function repEnd(t) {
  const q = PR.q;
  q.state = 'end';
  q.k = 'end';
  q.msg = `${esc(t)}<br><b>${q.ok} von ${q.n}</b> Zügen ohne Hilfe richtig.`;
  gstatAdd('rep:' + q.my, q.n && q.ok / q.n >= 0.8);
  renderTrainList();
  draw();
}
function repExpected() {
  const q = PR.q,
    h = PR.g.history({ verbose: true }).map(m => m.from + m.to),
    pre = u => h.every((x, i) => u[i] && u[i].slice(0, 4) == x);
  const rl = REP.filter(r => r.side == q.my && pre(r.line.uci) && r.line.uci.length > h.length);
  if (rl.length)
    return {
      src: 'rep',
      all: rl.map(r => r.line.uci[h.length].slice(0, 4)),
      u: rl[0].line.uci[h.length],
      name: rl[0].line.name,
    };
  const th = LINES.filter(({ l }) => pre(l.uci) && l.uci.length > h.length);
  if (th.length)
    return {
      src: 'theory',
      all: [...new Set(th.map(x => x.l.uci[h.length].slice(0, 4)))],
      u: th[0].l.uci[h.length],
      lines: th,
    };
  return { src: 'sf' };
}
async function repTap(n) {
  const q = PR.q;
  if (q.state != 'try' || q.busy) return;
  const r = extSel(n);
  if (!r) return;
  if (!q.counted) {
    q.n++;
    q.counted = true;
  }
  const ex = repExpected(),
    u4 = r.u.slice(0, 4),
    san = de(r.mv.san);
  const ok = t => {
    q.ok += q.hinted ? 0 : 1;
    q.state = 'ok';
    q.k = 'ok';
    boardClear();
    q.arrow = null;
    q.msg = t;
    mvUci(PR.g, r.u);
    draw();
    setTimeout(() => {
      if (PR.q === q) {
        q.state = 'wait';
        repStep();
      }
    }, 800);
  };
  if (ex.src == 'rep') {
    if (ex.all.includes(u4)) return ok(`✓ <b>${esc(san)}</b> – so steht es in deinem Repertoire (${esc(ex.name)}).`);
    q.k = 'bad';
    q.msg = `In deinem Repertoire (${esc(ex.name)}) spielst du hier etwas anderes. Nochmal?`;
    draw();
    boardNo($('board'), r.u.slice(2, 4));
    coFly('nachdenklich', r.u.slice(2, 4), {
      text: L2('Nicht dein Repertoire – nochmal?', 'Not your repertoire – again?'),
    });
    return;
  }
  if (ex.src == 'theory' && ex.all.includes(u4)) {
    const l = ex.lines.find(x => x.l.uci[PR.g.history().length].slice(0, 4) == u4);
    return ok(`✓ <b>${esc(san)}</b> – Theorie (${esc(l ? l.l.name : 'Katalog')}).`);
  }
  q.busy = true;
  q.k = '';
  q.msg = 'Ich prüfe deinen Zug …';
  draw();
  const t = new Chess(PR.g.fen());
  mvUci(t, r.u);
  const me = PR.g.turn(),
    a = await evalPos(PR.g.fen(), 400),
    e = await evalPos(t.fen(), 400);
  q.busy = false;
  if (!e || e.src == 'keine') {
    q.msg = 'Konnte den Zug nicht prüfen – bitte nochmal.';
    draw();
    return;
  }
  if (pov(a, me) - pov(e, me) < 0.08)
    return ok(`✓ <b>${esc(san)}</b> – kein Katalogzug, aber laut Stockfish gut (${fmtEval(e)}).`);
  q.k = 'bad';
  q.msg = `${esc(san)} ist schwächer (${fmtEval(e)}). Nochmal oder Tipp?`;
  draw();
  boardNo($('board'), r.u.slice(2, 4));
  coFly('nachdenklich', r.u.slice(2, 4), {
    text: L2(`${san} ist schwächer – nochmal?`, `${r.mv.san} is weaker – again?`),
  });
}
async function repA() {
  const q = PR.q;
  if (q.state != 'try') return;
  const ex = repExpected();
  let u = ex.u;
  if (!u) {
    q.msg = 'Frage Stockfish …';
    draw();
    const a = await evalPos(PR.g.fen(), 500);
    u = a && a.best;
  }
  if (!u) return;
  if (!q.hinted) {
    q.hinted = true;
    q.k = 'hint';
    hintSq = u.slice(0, 2);
    q.msg = 'Tipp: Diese Figur ziehen.';
    draw();
    return;
  }
  q.state = 'show';
  q.k = 'show';
  hintSq = null;
  q.arrow = u;
  q.arrowK = 'b';
  q.msg = `Lösung: <b>${esc(de(uciSan(PR.g, u)))}</b>${ex.src == 'rep' ? ' (dein Repertoire)' : ex.src == 'theory' ? ' (Theorie)' : ' (Stockfish)'}. Zieh ihn auf dem Brett.`;
  q.state = 'try';
  q.counted = true;
  draw();
}
/* --- Seine Fehler bestrafen --- */
function startPdrill() {
  const ms = (PR.data && PR.data.profile && PR.data.profile.analysis && PR.data.profile.analysis.mistakes) || [];
  PR.mode = 'drill';
  PR.drill = { list: ms, i: 0, state: 'try', hinted: false, msg: '', ok: 0 };
  $('nav').classList.add('hide');
  pdLoad();
}
function pdLoad() {
  const d = PR.drill,
    x = d.list[d.i];
  d.state = 'try';
  d.hinted = false;
  d.msg = '';
  boardClear();
  if (x) {
    PR.g = new Chess(x.fen);
    flip = PR.g.turn() == 'b';
  }
  draw();
}
function drillCard() {
  const c = PR.c,
    d = PR.drill,
    x = d.list[d.i];
  let num = '',
    lb,
    sd = '',
    tx;
  if (!x) {
    lb = 'Keine Fehlerstellungen';
    tx =
      'Für diesen Gegner sind noch keine Fehlerstellungen gespeichert. Baue ihn unten neu, dann sammelt der Server sie bei der Analyse.';
  } else {
    num = `${d.i + 1}/${d.list.length}`;
    lb = d.state == 'ok' ? 'Richtig!' : d.state == 'show' ? 'Lösung' : 'Nutze den Fehler';
    sd = { eroeffnung: 'Eröffnung', mittelspiel: 'Mittelspiel', endspiel: 'Endspiel' }[x.ph] || '';
    tx =
      `In einer echten Partie spielte ${esc(c.n)} hier <b>${esc(de(x.san || '?'))}</b> (Verlust ≈ ${x.loss} % Gewinnchance)${x.best ? `; besser war ${esc(de(x.best))}` : ''}. ` +
      (d.state == 'ok'
        ? `Genau: <b>${esc(de(uciSan(new Chess(x.fen), x.refute)))}</b> nutzt das aus.`
        : d.state == 'show'
          ? `Die Strafe wäre <b>${esc(de(uciSan(new Chess(x.fen), x.refute)))}</b>.`
          : 'Finde den Zug, der das ausnutzt.') +
      (d.msg ? `<br><small>${esc(d.msg)}</small>` : '');
  }
  $('onum').textContent = num;
  $('olabel').textContent = lb;
  $('oside').textContent = sd;
  $('otext').innerHTML = CO.on ? coBubHTML(tx, d.state == 'ok' ? 'praise' : '') : tx;
  extRow(
    d.state == 'try' ? (d.hinted ? 'Lösung' : 'Tipp') : 'Nochmal',
    x && d.i + 1 < d.list.length ? 'Weiter' : 'Fertig',
  );
  $('prepa').disabled = !x;
}
async function pdrillTap(n) {
  const d = PR.drill,
    x = d.list[d.i];
  if (!x || d.state != 'try' || d.busy) return;
  const r = extSel(n);
  if (!r) return;
  if (r.u.slice(0, 4) == x.refute.slice(0, 4)) {
    d.state = 'ok';
    if (!d.hinted) gstatAdd('drill', true);
    PR.g = new Chess(x.fen);
    mvUci(PR.g, r.u);
    draw();
    coFly(d.hinted ? 'stolz' : 'begeistert', r.u.slice(2, 4), { text: L2('Bestraft!', 'Punished!') });
    return;
  }
  d.busy = true;
  d.msg = 'Prüfe deinen Zug …';
  draw();
  const me = PR.g.turn(),
    t = new Chess(x.fen);
  mvUci(t, r.u);
  const a = await evalPos(x.fen, 400),
    e = await evalPos(t.fen(), 400);
  d.busy = false;
  if (!e || e.src == 'keine') {
    d.msg = 'Konnte den Zug nicht prüfen – bitte nochmal.';
    draw();
    return;
  }
  if (pov(a, me) - pov(e, me) < 0.08) {
    d.state = 'ok';
    if (!d.hinted) gstatAdd('drill', true);
    d.msg = `Auch gut (${fmtEval(e)}).`;
    PR.g = t;
    draw();
    return;
  }
  d.msg = `${de(r.mv.san)} reicht nicht (${fmtEval(e)}). Nochmal?`;
  draw();
  boardNo($('board'), r.u.slice(2, 4));
  coFly('nachdenklich', r.u.slice(2, 4), {
    text: L2(`${de(r.mv.san)} reicht nicht – nochmal?`, `${r.mv.san} isn't enough – again?`),
  });
}
function drillA() {
  const d = PR.drill,
    x = d.list[d.i];
  if (!x) return;
  if (d.state != 'try') {
    pdLoad();
    return;
  }
  if (!d.hinted) {
    d.hinted = true;
    hintSq = x.refute.slice(0, 2);
    d.msg = 'Tipp: Diese Figur zieht.';
    draw();
    return;
  }
  d.state = 'show';
  d.msg = '';
  hintSq = null;
  gstatAdd('drill', false);
  renderTrainList();
  draw();
}
function drillB() {
  const d = PR.drill;
  if (d.i + 1 < d.list.length) {
    d.i++;
    pdLoad();
    return;
  }
  prepExplore();
  renderTrainList();
}
/* --- Profil-Infos --- */
function renderPrepInfo() {
  const c = PR.c;
  if (!c) {
    $('prepinfo').innerHTML = '';
    return;
  }
  const P = PR.data && PR.data.profile;
  let h = '';
  if (!PR.data) {
    $('prepinfo').innerHTML = h + '<p class="hint">Lade Profil …</p>';
    return;
  }
  if (P) {
    const A = P.analysis || {},
      R = A.rates || {},
      ph = A.phases || {},
      pct = x => (Math.round((x || 0) * 1000) / 10).toLocaleString('de-DE') + ' %';
    h += `<p>${esc(prepEvidence(P))}</p>`;
    const fav = (l, t) => (l && l.length ? `<p><b>${t}:</b> ${l.map(([n]) => esc(n)).join(', ')}</p>` : '');
    h += fav(P.fav_w, 'Als Weiß') + fav(P.fav_b, 'Als Schwarz');
    if (A.analysed >= 20 && A.moves >= 400) {
      h +=
        `<h4>Fehlerprofil</h4><table class="ptab"><tr><th></th><th>Ungenau</th><th>Fehler</th><th>Patzer</th></tr>` +
        [
          ['eroeffnung', 'Eröffnung'],
          ['mittelspiel', 'Mittelspiel'],
          ['endspiel', 'Endspiel'],
        ]
          .filter(([k]) => ph[k] && ph[k].n >= 200)
          .map(
            ([k, l]) =>
              `<tr><td>${l}</td><td>${pct(ph[k].inacc)}</td><td>${pct(ph[k].mist)}</td><td>${pct(ph[k].blun)}</td></tr>`,
          )
          .join('') +
        `<tr class="tot"><td>Gesamt</td><td>${pct(R.inacc)}</td><td>${pct(R.mist)}</td><td>${pct(R.blun)}</td></tr></table>`;
    }
  } else {
    h += `<p>${esc(c.d || '')}</p><p><b>Als Weiß:</b> ${esc((c.ow || []).join(', ') || '–')}</p><p><b>Als Schwarz:</b> ${esc((c.ob || []).join(', ') || '–')}</p><p class="hint">Eingebaute und eigene Gegner haben keine echten Partien – ihr Baum kommt aus ihren Lieblingseröffnungen im Katalog.</p>`;
  }
  h += `<h4>Gegen dein Repertoire</h4>${repVsHim()}`;
  $('prepinfo').innerHTML = h;
  bindRep($('prepinfo'));
}
function bindRep(el) {
  el.querySelectorAll('[data-rep]').forEach(
    b =>
      (b.onclick = () => {
        PR.greet = 0;
        const r = REP[+b.dataset.rep],
          n = +b.dataset.n;
        prepExplore();
        for (let i = 0; i < n; i++) mvUci(PR.g, r.line.uci[i]);
        if (side != r.side) {
          side = r.side;
          flip = side == 'b';
        }
        draw();
        renderTrainList();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
  );
}
function prepEvidence(P) {
  const a = P.analysis || {};
  const facts = [T('lp.sample', { g: a.analysed || 0, n: a.moves || 0 })];
  for (const t of (P.traits || []).slice(0, 3)) {
    const key = [
      'captures',
      'checks',
      'early_queen',
      'castle_long',
      'castle_ply',
      'eroeffnung',
      'mittelspiel',
      'endspiel',
    ].indexOf(t.key);
    if (key < 0) continue;
    const fmt = x => (t.key === 'castle_ply' ? Number(x).toFixed(1) : Math.round(x * 100) + ' %');
    facts.push(
      T('lp.metrics').split(' · ')[key] +
        ' ' +
        fmt(t.value) +
        (t.z > 0 ? ' ↑ ' : ' ↓ ') +
        fmt(t.mean) +
        ' (' +
        t.band +
        ', n=' +
        t.n +
        ')',
    );
  }
  if (!P.traits?.length) facts.push(T('lp.noNorm'));
  return facts.join(' · ');
}
function prepSummary() {
  const c = PR.c,
    P = PR.data?.profile;
  const out = [P ? prepEvidence(P) : c.d];
  for (const [side, list] of [
    ['white', P ? P.fav_w?.map(x => x[0]) : c.ow],
    ['black', P ? P.fav_b?.map(x => x[0]) : c.ob],
  ]) {
    if (list?.length) out.push(T('pick.' + side) + ' · ' + c.n + ' – ' + list.slice(0, 2).join(', ') + '.');
  }
  return out.filter(Boolean).map(esc).join(' ');
}
function prepGreet() {
  renderPrepInfo();
  const c = PR.c,
    co = coach(),
    st = PR.greet,
    both = hasCol('w') && hasCol('b');
  let q, btns;
  if (st == 1) {
    q = `Möchtest du typische Züge lernen oder dagegen üben?`;
    btns = [
      ['l', 'Lernen', 1],
      ['u', 'Üben', 0],
    ];
  } else {
    q = `Welche Farbe hat ${esc(c.n)}?`;
    btns = [
      ...(hasCol('w') ? [['w', `${esc(c.n)} hat Weiß`, 1]] : []),
      ...(hasCol('b') ? [['b', `${esc(c.n)} hat Schwarz`, 0]] : []),
      ['x', '← Zurück', 0],
    ];
  }
  const body =
    `<p class="clamp">${st == 1 ? esc(co.intro.replace('{n}', c.n)) + ' ' : ''}${st == 1 ? prepSummary() : ''}</p>`.replace(
      '<p class="clamp"></p>',
      '',
    ) +
    `<p>${q}</p><div class="cobtns">${btns.map(([k, t, pri]) => `<button class="btn${pri ? ' pri' : ''}" data-cta="${k}">${t}</button>`).join('')}</div>` +
    (st == 1 ? `<details class="cdet"><summary>Alle Zahlen</summary>${$('prepinfo').innerHTML}</details>` : '');
  return CO.on ? body : `<div class="pgreet">${body}</div>`;
}
function bindGreet() {
  const el = $('otext');
  bindRep(el);
  el.querySelectorAll('[data-cta]').forEach(
    b =>
      (b.onclick = e => {
        e.stopPropagation();
        const k = b.dataset.cta;
        if (k == 'l' || k == 'u') {
          PR.gact = k;
          const cols = ['w', 'b'].filter(hasCol);
          if (cols.length == 1) {
            go(cols[0]);
            return;
          }
          PR.greet = 2;
          draw();
          return;
        }
        if (k == 'x') {
          PR.greet = 1;
          draw();
          return;
        }
        go(k);
      }),
  );
  function go(his) {
    PR.greet = 0;
    if (PR.gact == 'l') startQuiz(his);
    else startRep(his == 'w' ? 'b' : 'w');
    renderGegner();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
function repVsHim() {
  if (!PR.data) return '';
  const me = PR.data.book.me || {};
  const out = [];
  REP.forEach((r, ri) => {
    const g = new Chess(),
      his = r.side == 'w' ? 'b' : 'w';
    let dev = null,
      seen = 0;
    for (let i = 0; i < r.line.uci.length; i++) {
      if (g.turn() == his) {
        const c = me[prepKey(g)];
        if (!c) break;
        seen++;
        const tot = Object.values(c).reduce((a, x) => a + x, 0),
          top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
        if (top[0].slice(0, 4) != r.line.uci[i].slice(0, 4)) {
          dev = { i, u: top[0], p: Math.round((top[1] / tot) * 100), san: uciSan(g, top[0]) };
          break;
        }
      }
      mvUci(g, r.line.uci[i]);
    }
    if (!seen && !dev) {
      out.push(
        `<li><b>${esc(r.line.name)}</b> (${r.side == 'w' ? 'du Weiß' : 'du Schwarz'}): dazu gibt es keine Daten.</li>`,
      );
      return;
    }
    if (dev)
      out.push(
        `<li><b>${esc(r.line.name)}</b>: weicht ab – spielt meist <b>${Math.floor(dev.i / 2) + 1}${dev.i % 2 ? '…' : '.'}${esc(de(dev.san))}</b> (${dev.p} %). <button class="btn sm" data-rep="${ri}" data-n="${dev.i}">Ansehen</button></li>`,
      );
    else out.push(`<li><b>${esc(r.line.name)}</b>: folgt der Hauptvariante, soweit die Daten reichen.</li>`);
  });
  return `<ul class="replist">${out.join('')}</ul>`;
}
/* --- Trainer-Chat --- */
// max: So lange darf die KI schweigen. stop bricht die laufende Frage ab, wenn sie niemand mehr braucht.
const TS = { msgs: [], busy: false, mode: 'prep', max: 45000, stop: null };
const tKey = () => (TS.mode == 'play' ? 'play:' + (game ? game.fen() : '') : prepKey(PR.g));
function playCtx() {
  const c = curChar(),
    g = game,
    mv =
      g && g.history().length
        ? g
            .pgn()
            .replace(/\[.*\]\n?/g, '')
            .trim()
        : '(Startstellung)';
  return `Der Schüler spielt gerade eine Übungspartie gegen ${c.n} (Elo ≈ ${c.elo}). ${c.d || ''}\nDer Schüler hat ${side == 'w' ? 'Weiß' : 'Schwarz'}.\nZugfolge: ${mv}\nStellung (FEN): ${g.fen()}\n${asciiBoard(g.fen())}\nAm Zug: ${g.turn() == 'w' ? 'Weiß' : 'Schwarz'} (${g.turn() == side ? 'der Schüler' : c.n}).\n`;
}
function trainerCtx() {
  if (TS.mode == 'play') return playCtx();
  const c = PR.c,
    g = PR.g,
    his = g.turn() == hisCol(),
    st = bookStats(g, his),
    P = PR.data && PR.data.profile,
    R = P && P.analysis && P.analysis.rates;
  const mv = g.history().length
    ? g
        .pgn()
        .replace(/\[.*\]\n?/g, '')
        .trim()
    : '(Startstellung)';
  let s = `Verwende den Namen ohne Geschlechtsannahme. ${prepSide()} (Elo ≈ ${c.elo}). ${P ? prepEvidence(P) : c.d || ''}\n`;
  if (P && P.fav_w)
    s += `Eröffnungen als Weiß: ${P.fav_w.map(x => x[0]).join(', ')}. Als Schwarz: ${(P.fav_b || []).map(x => x[0]).join(', ')}.\n`;
  else s += `Lieblingseröffnungen: Weiß ${(c.ow || []).join(', ')}; Schwarz ${(c.ob || []).join(', ')}.\n`;
  if (R)
    s += `Fehlerquote: Ungenau ${Math.round(R.inacc * 100)} %, Fehler ${Math.round(R.mist * 100)} %, Patzer ${Math.round(R.blun * 100)} % der Züge.\n`;
  s += `Der Schüler spielt ${hisCol() == 'w' ? 'Schwarz' : 'Weiß'}.\nZugfolge: ${mv || '(Startstellung)'}\nStellung (FEN): ${g.fen()}\n${asciiBoard(g.fen())}\nAm Zug: ${g.turn() == 'w' ? 'Weiß' : 'Schwarz'} (${his ? c.n : 'der Schüler'}).\n`;
  if (st)
    s += his
      ? `Was ${c.n} hier spielt: ${st.list
          .slice(0, 5)
          .map(m => uciSan(g, m.u) + ' ' + Math.round(m.p * 100) + '%')
          .join(', ')}.\n`
      : `Was gegen ${c.n} hier gespielt wurde: ${st.list
          .slice(0, 5)
          .map(m => uciSan(g, m.u) + ' ' + m.n + '× (' + Math.round((m.score || 0) * 100) + '%)')
          .join(', ')}.\n`;
  else s += 'Für diese Stellung gibt es keine Daten aus den Partien.\n';
  return s;
}
const coPersona = () => {
  try {
    const c = coach();
    return ` Sprich dabei in der Rolle von „${c.n}“ (${c.lv}): ${c.d} Typischer Ton: ${c.q}`;
  } catch (e) {
    return '';
  }
};
const TSYS_PLAY = aiLang(
  'Du bist ein freundlicher Schachtrainer. Der Schüler spielt gerade eine Übungspartie und fragt dich zur aktuellen Stellung. Antworte auf Deutsch in höchstens 3 kurzen Sätzen. Erkläre Ideen und Pläne; nenne konkrete Züge nur, wenn du sie vorher mit engine_analyse geprüft hast; erfinde keine Züge und keine Zahlen. Verwende deutsche Figurennamen (König, Dame, Turm, Läufer, Springer, Bauer) und deutsche Zugnotation.',
);
const TSYS = aiLang(
  'Du bist ein freundlicher Schachtrainer und bereitest den Schüler auf einen bestimmten Gegner vor. Antworte auf Deutsch in höchstens 3 kurzen Sätzen. Nutze die Statistik des Gegners. Nenne konkrete Züge nur, wenn du sie vorher mit engine_analyse geprüft hast; erfinde keine Züge und keine Zahlen. Schreib Züge in deutscher Notation (S, L, T, D, K). Verwende deutsche Figurennamen (König, Dame, Turm, Läufer, Springer, Bauer).',
);
async function tAsk(q) {
  q = (q || '').trim().slice(0, 500);
  if (!q || !SAMPLE || TS.busy) return;
  if (TS.mode == 'play' && !game) return;
  const key = tKey(),
    hist = TS.msgs.filter(m => m.key == key);
  if (hist.filter(m => m.role == 'user' && !m.failed).length >= 5) {
    TS.note = 'Genug gefragt für diese Stellung – zieh erst weiter.';
    tRender();
    return;
  }
  const um = { role: 'user', content: q, key };
  TS.msgs.push(um);
  const ans = { role: 'assistant', content: 'Denke nach …', key, pending: true };
  TS.msgs.push(ans);
  TS.busy = true;
  tRender();
  const ac = new AbortController();
  let still = 0;
  const ende = new Promise((_, no) => ac.signal.addEventListener('abort', () => no(ac.signal.reason))),
    warten = () => {
      clearTimeout(still);
      still = setTimeout(() => ac.abort(Error('Die KI hat nicht geantwortet')), TS.max);
    },
    stop = (TS.stop = () => ac.abort('weg'));
  warten();
  const h = TS.msgs.filter(m => m.key == key && !m.pending).slice(-6);
  const msgs = h.map((m, i) => ({
    role: m.role,
    content:
      m.role == 'user' && i == h.length - 1
        ? `${TS.mode == 'play' ? TSYS_PLAY : TSYS}${coPersona()}\n\n--- Kontext ---\n${trainerCtx()}${(() => {
            try {
              return hjAiCtx();
            } catch (e) {
              return '';
            }
          })()}\n--- Frage ---\n${m.content}`
        : m.content,
  }));
  GV.toolCalls = 0;
  GV.toolLog = [];
  const t0 = performance.now();
  try {
    const frage = SAMPLE(msgs, {
      cache: false,
      signal: ac.signal,
      tools: chatTools,
      modelTier: 'default',
      onText: ({ text }) => {
        if (ac.signal.aborted) return;
        warten();
        ans.content = text;
        tRender();
      },
    });
    const r = await Promise.race([frage, ende]);
    ans.content = clip((r.text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || [r.text]).slice(0, 3).join(''), 420);
    ans.meta = `${((performance.now() - t0) / 1000).toFixed(1).replace('.', ',')} s · ${GV.toolCalls} Engine-Abfrage${GV.toolCalls == 1 ? '' : 'n'}`;
    log('Trainer', `Antwort · ${ans.meta}`);
  } catch (e) {
    um.failed = true;
    ans.failed = true;
    // Abgebrochen, weil es weiterging: Die Frage zählt nicht und lässt sich noch einmal stellen.
    if (e === 'weg') TS.msgs = TS.msgs.filter(m => m !== um && m !== ans);
    ans.content =
      e && e.code == 'rate_limited' ? 'Für heute ist Schluss mit Fragen – morgen geht es weiter.' : coach().off;
    log('Trainer', 'Fehler: ' + ((e && e.message) || e));
  }
  clearTimeout(still);
  ans.pending = false;
  if (TS.stop !== stop) return;
  TS.busy = false;
  TS.stop = null;
  tRender();
}
