/* ================= Analyse-Seite für Dozenten =================
   Eine Partie oder Stellung vorbereiten: Zeichen, Kommentare, Varianten, Felder und Pfeile. Danach geht sie an die Gruppe: zum Lesen, als Aufgabe
   oder groß in der Stunde. Lernende sehen dieselbe Seite ohne alles, womit man etwas ändert (daLesenAuf).
   Aufbau der Züge und PGN: 65j-analyseblatt.js, Speichern und wer was sehen darf: Sheets.php.
   B: {id, rev, talk, groups, info:{white, black, event, date, result}, w (Anfang), flip}. talk: aus dieser gezeigten Partie entstanden (Talks.php).
   Gespeichert wird von selbst. Bis es angekommen ist, liegt der Stand auch auf dem Gerät. */
const DA = { list: [], cache: new Map(), rechnet: 0 };
const daKey = () => 'ot-da-neu:' + encodeURIComponent(window.__NC?.uid || '');
const daBreit = matchMedia('(min-width:900px)');
const daLeer = B => !B.w.k.length && !B.w.t && !B.w.m && B.w.fen === new Chess().fen();
const daBlatt = (info = {}, w = daNeu(), o = {}) => ({
  id: 0,
  rev: 0,
  talk: 0,
  groups: [],
  neu: 0,
  ...o,
  info: { white: '', black: '', event: '', date: '', result: '', ...info },
  w,
});
// Vom Server: {id, rev, talk, groups, white … op, fen, nodes}
const daVom = x =>
  daBlatt({ white: x.white, black: x.black, event: x.event, date: x.date, result: x.result }, daBaum(x.fen, x.nodes), {
    id: x.id,
    rev: x.rev || 0,
    talk: x.talk || 0,
    groups: x.groups || [],
  });
const daOp = w =>
  detectOpening(
    w.fen,
    daHauptlinie(w).map(n => n.u),
    {},
  )?.line.name || '';
// Auf der Kachel steht die Stelle, um die es geht: der erste bewertete Zug, sonst der erste Kommentar, sonst der Schluss.
function daBild(B) {
  const L = daHauptlinie(B.w),
    n = L.find(n => n.z) || L.find(n => n.t || n.m) || L.at(-1) || B.w;
  return { pic: n.fen, last: n.u.slice(0, 4) };
}
const daPaket = B => ({
  id: B.id,
  rev: B.rev,
  talk: B.talk,
  info: { ...B.info, op: daOp(B.w), ...daBild(B), ...(B.w.fen === new Chess().fen() ? {} : { fen: B.w.fen }) },
  nodes: daFlach(B.w),
});
const daTitel = x => (x.white || x.black ? dzfTitel(x) : x.op ? tdKurz(trRaw(x.op)) : T(x.fen ? 'dz.pos' : 'da.one'));
const daErg = r =>
  String(r || '')
    .replace(/1\/2/g, '½')
    .replace('-', ':');
const daKachelArt = x => ({ fen: x.pic || new Chess().fen(), last: x.last });

/* ---------- Speichern ---------- */
function daMerken(B) {
  B.neu++;
  ls.set(daKey(), JSON.stringify(daPaket(B)));
  clearTimeout(B.uhr);
  B.uhr = setTimeout(() => daSichern(B), 900);
}
// Eins nach dem anderen. Wahr, wenn der Server jetzt alles hat.
function daSichern(B) {
  clearTimeout(B.uhr);
  return (B.post = (B.post || Promise.resolve()).then(async () => {
    const stand = B.neu;
    if (!stand) return !!B.id;
    try {
      const r = await api('/api/groups/sheets', { method: 'POST', body: JSON.stringify(daPaket(B)) });
      B.id = r.id;
      B.rev = r.rev;
      if (B.neu === stand) B.neu = 0;
      ls.set(daKey(), B.neu ? JSON.stringify(daPaket(B)) : 'null');
      B.sag?.('');
      return true;
    } catch (e) {
      stErr(e);
      if (e.status === 409) B.anders?.();
      else {
        B.sag?.(e.status === 400 && B.id ? 'da.gone' : 'da.unsaved');
        if (e.status !== 400) B.uhr = setTimeout(() => daSichern(B), 8000);
      }
      return false;
    }
  }));
}
// Was beim letzten Mal nicht mehr angekommen ist. Wurde inzwischen anderswo weitergearbeitet, wird daraus eine eigene Analyse.
async function daRest() {
  let x = null;
  try {
    x = JSON.parse(ls.get(daKey(), 'null'));
  } catch (e) {
    stErr(e);
  }
  if (!x?.nodes) return;
  const hin = y => api('/api/groups/sheets', { method: 'POST', body: JSON.stringify(y) });
  try {
    await hin(x).catch(e => {
      if (e.status !== 409 && (e.status !== 400 || x.talk || !x.id)) throw e;
      return hin({ ...x, id: 0, rev: 0 });
    });
    ls.set(daKey(), 'null');
  } catch (e) {
    stErr(e);
    if (e.status === 400) ls.set(daKey(), 'null');
  }
}

/* ---------- Dozenten-Bereich: die Reihe ganz oben ---------- */
async function daLaden() {
  await daRest();
  DA.list = (await api('/api/groups/sheets')).sheets || [];
}
const daGruppen = x =>
  DZ.groups
    .filter(g => x.groups.includes(g.id))
    .map(g => g.name)
    .join(', ');
const daReiheDozent = () =>
  tdGroup(
    'daG',
    T('da.row'),
    [
      { id: 'daneu', t: T('da.new'), r: T('da.new.sub'), art: { ic: 'plus' }, attr: 'data-dab="0"' },
      ...DA.list.map(x => ({
        id: 'da' + x.id,
        t: daTitel(x),
        r: daGruppen(x) || (x.op && (x.white || x.black) ? tdKurz(trRaw(x.op)) : gmWhen(x.date)),
        art: daKachelArt(x),
        attr: `data-dab="${x.id}"`,
      })),
    ],
    true,
  );
function daReiheBind(box, w) {
  box.querySelectorAll('[data-dab]').forEach(
    b =>
      (b.onclick = async () => {
        const id = +b.dataset.dab;
        try {
          daSeite(id ? daVom(await api('/api/groups/sheets/' + id)) : daBlatt(), { w });
        } catch (e) {
          stErr(e);
          hjToast(T('rn.fail'), '');
        }
      }),
  );
}

/* ---------- Brett: Felder und Pfeile ---------- */
const daXY = (s, flip) => {
  const x = s.charCodeAt(0) - 97,
    y = 8 - s[1];
  return [(flip ? 7 - x : x) + 0.5, (flip ? 7 - y : y) + 0.5];
};
function daMalen(marken, flip) {
  return marken
    .split(' ')
    .filter(m => DA_MARKE.test(m))
    .map(m => {
      const [x, y] = daXY(m.slice(1, 3), flip);
      if (m.length === 3) return `<circle class="da${m[0]}" cx="${x}" cy="${y}" r=".44"/>`;
      const [u, v] = daXY(m.slice(3), flip),
        l = Math.hypot(u - x, v - y) || 1,
        a = (u - x) / l,
        b = (v - y) / l,
        p = (d, q) => `${u - a * d - b * q} ${v - b * d + a * q}`;
      return `<g class="da${m[0]}"><path d="M${x + a * 0.3} ${y + b * 0.3}L${p(0.38, 0)}"/><path class="daSp" d="M${p(0.06, 0)}L${p(0.42, 0.2)}L${p(0.42, -0.2)}Z"/></g>`;
    })
    .join('');
}

/* ---------- Zugliste mit Varianten ----------
   Kommentare und Varianten stehen gleich unter ihrem Zug und lassen sich dort zuklappen (zu: Nummern der zugeklappten Züge). */
function daListe(w, at, zu) {
  const klapp = (n, wort) =>
      `<button type="button" class="daZu" data-dazu="${n.i}" aria-expanded="${!wort}"${wort ? '' : ` aria-label="${esc(T('da.fold'))}"`}>${icon('chevron', wort ? 'tdRight' : '')}${wort ? `<span>${esc(wort)}</span>` : ''}</button>`,
    zug = (n, zahl) => {
      const f = n.v.fen.split(' ');
      return `<button type="button" data-dan="${n.i}"${zgStil(n.z)}${n === at ? ' class="on" aria-current="step"' : ''}>${f[1] === 'w' || zahl ? `<i>${f[5]}${f[1] === 'w' ? '.' : '…'}</i> ` : ''}${esc(de(n.san))}${n.z ? ' ' + n.z : ''}</button>`;
    },
    linie = (n, zahl) => {
      let out = '';
      for (; n; n = n.k[0]) {
        const rest = n.v.k[0] === n ? n.v.k.slice(1) : [];
        out += zug(n, zahl) + ' ';
        zahl = false;
        if (!n.t && !rest.length) continue;
        if (zu.has(n.i)) {
          out +=
            klapp(
              n,
              !rest.length ? T('da.t.comment') : rest.length === 1 ? T('da.var1') : T('da.vars', { n: rest.length }),
            ) + ' ';
          continue;
        }
        if (n.t) out += `<div class="daKom"><div>${daHtml(n.t)}</div>${rest.length ? '' : klapp(n)}</div>`;
        rest.forEach((x, i) => {
          out += `<div class="daAst">${linie(x, true)}${i === rest.length - 1 ? klapp(n) : ''}</div>`;
        });
        zahl = true;
      }
      return out;
    };
  return `${w.t ? `<div class="daKom"><div>${daHtml(w.t)}</div></div>` : ''}${linie(w.k[0], true)}`;
}

/* ---------- Rechnen: die drei besten Züge ----------
   Läuft in derselben Reihe wie alles andere, was die App rechnet (SF.q). noch(): Will das noch jemand sehen? */
async function daRechne(fen, zeig, noch) {
  if (DA.cache.has(fen)) return zeig(DA.cache.get(fen), true);
  if (!(await sfInit())) {
    const e = await evalPos(fen, 800);
    return noch() && zeig(e.best ? [e] : [], true);
  }
  const job = SF.q.then(async () => {
    if (!noch()) return;
    const sgn = fen.split(' ')[1] === 'w' ? 1 : -1,
      L = [];
    let zuletzt = 0;
    await new Promise(ja => {
      const halt = () => SF.w.postMessage('stop'),
        ende = setTimeout(halt, 7000);
      SF.onLine = l => {
        const p = l.startsWith('info') && l.includes(' pv ') && parseInfo(l);
        if (p) {
          if (!noch()) return halt();
          L[(+/ multipv (\d+)/.exec(l)?.[1] || 1) - 1] = {
            cp: p.t === 'cp' ? p.v * sgn : null,
            mate: p.t === 'mate' ? p.v * sgn : null,
            pv: p.pv,
          };
          if (Date.now() - zuletzt > 300) {
            zuletzt = Date.now();
            zeig(L.filter(Boolean), false);
          }
        }
        if (l.startsWith('bestmove')) {
          clearTimeout(ende);
          SF.onLine = null;
          SF.w.postMessage('setoption name MultiPV value 1');
          ja();
        }
      };
      SF.w.postMessage('setoption name MultiPV value 3');
      sfFen(fen);
      SF.w.postMessage('go depth 18 movetime 4000');
    });
    if (!noch()) return;
    if (DA.cache.size > 200) DA.cache.clear();
    DA.cache.set(fen, L.filter(Boolean));
    zeig(L.filter(Boolean), true);
  });
  SF.q = job.catch(() => {});
  return job;
}
const DA_WEIT = 6;
function daRechnung(fen, L) {
  const g = new Chess(fen);
  if (g.game_over()) return `<p class="hint">${esc(T('da.over'))}</p>`;
  if (!L.length) return `<p class="hint" role="status">${esc(T('da.wait'))}</p>`;
  const zeile = (e, i) => {
    const g = new Chess(fen),
      sans = [];
    for (const u of e.pv.slice(0, DA_WEIT)) {
      const m = mvUci(g, u);
      if (!m) break;
      sans.push(m.san);
    }
    return `<li><button type="button" data-dalin="${i}"><b>${esc(fmtEval(e).replace('-', '−'))}</b><span>${esc(sanNum(fen, sans))}</span></button></li>`;
  };
  return `<div class="daBal" aria-hidden="true"><i data-ui="width" style="--ui-width:${Math.round(50 * (WC(L[0]) + 1))}%"></i></div><ul class="daZeilen">${L.slice(0, 3).map(zeile).join('')}</ul>`;
}

/* ---------- Partien zum Auswählen ---------- */
async function daPartieListe() {
  const eigene = api('/api/games?limit=100').catch(e => (stErr(e), null)),
    text = (...L) => L.join(' ').toLowerCase(),
    zeile = (p, r, op, hol) => ({ t: dzfTitel(p), r, e: daErg(p.result), s: text(dzfTitel(p), r, op, p.date), hol }),
    opName = op => (op ? tdKurz(trRaw(op)) : ''),
    fund = r => r.filter(Boolean).join(' · '),
    talks = DZ.groups.flatMap(g => (g.talks || []).map(x => ({ x, g })));
  return [
    ...talks.map(({ x, g }) => {
      const op = detectOpening(tdFen(x.fen, []), x.moves.split(' '), {})?.line.name;
      return zeile(x, fund([g.name, opName(op)]), op || '', async () => {
        const da = DA.list.find(y => y.talk === x.id);
        return da ? daVom(await api('/api/groups/sheets/' + da.id)) : daAusTalk(x);
      });
    }),
    ...DA.list.map(x => ({
      ...zeile(x, fund([T('da.mine'), gmWhen(x.date) || opName(x.op)]), x.op, async () =>
        daVom(await api('/api/groups/sheets/' + x.id)),
      ),
      t: daTitel(x),
    })),
    ...((await eigene)?.games || []).map(x => {
      const d = x.played_at ? new Date(x.played_at * 1000).toLocaleDateString(LANG || 'de') : '';
      return zeile(x, fund([T('dzf.mine'), d]), opName(x.opening), async () => {
        const r = daLesen((await api('/api/games/' + x.id)).pgn);
        return typeof r === 'string' ? r : daBlatt(r.info, r.w);
      });
    }),
    ...DZF_ALT.map(([white, black, date, result, san]) => {
      const p = { white, black: black === 'dzf.duke' ? T(black) : black, date, result };
      return zeile(p, fund([T('dzf.famous'), date]), '', async () => daAusSan(p, san.split(' ')));
    }),
  ];
}
function daAusSan(p, sans) {
  const r = daLesen(sans.join(' '));
  if (typeof r === 'string') return r;
  return daBlatt(
    {
      white: String(p.white || ''),
      black: String(p.black || ''),
      event: String(p.event || ''),
      date: String(p.date || ''),
      result: /^(1-0|0-1|1\/2-1\/2)$/.test(p.result) ? p.result : '',
    },
    r.w,
  );
}
// Eine gezeigte Partie. Was schon an ihr steht, kommt als Kommentar mit.
function daAusTalk(x) {
  const w = daNeu(x.fen && tdFen(x.fen, []));
  let n = w;
  x.moves.split(' ').forEach(u => (n = (n && daZug(n, u)) || n));
  const L = [w, ...daHauptlinie(w)];
  x.notes.forEach(([at, t]) => L[at] && (L[at].t = t.replace(/\*/g, '')));
  return daBlatt({ white: x.white, black: x.black, event: x.event, date: x.date, result: x.result }, w, {
    talk: x.id,
    flip: x.side === 'b',
  });
}

/* ---------- Die Seite ---------- */
const DA_TABS = [
  ['zuege', 'da.t.moves'],
  ['analyse', 'pr.look'],
  ['partien', 'pr.games'],
  ['kommentar', 'da.t.comment'],
  ['info', 'da.t.info'],
];
const daKreis = (id, ic, wort, an) =>
  `<button type="button" class="daKr" id="${id}"${an === undefined ? '' : ` aria-pressed="${an}"`}><i>${icon(ic)}</i><span>${esc(wort)}</span></button>`;
const daPfeil = (id, ic, cls, k) =>
  `<button type="button" class="kr" id="${id}" aria-label="${esc(T(k))}" title="${esc(T(k))}">${icon(ic, cls)}</button>`;
/* o: w (Dozenten-Bereich darunter), von (wer sie gegeben hat, dann nur lesen), opener (wohin der Fokus zurückgeht) */
function daSeite(B, o) {
  const lesen = !!o.von,
    opener = o.opener || document.activeElement,
    zu = new Set();
  let at = B.w,
    tab = lesen || !daBreit.matches ? 'zuege' : daLeer(B) ? 'partien' : 'kommentar',
    malen = false,
    sel = null,
    erst = null,
    weiter = false,
    rechnung = [];
  const s = hjPage(
    'daw',
    esc(T('da.one')),
    `<div class="daBau${lesen ? ' daNur' : ''}"><div class="daBrett">${glTafel('daBr')}</div>
<div class="daNav">${daPfeil('daA', 'skip', 'daSpiegel', 'da.first')}${daPfeil('daV', 'chevron', 'tdLeft', 'dzf.prev')}<b id="daWo" aria-live="polite"></b>${daPfeil('daN', 'chevron', 'tdRight', 'dzf.next')}${daPfeil('daE', 'skip', '', 'da.last')}</div>
${
  lesen
    ? '<div id="daSagt" aria-live="polite"></div>'
    : `<div class="daTun">${daKreis('daMal', 'edit', T('da.draw'), false)}${daKreis('daAuf', 'puzzle', T('da.task'))}<button type="button" class="btn pri" id="daGib">${esc(T('da.give'))}</button>${daKreis('daMehr', 'mehr', T('kr.mehr'), false)}</div><p class="hint" id="daM" role="alert"></p>
<div class="daTabs" role="tablist" aria-label="${esc(T('da.one'))}">${DA_TABS.map(([k, t]) => `<button type="button" role="tab" id="daT-${k}" data-datab="${k}" aria-controls="daIn">${esc(T(t))}</button>`).join('')}</div>
<div class="daKarte" id="daIn" role="tabpanel"></div>`
}
<div class="daKarte tsl" id="daL"></div></div>`,
    () => {
      document.removeEventListener('keydown', taste, true);
      daBreit.removeEventListener('change', breite);
      bdPromoEnd();
      B.sag = B.anders = null;
      if (lesen || weiter) return;
      // Erst speichern, dann steht in der Reihe schon der neue Stand.
      (B.neu ? daSichern(B) : Promise.resolve()).then(() => o.w?.isConnected && dzPaint(o.w, `[data-dab="${B.id}"]`));
    },
    undefined,
    opener,
  );
  const offen = glOffen(s),
    el = $('daBr'),
    svg = el.nextElementSibling,
    knoten = i => daAlle(B.w).find(n => n.i === i),
    kopf = () => ($('daw-t').textContent = daTitel({ ...B.info, op: daOp(B.w), fen: B.w.fen !== new Chess().fen() })),
    // Eine andere Partie auf derselben Seite. Die bisherige ist gespeichert oder war leer.
    andere = N => {
      if (typeof N === 'string') return hjToast(T(N), '');
      weiter = true;
      if (B.neu) daSichern(B);
      daSeite(N, { ...o, opener });
    },
    breite = () => {
      if (daBreit.matches && tab === 'zuege' && !lesen) tab = 'kommentar';
      mal();
    },
    geh = n => {
      if (!n) return;
      bdPromoEnd();
      at = n;
      sel = erst = null;
      // Wo man steht, ist nie zugeklappt.
      for (let a = daAst(n); a; a = daAst(a.v)) zu.delete(a.v.k[0].i);
      mal();
    },
    geaendert = () => {
      kopf();
      liste();
      daMerken(B);
    },
    tipp = f => {
      if (malen) {
        // Mit der Tastatur: zweimal dasselbe Feld ist ein Kreis, zwei verschiedene sind ein Pfeil.
        if (!erst) erst = f;
        else {
          marke(erst, f);
          erst = null;
        }
        return brett();
      }
      const g = new Chess(at.fen);
      bdPromoEnd();
      if (g.get(f)?.color === g.turn() && !zugTurm(g, sel, f)) {
        sel = sel === f ? null : f;
        return brett();
      }
      if (!sel) return;
      const ab = sel,
        L = zugAuf(g, ab, f);
      if (L[0]?.promotion) return void bdPromo(f, g.turn(), k => spiel(ab + f + k), el);
      sel = null;
      if (L.length) spiel(ab + f);
      else brett();
    },
    spiel = u => {
      const n = daZug(at, u);
      if (!n) return;
      geh(n);
      geaendert();
    },
    marke = (a, b, farbe = 'G') => {
      const x = farbe + a + (a === b ? '' : b),
        L = at.m.split(' ').filter(Boolean),
        rest = L.filter(y => y.slice(1) !== x.slice(1));
      at.m = (rest.length < L.length ? rest : [...L, x].slice(0, DA_MARKEN)).join(' ');
      brett();
      geaendert();
    },
    brett = () => {
      cgRender(el, {
        fen: at.fen,
        last: at.u.slice(0, 4) || null,
        flip: !!B.flip,
        sel: malen ? erst : sel,
        onTap: lesen ? null : tipp,
      });
      el.classList.toggle('blass', !daHaupt(at));
      svg.innerHTML = daMalen(at.m, B.flip);
    },
    liste = () => {
      const box = $('daL');
      box.innerHTML = daListe(B.w, at, zu) || `<p class="hint">${esc(T('da.empty'))}</p>`;
      const da = box.querySelector('.on');
      // Nur die Liste selbst rollt, nie die Seite: Sonst springt das Brett weg.
      if (da) box.scrollTop += da.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2;
      else box.scrollTop = 0;
    },
    mal = () => {
      brett();
      kopf();
      const f = at.v?.fen.split(' ');
      $('daWo').innerHTML = at.v
        ? `${f[5]}${f[1] === 'w' ? '.' : '…'} ${esc(de(at.san))}${at.z ? ` <span${zgStil(at.z)}>${at.z}</span>` : ''}`
        : esc(T('tour.start'));
      $('daA').disabled = $('daV').disabled = !at.v;
      $('daN').disabled = $('daE').disabled = !at.k.length;
      liste();
      if (lesen) {
        $('daSagt').innerHTML = at.t
          ? `<div class="dzfSagt"><span class="cprav">${ncBild(o.von.uid, o.von.name, 64)}</span><div>${daHtml(at.t)}</div></div>`
          : '';
        return;
      }
      s.querySelectorAll('[data-datab]').forEach(b => {
        const an = b.dataset.datab === tab;
        b.setAttribute('aria-selected', String(an));
        b.tabIndex = an ? 0 : -1;
        // In langen Sprachen rollt die Leiste zur Seite.
        if (an) b.parentNode.scrollLeft = b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2;
      });
      $('daMehr').setAttribute('aria-pressed', String(tab === 'mehr'));
      $('daIn').setAttribute('aria-labelledby', tab === 'mehr' ? 'daMehr' : 'daT-' + tab);
      s.querySelector('.daBau').dataset.tab = tab;
      inhalt();
    },
    inhalt = () => ({ analyse, partien, kommentar, info, mehr })[tab]?.(),
    zeig = t => {
      tab = t;
      mal();
    };

  /* Analyse */
  function analyse() {
    const fen = at.fen,
      lauf = ++DA.rechnet,
      noch = () => offen() && lauf === DA.rechnet && tab === 'analyse' && at.fen === fen,
      schreib = L => {
        if (!noch()) return;
        rechnung = L;
        $('daIn').innerHTML = daRechnung(fen, L);
        s.querySelectorAll('[data-dalin]').forEach(
          b =>
            (b.onclick = () => {
              let n = at;
              for (const u of rechnung[+b.dataset.dalin].pv.slice(0, DA_WEIT)) n = daZug(n, u) || n;
              geh(at.k.find(k => k.u.slice(0, 4) === rechnung[+b.dataset.dalin].pv[0].slice(0, 4)));
              geaendert();
            }),
        );
      };
    schreib([]);
    // Wer schnell blättert, löst nicht für jeden Zug eine Rechnung aus.
    if (!new Chess(fen).game_over())
      setTimeout(() => noch() && daRechne(fen, schreib, noch).catch(stErr), DA.cache.has(fen) ? 0 : 250);
  }

  /* Partien: bleibt stehen, solange man darin sucht. */
  async function partien() {
    if ($('daSuch')) return;
    $('daIn').innerHTML =
      `<label class="daSuch">${icon('search')}<input type="search" id="daSuch" autocomplete="off" placeholder="${esc(T('da.find'))}" aria-label="${esc(T('da.find'))}"></label><ul class="daZeilen" id="daPl"></ul><p class="hint" id="daPm" role="status">${esc(T('find.busy'))}</p><button type="button" class="btn" id="daPw">${esc(T('dzf.master'))}</button>`;
    const L = await daPartieListe().catch(e => (stErr(e), []));
    if (!offen() || !$('daSuch')) return;
    let n = 30;
    const such = () => {
      const W = $('daSuch').value.toLowerCase().split(/\s+/).filter(Boolean),
        da = L.filter(x => W.every(w => x.s.includes(w)));
      $('daPm').textContent = da.length ? '' : T('find.none');
      $('daPl').innerHTML =
        da
          .slice(0, n)
          .map(
            x =>
              `<li><button type="button" data-dap="${L.indexOf(x)}"><span><b>${esc(x.t)}</b><small>${esc(x.r)}</small></span><em>${esc(x.e)}</em></button></li>`,
          )
          .join('') + (da.length > n ? `<li><button type="button" id="daPn">${esc(T('gm.more'))}</button></li>` : '');
      if ($('daPn'))
        $('daPn').onclick = () => {
          n += 30;
          such();
          $('daPl').querySelectorAll('[data-dap]')[n - 30]?.focus();
        };
      $('daPl')
        .querySelectorAll('[data-dap]')
        .forEach(
          b =>
            (b.onclick = async () => {
              try {
                andere(await L[+b.dataset.dap].hol());
              } catch (e) {
                stErr(e);
                $('daPm').textContent = T('rn.fail');
              }
            }),
        );
    };
    $('daSuch').oninput = () => {
      n = 30;
      such();
    };
    $('daPw').onclick = () =>
      dzfMeister((w, p) => {
        w.__close();
        andere(daAusSan(p, p.san));
      });
    such();
  }

  /* Kommentar */
  function kommentar() {
    $('daIn').innerHTML = `${
      at.v
        ? `<div class="daZei" role="group" aria-label="${esc(T('da.sign'))}">${DA_ZEICHEN.map(z => `<button type="button" data-daz="${z}"${zgStil(z)} aria-pressed="${at.z === z}" title="${esc(T('zg.' + ZGT[z][0]))}">${z}<span class="vh"> ${esc(T('zg.' + ZGT[z][0]))}</span></button>`).join('')}</div>`
        : ''
    }<div class="daFeld" id="daT" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${esc(T('da.t.comment'))}" data-leer="${esc(T(at.v ? 'da.write' : 'da.write.all'))}">${daHtml(at.t)}</div>
<div class="daFmt">${[
      ['bold', 'da.bold', x => `<b>${x}</b>`],
      ['italic', 'da.italic', x => `<i>${x}</i>`],
      ['insertUnorderedList', 'da.list', () => '• –'],
    ]
      .map(
        ([c, k, f]) =>
          `<button type="button" data-dafmt="${c}" aria-label="${esc(T(k))}" title="${esc(T(k))}">${f(esc([...T(k)][0].toUpperCase()))}</button>`,
      )
      .join('')}</div>`;
    const t = $('daT'),
      n = at;
    s.querySelectorAll('[data-daz]').forEach(
      b =>
        (b.onclick = () => {
          at.z = at.z === b.dataset.daz ? '' : b.dataset.daz;
          mal();
          geaendert();
          s.querySelector(`[data-daz="${b.dataset.daz}"]`)?.focus({ preventScroll: true });
        }),
    );
    t.oninput = () => {
      n.t = daAusHtml(t);
      if (!t.textContent.trim()) t.innerHTML = '';
      geaendert();
    };
    t.onpaste = e => {
      e.preventDefault();
      document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
    };
    s.querySelectorAll('[data-dafmt]').forEach(b => {
      // Der Knopf nimmt dem Text die Markierung nicht weg.
      b.onpointerdown = b.onmousedown = e => e.preventDefault();
      b.onclick = () => {
        if (document.activeElement !== t) t.focus();
        document.execCommand('styleWithCSS', false, false);
        document.execCommand(b.dataset.dafmt);
        t.oninput();
      };
    });
  }

  /* Info */
  function info() {
    const I = B.info,
      jahr = I.date && I.date.length < 10,
      op = daOp(B.w),
      feld = (k, wort, inn) => `<li><label for="daI-${k}">${esc(wort)}</label>${inn}</li>`,
      text = (k, max) =>
        `<input type="text" id="daI-${k}" data-dai="${k}" maxlength="${max}" autocomplete="off" value="${esc(I[k])}">`;
    $('daIn').innerHTML =
      `<ul class="daZeilen daInfo">${feld('white', T('own.white'), text('white', 80))}${feld('black', T('own.black'), text('black', 80))}${feld(
        'date',
        T('gm.c.date'),
        jahr
          ? text('date', 10)
          : `<input type="date" id="daI-date" data-dai="date" value="${esc(I.date.replace(/\./g, '-'))}">`,
      )}${feld(
        'result',
        T('gm.c.result'),
        `<select id="daI-result" data-dai="result">${['', '1-0', '1/2-1/2', '0-1'].map(r => `<option value="${r}"${r === I.result ? ' selected' : ''}>${esc(daErg(r) || '–')}</option>`).join('')}</select>`,
      )}<li><span>${esc(T('gm.c.opening'))}</span><b>${esc(op ? trRaw(op) : '–')}</b></li></ul>`;
    s.querySelectorAll('[data-dai]').forEach(
      f =>
        (f.oninput = () => {
          I[f.dataset.dai] = f.type === 'date' ? f.value.replace(/-/g, '.') : f.value.trim();
          geaendert();
        }),
    );
  }

  /* Mehr */
  function mehr() {
    const ast = daAst(at),
      L = [
        ['load', 'archive', 'da.pgn.load'],
        ...(daLeer(B) ? [] : [['save', 'download', 'da.pgn.save']]),
        ['flip', 'undo', 'menu.flip'],
        ...(ast ? [['vorn', 'crown', 'da.front']] : []),
        ...(at.v ? [['cut', 'x', 'da.cut']] : []),
        ...(B.id ? [['del', 'trash', 'da.del']] : []),
      ];
    $('daIn').innerHTML =
      `<ul class="daZeilen daMenue">${L.map(([k, ic, t]) => `<li><button type="button" data-dam="${k}">${icon(ic)}<span>${esc(T(t))}</span></button></li>`).join('')}</ul>`;
    const tun = {
      load: () => daPgnSeite(andere),
      save: () => daDatei(B),
      flip: () => {
        B.flip = !B.flip;
        brett();
      },
      vorn: () => {
        daNachVorn(ast);
        mal();
        geaendert();
      },
      cut: async () => {
        const viel = daAlle(at).length > 1 || at.t;
        if (viel && !(await askBox(T('da.cut') + '?', { text: T('da.cut.x'), yes: T('mk.del'), danger: true }))) return;
        geh(daWeg(at));
        geaendert();
      },
      del: async () => {
        const ok = await askBox(T('da.del') + '?', {
          text: T(B.groups.length ? 'da.del.given' : 'da.del.x'),
          yes: T('mk.del'),
          danger: true,
          run: async () => {
            clearTimeout(B.uhr);
            await B.post;
            await api('/api/groups/sheets/' + B.id, { method: 'DELETE' });
          },
        });
        if (!ok) return;
        clearTimeout(B.uhr);
        B.neu = 0;
        ls.set(daKey(), 'null');
        s.__close();
      },
    };
    s.querySelectorAll('[data-dam]').forEach(b => (b.onclick = tun[b.dataset.dam]));
  }

  /* Mit den Pfeiltasten blättern, außer beim Schreiben, auf dem Brett und in den Reitern */
  function taste(e) {
    if (
      SEITEN.stack.at(-1) !== s ||
      document.body.classList.contains('modal-on') ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      !['ArrowLeft', 'ArrowRight'].includes(e.key) ||
      e.target.closest?.('input,select,textarea,[contenteditable],[role=tab],.board')
    )
      return;
    e.preventDefault();
    e.stopPropagation();
    geh(e.key === 'ArrowLeft' ? at.v : at.k[0]);
  }
  document.addEventListener('keydown', taste, true);
  daBreit.addEventListener('change', breite);

  $('daA').onclick = () => geh(B.w);
  $('daV').onclick = () => geh(at.v);
  $('daN').onclick = () => geh(at.k[0]);
  $('daE').onclick = () => {
    let n = at;
    while (n.k.length) n = n.k[0];
    geh(n);
  };
  $('daL').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dan) return geh(knoten(+b.dataset.dan));
    const i = +b.dataset.dazu;
    if (zu.delete(i)) liste();
    else {
      zu.add(i);
      // Steht man in dem, was gerade zugeht, geht es zurück zu dem Zug, an dem es hängt.
      const n = knoten(i);
      for (let a = daAst(at); a; a = daAst(a.v)) if (a.v === n.v && a !== n) at = n;
      sel = erst = null;
      bdPromoEnd();
      mal();
    }
    $('daL').querySelector(`[data-dazu="${i}"]`)?.focus({ preventScroll: true });
  };
  mal();
  if (lesen) return s;

  B.sag = k => offen() && ($('daM').textContent = k ? T(k) : '');
  B.anders = async () => {
    if (!offen()) return;
    const laden = async () => daVom(await api('/api/groups/sheets/' + B.id));
    if (
      await askBox(T('da.other'), {
        text: T('da.other.x'),
        yes: T('da.other.mine'),
        no: T('da.other.new'),
        back: () =>
          laden().then(N => {
            clearTimeout(B.uhr);
            B.neu = 0;
            andere(N);
          }, stErr),
      })
    ) {
      try {
        B.rev = (await laden()).rev;
        await daSichern(B);
      } catch (e) {
        stErr(e);
        B.sag?.('da.unsaved');
      }
    }
  };
  s.querySelectorAll('[data-datab]').forEach(b => {
    b.onclick = () => zeig(b.dataset.datab);
    b.onkeydown = e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const L = [...s.querySelectorAll('[data-datab]')].filter(x => x.offsetParent),
        n = L[(L.indexOf(b) + d + L.length) % L.length];
      zeig(n.dataset.datab);
      n.focus({ preventScroll: true });
    };
  });
  let vorher = tab;
  $('daMehr').onclick = () => {
    if (tab !== 'mehr') vorher = tab;
    zeig(tab === 'mehr' ? vorher : 'mehr');
  };
  $('daMal').onclick = () => {
    malen = !malen;
    sel = erst = null;
    bdPromoEnd();
    $('daMal').setAttribute('aria-pressed', String(malen));
    svg.classList.toggle('daAn', malen);
    brett();
  };
  daZeichnen(
    svg,
    () => !!B.flip,
    marke,
    m => (svg.innerHTML = daMalen(at.m, B.flip) + daMalen(m, B.flip)),
  );
  $('daAuf').onclick = () => daGruppe(B, o.w, g => daAufgabe(B, at, g, o.w));
  $('daGib').onclick = async e => {
    if (daLeer(B)) return hjToast(T('da.nothing'), '');
    const b = e.currentTarget;
    b.disabled = true;
    // Auch eine Partie, an der noch nichts geändert ist, kann man geben.
    if (!B.id) B.neu ||= 1;
    const ok = B.neu ? await daSichern(B) : true;
    if (!offen()) return;
    b.disabled = false;
    if (ok) daGruppe(B, o.w, g => daGeben(B, at, g, o.w));
  };
  // Neu und noch ohne Zug: Das Speichern beginnt mit dem ersten Zug.
  if (B.talk && !B.id) daMerken(B);
  return s;
}
// Ein Tipp ist ein Kreis, Ziehen ein Pfeil. Noch einmal dasselbe nimmt es weg.
function daZeichnen(svg, flip, fertig, zeig) {
  let ab = null;
  const feld = e => {
    const r = svg.getBoundingClientRect(),
      x = Math.floor((8 * (e.clientX - r.left)) / r.width),
      y = Math.floor((8 * (e.clientY - r.top)) / r.height);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    return 'abcdefgh'[flip() ? 7 - x : x] + (flip() ? y + 1 : 8 - y);
  };
  svg.onpointerdown = e => {
    if (e.button) return;
    e.preventDefault();
    ab = feld(e);
    svg.setPointerCapture?.(e.pointerId);
  };
  svg.onpointermove = e => {
    const f = ab && feld(e);
    if (f) zeig('G' + ab + (f === ab ? '' : f));
  };
  svg.onpointerup = e => {
    const f = ab && feld(e);
    const von = ab;
    ab = null;
    if (f) fertig(von, f);
    zeig('');
  };
  svg.onpointercancel = () => {
    ab = null;
    zeig('');
  };
}

/* ---------- PGN laden und sichern ---------- */
function daDatei(B) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([daSchreiben(B.info, B.w)], { type: 'application/x-chess-pgn' }));
  a.download =
    (daTitel(B.info)
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || 'Schachtrainer') + '.pgn';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function daPgnSeite(nimm) {
  const w = hjPage(
      'dapw',
      esc(T('da.pgn.load')),
      `<label class="btn" for="dapF">${icon('archive')} ${esc(T('da.pgn.file'))}</label><input type="file" id="dapF" class="vh" accept=".pgn,.txt,text/plain,application/x-chess-pgn">
<label for="dapT">${esc(T('dzf.pgn'))}</label><textarea id="dapT" rows="8" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="1. e4 e5 2. Nf3 …"></textarea>
<ul class="bsGames" id="dapL"></ul><p class="hint" id="dapM" role="alert"></p><button type="button" class="btn pri" id="dapOk">${esc(T('gm.next'))}</button>`,
    ),
    sag = k => ($('dapM').textContent = k ? T(k) : ''),
    eine = pgn => {
      const r = daLesen(pgn);
      if (typeof r === 'string') return sag(r);
      w.__close();
      nimm(daGeladen(r));
      if (r.fehlt) hjToast(T('da.pgn.part', { n: r.fehlt }), '');
    },
    los = text => {
      const L = daPartien(text);
      sag(L.length ? '' : 'da.pgn.none');
      $('dapL').innerHTML = '';
      if (L.length < 2) return L.length && eine(L[0]);
      // Mehrere Partien in einer Datei: eine aussuchen.
      $('dapL').innerHTML = dzfZeilen(L.slice(0, 300).map(p => daKopf(p).info));
      $('dapL')
        .querySelectorAll('[data-dzfp]')
        .forEach(b => (b.onclick = () => eine(L[+b.dataset.dzfp])));
      $('dapL').querySelector('button').focus();
    };
  $('dapF').onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 5e6) return sag('da.pgn.big');
    los(await f.text());
  };
  $('dapOk').onclick = () => los($('dapT').value);
}
// Eine geladene Partie ist gleich eine eigene Analyse, auch ohne dass man etwas ändert.
function daGeladen(r) {
  const B = daBlatt(r.info, r.w);
  daMerken(B);
  return B;
}

/* ---------- An die Gruppe ---------- */
// Wer mehrere Gruppen hat, sucht zuerst eine aus.
function daGruppe(B, w, weiter) {
  const L = DZ.groups.filter(glAndere);
  if (!L.length) return hjToast(T('da.nogroup'), '');
  if (L.length === 1) return weiter(L[0]);
  const s = hjPage(
    'dagr',
    esc(T('da.which')),
    `<ul class="daKarte daZeilen">${L.map((g, i) => `<li><button type="button" data-dagr="${i}"><span><b>${esc(g.name)}</b></span>${B.groups.includes(g.id) ? icon('check') : ''}</button></li>`).join('')}</ul>`,
  );
  s.querySelectorAll('[data-dagr]').forEach(
    b =>
      (b.onclick = () => {
        s.__close();
        weiter(L[+b.dataset.dagr]);
      }),
  );
}
// Aus der Stellung auf dem Brett: Der Zug davor gehört dem Gegner, gesucht ist der nächste.
function daAufgabe(B, at, g, w) {
  const vor = at.v ? { fen: at.v.fen, zug: at.u } : at.fen === new Chess().fen() ? null : dzVorher(at.fen);
  if (!vor || new Chess(at.fen).game_over()) return hjToast(T('da.nopos'), '');
  dzNeu(g, w, 'fork', {
    kind: 'pos',
    item: '',
    text: at.fen,
    gut: true,
    vor,
    sol: at.k[0] ? de(at.k[0].san) : '',
  });
}
function daGeben(B, at, g, w) {
  const s = hjPage('dagw', esc(T('da.give')), '<div id="dagK"></div><p class="hint" id="dagH"></p>'),
    zuege = daHauptlinie(B.w).map(n => n.u),
    ganz = B.w.fen === new Chess().fen() && zuege.length && zuege.length <= 600,
    mal = () => {
      const da = B.groups.includes(g.id),
        n = daBild(B);
      $('dagK').innerHTML = tdGroup(
        'dagG',
        g.name,
        [
          {
            id: 'read',
            t: T('da.read'),
            r: T(da ? 'da.read.on' : 'da.read.sub'),
            art: { fen: n.pic, last: n.last, flip: !!B.flip },
            done: da,
            attr: 'data-dagt="read"',
          },
          ...(ganz
            ? [{ id: 'task', t: T('da.astask'), r: T('dzf.with'), art: { ic: 'archive' }, attr: 'data-dagt="task"' }]
            : []),
          {
            id: 'live',
            t: T('gl.t'),
            r: T('gl.sub'),
            art: { fen: at.fen, last: at.u.slice(0, 4), flip: glSchwarz(at) },
            attr: 'data-dagt="live"',
          },
        ],
        true,
      );
      $('dagH').textContent = [B.talk ? T('da.anon') : '', da ? T('da.sees') : ''].filter(Boolean).join(' ');
      s.querySelectorAll('[data-dagt]').forEach(b => (b.onclick = () => tun[b.dataset.dagt](b)));
    },
    tun = {
      read: async b => {
        const da = B.groups.includes(g.id),
          hin = async () => {
            B.groups = (
              await api(`/api/groups/sheets/${B.id}/give`, {
                method: 'POST',
                body: JSON.stringify({ group: g.id, on: !da }),
              })
            ).groups;
          };
        if (da) {
          if (!(await askBox(T('da.take') + '?', { text: T('da.take.x'), yes: T('da.take'), danger: true, run: hin })))
            return;
        } else {
          b.disabled = true;
          try {
            await hin();
            hjToast(T('da.given', { g: g.name }), '');
          } catch (e) {
            stErr(e);
            b.disabled = false;
            return void ($('dagH').textContent = T('rn.fail'));
          }
        }
        if (!s.isConnected || !$('dagK')) return;
        mal();
        s.querySelector('[data-dagt="read"]').focus({ preventScroll: true });
      },
      task: async () => {
        const x = dzfEntwurf(),
          moves = zuege.join(' ');
        // Angefangene Fragen gehören zu ihrer Partie.
        if (
          dzfFragen(x).length &&
          x.moves !== moves &&
          !(await askBox(T('dzf.other'), { text: T('dzf.other.x'), yes: T('dzf.other.yes'), danger: true }))
        )
          return;
        const I = B.info;
        dzNeu(g, w, 'fork', {
          kind: 'game',
          item: '',
          quiz: {
            ...(B.talk
              ? { white: T('own.white'), black: T('own.black'), event: '', date: '' }
              : { white: I.white, black: I.black, event: I.event, date: I.date }),
            result: I.result,
            moves,
            q: x?.moves === moves ? x.q : [],
          },
        });
      },
      live: () => (g.live ? glAuf(g, w) : glNeu(g, w, { art: 'pos', text: at.fen })),
    };
  mal();
}

/* ---------- Lernende ---------- */
async function daLesenAuf(x) {
  const opener = document.activeElement;
  try {
    const y = await api('/api/sheets/' + x.id);
    daSeite(daVom(y), { von: y.from, opener });
  } catch (e) {
    stErr(e);
    return hjToast(T(e.status === 404 ? 'da.gone' : 'rn.fail'), '');
  }
  if (!SO.sheets?.some(y => y.id === x.id)) return;
  tdHak([{ i: 'da-' + x.id, t: daTitel(x), a: daKachelArt(x) }]);
  SO.sheets = SO.sheets.filter(y => y.id !== x.id);
  nrPost('/api/sheets/' + x.id + '/seen', {}).catch(stErr);
  if (view === 'heute') tdListPaint();
}
// Neue Analysen auf „Heute“ (dzCards)
const daCards = () =>
  (SO.sheets || []).map(x => ({
    id: 'da-' + x.id,
    dz: true,
    nc: x.from,
    ic: 'users',
    rang: 0.45,
    pic: 'dorf3',
    art: daKachelArt(x),
    line: x.from.name,
    t: daTitel(x),
    p: T('da.for', { n: dzVor(x.from.name) }),
    main: T('da.open'),
    go: () => daLesenAuf(x),
  }));
// „Was sieht mein Dozent?“: Hier findet man auch die schon gelesenen wieder.
async function daReihe(el, from) {
  try {
    const L = (await api('/api/sheets')).sheets.filter(x => x.from.uid === from.uid);
    if (!el.isConnected) return;
    el.innerHTML = tdGroup(
      'daMg',
      T('da.from', { n: dzVor(from.name) }),
      L.map(x => ({
        id: 'dl' + x.id,
        t: daTitel(x),
        r: x.op && (x.white || x.black) ? tdKurz(trRaw(x.op)) : gmWhen(x.date),
        art: daKachelArt(x),
        attr: `data-dal="${x.id}"`,
      })),
      true,
    );
    el.querySelectorAll('[data-dal]').forEach(b => (b.onclick = () => daLesenAuf({ id: +b.dataset.dal })));
  } catch (e) {
    stErr(e);
  }
}
