/* ================= Partie mit Fragen, für den Dozenten =================
   Teil von „Neue Aufgabe“ (65d-dozenten.js): eine Partie wählen, zu einzelnen Zügen Fragen stellen, später die Antworten lesen.
   Wie sie bei den Lernenden abläuft, steht in 64b-partiefragen.js.
   Der Entwurf bleibt gespeichert, bis die Aufgabe hinausgeht. Fragen kosten Zeit, ein falscher Tipp soll sie nicht löschen.
   Entwurf: {white, black, event, date, result, moves, q:[{at, k, t, o:[[Text, richtig]], z}]}, z: richtige Züge, wie man sie schreibt */
const DZF_MAX = 30;
/* Berühmte Partien, gemeinfrei und immer da, auch wenn die Partien der Weltmeister noch nicht geladen sind. Alle enden mit Matt (tests/partiefragen.test.cjs). */
const DZF_ALT = [
  [
    'Morphy',
    'dzf.duke',
    '1858',
    '1-0',
    'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#',
  ],
  [
    'Anderssen',
    'Kieseritzky',
    '1851',
    '1-0',
    'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#',
  ],
  [
    'Anderssen',
    'Dufresne',
    '1852',
    '1-0',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#',
  ],
  [
    'Réti',
    'Tartakower',
    '1910',
    '1-0',
    'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#',
  ],
  [
    'Edward Lasker',
    'Thomas',
    '1912',
    '1-0',
    'd4 e6 Nf3 f5 Nc3 Nf6 Bg5 Be7 Bxf6 Bxf6 e4 fxe4 Nxe4 b6 Ne5 O-O Bd3 Bb7 Qh5 Qe7 Qxh7+ Kxh7 Nxf6+ Kh6 Neg4+ Kg5 h4+ Kf4 g3+ Kf3 Be2+ Kg2 Rh2+ Kg1 Kd2#',
  ],
  [
    'Donald Byrne',
    'Fischer',
    '1956',
    '0-1',
    'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5 Na4 Qa3 Nxc3 bxc3 Nxe4 Bxe7 Qb6 Bc4 Nxc3 Bc5 Rfe8+ Kf1 Be6 Bxb6 Bxc4+ Kg1 Ne2+ Kf1 Nxd4+ Kg1 Ne2+ Kf1 Nc3+ Kg1 axb6 Qb4 Ra4 Qxb6 Nxd1 h3 Rxa2 Kh2 Nxf2 Re1 Rxe1 Qd8+ Bf8 Nxe1 Bd5 Nf3 Ne4 Qb8 b5 h4 h5 Ne5 Kg7 Kg1 Bc5+ Kf1 Ng3+ Ke1 Bb4+ Kd1 Bb3+ Kc1 Ne2+ Kb1 Nc3+ Kc1 Rc2#',
  ],
];

/* ---------- Entwurf ---------- */
const dzfEKey = () => 'ot-dzf-neu:' + encodeURIComponent(window.__NC?.uid || '');
function dzfEntwurf() {
  try {
    const x = JSON.parse(ls.get(dzfEKey(), 'null'));
    return x?.moves && Array.isArray(x.q) ? x : null;
  } catch (e) {
    return null;
  }
}
const dzfMerk = x => ls.set(dzfEKey(), JSON.stringify(x));
const dzfLeer = f => !f.t.trim() && !f.o.some(([x]) => x.trim());
const dzfNeueFrage = (at, k = 'pick', t = '') => ({
  at,
  k,
  t,
  o: [
    ['', false],
    ['', false],
  ],
  z: '',
});
const dzfFen = (x, at) => tdFen(x.fen, x.moves.split(' ').slice(0, at));
// Richtige Züge, mit Komma oder Leerzeichen getrennt. Null, wenn einer nicht geht.
function dzfZuege(x, f) {
  const fen = dzfFen(x, f.at),
    L = f.z
      .replace(/\d+\.+/g, ' ')
      .split(/[\s,;]+/)
      .filter(Boolean)
      .map(z => dzZuege(fen, z)?.[0]);
  return L.length && L.length <= 6 && L.every(Boolean)
    ? [...new Set(L.map(m => m.from + m.to + (m.promotion || '')))]
    : null;
}
// Was an einer Frage noch fehlt, als Textschlüssel
function dzfFehlt(x, f) {
  if (!f.t.trim()) return 'dzf.miss.t';
  if (f.k === 'move') return dzfZuege(x, f) ? '' : 'dz.sol.bad';
  if (f.k === 'text') return '';
  const o = f.o.filter(([y]) => y.trim());
  return o.length >= 2 && o.some(([, ok]) => ok) ? '' : 'dzf.miss.o';
}
const dzfFragen = x => (x?.q || []).filter(f => !dzfLeer(f)).sort((a, b) => a.at - b.at);
const dzfBereit = x => !!dzfFragen(x).length && dzfFragen(x).every(f => !dzfFehlt(x, f));
// Was hinausgeht: nur, was zur Art der Frage gehört
const dzfPaket = x => ({
  ...x,
  q: dzfFragen(x).map(f => ({
    at: f.at,
    k: f.k,
    t: f.t.trim(),
    ...(f.k === 'pick' ? { o: f.o.filter(([y]) => y.trim()).map(([y, ok]) => [y.trim(), ok]) } : {}),
    ...(f.k === 'move' ? { m: dzfZuege(x, f) } : {}),
  })),
});
function dzfNamen(x) {
  const g = new Chess(tdFen(x.fen, []));
  return x.moves.split(' ').map(u => {
    const fen = g.fen();
    return sanNum(fen, [mvUci(g, u).san]);
  });
}

/* ---------- Brett, Pfeile und Zugliste ----------
   Links das Brett, rechts die Züge und was dazugehört. Am Handy untereinander. Auch beim Besprechen (65f-partie-besprechen.js). */
const dzfTafel = rest =>
  `<div class="dzfBau"><div class="dzfBrett"><div id="dzfArt"></div><div class="dzfNav"><button type="button" class="kr" id="dzfV" aria-label="${esc(T('dzf.prev'))}">${icon('chevron', 'tdLeft')}</button><b id="dzfWo" aria-live="polite"></b><button type="button" class="kr" id="dzfN" aria-label="${esc(T('dzf.next'))}">${icon('chevron', 'tdRight')}</button></div></div>
<div class="dzfRest"><div class="dzfZuege" id="dzfZ"></div>${rest}</div></div>`;
// geh(i, fokus) geht zum Stand nach i Halbzügen.
function dzfTafelAn(x, N, wo, geh) {
  const erst = dzfFen(x, 0).split(' ')[1] === 'b' ? 1 : 0;
  $('dzfZ').innerHTML = [T('tour.start'), ...N]
    .map(
      (n, i) =>
        `<button type="button" data-dzfat="${i}">${esc(i > 1 && (i + erst) % 2 === 0 ? n.replace(/^\d+[.…\s]+/, '') : n)}</button>`,
    )
    .join('');
  $('dzfZ')
    .querySelectorAll('[data-dzfat]')
    .forEach(b => (b.onclick = () => geh(+b.dataset.dzfat)));
  $('dzfV').onclick = () => geh(wo() - 1, '#dzfV');
  $('dzfN').onclick = () => geh(wo() + 1, '#dzfN');
}
function dzfTafelMal(x, N, at) {
  $('dzfArt').innerHTML = tdArt({
    fen: dzfFen(x, at),
    last: x.moves.split(' ')[at - 1]?.slice(0, 4),
    flip: x.side === 'b',
  });
  $('dzfWo').textContent = at ? N[at - 1] : T('tour.start');
  $('dzfV').disabled = !at;
  $('dzfN').disabled = at === N.length;
  const z = $('dzfZ');
  z.querySelectorAll('[data-dzfat]').forEach(b =>
    b.setAttribute('aria-current', +b.dataset.dzfat === at ? 'true' : 'false'),
  );
  const da = z.querySelector('[aria-current=true]');
  z.scrollTop = da.offsetTop - z.offsetTop - z.clientHeight / 2 + da.offsetHeight / 2;
}

/* ---------- Teil von „Neue Aufgabe“ ---------- */
const dzfArtWort = k => T({ pick: 'dzf.k.pick', text: 'dzf.k.text', move: 'dzf.k.move' }[k]);
function dzfWas(D) {
  const x = D.quiz,
    N = x ? dzfNamen(x) : [],
    L = dzfFragen(x);
  return `<h3 class="gl-h">${esc(T('dzf.which'))}</h3>${dzKnoepfe(
    'dzfsrc',
    [
      ['alt', T('dzf.master')],
      ['mine', T('dzf.mine')],
      ['pgn', T('dzf.pgn')],
    ],
    '',
  )}${
    x
      ? `<ul class="dzListe" id="dzfPartie"><li><div><b>${esc(dzfTitel(x))}</b><small>${esc(dzfFakten(x))}</small></div></li></ul>
<h3 class="gl-h">${esc(T('dzf.qs'))}</h3>${
          L.length
            ? `<ul class="dzfListe">${L.map((f, i) => {
                const fehlt = dzfFehlt(x, f);
                return `<li><button type="button" data-dzfzu="${f.at}"><i>${i + 1}</i><span><b>${esc(f.t || '…')}</b><small${fehlt ? ' class="dzfWarn"' : ''}>${esc(fehlt ? T(fehlt) : [f.at ? T('dzf.after', { m: N[f.at - 1] }) : T('tour.start'), dzfArtWort(f.k)].join(' · '))}</small></span></button></li>`;
              }).join('')}</ul>`
            : ''
        }<button type="button" class="btn" id="dzfBau">${icon('edit')} ${esc(T(L.length ? 'dzf.edit' : 'dzf.ask'))}</button>`
      : ''
  }`;
}
const dzfFakten = x =>
  [
    x.event,
    gmWhen(x.date),
    x.result.replace(/1\/2/g, '½'),
    T('dzf.moves', { n: Math.ceil(x.moves.split(' ').length / 2) }),
  ]
    .filter(Boolean)
    .join(' · ');
function dzfWasBind(D, neu) {
  const s = $('dznw'),
    bau = at => dzfBauen(D, at, neu);
  s.querySelectorAll('[data-dzfsrc]').forEach(b => {
    // Diese drei führen zu einer Auswahl, sie bleiben nicht gewählt.
    b.removeAttribute('aria-pressed');
    b.onclick = () => ({ alt: dzfMeister, mine: dzfMeine, pgn: dzfPgn })[b.dataset.dzfsrc](nimm);
  });
  s.querySelectorAll('[data-dzfzu]').forEach(b => (b.onclick = () => bau(+b.dataset.dzfzu)));
  if ($('dzfBau')) $('dzfBau').onclick = () => bau();
  async function nimm(w, p) {
    const uci = [],
      g = new Chess();
    try {
      for (const z of p.san) {
        const m = g.move(z, { sloppy: true });
        if (!m) throw Error('SAN');
        uci.push(m.from + m.to + (m.promotion || ''));
      }
    } catch (e) {
      stErr(e);
      uci.length = 0;
    }
    if (!uci.length || uci.length > 600) return hjToast(T('dzf.bad'), '');
    // Fragen gehören zu ihrer Partie.
    if (
      dzfFragen(D.quiz).length &&
      D.quiz.moves !== uci.join(' ') &&
      !(await askBox(T('dzf.other'), { text: T('dzf.other.x'), yes: T('dzf.other.yes'), danger: true }))
    )
      return;
    D.quiz = {
      white: String(p.white || '').slice(0, 80),
      black: String(p.black || '').slice(0, 80),
      event: String(p.event || '').slice(0, 120),
      date: String(p.date || '').slice(0, 10),
      result: /^(1-0|0-1|1\/2-1\/2)$/.test(p.result) ? p.result : '',
      moves: uci.join(' '),
      q: D.quiz?.moves === uci.join(' ') ? D.quiz.q : [],
    };
    dzfMerk(D.quiz);
    w.__close?.();
    neu();
    bau();
  }
}

/* ---------- Welche Partie? ---------- */
const dzfZeilen = L =>
  L.map(
    (p, i) =>
      `<li><button type="button" class="btn" data-dzfp="${i}"><b>${esc(dzfTitel(p))}</b><small>${esc([p.event, gmWhen(p.date), String(p.result || '').replace(/1\/2/g, '½')].filter(Boolean).join(' · '))}</small></button></li>`,
  ).join('');
// Berühmte Partien zuerst, dahinter die Weltmeister, deren Partien geladen sind
function dzfMeister(nimm) {
  const alt = DZF_ALT.map(([white, black, date, result, san]) => ({
      white,
      black: black === 'dzf.duke' ? T(black) : black,
      date,
      result,
      san: san.split(' '),
    })),
    w = hjPage(
      'dzfw',
      esc(T('dzf.master')),
      '<div id="dzfWer"></div><ul class="bsGames" id="dzfL"></ul><p class="hint" id="dzfM" role="status"></p><button type="button" class="btn hide" id="dzfMehr"></button>',
    ),
    wer = $('dzfWer'),
    mehr = $('dzfMehr');
  let wahl = '',
    n = 0;
  mehr.textContent = T('gm.more');
  const liste = L => {
      if (!w.isConnected) return;
      $('dzfL').innerHTML = dzfZeilen(n ? L.slice(0, n) : L);
      mehr.classList.toggle('hide', !n || n >= L.length);
      mehr.onclick = () => {
        n += WM.shown;
        liste(L);
        $('dzfL')
          .querySelector(`[data-dzfp="${n - WM.shown}"]`)
          ?.focus();
      };
      $('dzfL')
        .querySelectorAll('[data-dzfp]')
        .forEach(b => (b.onclick = () => nimm(w, L[+b.dataset.dzfp])));
    },
    zeig = async id => {
      wahl = id;
      n = 0;
      wer
        .querySelectorAll('[data-dzfwer]')
        .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dzfwer === id)));
      $('dzfM').textContent = '';
      if (!id) return liste(alt);
      liste([]);
      $('dzfM').textContent = T('find.busy');
      try {
        if (!CHP.games.has(id)) CHP.games.set(id, await api('/api/champions/' + id));
        if (wahl !== id || !w.isConnected) return;
        n = WM.shown;
        $('dzfM').textContent = '';
        liste(
          CHP.games.get(id).games.map(g => ({
            white: g.w,
            black: g.b,
            event: g.e,
            date: g.d,
            result: g.r,
            san: g.s.split(' '),
          })),
        );
      } catch (e) {
        stErr(e);
        if (w.isConnected && wahl === id) $('dzfM').textContent = T('find.err');
      }
    },
    namen = () => {
      const L = CHP.list.filter(c => c.games);
      wer.innerHTML = L.length
        ? dzKnoepfe('dzfwer', [['', T('dzf.famous')], ...L.map(c => [c.id, wcShort(c.id)])], wahl)
        : '';
      wer.querySelectorAll('[data-dzfwer]').forEach(b => (b.onclick = () => zeig(b.dataset.dzfwer)));
    };
  namen();
  zeig('');
  Promise.resolve(chpLoad()).then(() => w.isConnected && namen());
}
async function dzfMeine(nimm) {
  const w = hjPage(
      'dzfw',
      esc(T('dzf.mine')),
      `<ul class="bsGames" id="dzfL"></ul><p class="hint" id="dzfM" role="status">${esc(T('find.busy'))}</p><button type="button" class="btn hide" id="dzfMehr">${esc(T('gm.more'))}</button>`,
    ),
    L = [],
    mehr = async () => {
      const von = L.length;
      try {
        const j = await api('/api/games?limit=30&offset=' + von);
        if (!w.isConnected) return;
        L.push(
          ...j.games.map(g => ({
            id: g.id,
            white: g.white,
            black: g.black,
            result: g.result,
            date: g.played_at ? new Date(g.played_at * 1000).toLocaleDateString('sv').replace(/-/g, '.') : '',
          })),
        );
        $('dzfL').innerHTML = dzfZeilen(L);
        $('dzfMehr').classList.toggle('hide', L.length >= j.total || !j.games.length);
        $('dzfM').textContent = L.length ? '' : T('dzf.none');
        if (von) $('dzfL').querySelector(`[data-dzfp="${von}"]`)?.focus();
      } catch (e) {
        stErr(e);
        if (w.isConnected) $('dzfM').textContent = T('find.err');
        return;
      }
      $('dzfL')
        .querySelectorAll('[data-dzfp]')
        .forEach(
          b =>
            (b.onclick = async () => {
              const p = L[+b.dataset.dzfp];
              try {
                const d = parseGamePgn((await api('/api/games/' + p.id)).pgn);
                if (!w.isConnected) return;
                // Nur Partien aus der Grundstellung: Eine andere stünde beim Nachspielen nicht auf dem Brett.
                if (typeof d === 'string' || d.fens[0] !== new Chess().fen()) return hjToast(T('dzf.bad'), '');
                nimm(w, { ...p, event: '', san: d.san });
              } catch (e) {
                stErr(e);
                if (w.isConnected) $('dzfM').textContent = T('find.err');
              }
            }),
        );
    };
  $('dzfMehr').onclick = mehr;
  await mehr();
}
function dzfPgn(nimm) {
  const w = hjPage(
    'dzfw',
    esc(T('dzf.pgn')),
    `<textarea id="dzfT" rows="8" aria-label="${esc(T('dzf.pgn'))}" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="1. e4 e5 2. Nf3 …"></textarea>
<p class="hint" id="dzfM" role="alert"></p><button type="button" class="btn pri" id="dzfOk">${esc(T('gm.next'))}</button>`,
  );
  $('dzfOk').onclick = () => {
    const d = parseGamePgn($('dzfT').value);
    if (typeof d === 'string') return ($('dzfM').textContent = d);
    if (d.fens[0] !== new Chess().fen()) return ($('dzfM').textContent = T('dzf.bad'));
    const H = d.headers,
      x = k => (/^[?.\s]*$/.test(H[k] || '') ? '' : H[k]);
    nimm(w, {
      white: x('White'),
      black: x('Black'),
      event: x('Event'),
      date: x('Date').replace(/\.\?\?/g, ''),
      result: H.Result,
      san: d.san,
    });
  };
  setTimeout(() => $('dzfT')?.focus(), 0);
}

/* ---------- Fragen stellen, jede zum gewählten Zug ---------- */
function dzfBauen(D, at, neu) {
  const x = D.quiz,
    N = dzfNamen(x),
    U = x.moves.split(' '),
    E = { at: at ?? dzfFragen(x)[0]?.at ?? 0 },
    s = hjPage(
      'dzfe',
      esc(T('dzf.edit.t')),
      `<p class="hint">${esc(T('dzf.how'))}</p>${dzfTafel(`<div id="dzfQ"></div><p class="hint" id="dzfMsg" role="alert"></p><div class="dzfMehr"><button type="button" class="btn" id="dzfPlus">${icon('plus')} ${esc(T('dzf.more'))}</button><button type="button" class="btn" id="dzfEnde">${icon('plus')} ${esc(T('dzf.last'))}</button></div><button type="button" class="btn pri" id="dzfFertig"></button>`)}`,
      () => {
        x.q = dzfFragen(x);
        dzfMerk(x);
        neu();
      },
    ),
    hier = () => x.q.filter(f => f.at === E.at),
    // Zahlen und Zeichen an den Zügen, ohne das Feld anzufassen, in dem gerade geschrieben wird
    zahl = () => {
      const L = dzfFragen(x);
      $('dzfFertig').textContent = T('dzf.done', { n: L.length });
      $('dzfFertig').disabled = !L.length;
      $('dzfPlus').classList.toggle('hide', !hier().some(f => !dzfLeer(f)) || L.length >= DZF_MAX);
      $('dzfEnde').classList.toggle('hide', L.some(f => f.at === U.length) || E.at === U.length || L.length >= DZF_MAX);
      s.querySelectorAll('[data-dzfat]').forEach(b =>
        b.classList.toggle(
          'fr',
          L.some(f => f.at === +b.dataset.dzfat),
        ),
      );
    },
    merk = () => {
      $('dzfMsg').textContent = '';
      dzfMerk(x);
      zahl();
    },
    geh = (i, fokus) => {
      E.at = Math.max(0, Math.min(U.length, i));
      // Leere Fragen bleiben nicht stehen, an jedem Zug wartet dafür eine neue.
      x.q = x.q.filter(f => !dzfLeer(f));
      if (!hier().length && x.q.length < DZF_MAX) x.q.push(dzfNeueFrage(E.at));
      mal();
      if (fokus) s.querySelector(fokus)?.focus({ preventScroll: true });
    },
    mal = () => {
      dzfTafelMal(x, N, E.at);
      $('dzfQ').innerHTML = hier().map(karte).join('');
      binde();
      zahl();
    },
    karte = (f, i) => {
      const arten = ['pick', 'text', ...(E.at < U.length ? ['move'] : [])];
      return `<section class="dzfFrage" data-dzff="${i}"><div class="tdGroupH"><h3>${esc(E.at ? T('dzf.q.after', { m: N[E.at - 1] }) : T('dzf.q.start'))}</h3>${dzfLeer(f) && hier().length === 1 ? '' : `<button type="button" class="kr" data-dzfweg aria-label="${esc(T('dzf.del'))}">${icon('trash')}</button>`}</div>
${dzKnoepfe(
  'dzfk',
  arten.map(k => [k, dzfArtWort(k)]),
  f.k,
)}<div class="dzfKarte"><textarea data-dzft rows="2" maxlength="300" aria-label="${esc(T('dzf.q'))}" placeholder="${esc(T('dzf.q'))}">${esc(f.t)}</textarea>${
        f.k === 'pick'
          ? f.o
              .map(
                ([y, ok], j) =>
                  `<div class="dzfWahl"><button type="button" role="checkbox" aria-checked="${ok}" data-dzfok="${j}" aria-label="${esc(T('dzf.right', { n: j + 1 }))}"><i>${icon('check')}</i></button><input type="text" maxlength="120" data-dzfot="${j}" value="${esc(y)}" aria-label="${esc(T('dzf.a', { n: j + 1 }))}" placeholder="${esc(T('dzf.a', { n: j + 1 }))}"></div>`,
              )
              .join('') +
            `<p class="hint">${esc(T('dzf.tick'))}</p>${f.o.length < 6 ? `<button type="button" class="btn" data-dzfplus>${icon('plus')} ${esc(T('dzf.a.more'))}</button>` : ''}`
          : f.k === 'move'
            ? `<label>${esc(T('dzf.moves.ok'))}<input type="text" data-dzfz autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(f.z)}"></label><p class="hint">${esc(T('dzf.moves.x'))}</p>`
            : `<p class="hint">${esc(T('dzf.own'))}</p>`
      }</div></section>`;
    },
    binde = () =>
      s.querySelectorAll('[data-dzff]').forEach(el => {
        const i = +el.dataset.dzff,
          f = hier()[i],
          im = sel => el.querySelector(sel),
          alle = (sel, g) => el.querySelectorAll(sel).forEach(g),
          neu = fokus => {
            mal();
            merk();
            s.querySelector(`[data-dzff="${i}"] ${fokus}`)?.focus({ preventScroll: true });
          };
        im('[data-dzft]').oninput = e => {
          f.t = e.target.value;
          merk();
        };
        alle('[data-dzfk]', b => {
          b.onclick = () => {
            f.k = b.dataset.dzfk;
            // Der Zug aus der Partie ist der Vorschlag.
            if (f.k === 'move' && !f.z) f.z = N[E.at].replace(/^\d+[.…\s]+/, '');
            neu(`[data-dzfk=${f.k}]`);
          };
        });
        alle('[data-dzfok]', b => {
          b.onclick = () => {
            const o = f.o[+b.dataset.dzfok];
            o[1] = !o[1];
            b.setAttribute('aria-checked', String(o[1]));
            merk();
          };
        });
        alle('[data-dzfot]', b => {
          b.oninput = () => {
            f.o[+b.dataset.dzfot][0] = b.value;
            merk();
          };
        });
        if (im('[data-dzfz]'))
          im('[data-dzfz]').oninput = e => {
            f.z = e.target.value;
            merk();
          };
        if (im('[data-dzfplus]'))
          im('[data-dzfplus]').onclick = () => {
            f.o.push(['', false]);
            neu(`[data-dzfot="${f.o.length - 1}"]`);
          };
        if (im('[data-dzfweg]'))
          im('[data-dzfweg]').onclick = () => {
            x.q.splice(x.q.indexOf(f), 1);
            merk();
            geh(E.at, '[data-dzft]');
          };
      });
  dzfTafelAn(x, N, () => E.at, geh);
  $('dzfPlus').onclick = () => {
    x.q.push(dzfNeueFrage(E.at));
    mal();
    s.querySelector(`[data-dzff="${hier().length - 1}"] [data-dzft]`).focus();
  };
  $('dzfEnde').onclick = () => {
    x.q.push(dzfNeueFrage(U.length, 'text', T('dzf.last.q')));
    geh(U.length, '[data-dzft]');
    merk();
  };
  $('dzfFertig').onclick = () => {
    const f = dzfFragen(x).find(f => dzfFehlt(x, f));
    if (!f) return s.__close();
    geh(f.at);
    $('dzfMsg').textContent = T(dzfFehlt(x, f));
    s.querySelector(`[data-dzff="${hier().indexOf(f)}"] [data-dzft]`)?.focus();
  };
  geh(E.at);
}

/* ---------- Antworten lesen: je Frage, in der Reihenfolge der Gruppe ---------- */
function dzfLesen(g, t, k) {
  const f = t.quiz.q[k],
    fen = dzfFen(t.quiz, f.at),
    zug = u => sanNum(fen, [mvUci(new Chess(fen), u)?.san || u]),
    wort = a => (f.k === 'pick' ? a.map(i => f.o[i][0]).join(' · ') : f.k === 'move' ? zug(a) : a),
    richtig =
      f.k === 'pick'
        ? wort(f.o.flatMap(([, ok], i) => (ok ? [i] : [])))
        : f.k === 'move'
          ? f.m.map(zug).join(' · ')
          : '',
    da = g.members.filter(m => t.to.includes(m.uid));
  return `<div class="tdGroupH"><h3>${esc(T('dzf.answers'))}</h3><small>${esc(T('dz.ready', { n: t.done.length, m: t.to.length }))}</small></div>
${
  t.quiz.q.length > 1
    ? dzKnoepfe(
        'dzfnr',
        t.quiz.q.map((_, i) => [i, T('dzf.nr', { n: i + 1 })]),
        k,
      )
    : ''
}<h3 class="gl-h">${esc(f.t)}</h3><div class="dzfStelle">${tdArt({ fen, last: t.quiz.moves.split(' ')[f.at - 1]?.slice(0, 4) })}<p class="hint">${esc(f.at ? T('dzf.after', { m: dzfNamen(t.quiz)[f.at - 1] }) : T('tour.start'))}${richtig ? `<br>${esc(T('dzf.best', { m: richtig }))}` : ''}</p></div>
<ul class="dzListe dzfSagen">${da
    .map(m => {
      const a = t.answers[t.to.indexOf(m.uid)]?.[k],
        ok = a == null ? null : dzfStimmt(f, a);
      return `<li><span class="cprav">${ncBild(m.uid, m.name, 64)}</span><span><b>${esc(m.name)}</b>${a == null ? '' : `<span class="dzfAntwort">${esc(wort(a))}</span>`}</span>${
        a == null
          ? `<small class="dzIst" data-stand="open">${esc(T('dz.is.open'))}</small>`
          : ok == null
            ? ''
            : `<small class="dzIst" data-stand="${ok ? 'done' : 'begun'}">${icon(ok ? 'check' : 'x')}<span class="vh">${esc(T(ok ? 'own.ok' : 'dzf.wrong'))}</span></small>`
      }</li>`;
    })
    .join('')}</ul>`;
}
