/* Großmeisterpartien: Liste im Suchdialog, danach geführtes Nachspielen am Hauptbrett.
   Erklärungen entstehen nur aus Brettregeln und Stockfish. Absichten des Großmeisters behaupten wir nicht. */
const GM_MAX = 7,
  GM_GAP = 4,
  GM_FROM = 10,
  GM_STEP = REDUCED ? 250 : 650;
const GM_MOTIF = {
  8: 'gm.hang',
  9: 'open.good.mate',
  12: 'gm.queen',
  18: 'gm.pin',
  26: 'gm.skewer',
  27: 'gm.disc',
  29: 'gm.trap',
  38: 'gm.net',
};
// Merksätze sind die vorhandenen, geprüften Grundsätze.
const GM_RULE = {
  err: 2,
  hang: 2,
  hit: 2,
  flee: 2,
  castle: 7,
  develop: 4,
  centre: 3,
  file: 17,
  pass: 20,
  king: 9,
  sac: 12,
  trade: 12,
  gain: 12,
  check: 11,
  mate: 11,
  tactic: 11,
  slip: 11,
  quiet: 1,
};
const gmName = s =>
  String(s)
    .split(',')
    .map(x => x.trim())
    .filter(Boolean)
    .reverse()
    .join(' ');
const gmEval = x =>
  typeof x === 'string' && x[0] === '#'
    ? { cp: null, mate: Number(x.slice(1)) }
    : typeof x === 'number'
      ? { cp: x, mate: null }
      : null;
const gmFor = (e, side) => (e ? WC(e) * (side === 'w' ? 1 : -1) : null);

/* ---------- Eine Partie als Zeile ---------- */
function gmWhen(d) {
  const [y, m, t] = String(d || '')
    .split('.')
    .map(Number);
  return !y
    ? ''
    : !m
      ? String(y)
      : new Date(y, m - 1, t || 1).toLocaleDateString(
          LANG || 'de',
          t ? { day: 'numeric', month: 'short', year: 'numeric' } : { month: 'short', year: 'numeric' },
        );
}
function gmRow(g, id) {
  const white = g.white_id === id,
    opp = gmName(white ? g.black : g.white),
    elo = white ? g.black_elo : g.white_elo;
  const cell = (k, v) => '<td role="cell" class="gmC-' + k + '">' + v + '</td>',
    score = g.result === '1/2-1/2' ? '½' : (g.result === '1-0') === white ? '1' : '0';
  return (
    '<tr role="row">' +
    cell('opp', '<b>' + esc(opp) + '</b>' + (g.event ? '<small>' + esc(g.event) + '</small>' : '')) +
    cell('elo', elo || '–') +
    cell('date', esc(gmWhen(g.date))) +
    cell('result', score + ' <small>' + esc(T(white ? 'pick.white' : 'pick.black')) + '</small>') +
    cell('opening', esc(g.opening || '–')) +
    cell(
      'errors',
      (Number.isFinite(g.errors) ? g.errors : '–') + '<span class="gmOnly"> ' + esc(gmCol('errors')) + '</span>',
    ) +
    cell(
      'act',
      '<button type="button" class="btn" data-gmgame="' +
        esc(g.id) +
        '" aria-label="' +
        esc(T('gm.play') + ': ' + opp + ', ' + gmWhen(g.date)) +
        '">' +
        esc(T('gm.play')) +
        '</button>',
    ) +
    '</tr>'
  );
}
/* ---------- Verzeichnis: alle Großmeister nach Elo, mit Name und Land gefiltert ---------- */
const GM_SEEN = new Map(),
  GM_LISTS = new Map();
// Länderkürzel der FIDE, soweit sie von den ersten zwei Buchstaben des ISO-Kürzels abweichen oder mehrdeutig sind.
const GM_ISO = {
  ALG: 'DZ',
  AND: 'AD',
  ANG: 'AO',
  ARG: 'AR',
  ARM: 'AM',
  AUS: 'AU',
  AUT: 'AT',
  AZE: 'AZ',
  BAN: 'BD',
  BEL: 'BE',
  BIH: 'BA',
  BLR: 'BY',
  BOL: 'BO',
  BRA: 'BR',
  BUL: 'BG',
  CAN: 'CA',
  CHI: 'CL',
  CHN: 'CN',
  COL: 'CO',
  CRC: 'CR',
  CRO: 'HR',
  CUB: 'CU',
  CYP: 'CY',
  CZE: 'CZ',
  DEN: 'DK',
  DOM: 'DO',
  ECU: 'EC',
  EGY: 'EG',
  ESA: 'SV',
  ESP: 'ES',
  EST: 'EE',
  FAI: 'FO',
  FIN: 'FI',
  FRA: 'FR',
  GEO: 'GE',
  GER: 'DE',
  GRE: 'GR',
  GUA: 'GT',
  HKG: 'HK',
  HUN: 'HU',
  INA: 'ID',
  IND: 'IN',
  IRI: 'IR',
  IRL: 'IE',
  IRQ: 'IQ',
  ISL: 'IS',
  ISR: 'IL',
  ITA: 'IT',
  JPN: 'JP',
  JOR: 'JO',
  KAZ: 'KZ',
  KGZ: 'KG',
  KOR: 'KR',
  KOS: 'XK',
  LAT: 'LV',
  LTU: 'LT',
  LUX: 'LU',
  MAR: 'MA',
  MAS: 'MY',
  MDA: 'MD',
  MEX: 'MX',
  MGL: 'MN',
  MKD: 'MK',
  MLT: 'MT',
  MNE: 'ME',
  MNC: 'MC',
  MYA: 'MM',
  NED: 'NL',
  NGR: 'NG',
  NOR: 'NO',
  NZL: 'NZ',
  PAN: 'PA',
  PAR: 'PY',
  PER: 'PE',
  PHI: 'PH',
  POL: 'PL',
  POR: 'PT',
  PUR: 'PR',
  QAT: 'QA',
  ROU: 'RO',
  RSA: 'ZA',
  RUS: 'RU',
  SCO: 'SCO',
  SGP: 'SG',
  SLO: 'SI',
  SRB: 'RS',
  SUI: 'CH',
  SVK: 'SK',
  SWE: 'SE',
  SYR: 'SY',
  THA: 'TH',
  TJK: 'TJ',
  TKM: 'TM',
  TPE: 'TW',
  TUN: 'TN',
  TUR: 'TR',
  UAE: 'AE',
  UKR: 'UA',
  URU: 'UY',
  USA: 'US',
  UZB: 'UZ',
  VEN: 'VE',
  VIE: 'VN',
  ZAM: 'ZM',
};
function gmLand(fed) {
  const iso = GM_ISO[fed];
  if (fed === 'ENG') return 'England';
  if (fed === 'FID') return 'FIDE';
  if (!iso || iso.length !== 2) return fed || '';
  try {
    return new Intl.DisplayNames([LANG || 'de'], { type: 'region' }).of(iso) || fed;
  } catch (e) {
    return fed;
  }
}
const gmCount = n => T(n === 1 ? 'gm.count1' : 'gm.count', { n });
const gmFacts = p =>
  [gmLand(p.fed), p.elo ? 'Elo ' + p.elo : '', p.games ? gmCount(p.games) : '', p.inactive ? T('gm.inactive') : '']
    .filter(Boolean)
    .join(' · ');
const gmNote = state =>
  '<p class="hint" data-gmstate="' +
  esc(state) +
  '">' +
  icon('warn') +
  ' ' +
  esc(T({ old: 'gm.old', empty: 'gm.need' }[state] || 'gm.off')) +
  '</p>';
function gmDirHTML(l) {
  const feds = (l.feds || []).map(([f, n]) => [f, gmLand(f), n]).sort((a, b) => a[1].localeCompare(b[1], LANG || 'de'));
  const chp = l.fed || l.fav ? [] : chpRows(l.q);
  return (
    '<section aria-labelledby="gmh">' +
    (PF.groups ? '<button type="button" class="btn" data-gmhits>' + esc(T('gm.hits')) + '</button>' : '') +
    (chp.length
      ? '<h4 class="ngl">' + esc(T('chp.title')) + '</h4><div class="tbox">' + chp.map(pfRow).join('') + '</div>'
      : '') +
    '<h4 class="ngl" id="gmh" tabindex="-1">' +
    esc(
      T('gm.dir') +
        (l.q ? ' · ' + l.q : '') +
        (l.total !== undefined ? ' (' + Number(l.total).toLocaleString(LANG || 'de') + ')' : ''),
    ) +
    '</h4>' +
    (gmFavs().length || l.fav
      ? '<div class="rnActions"><button type="button" class="chip' +
        (l.fav ? ' on' : '') +
        '" data-gmfav aria-pressed="' +
        !!l.fav +
        '">' +
        icon('star') +
        ' ' +
        esc(T('mk.favs')) +
        '</button></div>'
      : '') +
    (feds.length
      ? '<div class="gmFed"><label for="gmFed">' +
        esc(T('gm.country')) +
        '</label><select id="gmFed"><option value="">' +
        esc(T('gm.anywhere')) +
        '</option>' +
        feds
          .map(
            ([f, name, n]) =>
              '<option value="' +
              esc(f) +
              '"' +
              (f === l.fed ? ' selected' : '') +
              '>' +
              esc(name + ' (' + n + ')') +
              '</option>',
          )
          .join('') +
        '</select></div>'
      : '') +
    (l.rows.length
      ? '<div class="tbox">' + l.rows.map(pfRow).join('') + '</div>'
      : l.state
        ? gmNote(l.state)
        : '<p class="hint" role="status">' + esc(T(l.busy ? 'find.busy' : l.err ? 'find.err' : 'find.none')) + '</p>') +
    (l.more
      ? '<div class="rnActions"><button type="button" class="btn" data-gmnext' +
        (l.busy ? ' disabled' : '') +
        '>' +
        esc(T('gm.morep')) +
        '</button></div>'
      : '') +
    '</section>'
  );
}
const gmFavs = () => [...FAVS].filter(x => x.startsWith('gm:')).map(x => x.slice(3));
function gmDirPaint() {
  const el = $('bfound'),
    l = PF.list;
  el.innerHTML = gmDirHTML(l);
  const on = (sel, f) => el.querySelectorAll(sel).forEach(b => (b.onclick = () => f(b)));
  on('[data-gmhits]', () => {
    PF.list = null;
    pfPaint();
    $('bname').focus();
  });
  on('[data-gm]', b => cpOpen('gm:' + b.dataset.gm));
  chpBind(el);
  on('[data-find]', b => {
    const [site, name] = b.dataset.find.split(':');
    makeBot(site, name);
  });
  on('[data-gmfav]', async () => {
    await gmDirOpen(l.q, '', [], !l.fav);
    el.querySelector('[data-gmfav]')?.focus();
  });
  on('[data-gmnext]', async () => {
    const n = l.rows.length;
    await gmDirMore(l);
    if (PF.list === l) el.querySelectorAll('[data-gm]')[n]?.focus();
  });
  const fed = $('gmFed');
  if (fed)
    fed.onchange = async () => {
      await gmDirOpen(l.q, fed.value, l.feds, l.fav);
      $('gmFed')?.focus();
    };
}
async function gmDirMore(l) {
  if (l.busy) return;
  l.busy = true;
  gmDirPaint();
  try {
    const r = await api(
      '/api/gm?q=' +
        encodeURIComponent(l.q) +
        '&fed=' +
        l.fed +
        '&offset=' +
        l.rows.length +
        (l.fav ? '&ids=' + (gmFavs().join(',') || '0') : ''),
    );
    l.err = false;
    if (!r.ready) l.state = r.state || 'off';
    else {
      l.rows = l.rows.concat(r.players.map(pfGmRow));
      l.more = r.more;
      l.total = r.total;
      l.feds = r.feds;
    }
  } catch (e) {
    l.err = true;
  }
  l.busy = false;
  // Eine neue Suche oder ein anderes Land hat Vorrang.
  if (PF.list === l) gmDirPaint();
}
function gmDirOpen(q = '', fed = '', feds = [], fav = false) {
  PF.list = { q, fed, feds, fav, rows: [], more: false };
  $('bmsg').textContent = '';
  const l = PF.list,
    done = gmDirMore(l);
  chpFresh(() => PF.list === l && gmDirPaint());
  $('gmh').focus({ preventScroll: true });
  return done;
}

/* ---------- Partien im Profil des Großmeisters: Tabelle wie im Dateifenster ----------
   Ein Klick auf die Spalte sortiert, der zweite dreht um. Suche und Filter fragt die Engine ab, weil die Liste seitenweise kommt. */
const GM_COLS = [
  ['opp', 'gm.c.opp', true],
  ['elo', '', false],
  ['date', 'gm.c.date', false],
  ['result', 'gm.c.result', false],
  ['opening', 'gm.c.opening', true],
  ['errors', 'gm.c.errors', true],
];
const GM_KEYS = ['result', 'side', 'opening', 'year', 'speed'];
const gmFresh = () => ({ q: '', result: 'w', side: '', opening: '', year: '', speed: '' });
const gmCol = k => (k === 'elo' ? 'Elo' : T(GM_COLS.find(c => c[0] === k)[1]));
function gmChoices(l, k) {
  const c = l.choices || {},
    n = x => ' (' + Number(x).toLocaleString(LANG || 'de') + ')';
  return k === 'result'
    ? [
        ['w', T('gm.won')],
        ['d', T('gm.drawn')],
        ['l', T('gm.lost')],
      ]
    : k === 'side'
      ? [
          ['w', T('pick.white')],
          ['b', T('pick.black')],
        ]
      : (c[k] || []).map(([v, x]) => [
          v,
          (k === 'speed' ? (v === 'rapid' ? T('gm.rapid') : v === 'classical' ? T('gm.classical') : 'Blitz') : v) +
            n(x),
        ]);
}
function gmToolsHTML(l) {
  const used = GM_KEYS.filter(k => l.f[k]).length;
  return (
    '<div class="gmSearch"><input id="gmQ" type="search" autocomplete="off" spellcheck="false" maxlength="60" value="' +
    esc(l.f.q) +
    '" placeholder="' +
    esc(T('gm.find')) +
    '" aria-label="' +
    esc(T('gm.find')) +
    '">' +
    '<button type="button" class="btn" data-gmfilter aria-expanded="' +
    !!l.open +
    '" aria-controls="gmFilters">' +
    esc(T('gm.filter') + (used ? ' (' + used + ')' : '')) +
    '</button></div>' +
    '<div class="gmFilters" id="gmFilters"' +
    (l.open ? '' : ' hidden') +
    '>' +
    GM_KEYS.map(
      k =>
        '<label>' +
        esc(T('gm.f.' + k)) +
        '<select data-gmf="' +
        k +
        '"><option value="">' +
        esc(T('gm.any')) +
        '</option>' +
        gmChoices(l, k)
          .map(
            ([v, t]) =>
              '<option value="' + esc(v) + '"' + (l.f[k] === v ? ' selected' : '') + '>' + esc(t) + '</option>',
          )
          .join('') +
        '</select></label>',
    ).join('') +
    '<button type="button" class="btn" data-gmreset>' +
    esc(T('gm.reset')) +
    '</button></div>'
  );
}
function gmTableHTML(l) {
  const head = GM_COLS.map(([k]) => {
    const on = l.sort === k;
    return (
      '<th role="columnheader" scope="col" class="gmC-' +
      k +
      '" aria-sort="' +
      (on ? (l.up ? 'ascending' : 'descending') : 'none') +
      '"><button type="button" data-gmsort="' +
      k +
      '"' +
      (on ? ' class="on"' : '') +
      '>' +
      esc(gmCol(k)) +
      (on ? '<span aria-hidden="true"> ' + (l.up ? '↑' : '↓') + '</span>' : '') +
      '</button></th>'
    );
  }).join('');
  const total =
    l.total === undefined
      ? ''
      : T('gm.shown', {
          n: Number(l.total).toLocaleString(LANG || 'de'),
          m: Number(l.all).toLocaleString(LANG || 'de'),
        });
  return (
    '<p class="hint" role="status">' +
    esc(l.busy ? T('find.busy') : l.err ? T('find.err') : total) +
    '</p>' +
    '<table class="gmTab" role="table" aria-label="' +
    esc(T('pr.games')) +
    '"><thead role="rowgroup"><tr role="row">' +
    head +
    '<th role="columnheader" class="gmC-act"><span class="vh">' +
    esc(T('gm.play')) +
    '</span></th></tr></thead><tbody role="rowgroup">' +
    l.games.map(g => gmRow(g, l.id)).join('') +
    '</tbody></table>' +
    (!l.games.length && !l.busy && !l.err ? '<p class="hint">' + esc(T('gm.none')) + '</p>' : '') +
    '<div class="rnActions">' +
    (l.more
      ? '<button type="button" class="btn" data-gmmore' +
        (l.busy ? ' disabled' : '') +
        '>' +
        esc(T('gm.more')) +
        '</button>'
      : '') +
    (window.__NC && l.all ? '<button type="button" class="btn" data-gmsave>' + esc(T('gm.save')) + '</button>' : '') +
    '</div>' +
    '<p class="hint" role="status" id="gmMsg">' +
    esc(l.msg || '') +
    '</p><p class="hint">' +
    esc(T('gm.source')) +
    '</p>'
  );
}
/* Suchfeld und Filter bleiben beim Nachladen stehen, damit Eingabe und Fokus nicht verloren gehen. */
function gmListPaint(id, tools) {
  const el = $('gmList'),
    l = GM_LISTS.get(id);
  if (!el || !l || el.dataset.id !== String(id)) return;
  if (tools || !$('gmTable')) {
    el.innerHTML = '<div id="gmTools">' + gmToolsHTML(l) + '</div><div id="gmTable"></div>';
    gmToolsBind(el, l);
  }
  const box = $('gmTable'),
    active = box.contains(document.activeElement) ? document.activeElement.dataset.gmsort : null;
  box.innerHTML = gmTableHTML(l);
  if (active) box.querySelector('[data-gmsort="' + active + '"]')?.focus({ preventScroll: true });
  const say = t => {
    l.msg = t;
    if ($('gmMsg')) $('gmMsg').textContent = t;
  };
  box.querySelectorAll('[data-gmsort]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.gmsort;
        l.up = l.sort === k ? !l.up : GM_COLS.find(c => c[0] === k)[2];
        l.sort = k;
        gmListLoad(id);
      }),
  );
  box.querySelectorAll('[data-gmgame]').forEach(b => (b.onclick = () => gmOpen(b.dataset.gmgame, id)));
  const more = box.querySelector('[data-gmmore]'),
    save = box.querySelector('[data-gmsave]');
  if (more)
    more.onclick = async () => {
      const n = l.games.length,
        seq = l.seq;
      await gmListFetch(l, n);
      if (l.seq === seq) $('gmTable')?.querySelectorAll('[data-gmgame]')[n]?.focus();
    };
  if (save)
    save.onclick = async () => {
      save.disabled = true;
      say(T('find.busy'));
      try {
        const r = await api('/api/gm/' + id + '/save', { method: 'POST', body: '{}' });
        say(T('gm.saved', { p: r.path }));
      } catch (e) {
        say(T('rn.fail'));
      }
      if (save.isConnected) save.disabled = false;
    };
}
function gmToolsBind(el, l) {
  const again = sel => {
    gmListPaint(l.id, true);
    $('gmList')?.querySelector(sel)?.focus({ preventScroll: true });
    gmListLoad(l.id);
  };
  $('gmQ').oninput = () => {
    l.f.q = $('gmQ').value.trim();
    clearTimeout(l.wait);
    l.wait = setTimeout(() => gmListLoad(l.id), 300);
  };
  $('gmQ').onkeydown = e => {
    if (e.key === 'Escape' && $('gmQ').value) {
      e.preventDefault();
      e.stopPropagation();
      $('gmQ').value = '';
      $('gmQ').oninput();
    }
  };
  el.querySelector('[data-gmfilter]').onclick = () => {
    l.open = !l.open;
    gmListPaint(l.id, true);
    el.querySelector('[data-gmfilter]').focus({ preventScroll: true });
  };
  el.querySelectorAll('[data-gmf]').forEach(
    s =>
      (s.onchange = () => {
        l.f[s.dataset.gmf] = s.value;
        again('[data-gmf="' + s.dataset.gmf + '"]');
      }),
  );
  el.querySelector('[data-gmreset]').onclick = () => {
    l.f = { ...gmFresh(), result: '' };
    again('[data-gmreset]');
  };
}
async function gmListFetch(l, offset) {
  const seq = l.seq;
  if (offset && l.busy) return;
  l.busy = true;
  gmListPaint(l.id);
  let r = null;
  try {
    r = await api(
      '/api/gm/' + l.id + '/games?' + new URLSearchParams({ offset, ...l.f, sort: l.sort, up: l.up ? 1 : 0 }),
    );
  } catch (e) {}
  // Eine neuere Suche, Sortierung oder Auswahl hat Vorrang.
  if (l.seq !== seq) return;
  l.busy = false;
  l.err = !r;
  const first = !l.choices;
  if (r)
    Object.assign(l, {
      games: offset ? l.games.concat(r.games) : r.games,
      more: r.more,
      total: r.total,
      all: r.all,
      choices: r.choices,
    });
  // Beim ersten Mal kommen die Auswahllisten dazu. Wer schon tippt, behält Text und Fokus.
  const typing = document.activeElement?.id === 'gmQ' ? $('gmQ').selectionStart : null;
  gmListPaint(l.id, first && !!r);
  if (first && typing !== null && $('gmQ')) {
    $('gmQ').focus({ preventScroll: true });
    $('gmQ').setSelectionRange(typing, typing);
  }
}
function gmListLoad(id) {
  let l = GM_LISTS.get(id);
  if (!l) {
    l = { id, f: gmFresh(), sort: 'date', up: false, games: [], more: false, seq: 0, open: false };
    GM_LISTS.set(id, l);
  }
  l.seq++;
  return gmListFetch(l, 0);
}

/* ---------- Erklären: Fakten am Brett ---------- */
const gmHeavy = g =>
  STUDY_SQ.reduce((s, q) => {
    const p = g.get(q);
    return s + (p && !'pk'.includes(p.type) ? THINK_VAL[p.type] : 0);
  }, 0);
function gmBack(g, sq) {
  return (
    g
      .moves({ verbose: true })
      .filter(x => x.to === sq && x.captured)
      .sort((a, b) => THINK_VAL[a.piece] - THINK_VAL[b.piece])[0] || null
  );
}
function gmSacrifice(g, m, back) {
  if (!back || m.promotion || 'pk'.includes(m.piece)) return false;
  const gain = m.captured ? THINK_VAL[m.captured] : 0,
    lose = THINK_VAL[m.piece];
  // Gedeckt und von einer gleich starken Figur angegriffen ist ein Tausch.
  return lose - gain >= 2 && (!thinkDefended(g, m.to) || lose - gain - THINK_VAL[back.piece] >= 2);
}
function gmPassed(g, m) {
  const f = m.to.charCodeAt(0),
    r = +m.to[1],
    up = m.color === 'w' ? 1 : -1;
  return !STUDY_SQ.some(s => {
    const p = g.get(s);
    return p?.type === 'p' && p.color !== m.color && Math.abs(s.charCodeAt(0) - f) < 2 && (+s[1] - r) * up > 0;
  });
}
const gmCentre = s => Math.max(Math.abs(s.charCodeAt(0) - 100.5), Math.abs(+s[1] - 4.5));
/* Was der Zug auf dem Brett bewirkt. Jede Aussage ist hier geprüft, sonst bleibt nur „ruhiger Zug“. */
function gmFact(fen, uci, holds) {
  const before = new Chess(fen),
    g = new Chess(fen),
    m = mvUci(g, uci),
    san = de(m.san),
    marks = [];
  const say = (why, key, o) => ({ m, why, text: T(key, { m: san, ...o }), marks });
  if (g.in_checkmate()) return say('mate', 'open.good.mate');
  const back = gmBack(g, m.to);
  if (holds && gmSacrifice(g, m, back)) return say('sac', 'gm.sac');
  const motif = lpMotif(fen, { best: uci, pv: [uci], mate: null });
  if (motif === 16 || motif === 17) {
    const at = studyFind(g, (p, s) => p.color !== m.color && p.type !== 'p' && studyHits(g, m.to, s));
    if (at.length > 1) {
      marks.push(...at.map(s => ['k', s]));
      return say('tactic', 'why.forkFrom', { a: m.to, b: at.join(', ') });
    }
  }
  if (motif === 10) return say('castle', 'gm.castle');
  if (GM_MOTIF[motif]) return say(motif === 8 ? 'hang' : 'tactic', GM_MOTIF[motif]);
  if (m.captured) {
    const own = THINK_VAL[m.piece],
      hit = THINK_VAL[m.captured];
    if (hit > own) return say('gain', 'gm.gain');
    if (back) return say('trade', 'gm.trade');
    return m.captured === 'p' ? say('hang', 'gm.pawn') : say('hang', 'gm.hang');
  }
  if (g.in_check()) return say('check', 'gm.check');
  const loose = studyFind(
    g,
    (p, s) =>
      p.color !== m.color &&
      !'pk'.includes(p.type) &&
      studyHits(g, m.to, s) &&
      !studyHits(before, m.from, s) &&
      !thinkDefended(g, s),
  )[0];
  if (loose && !back) {
    marks.push(['k', loose]);
    return say('hit', 'gm.hit', { s: loose });
  }
  const turned = thinkTurn(before, m.color === 'w' ? 'b' : 'w'),
    risk = turned && !'pk'.includes(m.piece) && gmBack(turned, m.from);
  if (risk && !back && (THINK_VAL[risk.piece] < THINK_VAL[m.piece] || !thinkDefended(before, m.from)))
    return say('flee', 'gm.flee');
  if ('nb'.includes(m.piece) && m.from[1] === (m.color === 'w' ? '1' : '8') && m.to[1] !== m.from[1])
    return say('develop', 'open.good.develop');
  if (m.piece === 'p' && gmPassed(g, m) && gmHeavy(g) < 40) return say('pass', 'gm.pass');
  if (m.piece === 'r' && m.from[0] !== m.to[0] && !STUDY_SQ.some(s => s[0] === m.to[0] && g.get(s)?.type === 'p'))
    return say('file', 'gm.file');
  if (m.piece === 'k' && gmHeavy(g) <= 20 && gmCentre(m.to) < gmCentre(m.from)) return say('king', 'gm.king');
  const idea = reviewIdea(g, m, before);
  if (idea) return { m, why: 'centre', text: san + ' · ' + idea, marks };
  return say('quiet', 'gm.quiet');
}
/* Schlüsselstellen: Fehler des Gegners, Opfer, Motive und eigene Fehler vor ruhigen Zügen. */
function gmMoments(r) {
  const all = [];
  for (let i = GM_FROM; i < r.uci.length; i++) {
    if (r.fens[i].split(' ')[1] !== r.side) continue;
    const prev = gmFor(r.ev[i - 1], r.side),
      now = gmFor(r.ev[i], r.side),
      next = gmFor(r.ev[i + 1], r.side),
      g = new Chess(r.fens[i]);
    if (now === null || next === null || g.moves().length < 3) continue;
    const mate = i === r.uci.length - 1 && next === 1,
      swing = prev === null ? 0 : now - prev,
      loss = now - next;
    // Direktes Zurückschlagen ist selten eine Frage wert.
    const last = r.uci[i - 1].slice(2, 4),
      took = r.san[i - 1].includes('x');
    if (took && r.uci[i].slice(2, 4) === last) continue;
    if (Math.abs(now) > 0.93 && !mate) continue;
    const fact = gmFact(r.fens[i], r.uci[i], loss < 0.08),
      err = swing > 0.12 && loss < 0.08,
      slip = loss > 0.18;
    const score =
      (err ? 1 + swing : 0) +
      (slip ? 1 : 0) +
      ({ sac: 1.6, tactic: 0.9, mate: 1.2, hang: 0.3, castle: 0.45, quiet: 0.1, trade: 0.15 }[fact.why] ?? 0.35) -
      Math.max(0, Math.abs(now) - 0.7);
    all.push({ i, score, err, slip });
  }
  const out = [];
  for (const m of [...all].sort((a, b) => b.score - a.score || a.i - b.i)) {
    if (out.length === GM_MAX) break;
    if ((m.slip && out.some(x => x.slip)) || out.some(x => Math.abs(x.i - m.i) < GM_GAP)) continue;
    out.push(m);
  }
  return out.sort((a, b) => a.i - b.i);
}
function gmVerdict(e) {
  const w = WC(e),
    n = Math.abs(w);
  return T('gm.ev.' + (n < 0.12 ? '0' : (w > 0 ? 'w' : 'b') + (n < 0.4 ? 1 : 2)));
}
async function gmExplain(r, k) {
  const { i, err, slip } = k,
    fen = r.fens[i],
    uci = r.uci[i],
    san = r.san[i],
    out = [];
  const best = await evalPos(fen, 700),
    sound = best.best && best.src !== 'keine';
  let loss = 0;
  if (sound) {
    const after = r.ev[i + 1];
    loss = best.best === uci ? 0 : gmFor(best, r.side) - gmFor(after, r.side);
  }
  const fact = gmFact(fen, uci, loss < 0.08),
    wrong = slip && sound && best.best !== uci && loss > 0.12;
  if (err) out.push(T('gm.err', { m: sanNum(r.fens[i - 1], [r.san[i - 1]]) }));
  out.push(fact.text);
  if (wrong)
    out.push(gmT(r, 'slip', { m: reviewLine(fen, best, 1).san, n: gmName(r.side === 'w' ? r.d.white : r.d.black) }));
  // Was droht, wenn der Gegner nichts tut? Nur nennen, wenn es wirklich etwas bringt.
  const g = new Chess(r.fens[i + 1]);
  if (
    !wrong &&
    !g.in_check() &&
    !g.game_over() &&
    ['quiet', 'centre', 'file', 'develop', 'flee', 'king', 'pass'].includes(fact.why)
  ) {
    const free = thinkTurn(g, r.side);
    if (free) {
      const t = await evalPos(free.fen(), 400),
        line = reviewLine(free.fen(), t, 1);
      if (line.m && t.src !== 'keine' && gmFor(t, r.side) - gmFor(r.ev[i + 1], r.side) > 0.2)
        out.push(T('gm.threat', { m: de(line.m.san) }));
    }
  }
  const next = r.san.slice(i + 1, i + 4);
  // Zu zweit kommen diese Züge erst noch.
  if (next.length && !r.zwei) out.push(T('gm.then', { l: sanNum(r.fens[i + 1], next) }));
  if (!g.game_over()) out.push(gmVerdict(r.ev[i + 1]));
  return {
    out,
    best: sound ? best : null,
    why: wrong ? 'slip' : err && fact.why === 'quiet' ? 'err' : fact.why,
    marks: fact.marks,
    san,
    uci,
  };
}

/* ---------- Nachspielen am Hauptbrett ---------- */
async function gmOpen(gid, pid) {
  const epoch = ++gmEpoch,
    key = 'gm:' + pid,
    say = t => {
      if ($('gmMsg')) $('gmMsg').textContent = t;
    };
  say(T('find.busy'));
  try {
    const d = await api('/api/gm/game/' + gid);
    if (epoch !== gmEpoch || prKey !== key) return;
    const from = view,
      list = PF.list,
      dialog = $('personw'),
      search = personOpen('import');
    await gmPlay(d, {
      gid,
      side: d.white_id === pid ? 'w' : 'b',
      label: T('pr.back'),
      back: () => gmBackTo(from, search, list, key, gid),
      ready: () => {
        say('');
        // Unter der Karte können Gegnerseite und Suche warten. Am Brett ist alles zu.
        pgClear();
        if (search && dialog.__done) dialog.__close();
      },
    });
  } catch (e) {
    if (!GMR) say(T('find.err'));
    stErr(e);
  }
}
// Züge, Stellungen und Bewertungen einer Partie. Zu zweit braucht sie 73m-meister.js auch.
function gmLesen(d) {
  const g = new Chess(),
    fens = [g.fen()],
    uci = [],
    san = [];
  for (const s of d.san) {
    const m = g.move(s, { sloppy: true });
    if (!m) throw Error('SAN');
    uci.push(m.from + m.to + (m.promotion || ''));
    san.push(m.san);
    fens.push(g.fen());
  }
  // Der erste Eintrag gilt der Grundstellung. Fehlt nach dem Matt der letzte, kommt er aus den Regeln.
  const ev = [{ cp: 20, mate: null }, ...uci.map((_, i) => gmEval(d.eval?.[i]))];
  if (g.in_checkmate()) ev[uci.length] = { cp: g.turn() === 'w' ? -10000 : 10000, mate: 0 };
  return { fens, uci, san, ev };
}
/* Eine Partie geführt nachspielen. d: Züge, Bewertungen und Angaben. d.plain nennt die Quelle einer Partie ohne Großmeister.
   quiz: eine Aufgabe mit Fragen, dann führt 64b-partiefragen.js durch die Partie. */
async function gmPlay(d, { gid = '', side, label, back, study = false, quiz = null, ready = () => {} }) {
  const { fens, uci, san, ev } = gmLesen(d);
  ready();
  if (view !== 'spiel') setView('spiel');
  mtStop();
  GMR = {
    d,
    gid,
    side,
    goBack: back,
    fens,
    uci,
    san,
    ev,
    labels: [T('tour.start'), ...san.map((s, i) => sanNum(fens[i], [s]))],
    i: 0,
    max: 0,
    quiz,
    k: quiz ? quiz.answers.length : -1,
    keys: [],
    state: quiz ? 'qstart' : 'prep',
    done: 0,
    hits: 0,
    notes: {},
    g: new Chess(),
    back: $('spback').title,
  };
  // Schon beantwortet: Es geht an derselben Stelle weiter.
  if (quiz?.n) {
    GMR.max = quiz.quiz.q[quiz.n - 1].at;
    while (GMR.i < GMR.max) mvUci(GMR.g, uci[GMR.i++]);
  }
  SPV.sel = false;
  extEnter('gm');
  spSync();
  flip = side === 'b';
  prevKey = null;
  VW.k = null;
  bdBack($('spback'), label);
  draw();
  window.scrollTo(0, 0);
  $('spback').focus({ preventScroll: true });
  if (!study && !quiz) await gmPrepare(GMR);
}
// Fehlende Bewertungen nachholen. da: ob es noch jemand braucht, sagt: wie weit es ist, in Prozent
async function gmWerten(r, da, sagt) {
  const miss = r.ev.map((e, i) => (e ? -1 : i)).filter(i => i >= 0);
  for (const [n, i] of miss.entries()) {
    r.ev[i] = await evalPos(r.fens[i], 120);
    if (!da()) return false;
    sagt(Math.round(((n + 1) / miss.length) * 100));
  }
  return true;
}
async function gmPrepare(r) {
  const fertig = await gmWerten(
    r,
    () => GMR === r,
    p => {
      r.pct = p;
      if (mode === 'gm') gmCard();
    },
  );
  if (!fertig) return;
  r.keys = gmMoments(r);
  r.state = 'intro';
  draw();
}
function gmClear() {
  if (!GMR) return;
  clearTimeout(GMR.timer);
  bdBack($('spback'), GMR.back);
  $('gmPanel')?.remove();
  GMR = null;
  gmEpoch++;
}
function gmLeave() {
  const back = GMR.goBack;
  gmClear();
  mode = 'learn';
  back();
}
// Zurück in Suche und Profil, zur selben Zeile.
function gmBackTo(from, search, list, key, gid) {
  if (from === 'gegner') setView('gegner');
  else {
    spSelEnter();
    if (search) {
      spSetup('spezial');
      const b = document.querySelector('[data-spbuild=import]');
      if (b) spBuildOpen(b);
    }
  }
  PF.list = list;
  pfPaint();
  // Der Suchdialog setzt seinen Fokus verzögert. Das Profil kommt danach.
  setTimeout(() => {
    cpOpen(key, 'games');
    document.querySelector('#cpw [data-gmgame="' + gid + '"]')?.focus();
  }, 0);
}
function gmGo(i) {
  const r = GMR;
  aiVarEnd(r);
  i = Math.max(0, Math.min(r.max, i));
  while (r.i < i) mvUci(r.g, r.uci[r.i++]);
  while (r.i > i) {
    r.g.undo();
    r.i--;
  }
  boardClear();
  draw();
}
// Bis vor die nächste Schlüsselstelle ziehen, danach selbst antworten lassen.
function gmRun() {
  const r = GMR,
    key = r.keys[r.k + 1],
    to = key ? key.i : r.uci.length;
  r.state = 'run';
  r.told = null;
  gmGo(r.max);
  const step = () => {
    if (GMR !== r || r.state !== 'run') return;
    // Am elektronischen Brett geht es erst weiter, wenn der letzte Zug nachgestellt ist.
    if (ubHinten()) return void (r.timer = setTimeout(step, 200));
    if (r.i < to) {
      r.max = r.i + 1;
      gmGo(r.max);
      r.timer = setTimeout(step, GM_STEP);
      return;
    }
    if (key) {
      r.k++;
      r.state = 'ask';
      flip = r.side === 'b';
    } else r.state = 'end';
    draw();
    gmFocus();
  };
  r.timer = setTimeout(step, GM_STEP);
}
function gmFocus() {
  $('gmPanel')?.querySelector('h4')?.focus({ preventScroll: true });
}
function gmTap(n) {
  const r = GMR;
  if (r.quiz) return dzfTap(n);
  if (r.state !== 'ask' || r.i !== r.max) return;
  const pick = extSel(n);
  if (pick) gmAnswer(pick.u);
}
// Ein anderer Zug als der gespielte: auch gut, schwächer, oder es lässt sich nicht sagen. reply: was darauf stark wäre
async function gmUrteil(fen, seite, best, u) {
  const g = new Chess(fen),
    a = sanNum(fen, [mvUci(g, u).san]),
    e = await evalPos(g.fen(), 500),
    drop = best && e.src !== 'keine' ? gmFor(best, seite) - gmFor(e, seite) : null,
    reply = drop !== null && drop >= 0.08 && reviewLine(g.fen(), e, 1);
  return {
    a,
    k: drop === null ? 'other' : drop < 0.08 ? 'good' : 'weak',
    reply: reply?.m ? T('gm.reply', { a, b: reply.san }) : '',
  };
}
async function gmAnswer(u) {
  const r = GMR,
    k = r.keys[r.k],
    uci = r.uci[k.i],
    fen = r.fens[k.i];
  if (r.state !== 'ask') return;
  gmGo(r.max);
  r.state = 'think';
  draw();
  const same = u && u.slice(0, 4) === uci.slice(0, 4),
    n = gmName(r.side === 'w' ? r.d.white : r.d.black),
    m = sanNum(fen, [r.san[k.i]]);
  let told, head;
  try {
    told = await gmExplain(r, k);
    if (GMR !== r) return;
    if (!u) head = T('gm.other', { n, m });
    else if (same) head = T('gm.same', { n, m });
    else {
      const x = await gmUrteil(fen, r.side, told.best, u);
      if (GMR !== r) return;
      head = T('gm.' + x.k, { n, m, a: x.a });
      if (x.reply) told.reply = x.reply;
    }
  } catch (e) {
    if (GMR !== r) return;
    stErr(e);
    head = T('gm.other', { n, m });
    told = { out: [], why: 'quiet', marks: [], uci };
  }
  if (same) r.hits++;
  r.told = { ...told, head, ok: same };
  r.seen = (r.seen || []).concat(told.why);
  r.notes[k.i + 1] = told.out.join(' ');
  r.state = 'told';
  r.max = k.i + 1;
  gmGo(r.max);
  if (same) boardOk($('board'), uci.slice(2, 4));
  gmFocus();
}
function gmArrows() {
  const r = GMR;
  if (r?.quiz) return dzfPfeile(r);
  if (r?.state !== 'told' || r.i !== r.max) return [];
  return [['b', r.told.uci.slice(0, 4)], ...r.told.marks];
}
// Der häufigste Grund bleibt hängen. Ruhige Züge zählen nur, wenn es nichts anderes gab.
function gmRule(r) {
  const n = {};
  for (const w of r.seen || []) if (w !== 'quiet') n[w] = (n[w] || 0) + 1;
  return T('lp.rule' + GM_RULE[Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'quiet']);
}
async function gmKeep(r, b) {
  b.disabled = true;
  try {
    const a = await api('/api/gm/game/' + r.gid + '/save', {
      method: 'POST',
      body: JSON.stringify({ side: r.side, notes: r.notes }),
    });
    r.msg = T('gm.saved', { p: a.path });
    r.kept = true;
  } catch (e) {
    r.msg = T('rn.fail');
  }
  if (GMR === r) gmCard();
}
// Bei Partien ohne Großmeister nennen die Texte den Spieler.
const gmT = (r, k, o) => T((r.d.plain ? 'gp.' : 'gm.') + k, o);
function gmFrame(r) {
  $('otrack').replaceChildren();
  $('onum').textContent = '';
  $('oside').textContent = '';
  $('olabel').textContent = gmName(r.d.white) + ' – ' + gmName(r.d.black);
  $('preprow').classList.add('hide');
}
// Kreise für Großmeisterpartien und KI-Erklärung: [Kennung, Textschlüssel, Hauptknopf]
const GM_ZEICHEN = { gmAi: 'sparkle', gmShow: 'eye', gmKeep: 'archive', aiPgnCopy: 'link', aiLeave: 'undo' };
function gmTaten(r, L, tat) {
  r.taten = L.map(([id, wort, gold]) => ({ k: id, id, gold, ic: GM_ZEICHEN[id], t: T(wort), f: el => tat[id](el) }));
  krPaint();
}
function gmCard() {
  const r = GMR;
  if (r.study) {
    gmFrame(r);
    return aiCard(r);
  }
  gmFrame(r);
  if (r.quiz) return dzfCard(r);
  const d = r.d,
    source = d.plain ? T('gp.source', { n: d.plain }) : T('gm.source'),
    s = r.state,
    n = gmName(r.side === 'w' ? d.white : d.black),
    total = r.keys.length;
  $('otitle').textContent = gmT(r, 'title');
  $('oprogtx').textContent =
    s === 'prep' || s === 'intro' ? '' : s === 'end' ? total + ' / ' + total : Math.max(1, r.k + 1) + ' / ' + total;
  const p = t => '<p>' + esc(t) + '</p>',
    hint = t => '<p class="hint">' + esc(t) + '</p>',
    h = t => '<h4 class="ngl" tabindex="-1">' + esc(t) + '</h4>';
  // Knöpfe stehen in der runden Reihe unter dem Brett (gmTaten).
  let taten = [];
  const act = (...b) => {
    taten = b.filter(Boolean);
    return '';
  };
  let body = '';
  if (s === 'prep') body = '<p role="status">' + esc(T('gm.prep', { p: r.pct || 0 })) + '</p>';
  else if (s === 'intro')
    body =
      h([d.event, gmWhen(d.date)].filter(Boolean).join(' · ')) +
      p(total ? gmT(r, 'intro', { n, k: total }) : T('gp.nokey')) +
      act(['gmNext', 'gm.start', true], ['gmAi', 'ai.title']) +
      hint(source);
  else if (s === 'run') body = hint(T('gm.run'));
  else if (s === 'ask' || s === 'think')
    body =
      h(T('gm.key', { a: r.k + 1, b: total })) +
      p(T('gm.ask')) +
      (s === 'think'
        ? '<p class="hint" role="status">' + esc(T('own.check')) + '</p>'
        : hint(T(r.keys[r.k].err ? 'think.step1' : 'think.q4')) + act(['gmShow', 'gm.show']));
  else if (s === 'told')
    body =
      h(r.told.head) +
      (r.told.reply ? p(r.told.reply) : '') +
      r.told.out.map(p).join('') +
      act(['gmNext', 'gm.next', true], ['gmAi', 'ai.title']) +
      hint(gmT(r, 'auto', { n }));
  else
    body =
      h(total ? gmT(r, 'end', { a: r.hits, b: total, n }) + ' ' + d.result : d.result) +
      '<p><b>' +
      esc(T('gm.rule')) +
      '</b> · ' +
      esc(gmRule(r)) +
      '</p>' +
      act(
        ['gmAgain', 'gm.again', true],
        ['gmAi', 'ai.title'],
        window.__NC && r.gid && !r.kept && Object.keys(r.notes).length ? ['gmKeep', 'gm.keep'] : '',
      ) +
      '<p class="hint" role="status">' +
      esc(r.msg || '') +
      '</p>' +
      '<p class="hint">' +
      (/^https:\/\/(lichess\.org|www\.chess\.com)\//.test(d.url)
        ? '<a href="' + esc(d.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source) + '</a>'
        : esc(source)) +
      '</p>';
  $('otext').innerHTML = '<section id="gmPanel">' + body + '</section>';
  const tat = {},
    on = (id, f) => (tat[id] = f);
  on('gmNext', gmRun);
  on('gmAi', () => aiOpen(aiFromGm(r)));
  on('gmShow', () => gmAnswer(null));
  on('gmKeep', b => gmKeep(r, b));
  on('gmAgain', () => {
    Object.assign(r, { k: -1, hits: 0, seen: [], msg: '', told: null });
    r.max = 0;
    gmRun();
  });
  gmTaten(r, taten, tat);
}
