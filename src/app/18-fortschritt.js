/* ================= Fortschritt über Wochen ================= */
/* Zeitraum lokalisiert: ein Tag, Spanne im Jahr oder über den Jahreswechsel. utc für reine Datumswerte. */
function tvRange(a, b, utc) {
  try {
    const y =
      new Date(a)[utc ? 'getUTCFullYear' : 'getFullYear']() !== new Date(b)[utc ? 'getUTCFullYear' : 'getFullYear']();
    const f = new Intl.DateTimeFormat(
      LANG == 'zh' ? 'zh-CN' : LANG || 'de',
      Object.assign({ day: 'numeric', month: 'short' }, y ? { year: 'numeric' } : {}, utc ? { timeZone: 'UTC' } : {}),
    );
    const da = f.format(a),
      db = f.format(b);
    return da === db ? da : f.formatRange ? f.formatRange(new Date(a), new Date(b)) : da + ' – ' + db;
  } catch (e) {
    stErr(e);
    return '';
  }
}
function tvSpark(pts, o) {
  const W = 300,
    H = 74,
    pd = 6;
  if (pts.length < 2) return '';
  const ys = pts.map(p => p[1]),
    mn = Math.min(...ys),
    mx = Math.max(...ys),
    rg = Math.max(o.minRange || 1, mx - mn),
    lo = mn - (rg - (mx - mn)) / 2;
  const X = i => pd + (i * (W - 2 * pd)) / (pts.length - 1),
    Y = v => H - pd - ((v - lo) / rg) * (H - 2 * pd);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' '),
    a = d + ` L${X(pts.length - 1).toFixed(1)} ${H} L${X(0).toFixed(1)} ${H}Z`;
  const last = pts[pts.length - 1][1],
    first = pts[0][1],
    dl = last - first;
  const svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(o.title)}"><path d="${a}" class="ar"/><path d="${d}" class="ln"/><circle cx="${X(pts.length - 1)}" cy="${Y(last)}" r="3.5" class="pt"/></svg>`;
  if (o.compact) return svg;
  return `<div class="tvpg" data-start="${esc(o.fmt(first))}" data-last="${esc(o.fmt(last))}" data-meta="${esc(o.meta || '')}" data-range="${esc(o.range || '')}"><div class="tvpgh"><span>${esc(o.title)}</span>${o.percent ? '' : '<b>' + o.fmt(last) + '</b>'}<small class="${dl > 0 == !o.lowGood ? 'up' : dl == 0 ? '' : 'dn'}">${o.percent ? esc(o.fmt(first)) + ' → ' + esc(o.fmt(last)) : (dl > 0 ? '+' : '') + o.fmt(dl)}</small></div>
 ${svg}
 <div class="tvpgx"><span>${esc(pts[0][0])}</span><span>${esc(pts[pts.length - 1][0])}</span></div></div>`;
}
function tvProg() {
  const el = $('tvprog');
  if (!el) return;
  const D = TV.data || {},
    out = [];
  const wk = t => {
    const d = new Date(t * 1000);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getTime();
  };
  const by = {},
    at = {};
  (D.games || []).forEach(g => {
    const a = g.summary && g.summary.acc;
    if (!Number.isFinite(a) || !g.played_at) return;
    const k = wk(g.played_at);
    (by[k] = by[k] || []).push(a);
    (at[k] = at[k] || []).push(g.played_at * 1000);
  });
  const ks = Object.keys(by)
      .map(Number)
      .sort((a, b) => a - b)
      .slice(-12),
    fd = t => new Date(t).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'short' });
  if (ks.length >= 2) {
    const ts = ks.flatMap(k => at[k]),
      n = ts.length;
    out.push(
      tvSpark(
        ks.map(k => [fd(k), Math.round(by[k].reduce((x, y) => x + y, 0) / by[k].length)]),
        {
          title: T('prog.acc'),
          fmt: v => Math.round(v) + ' %',
          percent: true,
          minRange: 10,
          meta: T('dev.weeks', { n, w: ks.length }),
          range: tvRange(Math.min(...ts), Math.max(...ts)),
        },
      ),
    );
  }
  const h = (D.tac && D.tac.hist) || {},
    hk = Object.keys(h)
      .filter(k => Number.isFinite(h[k]) && Number.isFinite(Date.parse(k)))
      .sort()
      .slice(-90);
  if (hk.length >= 2)
    out.push(
      tvSpark(
        hk.map(k => [
          new Date(k).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
          h[k],
        ]),
        {
          title: T('prog.tac'),
          fmt: v => String(Math.round(v)),
          minRange: 40,
          meta: T('dev.days', { n: hk.length }),
          range: tvRange(Date.parse(hk[0]), Date.parse(hk[hk.length - 1]), true),
        },
      ),
    );
  try {
    const eh = (HJ.s.eloH || [])
      .filter(x => Number.isFinite(x?.r) && Number.isFinite(x.t))
      .sort((a, b) => a.t - b.t)
      .slice(-40);
    if (eh.length >= 2)
      out.unshift(
        tvSpark(
          eh.map(x => [new Date(x.t).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'short' }), x.r]),
          {
            title: 'Elo · Schachtrainer',
            fmt: v => String(Math.round(v)),
            minRange: 40,
            meta: T('dev.games', { n: eh.length }),
            range: tvRange(eh[0].t, eh[eh.length - 1].t),
          },
        ),
      );
  } catch (e) {
    stErr(e);
  }
  el.innerHTML = out.length
    ? `<p class="tvh">${esc(T('prog.head'))}</p>` + out.join('')
    : `<p class="hint">${esc(T('prog.none'))}</p>`;
}
function tvCoSel() {
  const el = $('tvcosel');
  if (!el) return;
  const c = coach();
  el.innerHTML = `<div class="tvcorow"><span class="tvcol0">${esc(LANG == 'de' || !LANG ? 'Dein Trainer' : 'Your coach')}</span><span class="coav"${hjAv(c.id)}>${c.e}</span><b>${esc(c.n)}</b><button class="lnk" id="tvcochg">${esc(LANG == 'de' || !LANG ? 'ändern' : 'change')}</button></div>`;
  $('tvcochg').onclick = () => openCoaches();
}
function tvRender() {
  const co = coach(),
    D = TV.data;
  try {
    tvProg();
  } catch (e) {
    $('tvprog').replaceChildren();
    stErr(e);
  }
  if (!D) {
    $('tvhello').innerHTML = coBubHTML(esc(T('tv.loading', { c: co.n })), 'think');
    $('tvnet').innerHTML = '';
    $('tvlist').innerHTML = '';
    $('tvrate').innerHTML = tvRateHTML();
    $('tvsync').innerHTML = '';
    try {
      tvCoSel();
    } catch (e) {
      stErr(e);
    }
    try {
      tvCompact();
    } catch (e) {
      stErr(e);
    }
    return;
  }
  const sk = (TV.sk = tvSkills()),
    ok = TVK.filter(k => sk[k].v != null && sk[k].n >= 3);
  let t = esc(T('coach.' + co.id + '.rv')) + ' ',
    btn = [];
  if (ok.length < 2) {
    t += (D.games || []).length ? T('tv.few.games', { n: (D.games || []).length }) : T('tv.few.none');
    btn = (D.games || []).length
      ? [
          ...(TV.rt && TV.rt.liName && window.__SERVER ? [['sync', T('tv.btn.sync'), 1]] : []),
          ['quick', T('tv.btn.now'), !(TV.rt && TV.rt.liName)],
        ]
      : [
          ['games', T('tv.btn.import'), 1],
          ['tac', T('tv.btn.tac'), 0],
        ];
  } else {
    const so = ok.slice().sort((a, b) => sk[b].v - sk[a].v),
      best = so[0],
      weak = so[so.length - 1];
    t += T('tv.best', {
      a: `<strong>${sk[best].l}</strong>`,
      av: Math.round(sk[best].v * 10) + ' %',
      b: `<strong>${sk[weak].l}</strong>`,
      bv: Math.round(sk[weak].v * 10) + ' %',
    });
    if (sk._trend != null)
      t += sk._trend > 0.4 ? ' ' + T('tv.trend.up') : sk._trend < -0.4 ? ' ' + T('tv.trend.down') : '';
    const Tc = D.tac,
      th = Object.entries((Tc && Tc.themes) || {})
        .filter(([k, o]) => o.n >= 3)
        .sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n)[0];
    const tp = weak == 'tac' || weak == 'safe' ? tvTacPlan(weak == 'tac' ? th : null, weak) : null;
    const rec = {
      open: ['open', T('tv.rec.open')],
      mid: ['games', T('tv.rec.games')],
      end: ['end', T('tv.rec.end')],
      tac: tp && ['tac:' + tp.theme, T('tv.rec.theme', { t: tvTheme(tp.theme) })],
      safe: tp && ['tac:' + tp.theme, T('tv.rec.theme', { t: tvTheme(tp.theme) })],
    }[weak];
    if (tp) t += ' ' + tp.why;
    t += ' ' + T('tv.suggest');
    btn = [[rec[0], rec[1], 1]];
  }
  const lesson = olSpec();
  if (lesson && (!ok.length || sk.open.v == null || btn.some(b => b[0] === 'open'))) {
    t = esc(T('coach.' + co.id + '.rv')) + ' ' + esc(olDetail(lesson));
    btn = [['lesson', olTitle(lesson), 1]];
  }
  try {
    tvCoSel();
  } catch (e) {
    stErr(e);
  }
  $('tvhello').innerHTML = coBubHTML(
    t,
    '',
    `<div class="cobtns">${btn.map(([k, l, p]) => `<button class="btn${p ? ' pri' : ''}" data-tvgo="${k}">${esc(l)}</button>`).join('')}</div>`,
  );
  $('tvhello')
    .querySelectorAll('[data-tvgo]')
    .forEach(b => (b.onclick = () => tvGo(b.dataset.tvgo)));
  $('tvrate').innerHTML = tvRateHTML();
  tvSync();
  try {
    if (!TV.wmScan) {
      TV.wmScan = 1;
      wmScanImported();
    }
  } catch (e) {
    stErr(e);
  }
  tvNet(sk);
  tvList();
  try {
    tvCompact();
  } catch (e) {
    stErr(e);
  }
}
$('tvf')
  .querySelectorAll('[data-f]')
  .forEach(b => (b.onclick = () => tvFilter(b.dataset.f)));
function coPlace() {
  const r = window.__corow || (window.__corow = document.getElementById('corow')),
    h = $(view == 'gegner' ? 'gcur' : 'scur');
  if (r && h && r.parentNode !== h) h.appendChild(r);
  return r;
}
function coBubHTML(t, kind, extra) {
  const c = coach();
  return `<div class="cobub mini ${kind || ''}" data-voice="${c.id}"><span class="coav"${hjAv(c.id)}>${c.e}</span><div class="cotx"><b>${esc(c.n)}</b>${t.includes('class="thinkQ"') || t.startsWith('<p ') ? t : `<p>${t}</p>`}${extra || ''}</div></div>`;
}
function tRender() {
  if (TS.mode == 'play' || view == 'gegner') coChatRender();
}
function coChatRender() {
  if (TS.note) {
    coSay(TS.note, '', [], { force: true });
    TS.note = '';
    return;
  }
  const key = tKey(),
    l = TS.msgs.filter(m => m.key == key),
    a = l[l.length - 1],
    u = l.filter(m => m.role == 'user').pop();
  if (!a || TS.quiet === key) return;
  coSay(a.content, a.pending ? 'think' : '', [], { force: true, ask: !TS.busy, q: u && u.content });
  coWaitShow();
}
function coChat(q) {
  TS.mode = view == 'gegner' ? 'prep' : 'play';
  TS.quiet = '';
  CO.cfen = TS.mode == 'prep' ? PR.g.fen() : '';
  if (!SAMPLE) {
    coSay('Für Fragen brauche ich die KI der Nextcloud – die ist hier nicht eingerichtet.', '', [], { force: true });
    return;
  }
  if (q) {
    tAsk(q);
    return;
  }
  const ex =
    TS.mode == 'prep'
      ? [
          {
            t: 'Erklär mir die Züge',
            pri: true,
            f: () =>
              coChat(
                `Erklär mir kurz die Idee hinter den Zügen, die gegen ${PR.c.n} hier gespielt werden, und worauf ich achten muss.`,
              ),
          },
        ]
      : [];
  coSay(coach().ask, '', ex, { force: true, ask: true });
  coWaitShow();
  setTimeout(() => {
    try {
      $('coqin').focus();
    } catch (e) {
      stErr(e);
    }
  }, 50);
}
/* Jede Sprechblase zeigt höchstens drei Zeilen, längere tragen das Aufklappzeichen (Wunsch von René, 26.12.2026).
   Es zählt nur, was gesagt wird: Knöpfe, Aufklappzeilen, Lösung und Zugrecht bleiben immer sichtbar. */
const BLAUF = {};
const blKey = e => e.parentElement.id || (e.closest('[id]')?.id || '') + e.classList[0];
function blTeile(e) {
  const text = e.querySelector(':scope>.ztext'),
    fest = 'button,input,textarea,select,details,section,div,ul,ol';
  if (text) {
    // Bloßer Text zwischen den Bausteinen bekommt eine Hülle, damit er sich kürzen lässt.
    let lauf = [];
    const huelle = () => {
      if (lauf.some(n => n.textContent.trim())) {
        const h = document.createElement('span');
        h.className = 'blT';
        lauf[0].before(h);
        h.append(...lauf);
      }
      lauf = [];
    };
    for (const n of [...text.childNodes])
      if (n.nodeType === 3 || (n.nodeType === 1 && n.matches('b,strong,em,i,a,span:not(.blT)'))) lauf.push(n);
      else huelle();
    huelle();
  }
  return [...(text || e).children].filter(
    p => p.matches('p:not(.zbt),.blT,small:not(.coq)') && !p.querySelector(fest) && p.textContent.trim(),
  );
}
function coClamp(root) {
  for (const e of (root || document).querySelectorAll('.cotx,.obtx')) {
    if (
      !e.offsetParent ||
      e.dataset.typing ||
      e.closest('#mtmsgs') ||
      (e.querySelector('.cotx,.obtx') && !e.closest('.an'))
    )
      continue;
    if (e.parentElement.matches('#zcob:not(.an),#ocob:not(.an)')) continue;
    // Was eine Ansicht selbst verbirgt, etwa hinter „Was war in der Partie?“, zählt nicht mit.
    const L = blTeile(e).filter(p => {
      p.classList.remove('bl1', 'bl2', 'bl3', 'blWeg', 'blEnde');
      return p.getClientRects().length;
    });
    const zeilen = L.map(p => {
        const s = getComputedStyle(p),
          h = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.4;
        return Math.max(1, Math.round(p.getBoundingClientRect().height / h));
      }),
      lang = zeilen.reduce((a, n) => a + n, 0) > 3,
      k = blKey(e),
      // Eine Erklärung zu einem neuen Thema steht von Anfang an ganz da.
      auf =
        lang && (BLAUF[k] === e.textContent || (BLAUF[k] !== '-' + e.textContent && !!e.querySelector('[data-auf]')));
    let b = e.querySelector('.comore');
    if (!lang) {
      b?.remove();
      continue;
    }
    let rest = 3,
      ende = L[L.length - 1];
    if (!auf)
      L.forEach((p, i) => {
        if (!rest) return p.classList.add('blWeg');
        if (zeilen[i] > rest) p.classList.add('bl' + rest);
        rest = Math.max(0, rest - zeilen[i]);
        ende = p;
      });
    ende.classList.add('blEnde');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'comore';
      b.innerHTML = icon('chevron');
      b.title = T('chat.more');
      b.setAttribute('aria-label', b.title);
      b.onclick = ev => {
        ev.stopPropagation();
        BLAUF[k] = (b.getAttribute('aria-expanded') === 'true' ? '-' : '') + e.textContent;
        coClamp();
        b.focus({ preventScroll: true });
      };
    }
    b.setAttribute('aria-expanded', String(auf));
    if (ende.nextElementSibling !== b) ende.after(b);
  }
}
const TYPED = new Map(),
  NOMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
function coTypeScan() {
  if (NOMO) return;
  const all = [...document.querySelectorAll('.cotx,.obtx')];
  all.forEach(b => {
    if (b.dataset.typing || !b.offsetParent || b.closest('#spAlt')) return;
    const ps = [...b.querySelectorAll(':scope>p')];
    if (!ps.length) return;
    const sig = ps.map(p => p.textContent).join('|'),
      host = b.closest('[id]'),
      key = (host ? host.id : '') + ':' + all.filter(x => x.closest('[id]') === host).indexOf(b);
    const prev = TYPED.get(key);
    TYPED.set(key, sig);
    if (prev === sig || !sig.trim()) return;
    if (prev && prev.length > 3 && sig.startsWith(prev)) return;
    coType(b, ps);
  });
}
function coType(b, ps) {
  // Erst kürzen, dann schreiben: Sonst wächst die Blase beim Tippen und klappt danach zusammen.
  coClamp();
  b.dataset.typing = 1;
  const extra = [...b.querySelectorAll(':scope>.cobtns,:scope>.coask,:scope>details,:scope>.comore')];
  extra.forEach(e => (e.style.visibility = 'hidden'));
  const nodes = [];
  ps.forEach(p => {
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) nodes.push([n, n.nodeValue]);
    p.querySelectorAll('*').forEach(e => (e.style.visibility = 'hidden'));
  });
  nodes.forEach(([n]) => (n.nodeValue = ''));
  const total = nodes.reduce((a, [, t]) => a + t.length, 0),
    dur = Math.min(1300, Math.max(250, total * 13)),
    per = Math.max(1, Math.ceil(total / (dur / 16)));
  let ni = 0,
    ci = 0;
  const done = () => {
    nodes.forEach(([n, t]) => (n.nodeValue = t));
    ps.forEach(p => p.querySelectorAll('*').forEach(e => (e.style.visibility = '')));
    extra.forEach(e => (e.style.visibility = ''));
    delete b.dataset.typing;
    coClamp();
  };
  const tick = () => {
    if (!b.isConnected || !nodes.every(([n]) => n.isConnected)) {
      done();
      return;
    }
    let k = per;
    while (k > 0 && ni < nodes.length) {
      const [n, t] = nodes[ni],
        take = Math.min(k, t.length - ci);
      ci += take;
      k -= take;
      n.nodeValue = t.slice(0, ci);
      let e = n.parentNode;
      while (e && !ps.includes(e)) {
        e.style.visibility = '';
        e = e.parentNode;
      }
      if (ci >= t.length) {
        ni++;
        ci = 0;
      }
    }
    if (ni >= nodes.length) done();
    else setTimeout(tick, 16);
  };
  tick();
}
{
  const mo = new MutationObserver(() => {
    coTypeScan();
    cancelAnimationFrame(mo.r);
    mo.r = requestAnimationFrame(() => coClamp());
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', () => coClamp());
}
$('cosend').onclick = () => {
  const v = $('coqin').value;
  $('coqin').value = '';
  if (v.trim()) coChat(v);
};
$('coqin').onkeydown = e => {
  if (e.key == 'Enter') {
    e.preventDefault();
    $('cosend').click();
  }
};
function coPrepHTML(c0, rest, tail) {
  if (!CO.on) return `Gegen ${esc(c0.n)} wurde hier gespielt${rest}` + tail;
  const c = coach();
  return `<p class="pmoves">${esc(c.prep.replace('{n}', c0.n)).replace(/:$/, '')}${rest}${tail}</p>`;
}
function coMenu() {
  const b = document.getElementById('zcoach');
  if (b) {
    const c = coach();
    b.textContent = CO.on ? T('menu.coach', { c: `${c.e} ${c.n}` }) : T('menu.coach.off');
  }
}
function coEnd() {
  try {
    wmGameEnd();
  } catch (e) {
    stErr(e);
  }
  try {
    hjGameEnd();
  } catch (e) {
    stErr(e);
  }
  let hs = '';
  try {
    hs = hjCoachEnd();
  } catch (e) {
    stErr(e);
  }
  // Den Satz zeigt die Karte nach der Partie (48c-partieende.js).
  // Die allgemeinen Abschiedssätze loben. Nach einer Niederlage passt nur, was wirklich zu sehen war.
  const lost = hjEloRes() === (side === 'w' ? '0-1' : '1-0');
  if (game) game.__say = hs || (coachOn() && CO.stats && !lost ? vlPick(coach(), 'end') : '');
}
function renderCoaches() {
  $('colist').innerHTML = COACHES.map(c =>
    hjLocked(c.id)
      ? `<div class="coc lockd"><span class="ce"${hjAv(c.id)}>${c.e}</span><span><b>${esc(c.n)}</b> <small>· ${esc(c.lv)}</small></span><span>${esc(hjLockTx(c.id))}</span></div>`
      : `<button class="coc${CO.on && CO.id == c.id ? ' on' : ''}" data-co="${c.id}"><span class="ce"${hjAv(c.id)}>${c.e}</span><span><b>${esc(c.n)}</b> <small>· ${esc(c.lv)}</small></span><span>${esc(c.d)} <span class="q">${esc(c.q)}</span></span>
  <span class="bars"><span>Lob</span><span class="bar l"><i data-ui="width" style="--ui-width:${c.lob}%"></i></span><span>Kritik</span><span class="bar k"><i data-ui="width" style="--ui-width:${c.krit}%"></i></span><span></span><small>${c.hints >= 99 ? 'Tipps ohne Limit' : c.hints ? c.hints + (c.hints == 1 ? ' Tipp' : ' Tipps') + ' pro Partie' : 'keine Tipps'} · ${c.take ? 'Zurücknehmen erlaubt' : 'kein Zurücknehmen'}</small></span></button>`,
  ).join('');
  $('colist')
    .querySelectorAll('[data-co]')
    .forEach(
      b =>
        (b.onclick = () => {
          CO.id = b.dataset.co;
          CO.on = true;
          ls.set('ot-coach', CO.id);
          ls.set('ot-coach-on', '1');
          closeCoaches();
          coSay(`${coach().n} schaut dir ab jetzt über die Schulter.`, '');
          coPrefetch();
          draw();
          coMenu();
          if (view == 'coach')
            try {
              tvRender();
            } catch (e) {
              stErr(e);
            }
          if (view == 'heute' || view == 'training') tdRender();
        }),
    );
}
function openCoaches() {
  renderCoaches();
  personBox('coach', trRaw('Trainer wählen'), [$('cobody')], coUi);
}
function closeCoaches() {
  if (personOpen('coach')) $('personw').__close();
}
$('coon').onchange = e => {
  if (e.target.checked) {
    e.target.checked = CO.on;
    openCoaches();
  } else {
    CO.on = false;
    ls.set('ot-coach-on', '0');
    CO.arrows = [];
    CO.wait = false;
    coSay('');
    draw();
  }
};
$('zexpo').onclick = () => {
  $('zmenu').classList.add('hide');
  pgBind($('expw'), document.activeElement, null, $('expx'));
};
$('cochg').onclick = openCoaches;
$('zcoach').onclick = () => {
  $('zmenu').classList.add('hide');
  openCoaches();
};
coMenu();
$('cowoff').onclick = () => {
  CO.on = false;
  ls.set('ot-coach-on', '0');
  closeCoaches();
  coSay('');
  draw();
  coMenu();
};
function botTipReady() {
  return (
    !!game && CO.pendingTip?.game === game && CO.pendingTip.fen === game.fen() && CO.pendingTip.coach === coach().id
  );
}
$('cohint').onclick = async () => {
  const c = coach(),
    g = game;
  if (!g || g.turn() !== side || vwOk() || !coachOn()) return;
  if (botTipReady()) {
    const u = CO.pendingTip.best;
    CO.pendingTip = null;
    hintSq = null;
    CO.arrows = [['b', u]];
    coSay(coPick(c.hi).replace('{best}', de(uciSan(g, u))), '');
    draw();
    return;
  }
  if (CO.used >= c.hints) return;
  const f = g.fen();
  if (CO.qf !== f && !thinkState().off) {
    CO.qf = f;
    coSay(thinkText(g, c.id), 'think');
    return;
  }
  CO.used++;
  coSay(`${c.n} überlegt …`, 'think');
  coUi();
  const e = await evalPos(f, 500);
  if (game !== g || g.fen() !== f || view !== 'spiel' || coach().id !== c.id || !coachOn() || vwOk()) return;
  if (e?.best) {
    CO.pendingTip = { game: g, fen: f, coach: c.id, best: e.best };
    CO.arrows = [];
    hintSq = e.best.slice(0, 2);
    coSay(T('lesson.square', { sq: hintSq }), '');
  } else coSay('Mir fällt gerade nichts ein.', '');
  draw();
};

$('newgame').onclick = () => {
  if (view == 'spiel' && chosen()) {
    newBotGame(curChar());
    return;
  }
  guard(() => {
    reqId++;
    thinking = false;
    setMode('play', true);
  });
};
