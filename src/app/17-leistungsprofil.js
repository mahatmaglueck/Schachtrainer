/* ================= Trainer: Leistungsprofil ================= */
const TV = { data: null, f: ls.get('ot-tvf', 'open'), sk: null };
// Bekanntes bleibt stehen, bis die neuen Daten da sind. Sonst verschwänden Karten, Fokus und Wischstand.
async function tvOpen() {
  tvRender();
  let d = {};
  await Promise.all([
    (async () => {
      try {
        if (window.__SERVER && typeof api == 'function') d = await api('/api/insights');
      } catch (e) {
        d = { err: e.message };
      }
    })(),
    tvRatings(),
  ]);
  TV.data = d || {};
  if (view == 'coach') tvRender();
  if (d && d.srv && d.srv.sf && d.srv.needUci && !TVA.run) {
    await tvUciBackfill();
    await tvReload();
    if (view == 'coach') tvSync();
  }
}
async function tvRatings(force) {
  try {
    const c = JSON.parse(ls.get('ot-tvr', 'null'));
    if (!force && c && Date.now() - c.t < 3600e3) {
      TV.rt = c;
      return;
    }
  } catch (e) {
    stErr(e);
  }
  let me = null;
  try {
    if (window.__SERVER && typeof api == 'function') me = await api('/api/me');
  } catch (e) {
    stErr(e);
  }
  const u = (me && me.user) || {},
    o = { t: Date.now(), li: null, cc: null, liName: u.lichess || '', ccName: u.chesscom || '' };
  const J = async url => {
    try {
      const r = await fetch(url);
      return r.ok ? await r.json() : null;
    } catch (e) {
      return null;
    }
  };
  if (u.lichess) {
    const n = encodeURIComponent(u.lichess),
      [a, h] = await Promise.all([
        J('https://lichess.org/api/user/' + n),
        J('https://lichess.org/api/user/' + n + '/rating-history'),
      ]);
    if (a) {
      const P = a.perfs || {},
        pk = k => (P[k] && P[k].games ? { r: P[k].rating, n: P[k].games, prog: P[k].prog || 0 } : null);
      o.li = {
        rapid: pk('rapid'),
        blitz: pk('blitz'),
        classical: pk('classical'),
        puzzle: pk('puzzle'),
        hist: (h || [])
          .filter(x => ['Rapid', 'Blitz', 'Classical', 'Puzzles'].includes(x.name) && x.points && x.points.length)
          .map(x => ({ n: x.name, p: x.points })),
      };
    }
  }
  if (u.chesscom) {
    const st = await J('https://api.chess.com/pub/player/' + encodeURIComponent(u.chesscom.toLowerCase()) + '/stats');
    if (st) {
      const g = k =>
        st[k] && st[k].last
          ? { r: st[k].last.rating, n: ['win', 'loss', 'draw'].reduce((x, y) => x + ((st[k].record || {})[y] || 0), 0) }
          : null;
      o.cc = {
        rapid: g('chess_rapid'),
        blitz: g('chess_blitz'),
        puzzle: st.tactics && st.tactics.highest ? { r: st.tactics.highest.rating, n: 0 } : null,
      };
    }
  }
  // Antwortet eine Plattform nicht, gilt ihr letzter Wert weiter, solange das Konto dasselbe ist.
  try {
    const alt = JSON.parse(ls.get('ot-tvr', 'null'));
    if (alt && !o.li && u.lichess && alt.liName === o.liName) o.li = alt.li;
    if (alt && !o.cc && u.chesscom && alt.ccName === o.ccName) o.cc = alt.cc;
  } catch (e) {
    stErr(e);
  }
  TV.rt = o;
  ls.set('ot-tvr', JSON.stringify(o));
}
function tvRateHTML() {
  const o = TV.rt || {},
    K = TV.sk && TV.sk.kpi,
    kp = K ? `<div class="tvrr tvkpi">${T('tv.kpi', K)}</div>` : '';
  let nc = '';
  try {
    hjEloInit();
    const lE = (HJ.s.eloH || []).slice(-1)[0];
    nc = `<div class="tvrr"><span class="tvsrc">Nextcloud</span><span class="tvch"><small>Schachtrainer</small><b>${hjEloText()}</b>${lE && lE.d ? `<i class="${lE.d > 0 ? 'up' : 'dn'}">${lE.d > 0 ? '▲' : '▼'}${Math.abs(lE.d)}</i>` : ''}</span></div>`;
  } catch (e) {
    stErr(e);
  }
  if (!o.li && !o.cc)
    return `<div class="tvrc"><p class="tvh">${esc(LANG == 'de' || !LANG ? 'Deine Elo' : 'Your Elo')}</p>${nc}${kp}</div>`;
  const IC = {
      [T('tv.r.rapid')]: '🐇',
      [T('tv.r.blitz')]: '⚡',
      [T('tv.r.classical')]: '🐢',
      [T('tv.r.puzzle')]: '🧩',
      [T('tv.r.ccpuzzle')]: '🧩',
    },
    chip = (l, x) =>
      x
        ? `<span class="tvch" title="${esc(l)}"><small${IC[l] ? ' class="tvico"' : ''}>${IC[l] || l}</small><b>${x.r}</b>${x.prog ? `<i class="${x.prog > 0 ? 'up' : 'dn'}">${x.prog > 0 ? '▲' : '▼'}${Math.abs(x.prog)}</i>` : ''}</span>`
        : '';
  let h = `<div class="tvrc"><p class="tvh">${esc(LANG == 'de' || !LANG ? 'Deine Elo' : 'Your Elo')}</p>`;
  if (o.li)
    h += `<div class="tvrr"><span class="tvsrc">Lichess</span>${chip(T('tv.r.rapid'), o.li.rapid)}${chip(T('tv.r.blitz'), o.li.blitz)}${chip(T('tv.r.classical'), o.li.classical)}${chip(T('tv.r.puzzle'), o.li.puzzle)}</div>`;
  if (o.cc)
    h += `<div class="tvrr"><span class="tvsrc">Chess.com</span>${chip(T('tv.r.rapid'), o.cc.rapid)}${chip(T('tv.r.blitz'), o.cc.blitz)}${chip(T('tv.r.ccpuzzle'), o.cc.puzzle)}</div>`;
  h += nc + kp;
  const H = o.li && o.li.hist;
  if (H && H.length) {
    const now = Date.now(),
      from = now - 92 * 864e5,
      col = { Rapid: 'var(--ok)', Blitz: ART.info, Classical: ART.indigo61, Puzzles: ART.amber55 },
      nm = {
        Rapid: T('tv.r.rapid'),
        Blitz: T('tv.r.blitz'),
        Classical: T('tv.r.classical'),
        Puzzles: T('tv.r.puzzle'),
      };
    const ser = H.map(x => {
      const pts = x.p.map(([y, m, d, r]) => [Date.UTC(y, m, d), r]);
      const before = pts.filter(p => p[0] < from).pop(),
        inn = pts.filter(p => p[0] >= from);
      const a = (before ? [[from, before[1]]] : []).concat(inn);
      if (a.length) a.push([now, a[a.length - 1][1]]);
      return { n: x.n, a };
    }).filter(x => x.a.length > 1);
    if (ser.length) {
      const all = ser.flatMap(x => x.a.map(p => p[1])),
        lo = Math.floor((Math.min(...all) - 30) / 50) * 50,
        hi = Math.ceil((Math.max(...all) + 30) / 50) * 50,
        W = 900,
        Hh = 170,
        X = t => 40 + ((t - from) / (now - from)) * (W - 50),
        Y = r => Hh - 20 - ((r - lo) / (hi - lo)) * (Hh - 30);
      let sv = `<svg class="tvch2" viewBox="0 0 ${W} ${Hh}">`;
      for (let r = lo; r <= hi; r += Math.max(50, Math.round((hi - lo) / 4 / 50) * 50)) {
        sv += `<line x1="40" x2="${W - 10}" y1="${Y(r)}" y2="${Y(r)}" class="gl"/><text x="34" y="${Y(r) + 4}" text-anchor="end">${r}</text>`;
      }
      [0, 1, 2, 3].forEach(i => {
        const t = from + (i * (now - from)) / 3,
          d = new Date(t);
        sv += `<text x="${X(t)}" y="${Hh - 4}" text-anchor="middle">${d.toLocaleDateString(LANG == 'zh' ? 'zh-CN' : LANG, { day: 'numeric', month: 'numeric' })}</text>`;
      });
      ser.forEach(x => {
        let pth = '';
        x.a.forEach((p, i) => {
          const px = X(p[0]).toFixed(1),
            py = Y(p[1]).toFixed(1);
          pth += i ? ` H${px} V${py}` : `M${px} ${py}`;
        });
        sv += `<path d="${pth}" fill="none" stroke="${col[x.n]}" stroke-width="2"${x.n == 'Blitz' ? ' stroke-dasharray="6 4"' : x.n == 'Puzzles' ? ' stroke-dasharray="2 3"' : ''}/>`;
      });
      sv += '</svg>';
      h +=
        `<div class="tvleg">${ser.map(x => `<span><i data-ui="background" style="--ui-background:${col[x.n]}"></i>${nm[x.n]} ${x.a[x.a.length - 1][1]}</span>`).join('')}<small>${T('tv.r.last3m')}</small></div>` +
        sv;
    }
  }
  return h + '</div>';
}
const TVA = { run: false, done: 0, tot: 0, stop: false, msg: '' };
async function tvQuick(pgn, my) {
  const c = new Chess();
  if (!c.load_pgn(pgn, { sloppy: true })) return null;
  const h = c.history({ verbose: true }).slice(0, 120);
  if (h.length < 4) return null;
  const g = new Chess(),
    fens = [g.fen()];
  h.forEach(m => {
    g.move(m);
    fens.push(g.fen());
  });
  const ev = [];
  for (const f of fens) {
    if (TVA.stop) return null;
    ev.push(await evalPos(f, 90));
  }
  await anRecheck({
    fens,
    uci: h.map(m => m.from + m.to + (m.promotion || '')),
    ev,
    own: i => (i % 2 === 0) === (my === 'w'),
    ms: 500,
    max: 6,
    stop: () => TVA.stop,
  });
  if (TVA.stop) return null;
  const ph = { o: [0, 0, 0, 0], m: [0, 0, 0, 0], e: [0, 0, 0, 0] },
    acc = [],
    s = { blun: 0, mist: 0, inacc: 0, mmate: 0, src: 'quick' },
    mot = { hang: 0, mate: 0, mated: 0, other: 0 },
    ex = [],
    opp = my == 'w' ? 'b' : 'w',
    uci = h.map(m => m.from + m.to + (m.promotion || ''));
  for (let i = 0; i < h.length; i++) {
    if ((i % 2 == 0) != (my == 'w')) continue;
    const a = ev[i],
      b = ev[i + 1];
    if (!a || !b || a.src == 'keine' || b.src == 'keine') continue;
    const b0 = fens[i].split(' ')[0],
      k = i < 20 ? 'o' : (b0.match(/[qrbnQRBN]/g) || []).length <= 6 ? 'e' : 'm',
      p = ph[k];
    p[3]++;
    let d = pov(a, my) - pov(b, my);
    const miss = isMateFor(a, my) && !isMateFor(b, my) && b.mate !== 0;
    const type = miss
      ? 'mate'
      : d < 0.2
        ? null
        : isMateFor(b, opp)
          ? 'mated'
          : ownHang(fens[i], fens[i + 1], b.best)
            ? 'hang'
            : 'other';
    if (type) mot[type]++;
    // Stellung für „Deine Fehler“, wie in lib/Service/Analyser.php: vor dem Gegnerzug, höchstens zwölf je Partie
    if (type && i >= 1 && a.best && a.best !== uci[i] && ex.length < 12)
      ex.push({
        t: type,
        ply: i,
        fen: fens[i - 1],
        pre: uci[i - 1],
        best: a.best,
        mine: uci[i],
        reply: b.best || null,
        ...(a.pv?.[0] === a.best ? { line: a.pv.slice(0, 12).join(' ') } : {}),
        loss: Math.round(Math.max(0, d) * 50),
      });
    if (miss) {
      s.mmate++;
      p[0]++;
    } else if (d >= 0.3) {
      s.blun++;
      p[0]++;
    } else if (d >= 0.2) {
      s.mist++;
      p[1]++;
    } else if (d >= 0.1) {
      s.inacc++;
      p[2]++;
    }
    acc.push(Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, d) * 50) - 3.1669)));
  }
  s.ph = ph;
  s.mot = mot;
  s.ex = ex;
  if (acc.length) s.acc = Math.round(acc.reduce((x, y) => x + y, 0) / acc.length);
  return s;
}
async function tvUciBackfill() {
  for (let round = 0; round < 30 && !TVA.stop; round++) {
    let L = [];
    try {
      L = await api('/api/games/pending?limit=100');
    } catch (e) {
      break;
    }
    if (!L || !L.length) break;
    const items = L.map(g => {
      try {
        const c = new Chess();
        if (!c.load_pgn(g.pgn, { sloppy: true })) return null;
        const u = c
          .history({ verbose: true })
          .slice(0, 300)
          .map(m => m.from + m.to + (m.promotion || ''))
          .join(' ');
        return u ? { id: g.id, uci: u } : null;
      } catch (e) {
        return null;
      }
    }).filter(Boolean);
    if (!items.length) break;
    let r = null;
    try {
      r = await api('/api/games/uci', { method: 'POST', body: JSON.stringify({ items }) });
    } catch (e) {
      break;
    }
    if (!r || !r.saved || L.length < 100) break;
  }
}
async function tvReload() {
  try {
    const d = await api('/api/insights');
    if (d) TV.data = d;
  } catch (e) {
    stErr(e);
  }
}
async function tvAnalyzeAll() {
  if (TVA.run || !TV.data) return;
  const S = TV.data.srv;
  TVA.run = true;
  TVA.stop = false;
  TVA.done = 0;
  TVA.msg = '';
  if (S && S.sf) {
    TVA.mode = 'srv';
    TVA.tot = S.open;
    tvSync();
    await tvUciBackfill();
    await tvReload();
    TVA.tot = (TV.data.srv || {}).open || 0;
    tvSync();
    while (!TVA.stop) {
      let r = null;
      try {
        r = await api('/api/analyse/step', { method: 'POST' });
      } catch (e) {
        TVA.msg = T('tv.msg.srvint', { e: e.message || e });
        break;
      }
      if (!r || !r.done) break;
      TVA.done += r.done;
      await tvReload();
      tvSync();
    }
    TVA.run = false;
    TVA.msg = TVA.stop ? T('tv.msg.srvstop') : T('tv.msg.srvdone');
    await tvReload();
    if (view == 'coach') tvRender();
    else tvSync();
    return;
  }
  TVA.mode = 'web';
  const list = (TV.data.games || []).filter(g => !g.summary && g.my_color && g.id);
  TVA.tot = list.length;
  tvSync();
  for (const g of list) {
    if (TVA.stop) break;
    try {
      const r = await api('/api/games/' + g.id);
      const sm = r && r.pgn ? await tvQuick(r.pgn, g.my_color) : null;
      if (sm && !TVA.stop) {
        await api('/api/games/' + g.id, { method: 'PUT', body: JSON.stringify({ summary: sm }) });
        g.summary = sm;
      }
    } catch (e) {
      stErr(e);
    }
    TVA.done++;
    tvSync();
  }
  TVA.run = false;
  TVA.msg = TVA.stop ? T('tv.msg.webstop') : T('tv.msg.webdone');
  if (view == 'coach') tvRender();
  else tvSync();
}
async function tvResync() {
  TVA.msg = T('tv.msg.fetch');
  tvSync();
  try {
    const r = await api('/api/import/resync', { method: 'POST' });
    TVA.msg = T('tv.msg.resync', { a: r.withAn, b: r.upd }) + (r.new ? ' ' + T('tv.msg.resyncnew', { n: r.new }) : '');
  } catch (e) {
    TVA.msg = T('tv.msg.resyncerr', { e: e.message || e });
  }
  await tvRatings(true);
  let d = {};
  try {
    d = await api('/api/insights');
  } catch (e) {
    stErr(e);
  }
  TV.data = d || {};
  if (view == 'coach') tvRender();
}
async function syncOpen() {
  if (!TV.data) {
    $('tvsync').innerHTML = '<small class="tvsym">…</small>';
    try {
      TV.data = await api('/api/insights');
    } catch (e) {
      TV.data = {};
    }
  }
  if (!TV.rt)
    try {
      await tvRatings();
    } catch (e) {
      stErr(e);
    }
  tvSync();
}
function tvSync() {
  const el = $('tvsync');
  if (!el || !TV.data) return;
  const all = TV.data.games || [],
    S = TV.data.srv || null,
    an = all.filter(g => g.summary),
    cnt = k => an.filter(g => g.summary.src == k).length;
  const li = cnt('lichess'),
    qk = cnt('quick'),
    sv = cnt('server'),
    ap = an.length - li - qk - sv,
    open = S ? S.open : all.filter(g => !g.summary && g.my_color).length;
  const parts = [
    li && T('tv.src.lichess', { n: li }),
    sv && T('tv.src.server', { n: sv }),
    qk && T('tv.src.browser', { n: qk }),
    ap && T('tv.src.app', { n: ap }),
  ].filter(Boolean);
  let h = `<div class="tvsy"><div class="tvsyt"><b>${T('tv.base')}</b> ${T('tv.count', { a: an.length, b: all.length })}${parts.length ? ` (${parts.join(', ')})` : ''}${TV.data.tac && TV.data.tac.n ? ' · ' + T('tv.taccount', { n: TV.data.tac.n }) : ''}.</div>`;
  if (S && S.sf && open)
    h += `<small class="tvsym">${T(S.cron == 'cron' ? 'tv.sync.cron' : 'tv.sync.ajax', { n: open })}</small>`;
  if (S && !S.sf) h += `<small class="tvsym">${T(S.backend == 'off' ? 'tv.sync.off' : 'tv.sync.nosf')}</small>`;
  if (S && S.noColor) h += `<small class="tvsym">${T('tv.sync.nocolor', { n: S.noColor })}</small>`;
  if (TVA.run)
    h += `<div class="bprog"><i data-ui="width" style="--ui-width:${TVA.tot ? Math.min(100, (TVA.done / TVA.tot) * 100) : 0}%"></i></div><div class="tvsyb"><small>${T(TVA.mode == 'srv' ? 'tv.run.srv' : 'tv.run.web', { a: TVA.done, b: TVA.tot })}</small><button class="btn sm" id="tvstop">${T('tv.stop')}</button></div>`;
  else {
    h += '<div class="tvsyb">';
    if (TV.rt && TV.rt.liName && window.__SERVER)
      h += `<button class="btn sm" id="tvresync">${T('tv.btn.sync')}</button>`;
    if (open) h += `<button class="btn sm" id="tvall">${T('tv.btn.nowN', { n: open })}</button>`;
    h += '</div>';
  }
  if (TVA.msg) h += `<small class="tvsym">${esc(TVA.msg)}</small>`;
  el.innerHTML = h + '</div>';
  const b1 = $('tvresync'),
    b2 = $('tvall'),
    b3 = $('tvstop');
  if (b1) b1.onclick = tvResync;
  if (b2) b2.onclick = tvAnalyzeAll;
  if (b3)
    b3.onclick = () => {
      TVA.stop = true;
    };
}

const tvAvg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null),
  tvMix = a => tvAvg(a.filter(x => x != null)),
  tvCl = v => (v == null ? null : Math.max(0, Math.min(10, v)));
function tvScore(g) {
  if (!g.my_color || !g.result || g.result == '*') return null;
  return g.result == '1/2-1/2' ? 0.5 : (g.result == '1-0') == (g.my_color == 'w') ? 1 : 0;
}
/* Ein Maßstab für alle Achsen: gewichtete Fehler je eigenem Zug, 5 ≈ Vereinsspieler um 1500 (Schätzung) */
const TVREF = { ph: 0.08, tac: 0.01, safe: 0.015 },
  TVK = ['open', 'mid', 'end', 'tac', 'safe'];
const tvSc = (rate, ref) => (rate == null ? null : 10 * Math.pow(2, -rate / ref));
function tvWin(per) {
  const ph = k => {
    const a = per.filter(s => s.ph && s.ph[k] && s.ph[k][3]).map(s => s.ph[k]);
    if (!a.length) return null;
    const n = a.reduce((x, p) => x + p[3], 0);
    return {
      n,
      g: a.length,
      b: a.reduce((x, p) => x + p[0], 0),
      m: a.reduce((x, p) => x + p[1], 0),
      i: a.reduce((x, p) => x + p[2], 0),
      r: a.reduce((x, p) => x + p[0] + 0.5 * p[1] + 0.2 * p[2], 0) / n,
    };
  };
  const mv = per.filter(s => s.mot && s.ph),
    mot = { hang: 0, mate: 0, mated: 0, other: 0 };
  mv.forEach(s => {
    for (const k in mot) mot[k] += s.mot[k] || 0;
  });
  const moves = mv.reduce((x, s) => x + ['o', 'm', 'e'].reduce((y, k) => y + (s.ph[k] ? s.ph[k][3] : 0), 0), 0);
  const tot = ['o', 'm', 'e'].map(ph).filter(Boolean),
    tn = tot.reduce((x, p) => x + p.n, 0);
  return {
    o: ph('o'),
    m: ph('m'),
    e: ph('e'),
    mot,
    motG: mv.length,
    moves,
    rate: tn ? tot.reduce((x, p) => x + p.r * p.n, 0) / tn : null,
    g: per.length,
  };
}
function tvPhaseScores(w, pz = null, egv = null) {
  const mg = w.motG >= 3 && w.moves;
  return {
    open: tvCl(w.o && tvSc(w.o.r, TVREF.ph)),
    mid: tvCl(w.m && tvSc(w.m.r, TVREF.ph)),
    end: tvCl(tvMix([w.e && tvSc(w.e.r, TVREF.ph), egv])),
    tac: tvCl(tvMix([mg ? tvSc((w.mot.mate + w.mot.other) / w.moves, TVREF.tac) : null, pz])),
    safe: tvCl(mg ? tvSc((w.mot.hang + w.mot.mated) / w.moves, TVREF.safe) : null),
  };
}

function tvSkills() {
  const D = TV.data || {},
    all = D.games || [],
    per = all.filter(g => g.summary).map(g => g.summary),
    Tc = D.tac,
    Rg = egRes();
  const W = tvWin(per.slice(0, 30)),
    P = per.length >= 40 ? tvWin(per.slice(30, 60)) : null;
  const egd = ENDG.filter(e => Rg[e.id]);
  const egv = egd.length ? (10 * egd.reduce((x, e) => x + (Rg[e.id].help ? 0.6 : 1), 0)) / ENDG.length : null;
  const pz = (() => {
    const rs = [];
    if (Tc && Tc.n) rs.push([Tc.rating, Tc.n]);
    const lp = TV.rt && TV.rt.li && TV.rt.li.puzzle;
    if (lp) rs.push([lp.r, lp.n]);
    const tn = rs.reduce((x, [r, n]) => x + n, 0);
    return tn >= 5 ? tvCl((rs.reduce((x, [r, n]) => x + r * n, 0) / tn - 500) / 200) : null;
  })();
  const calc = w => tvPhaseScores(w, pz, egv);
  const cur = calc(W),
    pre = P ? calc(P) : null,
    sk = { W, P, pz };
  const n = {
    open: W.o ? W.o.g : 0,
    mid: W.m ? W.m.g : 0,
    end: (W.e ? W.e.g : 0) + egd.length,
    tac: W.motG + (pz != null ? 5 : 0),
    safe: W.motG,
  };
  TVK.forEach(k => {
    sk[k] = {
      l: T('tv.net.' + k),
      v: cur[k],
      n: n[k],
      d: pre && cur[k] != null && pre[k] != null ? cur[k] - pre[k] : null,
    };
  });
  sk._trend = P && W.rate != null && P.rate ? ((P.rate - W.rate) / P.rate) * 4 : null;
  const ac = per
      .slice(0, 30)
      .filter(s => s.acc != null)
      .map(s => s.acc),
    sc = all
      .map(tvScore)
      .filter(x => x != null)
      .slice(0, 30);
  sk.kpi =
    ac.length >= 3 || sc.length
      ? {
          n: Math.max(ac.length, sc.length),
          a: ac.length ? Math.round(tvAvg(ac)) : '–',
          p: sc.length ? Math.round(tvAvg(sc) * 100) : '–',
        }
      : null;
  return sk;
}
function tvNet(sk) {
  const N = TVK.length,
    R0 = 105,
    pt = (i, r) => {
      const a = ((-90 + (360 / N) * i) * Math.PI) / 180;
      return [Math.cos(a) * r, Math.sin(a) * r];
    },
    f = x => x.toFixed(1);
  let h = '';
  [2, 4, 6, 8, 10].forEach(l => {
    h += `<polygon class="g" points="${TVK.map((k, i) =>
      pt(i, (R0 * l) / 10)
        .map(f)
        .join(','),
    ).join(' ')}"/>`;
  });
  TVK.forEach((k, i) => {
    const [x, y] = pt(i, R0);
    h += `<line class="g" x1="0" y1="0" x2="${f(x)}" y2="${f(y)}"/>`;
  });
  h += `<polygon class="poly" points="${TVK.map((k, i) =>
    pt(i, (R0 * (sk[k].v || 0)) / 10)
      .map(f)
      .join(','),
  ).join(' ')}"/>`;
  TVK.forEach((k, i) => {
    const s = sk[k],
      lo = s.v == null || s.n < 3,
      [x, y] = pt(i, (R0 * (s.v || 0)) / 10),
      [lx, ly] = pt(i, R0 + 26),
      anc = Math.abs(lx) < 5 ? 'middle' : lx > 0 ? 'start' : 'end';
    const dl =
      s.d != null && Math.abs(s.d) >= 0.1
        ? ` <tspan class="${s.d > 0 ? 'up' : 'dn'}">${s.d > 0 ? '▲' : '▼'}${Math.round(Math.abs(s.d) * 10)}</tspan>`
        : '';
    h += `<circle class="pt${lo ? ' lo' : ''}" cx="${f(x)}" cy="${f(y)}" r="4"/>`;
    h += `<g class="ax" data-ax="${k}"><text x="${f(lx)}" y="${f(ly - 2)}" text-anchor="${anc}" class="${lo ? 'lo' : ''}">${s.l}</text><text class="v" x="${f(lx)}" y="${f(ly + 12)}" text-anchor="${anc}">${s.v == null ? T('tv.open') : Math.round(s.v * 10) + ' %' + (lo ? ' ?' : '')}${dl}</text></g>`;
  });
  $('tvnet').innerHTML = h;
  $('tvnet')
    .querySelectorAll('[data-ax]')
    .forEach(g => (g.onclick = () => tvFilter(g.dataset.ax)));
  $('tvnote').textContent = T('tv.note');
}
/* Welches Thema üben? Taktik: eigene Chancen; Sicherheit: eigene Figuren und Drohungen */
function tvPuzzleRating() {
  return TV.rt?.li?.puzzle?.r || (TV.data?.tac?.n && TV.data.tac.rating) || 1000;
}
function tvDefaultTheme(r) {
  return r < 1300 ? 'hangingPiece' : r < 1700 ? 'fork' : 'discoveredAttack';
}
function tvTacPlan(th, which) {
  const sk = TV.sk || tvSkills(),
    m = (sk.W && sk.W.mot) || { hang: 0, mate: 0, mated: 0, other: 0 },
    games = sk.W ? sk.W.motG : 0;
  const r = tvPuzzleRating();
  if (which == 'safe') {
    if (games >= 3 && m.hang + m.mated >= 2)
      return m.hang >= m.mated
        ? { theme: 'hangingPiece', why: T('tv.mot.hang', { n: m.hang }) }
        : { theme: 'defensiveMove', why: T('tv.mot.mated', { n: m.mated }) };
    return { theme: 'hangingPiece', why: T('tv.mot.default', { r }) };
  }
  if (th)
    return {
      theme: th[0],
      why: T('tv.mot.app', { t: `<strong>${esc(tvTheme(th[0], th[1]))}</strong>`, ok: th[1].ok, n: th[1].n }),
    };
  if (games >= 3 && m.mate >= 2 && m.mate >= m.other / 2)
    return { theme: r < 1200 ? 'mateIn1' : 'mateIn2', why: T('tv.mot.mate', { n: m.mate }) };
  if (games >= 3 && m.other >= 2) return { theme: 'fork', why: T('tv.mot.other', { n: m.other }) };
  return { theme: tvDefaultTheme(r), why: T('tv.mot.default', { r }) };
}
function tvTheme(k, o) {
  const t = T('theme.' + k);
  return t == 'theme.' + k ? (o && o.name) || k : t;
}
const TVICO = { open: '♞', mid: '⚔️', end: '♚', tac: '🧩', safe: '🛡️' };
/* Verlauf unter den Trophäen. Die Werte kommen aus echten Partien und
 * Übungen. Für frühere Partien keine heutigen Puzzle-Werte hineinrechnen. */
function tvGameHistory(games) {
  const out = Object.fromEntries(TVK.map(k => [k, []]));
  const rows = games
    .filter(g => g.summary && Number(g.played_at) > 0)
    .sort((a, b) => a.played_at - b.played_at)
    .slice(-60)
    .map(g => g.summary);
  for (let i = 0; i < rows.length; i++) {
    const w = tvWin(rows.slice(Math.max(0, i - 29), i + 1));
    const scores = tvPhaseScores(w);
    for (const k of TVK) {
      const phase = { open: 'o', mid: 'm', end: 'e' }[k];
      if (phase ? !rows[i].ph?.[phase]?.[3] : !rows[i].mot || !rows[i].ph) continue;
      if (Number.isFinite(scores[k])) out[k].push(Math.round(scores[k] * 10));
    }
  }
  return out;
}
function tvRecalls(e, r) {
  const attempts = ST_LEARNING.sections(r.line, r.side).flatMap(
    n => ST_LEARNING.state(e, r.line, r.side, n).attempts || [],
  );
  return attempts.filter(a => a.stage === 'recall' && Number.isFinite(a.t) && typeof a.passed === 'boolean');
}
function tvRecallTrend(attempts) {
  // Eine komplette Variante kann mehrere Abschnitte mit gleichem Zeitstempel abschließen.
  const rounds = new Map();
  for (const a of attempts) rounds.set(a.t, (rounds.get(a.t) ?? true) && a.passed);
  const values = [...rounds].sort((a, b) => a[0] - b[0]).map(x => Number(x[1]));
  return values.map((v, i) => Math.round(100 * tvAvg(values.slice(Math.max(0, i - 9), i + 1))));
}
function tvCurve(values, label) {
  if (values.length < 2) return '';
  const pts = values.slice(-30).map((v, i) => [i, v]);
  const chart = tvSpark(pts, { title: label, fmt: String, minRange: 20, compact: true });
  return `<span class="tvmsv">${chart}</span>`;
}
function tvSkillTiles(D, selected) {
  const trends = tvGameHistory(D.games || []);
  const lm = lmGet();
  const recalls = tvRecallTrend(REP.flatMap(r => tvRecalls(lm[r.line.name], r)));
  const tac = Object.entries(D.tac?.hist || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(x => x[1])
    .filter(Number.isFinite);
  const tiles = $('tvskills');
  for (const k of TVK) {
    if (tiles.querySelector('[data-f="' + k + '"]')) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.f = k;
    b.onclick = () => tvFilter(k);
    tiles.appendChild(b);
  }
  for (const b of tiles.querySelectorAll('[data-f]')) {
    const k = b.dataset.f,
      title = T('tv.net.' + k);
    let series = trends[k],
      caption = T('tv.l.ingames'),
      unit = ' %';
    if (k === 'open' && recalls.length) {
      series = recalls;
      caption = T('prog.recall');
    }
    if (k === 'tac' && tac.length) {
      series = tac;
      caption = T('tv.l.puzrate');
      unit = '';
    }
    const pts = series.slice(-30),
      last = pts.at(-1),
      d = last - pts[0];
    const delta =
      pts.length < 2 ? '' : `<em class="${d < 0 ? 'neg' : d > 0 ? 'pos' : ''}">${d > 0 ? '+' : ''}${d}</em>`;
    b.dataset.measured = last == null ? 'no' : 'yes';
    b.className = 'tvmt tvmc' + (k === selected ? ' on' : '');
    b.setAttribute('aria-pressed', String(k === selected));
    b.innerHTML = `<span class="tvmtx"><small>${esc(title)}</small><b>${last == null ? '–' : last + unit} ${delta}</b>${tvCurve(pts, title)}<small>${esc(caption)}</small></span>`;
  }
}
function tvRow(name, meta, v, go, ico, trend) {
  const w = v == null ? 0 : Math.max(3, v * 10),
    c = v == null ? '' : v >= 6.5 ? '' : v >= 4 ? 'mid' : 'low';
  const col =
    v == null
      ? [ART.grey68, ART.grey36]
      : v >= 6.5
        ? [ART.leaf57, ART.pine24]
        : v >= 4
          ? [ART.amber57, ART.amber27]
          : [ART.red60, ART.red27];
  const ic =
    ico ||
    (go && go.startsWith('games')
      ? '📊'
      : go && go.startsWith('mist')
        ? '⚠️'
        : go && go.startsWith('repi')
          ? '♞'
          : go == null && TV.f == 'open'
            ? '📖'
            : TVICO[TV.f] || '♟');
  let cr = '';
  try {
    cr = hjCrest({ ico: ic, col, ok: true }, true);
  } catch (e) {
    stErr(e);
  }
  const strip = trend
    ? tvCurve(trend, name)
    : `<div class="tvb"><i class="${c}" data-ui="width" style="--ui-width:${w}%"></i></div>`;
  return `<div class="tvr tvrt${go ? ' go' : ''}"${go ? ` data-go="${esc(go)}"` : ''}>${cr}<div class="tvrx"><div class="tvrh"><b>${esc(name)}</b><span>${v == null ? '–' : Math.round(v * 10) + ' %'}</span></div>${strip}<small>${meta}</small></div></div>`;
}
function tvFilter(f) {
  TV.f = f;
  ls.set('ot-tvf', f);
  tvList();
}
function tvList() {
  const D = TV.data || {},
    all = D.games || [],
    Tc = D.tac,
    f = TVK.includes(TV.f) ? TV.f : 'open',
    sk = TV.sk || tvSkills(),
    W = sk.W,
    P = sk.P;
  let h = '';
  for (const b of $('tvf').querySelectorAll('[data-f]')) {
    const on = b.dataset.f === f;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  }
  try {
    tvSkillTiles(D, f);
  } catch (e) {
    stErr(e, 'tvSkillTiles');
  }
  const win = W.g ? `<p class="tvh">${T('tv.l.window', { n: W.g })}</p>` : '';
  const phRow = k => {
    const w = W[k],
      p = P && P[k];
    if (!w) return '';
    const v = tvSc(w.r, TVREF.ph),
      pv = p ? tvSc(p.r, TVREF.ph) : null;
    const clean = Math.max(0, w.n - w.b - w.m - w.i);
    return (
      tvRow(
        T('skill.score'),
        T('tv.l.rateline', { b: NF((w.b / w.n) * 10), m: NF((w.m / w.n) * 10), i: NF((w.i / w.n) * 10), n: w.n }) +
          (pv != null ? ' · ' + T('tv.l.before', { v: Math.round(pv * 10) + ' %' }) : ''),
        v,
        'games',
      ) + tvRow(T('skill.moves'), T('skill.moveCount', { n: clean, total: w.n }), (10 * clean) / w.n, 'games')
    );
  };
  const motRow = (k, ref) => {
    if (!W.motG) return '';
    const c = W.mot[k],
      r = W.moves ? c / W.moves : 0;
    return tvRow(
      T('tv.l.mot.' + k) + ' – ' + T('own.practise') + ' →',
      T('tv.l.motmeta', { n: c, r: NF(r * 10) }),
      tvSc(r, ref),
      'mist:' + k,
    );
  };
  if (f == 'open') {
    const lm = lmGet();
    h += win + phRow('o');
    {
      const due = srsCount();
      h += `<p class="tvh">${T('tv.l.rep')}${due ? ' · <span class="srsd">' + esc(T('srs.today', { n: due })) + '</span>' : ''}</p>`;
    }
    h += REP.map((r, i) => {
      const e = lm[r.line.name],
        trend = tvRecallTrend(tvRecalls(e, r));
      return tvRow(
        trRaw(r.line.name),
        `${T(r.side == 'w' ? 'tv.l.white' : 'tv.l.black')} · ${esc(olProgress(e, r))} · ${esc(srsLbl(e))}${trend.length ? ' · ' + esc(T('prog.recall')) : ''}`,
        trend.length ? trend.at(-1) / 10 : null,
        'repi:' + i,
        null,
        trend,
      );
    }).join('');
    const by = {};
    all.slice(0, 60).forEach(g => {
      const sc = tvScore(g);
      if (sc == null || !g.opening) return;
      const k = g.opening.split(':')[0].trim();
      const o = by[k] || (by[k] = { n: 0, s: 0, e: 0, en: 0 });
      o.n++;
      o.s += sc;
      const p = g.summary && g.summary.ph && g.summary.ph.o;
      if (p && p[3]) {
        o.e += p[0] + 0.5 * p[1] + 0.2 * p[2];
        o.en += p[3];
      }
    });
    const top = Object.entries(by)
      .sort((a, b) => b[1].n - a[1].n)
      .slice(0, 8);
    h +=
      `<p class="tvh">${T('tv.l.ingames')}</p>` +
      (top.length
        ? top
            .map(([k, o]) =>
              tvRow(
                k,
                T('tv.l.gamestat', { n: o.n, p: Math.round((o.s / o.n) * 100) }) +
                  (o.en ? ' · ' + T('tv.l.err10', { e: NF((o.e / o.en) * 10) }) : ''),
                o.en ? tvSc(o.e / o.en, TVREF.ph) : null,
                null,
              ),
            )
            .join('')
        : `<p class="hint">${T('tv.l.noop')}</p>`);
  } else if (f == 'mid') {
    h += win + (phRow('m') || `<p class="hint">${T('tv.l.nogames')}</p>`);
  } else if (f == 'end') {
    const Rg = egRes();
    h += win + phRow('e');
    h +=
      `<p class="tvh">${T('tv.l.endhead')}</p>` +
      ENDG.map(e => {
        const r = Rg[e.id];
        return tvRow(
          e.t,
          r ? (r.help ? T('tv.l.donehelp') : T('tv.l.done')) : T('tv.l.notdone'),
          r ? (r.help ? 6 : 10) : null,
          'end',
        );
      }).join('');
  } else if (f == 'tac') {
    h +=
      win +
      (W.motG
        ? motRow('mate', TVREF.tac / 2) + motRow('other', TVREF.tac / 2)
        : `<p class="hint">${T('tv.l.nomot')}</p>`);
    h += `<p class="tvh">${T('tv.l.puzrate')}</p>`;
    const lp = TV.rt && TV.rt.li && TV.rt.li.puzzle;
    if (lp)
      h += tvRow('Lichess', T('tv.l.puzmeta', { src: 'Lichess', r: lp.r, n: lp.n }), tvCl((lp.r - 500) / 200), 'tac');
    if (Tc && Tc.n)
      h += tvRow(
        T('tab.learn') + ' → ' + T('sub.tactics'),
        T('tv.l.puzmeta', { src: 'App', r: Tc.rating, n: Tc.n }),
        tvCl((Tc.rating - 500) / 200),
        'tac',
      );
    const th = Object.entries((Tc && Tc.themes) || {}).sort((a, b) => b[1].n - a[1].n);
    h +=
      `<p class="tvh">${T('tv.l.themes')}</p>` +
      (th.length
        ? th
            .map(([k, o]) =>
              tvRow(tvTheme(k, o), T('tv.l.solved', { ok: o.ok, n: o.n }), o.n ? (10 * o.ok) / o.n : null, 'tac:' + k),
            )
            .join('')
        : `<p class="hint">${T('tv.l.notac')}</p>`);
  } else {
    h +=
      win +
      (W.motG
        ? motRow('hang', TVREF.safe / 2) + motRow('mated', TVREF.safe / 2) + `<p class="hint">${T('tv.l.safetip')}</p>`
        : `<p class="hint">${T('tv.l.nomot')}</p>`);
  }
  const goals = tvLearningGoals();
  tvRecordCrests(goals);
  $('tvlist').innerHTML =
    `<p class="tvh">${esc(T('skill.title'))}</p>` +
    goals
      .filter(g => g.cat === f)
      .map(g => tvGoalCard(g))
      .join('') +
    h;
  $('tvlist')
    .querySelectorAll('[data-goal]')
    .forEach(b => (b.onclick = () => tvCrestCollection(f)));
  $('tvlist')
    .querySelectorAll('[data-go]')
    .forEach(b => (b.onclick = () => tvGo(b.dataset.go)));
}
function tvGo(k) {
  if (k.startsWith('mist:')) {
    TC.own = { t: k.slice(5), list: null, i: 0 };
    ls.set('ot-lsub', 'taktik');
    if (view == 'taktik') tacOpen();
    else guard(() => setView('taktik'));
    return;
  }
  if (k == 'lesson') {
    const o = olSpec();
    if (o) olStart(o);
    return;
  }
  if (k == 'sync') {
    tvResync();
    return;
  }
  if (k == 'quick') {
    tvAnalyzeAll();
    return;
  }
  if (k.startsWith('tac:')) {
    TC.own = null;
    const t = k.slice(4);
    TC.theme = t;
    ls.set('ot-tth', t);
    TC.level = 'auto';
    ls.set('ot-tlv', 'auto');
    ls.set('ot-lsub', 'taktik');
    guard(() => setView('taktik'));
    return;
  }
  if (k == 'tac') {
    ls.set('ot-lsub', 'taktik');
    guard(() => setView('taktik'));
    return;
  }
  if (k == 'end') {
    ls.set('ot-lsub', 'endspiel');
    guard(() => setView('endspiel'));
    return;
  }
  if (k.startsWith('repi:')) {
    const i = k.slice(5),
      lesson = olSpec(+i);
    if (lesson) {
      olStart(lesson);
      return;
    }
    guard(() => {
      if (view != 'auto') setView('auto');
      $('rep').value = i;
      $('rep').onchange();
    });
    return;
  }
  if (k == 'rep' || k == 'open') {
    guard(() => setView(ls.get('ot-openmode', 'auto') == 'man' ? 'man' : 'auto'));
    return;
  }
  if (k == 'games') {
    ls.set('ot-usub', 'game');
    guard(() => setView('game'));
    return;
  }
  if (k == 'spiel') {
    guard(() => setView('spiel'));
    return;
  }
}
