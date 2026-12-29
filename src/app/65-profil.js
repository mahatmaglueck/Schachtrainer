/* ================= Ein Profil für alle =================
   Du, Reisefiguren, nachgebaute Spieler, eigene Gegner, Großmeister, Trainer und Nextcloud-Spieler haben denselben Aufbau:
   Kopf mit einer Hauptaktion, darunter drei Reihen mit Karten wie auf „Heute“: Überblick, Partien, Üben.
   „Alle Partien“ öffnet die vollständige Liste (PRT[key]==='games'), „Überblick“ führt zurück.
   Dein Profil ist der Bereich „Profil“, alle anderen öffnen als Seite (#cpw, 33b-seite.js). Was keine Daten hat, entfällt. */
const PR_GAMES = new Map(),
  PR_MAX = 25;
let prKey = null,
  prSeq = 0;
const PRT = {};
const prBot = c => (c.bot ? SP.bots.find(b => b.id === c.bot)?.profile || null : null);
const prNum = (x, n = 0) =>
  Number(x).toLocaleString(LANG || 'de', { maximumFractionDigits: n, minimumFractionDigits: n });
const prPct = x => prNum(x * 100, x < 0.1 ? 1 : 0) + ' %';
function prRow(label, value, share) {
  return `<div class="prRow"><span>${esc(label)}</span><b>${esc(value)}</b>${Number.isFinite(share) ? `<span class="bar" aria-hidden="true"><i data-ui="width" style="--ui-width:${Math.max(0, Math.min(100, Math.round(share)))}%"></i></span>` : ''}</div>`;
}
function prSec(id, title, body) {
  return body
    ? `<section class="prSec" data-pr="${id}" aria-labelledby="pr-${id}"><h3 class="gl-h" id="pr-${id}" tabindex="-1">${esc(title)}</h3>${body}</section>`
    : '';
}
const prList = rows => (rows.length ? `<ul class="prList">${rows.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

/* Deine gespeicherten Partien gegen eine Figur, neueste zuerst */
function prVersus(c) {
  const name = c.n.toLowerCase();
  return (TV.data?.games || []).filter(
    g =>
      g.my_color &&
      String((g.my_color === 'w' ? g.black : g.white) || '')
        .split(' (≈')[0]
        .replace(/-Bot$/, '')
        .toLowerCase() === name,
  );
}
function prOpenings(games, color) {
  const n = {};
  for (const g of games)
    if (g.opening && (!color || g.my_color === color)) {
      const k = g.opening.split(':')[0].trim();
      n[k] = (n[k] || 0) + 1;
    }
  return Object.entries(n)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
}
function prMotifs(games) {
  const m = { hang: 0, mated: 0, mate: 0 };
  for (const g of games) for (const k in m) m[k] += g.summary?.mot?.[k] || 0;
  return m;
}
const prScore = g =>
  g.result === '1/2-1/2'
    ? '½'
    : !g.result || g.result === '*'
      ? '–'
      : g.result === (g.my_color === 'w' ? '1-0' : '0-1')
        ? '1'
        : '0';

/* ---------- Kopf: Bild, Name, Elo, eine Hauptaktion, ein Symbol daneben ---------- */
function prHead(D) {
  const src = D.source,
    tag = src?.url ? 'a' : src?.act ? 'button' : 'span',
    attr = src?.url
      ? ` href="${esc(src.url)}" target="_blank" rel="noopener noreferrer"`
      : src?.act
        ? ` type="button" data-prsrc="${src.act}"`
        : '';
  // Fragt der Gegner nach einer Revanche, kommt erst die Antwort, dann der Start.
  const frage = D.c && SPV.ask === D.c.id && rvDue().includes(D.c.id),
    main = !frage && (D.acts.find(a => a[2]) || D.acts[0]),
    start = main && D.acts.some(a => a[0] === 'play') && spOk(D.c),
    fern = main?.[0] === 'match',
    rest = D.acts.filter(a => a !== main && !(frage && a[0] === 'play')),
    // Wie am Brett: oben Knöpfe mit Wort und runden Ecken, darunter alles andere als runde Kreise in einer Reihe (René, 27.12.2026).
    zeile =
      (frage
        ? rvYes()
        : main
          ? `<button type="button" class="btn pri" data-pract="${main[0]}">${esc(main[1])}</button>`
          : '') +
      rest
        .filter(a => a[0] !== 'look')
        .map(a => `<button type="button" class="btn" data-pract="${a[0]}">${esc(a[1])}</button>`)
        .join(''),
    kreise =
      (start ? prWahl(D.c) : fern ? prFarbe() : '') +
      (main?.[0] === 'play' ? bgKnopf() : '') +
      rest
        .filter(a => a[0] === 'look')
        .map(
          a =>
            `<button type="button" class="btn kr" data-pract="look" aria-label="${esc(a[1])}" title="${esc(a[1])}">${icon('search')}</button>`,
        )
        .join('') +
      (prCanFav(D) ? mkStar(D.key, D.n) : '');
  return `<header class="prHead${D.scene ? ' prScene' : ''} cp-${D.kind}"${D.scene ? ` style="--td-scene:url('${esc(hjPic(D.scene))}')"` : ''}><span class="prPic"${D.pic}>${D.face || ''}${hmStrip(D.hm)}</span>
 <div class="prWho"><h2 class="cpname" id="prName" tabindex="-1">${esc(D.n)}</h2>${D.sub ? `<small>${esc(D.sub)}</small>` : ''}
 ${D.elo || !['coach', 'wc'].includes(D.kind) ? `<span class="prElo"><b>${D.elo ? prNum(D.elo).replace(/\D/g, '') : '–'}</b> Elo</span>` : ''}
 ${D.eloMix ? `<small class="prMix">${esc(D.eloMix)}</small>` : ''}
 ${src ? `<${tag} class="prSource"${attr}>${icon(src.act ? 'search' : src.url ? 'link' : 'user')} <span>${esc(T('pr.source', { n: src.n }))}</span></${tag}>` : ''}
 ${D.real ? `<small class="prReal">${esc(T('pr.real'))}</small>` : ''}
 ${D.lock ? `<small class="cplock">${icon('lock')} ${esc(D.lock)}</small>` : ''}</div>${D.kind === 'me' ? `<div class="prEcke">${dzKnopf()}${coKnopf()}</div>` : ''}</header>
 ${frage ? `<div id="prQ"><q class="cpq">${esc(T('rv.say'))}</q></div>` : D.kind === 'me' ? `<div id="prQ"><button type="button" class="cpq${D.q ? '' : ' none'}" id="prMotto" aria-label="${esc(stT(['Spruch ändern', 'Edit motto']) + (D.q ? ': ' + D.q : ''))}">${D.q ? `<q>${esc(D.q)}</q>` : esc(T('pr.motto'))}</button></div>` : D.q ? `<div id="prQ"><q class="cpq">${esc(D.q)}</q></div>` : ''}
 ${zeile || kreise ? `<nav class="prActs" aria-label="${esc(D.n)}">${zeile}${kreise ? `<div class="prKreise">${kreise}</div>` : ''}</nav>` : ''}${frage ? `<p class="rvElo">${esc(rvElo(D.c.id))}</p>` : ''}${start ? prStand(D.c) : fern ? `<p class="hint" id="prStand" role="status">${esc(prFern())}</p>` : ''}`;
}
// Mit welcher Farbe und Bedenkzeit „Spielen“ gleich beginnt: zwei Kreise, jeder Tipp schaltet weiter, darunter der Stand in einer Zeile (René, 27.12.2026).
const prSettings = () => SPV.w || { col: ls.get('ot-ngcol', 'w'), tc: CK.tc },
  prNach = (L, x) => L[(L.indexOf(x) + 1) % L.length];
const prKreis = (id, attr, name, bild) =>
    `<button type="button" class="btn kr" id="${id}" ${attr} aria-label="${esc(name)}" title="${esc(name)}">${bild}</button>`,
  prFarbe = () => {
    const { col } = prSettings();
    return prKreis(
      'prFarbe',
      `data-spcol="${prNach(['w', 'b', 'r'], col)}"`,
      stT(['Deine Farbe', 'Your colour']) + ': ' + spColTx(col),
      `<span class="krFarbe ${col}" aria-hidden="true"></span>`,
    );
  },
  // Gegen Menschen auf Nextcloud gibt es keine Uhr.
  prFern = () => spColTx(prSettings().col) + ' · ' + T('ng.corr');
function prWahl(c) {
  const uhr = spUhr(c.id, prSettings().tc) || 'off',
    ohne = uhr === 'off';
  return (
    prFarbe() +
    // In der Reise steht die Bedenkzeit fest.
    prKreis(
      'prUhr',
      spStep(c.id) ? 'disabled' : `data-sptc="${prNach(['off', '5+3', '10+5', '15+10'], uhr)}"`,
      stT(['Bedenkzeit', 'Time control']) + ': ' + (ohne ? spTcTx(uhr) : spTcHint(uhr)),
      ohne ? icon('clock') : `<span class="krZeit">${esc(uhr)}</span>`,
    )
  );
}
function prStand(c) {
  const s = prSettings(),
    reise = spStep(c.id);
  return `<p class="hint" id="prStand" role="status"${reise ? ` data-spstep="${esc(reise.k)}"` : ''}>${esc([reise && T('tab.hero'), spColTx(s.col), spTcTx(spUhr(c.id, s.tc))].filter(Boolean).join(' · '))}</p>${spRival(c)}`;
}
function prStandBind(w, D) {
  const on = (sel, f) => w.querySelectorAll(sel).forEach(b => (b.onclick = () => f(b)));
  on('[data-spcol]', b => {
    SPV.w = { ...prSettings(), col: b.dataset.spcol };
    prPaint(D.key);
  });
  on('[data-sptc]', b => {
    SPV.w = { ...prSettings(), tc: b.dataset.sptc };
    prPaint(D.key);
  });
  on('[data-rvgo]', () => rvAsk(D.c.id));
  on('[data-rvoff]', b => rvNormal(b.dataset.rvoff));
  on('[data-rvyes]', () => {
    rvAnswer(D.c.id, true);
    rvReady(D.c.id);
  });
}
const prCanFav = D =>
  D.kind !== 'wc' && (D.kind === 'gm' || D.key.startsWith('pp:') || (!!D.c && !D.c.plat && !D.lock));
// Spieler von einer Plattform mit öffentlichen Partien, nachgebaut oder nicht
const prPublic = c => !!c && (!!c.bot || !!c.plat) && ['lichess', 'chesscom'].includes(c.site);

/* ---------- Drei Reihen ---------- */
// Eine Eröffnung zeigt ihre Stellung, wenn der Katalog sie kennt. Partien aus dem Netz nennen sie englisch.
const PR_NAMES = {
  italian: 'italienisch',
  giuoco: 'italienisch',
  ruy: 'spanisch',
  sicilian: 'sizilianisch',
  french: 'französisch',
  scotch: 'schottisch',
  vienna: 'wiener',
  english: 'englisch',
  scandinavian: 'skandinavisch',
  dutch: 'holländisch',
  slav: 'slawisch',
  queen: 'damengambit',
  london: 'london',
  caro: 'caro',
};
function prLineArt(name) {
  const word = String(name || '')
      .split(/[ '’(:,·–-]/)[0]
      .toLowerCase(),
    key = PR_NAMES[word] || word;
  if (key.length > 3)
    for (const d of DATA)
      for (const l of d.lines)
        if (l.name.toLowerCase().includes(key)) {
          const n = Math.min(6, l.uci.length);
          return { fen: l.fen[n], last: l.uci[n - 1] };
        }
  return { ic: 'sunrise' };
}
/* [Kennung, Titel, Inhalt, Vorschauzeile, Bild, Knoten aus dem Bestand] */
const prCardList = list =>
  list
    .filter(x => x[2] || x[5])
    .map(([id, t, body, r, art, nodes, go]) => ({
      id,
      t,
      body,
      r: r || '',
      k: { [T('profile.stats')]: T('kz.stats'), [T('pr.acc')]: T('kz.acc') }[r],
      art,
      nodes,
      go,
    }));
// Dein Profil und die Seite einer anderen Person können übereinander liegen, deshalb eigene Kennungen.
function prRows(root, B) {
  const cards = B.cards.map(x => ({ ...x, attr: 'data-prcard="' + x.id + '"' }));
  return `<div class="tdcolumns prRows">${[
    ['Over', 'pr.tab.over', cards],
    ['Games', 'pr.games', B.list || []],
    ['Train', 'pr.tab.train', B.tasks || []],
  ]
    .map(([id, t, items]) => tdGroup(root + id, T(t), items, true))
    .concat((B.rows || []).map(r => tdGroup(root + r.id, r.t, r.items, true, r.note)))
    .join('')}</div>`;
}
// Analyse einer Partie aus einem Profil. „Zurück“ öffnet dasselbe Profil an derselben Karte.
const prPos = el => {
  const pos = {};
  tdShelfSave(el, pos);
  return pos;
};
function prGameOpen(id, root, open, y = window.scrollY, pos = prPos($(root))) {
  pvAnalyse(id);
  pvBackTo(() => {
    open();
    // Erst die Breite des Analysebretts zurücknehmen, sonst passt der Wischstand nicht mehr.
    blLayout();
    for (const k in pos) {
      const s = $(k)?.querySelector('.tdShelf');
      if (s) s.scrollLeft = pos[k];
    }
    window.scrollTo(0, y);
    $(root)?.querySelector(`[data-prgame="${id}"]`)?.focus({ preventScroll: true });
  });
}
const PR_SHELF = {},
  prShelf = key => (PR_SHELF[key] ||= {});
const PR_FEW = 8;
const prAll = n => ({
  id: 'all',
  attr: 'data-prtab="games"',
  art: { ic: 'archive', n: n || '' },
  t: T('pr.all'),
  r: T('pr.all.s'),
});
// Die Karte zeigt die Eröffnung der Partie, aus der Sicht des Spielers.
function prGameCard(id, attr, opp, score, at, opening, side) {
  const art = prLineArt(opening);
  return {
    id,
    attr,
    art: art.fen ? { ...art, flip: side === 'b' } : { ic: 'swords' },
    t: opp,
    r: [{ '1': T('mt.won'), '½': T('mt.draw'), '0': T('mt.lost') }[score] || '', spWhen(at)]
      .filter(Boolean)
      .join(' · '),
    k: { '1': T('mt.won'), '½': T('mt.draw'), '0': T('mt.lost') }[score] || '',
  };
}
const prOwnCard = g =>
  prGameCard(
    'game-' + g.id,
    `data-prgame="${g.id}"`,
    String((g.my_color === 'w' ? g.black : g.white) || '?').split(' (≈')[0],
    prScore(g),
    g.played_at,
    g.opening,
    g.my_color,
  );
function prGameCards(D, mine) {
  const X = prPublic(D.c) && PR_GAMES.get(D.key),
    theirs = X?.games || [],
    own = mine.slice(0, PR_FEW).map(prOwnCard);
  const out = [
    ...own,
    ...theirs
      .slice(0, PR_FEW - own.length)
      .map((g, i) => prGameCard('play-' + i, `data-prplay="${i}"`, g.opp, g.score, g.at, g.d.opening, g.side)),
  ];
  if (mine.length + theirs.length) out.push(prAll(mine.length + theirs.length));
  return out;
}
/* Karte auf ganzer Seite. Bestehende Bausteine (nodes) ziehen für die Dauer der Seite um. */
function prCardOpen(D, x, from) {
  // Die Kachel „Du spielst wie …“ ist ein Link.
  if (x.go) return x.go();
  const back = [],
    w = hjPage(
      'prCard',
      esc(x.t),
      `<div class="tdZoomIn">${tdArt({ ...x.art, zoom: 0 })}<div class="tdZoomTx">${x.r ? `<p class="tdZoomR">${esc(x.art.n != null && x.art.n !== '' && !x.r.includes(x.art.n) ? x.r + ' · ' + x.art.n : x.r)}</p>` : ''}<div class="tdZoomBody" data-pr="${x.id}">${x.body || ''}</div></div></div>`,
      () => back.forEach(([n, ph]) => ph.replaceWith(n)),
      D.n,
      from,
    );
  const box = w.querySelector('.tdZoomBody');
  for (const n of x.nodes?.() || [])
    if (n) {
      const ph = document.createComment('prCard');
      n.replaceWith(ph);
      back.push([n, ph]);
      for (const d of [n, ...n.querySelectorAll('#tvHistory')]) if (d.tagName === 'DETAILS') d.open = true;
      box.append(n);
    }
  if (back.length) w.querySelector('.tdZoomIn').classList.add('prWide');
  const a = from?.getBoundingClientRect(),
    z = w.querySelector('.tdZoomIn');
  if (a?.width && !REDUCED && fxLevel() !== 'aus' && z.animate) {
    const b = z.getBoundingClientRect();
    z.animate(
      [
        {
          transformOrigin: '0 0',
          transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`,
          opacity: 0.35,
        },
        { transformOrigin: '0 0', transform: 'none', opacity: 1 },
      ],
      { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }
}
const prBack = () => pgBack('data-prtab="over"', T('pr.tab.over'));
const prFind = (list, tags = '') =>
  list.length || tags
    ? `<section class="prFind" data-pr="find" aria-label="${esc(T('pr.find'))}">${list.map(x => `<p>${esc(x)}</p>`).join('')}${tags}</section>`
    : '';
const prTasks = list =>
  list.map(([k, ic, t, s]) => ({
    id: 'train-' + k,
    attr: 'data-prtrain="' + k + '"',
    art: typeof ic === 'string' ? { ic } : ic,
    t,
    r: s,
  }));

/* ---------- Daten je Art ---------- */
const PR_GM = new Map();
function prGm(key) {
  const id = +key.slice(3),
    X = PR_GM.get(id) || {},
    p = X.d?.player || GM_SEEN.get(id);
  if (!p) return null;
  const games = X.d ? X.d.record.reduce((a, b) => a + b) : p.games,
    acc = pfAccount(p.name);
  return {
    key,
    id,
    kind: 'gm',
    n: gmName(p.name),
    sub: [T('gm.title1'), gmLand(p.fed), p.inactive ? T('gm.inactive') : ''].filter(Boolean).join(' · '),
    elo: p.elo,
    p,
    x: X,
    games,
    acc,
    tags: [],
    pic: '',
    face: icon('user'),
    source: { n: 'FIDE', url: 'https://ratings.fide.com/profile/' + id },
    acts: games ? [['analyse', T('pr.replay'), true]] : [],
    real: !!acc,
  };
}
function prGmBody(D) {
  const { p, x } = D,
    d = x.d,
    r = d?.record || [0, 0, 0],
    n = r[0] + r[1] + r[2],
    open = k => (d?.open?.[k] || []).map(([o, c]) => o + ' · ' + c).join(', '),
    per = k => prNum((d[k] / d.moves) * 100, 1);
  const ends = Object.entries(d?.ends || {}),
    top = d?.open?.w?.[0]?.[0] || d?.open?.b?.[0]?.[0],
    build = D.acc && !pfBot({ site: 'chesscom', name: D.acc });
  return {
    over: x.err
      ? `<p class="hint" role="alert">${esc(T('find.err'))}</p>`
      : !d
        ? `<p class="hint" role="status">${esc(T('find.busy'))}</p>`
        : D.games
          ? ''
          : `<p class="hint">${esc(T('gm.nogames'))}</p>`,
    cards: prCardList([
      [
        'strength',
        T('pr.strength'),
        (p.rapid ? prRow(T('gm.rapid'), String(p.rapid)) : '') +
          (p.blitz ? prRow('Blitz', String(p.blitz)) : '') +
          (n ? prRow(T('gm.record'), r.join(' · '), ((r[0] + r[1] / 2) / n) * 100) : '') +
          (p.born ? prRow(T('gm.born'), String(p.born)) : ''),
        n ? T('gm.record') : p.rapid ? T('gm.rapid') : '',
        { ic: 'medal', n: n ? Math.round(((r[0] + r[1] / 2) / n) * 100) + ' %' : p.rapid },
      ],
      [
        'open',
        T('sub.openings'),
        (open('w') ? prRow(T('pick.white'), open('w')) : '') + (open('b') ? prRow(T('pick.black'), open('b')) : ''),
        top,
        prLineArt(top),
      ],
      [
        'tac',
        T('pr.tactics'),
        d?.moves
          ? prRow(T('pr.blunders'), per('blunders')) +
            prRow(T('pr.errors'), per('mistakes')) +
            `<p class="hint">${esc(T('gm.sample', { n: d.rated }))}</p>`
          : '',
        T('pr.blunders'),
        { ic: 'puzzle', n: d?.moves ? per('blunders') : '' },
      ],
      [
        'end',
        T('sub.endgames'),
        ends.map(([k, c]) => prRow(T('pr.end.' + k), gmCount(c))).join(''),
        ends[0] ? T('pr.end.' + ends[0][0]) : '',
        { ic: 'king', n: ends[0]?.[1] },
      ],
    ]),
    games: D.games ? `<div id="gmList" data-id="${D.id}"></div>` : '',
    list: D.games ? [prAll(D.games)] : [],
    tasks:
      D.games || build
        ? prTasks([
            ...(D.games ? [['guess', 'swords', T('pr.guess'), T('pr.guess.s')]] : []),
            ...(build ? [['build', 'user', T('find.build'), T('pr.build.s', { n: D.n })]] : []),
          ])
        : [],
  };
}
async function prGmLoad(id) {
  if (PR_GM.get(id)?.d) return;
  PR_GM.set(id, {});
  try {
    PR_GM.set(id, { d: await api('/api/gm/' + id + '/profile') });
  } catch (e) {
    PR_GM.set(id, { err: true });
  }
  prPaint('gm:' + id);
}
/* Echte Gegner aus der Reihe „Gegner“ (spPeople): Schlüssel pp:<Quelle>:<Name>. Ein nachgebauter Spieler hat schon seine eigene Karte. */
function prPerson(key) {
  const p = spPeople().find(x => 'pp:' + x.k === key);
  if (!p) return null;
  const plat = p.src === 'lichess' || p.src === 'chesscom',
    name = encodeURIComponent(p.name),
    X = PR_GAMES.get(key);
  const url =
    p.src === 'lichess'
      ? 'https://lichess.org/@/' + name
      : p.src === 'chesscom'
        ? 'https://www.chess.com/member/' + name
        : '';
  // Gegen echte Menschen: Lichess live hier, Nextcloud als Fernschach, Chess.com nur auf der eigenen Seite.
  const play =
    p.src === 'lichess' && window.__NC
      ? 'live'
      : p.src === 'nc' && p.id && mtOK()
        ? 'match'
        : p.src === 'chesscom'
          ? 'site'
          : '';
  return {
    key,
    kind: 'plat',
    n: p.name,
    sub: X?.games?.length ? T('pr.lastn', { n: X.games.length }) : '',
    elo: X?.games?.[0]?.elo || 0,
    pic: '',
    tags: [],
    p,
    url,
    hm: p.src === 'nc' ? (hmOf(p.id) ?? null) : undefined,
    face: p.src === 'nc' && p.id ? ncBild(p.id, p.name, 256) : icon('user'),
    source: { n: SP_SRC[p.src], url: url || undefined },
    c: { id: key, n: p.name, site: p.src, plat: plat },
    ready: false,
    acts: [...(play ? [[play, T('pr.play'), true]] : []), ['look', T('pr.look')]],
  };
}
function prOther(key) {
  if (key.startsWith('gm:')) return prGm(key);
  if (key.startsWith('pp:')) return prPerson(key);
  if (key.startsWith('wc:')) return chpData(key);
  const D = cpData(key);
  if (!D || D.kind === 'me') return null;
  const base = {
    key,
    kind: D.kind,
    n: D.n,
    sub: D.sub,
    q: D.q,
    desc: D.desc,
    elo: D.elo,
    lock: D.lock,
    tags: D.tags || [],
    pic: hjAv(key),
    face: '',
    acts: [],
  };
  if (D.kind === 'nc') {
    const row = HJ.board.list[+key.slice(3)];
    return {
      ...base,
      pic: '',
      face: row.uid ? ncBild(row.uid, row.name, 256) : esc(String(row.name).slice(0, 1)),
      source: { n: 'Nextcloud' },
      hm: row.human ?? null,
      like: row.like,
      scene: chpScene(row.like?.id),
      tot: D.tot,
      eh: D.eh,
      best: D.best,
      priv: D.priv,
      tags: [
        ...hmMedal(row.human),
        ...base.tags,
        ...(D.ach || []).map(a => ['ok', a.t + (a.lv > 1 ? ' ×' + a.lv : '')]),
      ],
    };
  }
  if (D.kind === 'coach')
    return {
      ...base,
      face: HJ_PORT.includes(key) ? '' : esc(D.n.slice(0, 1)),
      elo: 0,
      source: { n: T('pr.story') },
      acts: D.acts.map(([k, t]) => [k, t, true]),
    };
  const c = allOpp().find(x => x.id === key) || CHARS.find(x => x.id === key);
  const source = c.bot
    ? { n: spSite(c.site), act: c.site === 'wm' ? '' : 'find' }
    : c.custom
      ? { n: T('pr.custom'), act: 'edit' }
      : { n: T('pr.story') };
  // Eröffnungen stehen im eigenen Abschnitt, nicht noch einmal als Merkmal.
  const openings = [...(c.ow || []), ...(c.ob || []), ...(c.fav || [])];
  return {
    ...base,
    q: (!D.lock && !rvLive(c.id) && spInvitation(c)) || D.q,
    tags: base.tags.filter(([, t]) => !openings.some(o => t === o || t.endsWith(': ' + o))),
    c,
    face: HJ_PORT.includes(key === 'schatten' ? 'held' : key) ? '' : c.bot ? icon('user') : esc(c.e || '♟'),
    source,
    acts: D.lock ? [] : [...(D.acts.length ? [['play', T('pr.play'), true]] : []), ['look', T('pr.look')]],
    ready: !!D.acts.length,
    real: !!c.bot && pfIsGm(c),
    hm: hmBot(c)?.now ?? null,
  };
}
/* Was die geladenen Partien über den Spieler sagen. Fehler nur aus Partien, die Lichess schon analysiert hat. */
const prChance = e =>
  typeof e === 'string' ? (e.startsWith('#-') ? 0 : 100) : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * e)) - 1);
function prStats(games) {
  if (!games?.length) return null;
  const S = {
    n: games.length,
    w: 0,
    d: 0,
    l: 0,
    side: { w: [0, 0], b: [0, 0] },
    open: { w: {}, b: {} },
    an: 0,
    moves: 0,
    mist: 0,
    blun: 0,
  };
  for (const g of games) {
    const p = g.score === '1' ? 1 : g.score === '½' ? 0.5 : 0,
      k = (g.d.opening || '').split(':')[0].trim();
    S[p === 1 ? 'w' : p ? 'd' : 'l']++;
    S.side[g.side][0] += p;
    S.side[g.side][1]++;
    if (k) S.open[g.side][k] = (S.open[g.side][k] || 0) + 1;
    if (!g.d.eval?.length) continue;
    S.an++;
    for (let i = g.side === 'w' ? 0 : 1; i < g.d.eval.length; i += 2) {
      const a = i ? prChance(g.d.eval[i - 1]) : 52,
        b = prChance(g.d.eval[i]),
        drop = g.side === 'w' ? a - b : b - a;
      if (!Number.isFinite(drop)) continue;
      S.moves++;
      if (drop >= 30) S.blun++;
      else if (drop >= 20) S.mist++;
    }
  }
  S.top = c =>
    Object.entries(S.open[c])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([k, n]) => k + ' · ' + n)
      .join(', ');
  S.pct = c => (S.side[c][1] ? Math.round((S.side[c][0] / S.side[c][1]) * 100) : null);
  return S;
}
function prOtherBody(D) {
  if (D.kind === 'gm') return prGmBody(D);
  if (D.kind === 'wc') return chpBody(D);
  const c = D.c;
  if (!c) {
    const t = D.tot,
      rows =
        t && t[0] + t[1] + t[2] ? prRow(T('pr.record'), t[0] + ' : ' + t[2], (t[0] / (t[0] + t[1] + t[2])) * 100) : '';
    const seen = D.eh?.length > 2 ? cpSpark(D.eh, D.best) : '';
    return {
      over:
        (D.priv
          ? `<p class="hint">${esc(stT(['Mehr zeigt dieser Spieler nicht – er hat seine Charakterseite nicht freigegeben.', 'This player doesn’t show more – they haven’t shared their character page.']))}</p>`
          : '') + prFind(D.desc ? [D.desc] : [], prTags(D.tags)),
      cards: prCardList([
        [
          'strength',
          T('pr.strength'),
          rows + seen,
          rows ? T('pr.record') : '',
          { ic: 'medal', n: rows ? t[0] + ' : ' + t[2] : '' },
        ],
        ...chpCard(D.like),
      ]),
      games: '',
    };
  }
  const P = prBot(c),
    A = P?.analysis || {},
    big = A.analysed >= 20 && A.moves >= 400,
    games = prVersus(c),
    hm = hmBot(c),
    mot = prMotifs(games),
    mine = (HJ.s.opp || {})[c.id] || {};
  // Botpartien stehen in der Bilanz der Reise und oft auch auf dem Server. Die vollständigere Zählung gilt, andere Quellen kommen hinzu.
  const count = trainer =>
      ['1', '½', '0'].map(s => games.filter(g => (g.source === 'trainer') === trainer && prScore(g) === s).length),
    sum = a => a[0] + a[1] + a[2];
  const saved = count(true),
    journey = [mine.w || 0, mine.d || 0, mine.l || 0],
    other = count(false);
  const [w, d, l] = (sum(journey) >= sum(saved) ? journey : saved).map((n, i) => n + other[i]);
  const n = w + d + l,
    acc = games.map(g => g.summary?.acc).filter(Number.isFinite),
    labels = T('lp.metrics').split(' · ');
  const at = k =>
    labels[
      [
        'captures',
        'checks',
        'early_queen',
        'castle_long',
        'castle_ply',
        'eroeffnung',
        'mittelspiel',
        'endspiel',
      ].indexOf(k)
    ];
  const traits = (P?.traits || []).filter(t => at(t.key));
  const find = [
    ...traits.map(t =>
      t.key === 'castle_ply'
        ? T(t.z > 0 ? 'pr.castle.late' : 'pr.castle.soon')
        : T(t.z > 0 ? 'pr.more' : 'pr.less', { x: at(t.key) }),
    ),
    ...['hang', 'mated', 'mate'].filter(k => mot[k]).map(k => T('pr.mot.' + k, { n: c.n, k: mot[k] })),
  ];
  const names = x =>
    (x || [])
      .slice(0, 3)
      .map(o => (Array.isArray(o) ? o[0] : o))
      .join(', ');
  const white = names(P ? P.fav_w : c.ow),
    black = names(P ? P.fav_b : c.ob),
    vs = prOpenings(games);
  const phase = k => (big && A.phases?.[k]?.n >= 200 ? A.phases[k] : null),
    end = phase('endspiel');
  const loaded = PR_GAMES.get(D.key),
    kinds = prEndKinds(loaded?.games || []),
    S = prStats(loaded?.games),
    per = k => prNum((S[k] / S.moves) * 100, 1);
  const Sw = S && !white ? S.top('w') : '',
    Sb = S && !black ? S.top('b') : '',
    colors = S && S.pct('w') != null && S.pct('b') != null ? [T('pr.colors', { a: S.pct('w'), b: S.pct('b') })] : [];
  const tac = traits.filter(t => !['castle_ply', 'eroeffnung', 'mittelspiel', 'endspiel'].includes(t.key));
  return {
    over:
      prFind(
        [...(D.desc && !P ? [D.desc] : []), ...colors, ...find],
        prTags([...hmMedal(hm?.now), ...(P ? [] : D.tags)]),
      ) +
      (prPublic(c) && !loaded?.games
        ? `<div class="prGet"><button type="button" class="btn" data-prload${loaded?.busy ? ' disabled' : ''}>${icon('download')} <span>${esc(T(loaded?.busy ? 'pr.loading' : 'pr.get'))}</span></button><p class="hint" role="${loaded?.err ? 'alert' : 'status'}">${esc(loaded?.err ? T(loaded.err) : T('pr.get.s', { s: SP_SRC[c.site] }))}</p></div>`
        : ''),
    cards: prCardList([
      [
        'strength',
        T('pr.strength'),
        spRec(c) +
          (S ? prRow(T('pr.lastn', { n: S.n }), [S.w, S.d, S.l].join(' · '), ((S.w + S.d / 2) / S.n) * 100) : '') +
          (n ? prRow(T('pr.record'), w + ' : ' + l, ((w + d / 2) / n) * 100) : '') +
          (acc.length
            ? prRow(
                T('pr.acc'),
                Math.round(acc.reduce((a, b) => a + b) / acc.length) + ' %',
                acc.reduce((a, b) => a + b) / acc.length,
              )
            : '') +
          (big
            ? prRow(T('pr.blunders'), prNum(A.rates.blun * 100, 1)) +
              prRow(T('pr.errors'), prNum(A.rates.mist * 100, 1))
            : '') +
          (P ? `<p class="hint">${esc(T('lp.sample', { g: A.analysed || 0, n: A.moves || 0 }))}</p>` : ''),
        S ? T('pr.lastn', { n: S.n }) : n ? T('pr.record') : big ? T('pr.blunders') : '',
        {
          ic: 'medal',
          n: S
            ? Math.round(((S.w + S.d / 2) / S.n) * 100) + ' %'
            : n
              ? w + ' : ' + l
              : big
                ? prNum(A.rates.blun * 100, 1)
                : '',
        },
      ],
      [
        'open',
        T('sub.openings'),
        (white || Sw ? prRow(T('pick.white'), white || Sw) : '') +
          (black || Sb ? prRow(T('pick.black'), black || Sb) : '') +
          (vs.length ? prRow(T('pr.against'), vs.map(([k, x]) => k + ' · ' + x).join(', ')) : ''),
        (white || black || Sw || Sb || vs[0]?.[0] || '').split(', ')[0].split(' · ')[0],
        prLineArt(white || black || Sw || Sb || vs[0]?.[0]),
      ],
      [
        'tac',
        T('pr.tactics'),
        (S?.moves
          ? prRow(T('pr.blunders'), per('blun')) +
            prRow(T('pr.errors'), per('mist')) +
            `<p class="hint">${esc(T('pr.analysed', { n: S.an }))}</p>`
          : '') +
          tac.map(t => prRow(at(t.key), T('pr.usual', { a: prPct(t.value), b: prPct(t.mean) }))).join('') +
          [
            ['eroeffnung', 'tv.net.open'],
            ['mittelspiel', 'tv.net.mid'],
          ]
            .filter(([k]) => phase(k))
            .map(([k, t]) => prRow(T(t) + ' · ' + T('pr.blunders'), prNum(phase(k).blun * 100, 1)))
            .join(''),
        tac[0] ? at(tac[0].key) : phase('mittelspiel') || S?.moves ? T('pr.blunders') : '',
        {
          ic: 'puzzle',
          n:
            !tac[0] && !phase('mittelspiel') && S?.moves
              ? per('blun')
              : tac[0]
                ? prPct(tac[0].value)
                : phase('mittelspiel')
                  ? prNum(phase('mittelspiel').blun * 100, 1)
                  : '',
        },
      ],
      [
        'end',
        T('sub.endgames'),
        (end ? prRow(T('pr.blunders'), prNum(end.blun * 100, 1)) : '') +
          kinds.map(([k, x]) => prRow(T('pr.end.' + k), gmCount(x))).join(''),
        kinds[0] ? T('pr.end.' + kinds[0][0]) : end ? T('pr.blunders') : '',
        { ic: 'king', n: kinds[0] ? kinds[0][1] : end ? prNum(end.blun * 100, 1) : '' },
      ],
      ...hmCard(hm, c.n),
    ]),
    games: prGamesHTML(D, games),
    list: prGameCards(D, games),
    manage: mkOwn(c) ? prSec('manage', T('mk.manage'), '<div class="rnActions">' + mkManage(c) + '</div>') : '',
    tasks:
      D.ready && stgCur() >= 6
        ? prTasks([
            ...(white || P ? [['quiz:w', prLineArt(white), T('pr.quiz', { n: c.n }), T('pick.white')]] : []),
            ...(black || P
              ? [['quiz:b', { ...prLineArt(black), flip: true }, T('pr.quiz', { n: c.n }), T('pick.black')]]
              : []),
            ...(black || P
              ? [['rep:w', 'swords', T('pr.rep', { n: c.n }), T('pr.rep.s', { c: T('pick.white') })]]
              : []),
            ...(white || P
              ? [['rep:b', 'swords', T('pr.rep', { n: c.n }), T('pr.rep.s', { c: T('pick.black') })]]
              : []),
            ...(P && A.mistakes?.length
              ? [['drill', 'puzzle', T('pr.drill', { n: c.n }), T('pr.drill.s', { n: A.mistakes.length })]]
              : []),
            ['explore', 'search', T('pr.explore'), T('pr.explore.s', { n: c.n })],
          ])
        : c.plat && prPublic(c)
          ? prTasks([['build', 'user', T('find.build'), T('pr.build.s', { n: D.n })]])
          : [],
  };
}
function prTags(tags) {
  return tags.length
    ? `<div class="cptags">${tags.map(([c, t]) => `<span class="cptag ${c}">${c === 'hot' ? icon('flame') + ' ' : c === 'human' ? icon('medal') + ' ' : ''}${esc(t)}</span>`).join('')}</div>`
    : '';
}

/* Endspielart nach den Figuren beim Eintritt: höchstens je eine Schwer- oder zwei Leichtfiguren */
function prEndKind(fen) {
  const p = fen
      .split(' ')[0]
      .replace(/[^a-z]/gi, '')
      .toLowerCase(),
    n = k => p.split(k).length - 1,
    q = n('q'),
    r = n('r'),
    m = n('b') + n('n');
  if (q * 9 + r * 5 + m * 3 > 20) return '';
  return !q && !r && !m ? 'pawn' : q && !r && !m ? 'queen' : r && !q && !m ? 'rook' : m && !q && !r ? 'minor' : 'mixed';
}
function prEndKinds(games) {
  const n = {};
  for (const g of games) if (g.end) n[g.end] = (n[g.end] || 0) + 1;
  return Object.entries(n).sort((a, b) => b[1] - a[1]);
}

/* ---------- Partien ---------- */
function prGameRow(title, info, attr, label) {
  return `<div class="trow pfrow"><span class="tgh"><b>${esc(title)}</b><small>${esc(info.filter(Boolean).join(' · '))}</small></span><button type="button" class="btn" ${attr} aria-label="${esc(label + ': ' + title)}">${esc(label)}</button></div>`;
}
const prDay = t =>
  t ? new Date(t * 1000).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
function prMineRows(games, name) {
  return games
    .map(g =>
      prGameRow(
        name || String((g.my_color === 'w' ? g.black : g.white) || '?').split(' (≈')[0],
        [
          prScore(g),
          prDay(g.played_at),
          (g.opening || '').split(':')[0],
          g.summary ? T('pr.done') + (g.summary.acc != null ? ' ' + g.summary.acc + ' %' : '') : '',
        ],
        `data-prgame="${g.id}"`,
        T('pr.analyse'),
      ),
    )
    .join('');
}
function prGamesHTML(D, mine) {
  const X = PR_GAMES.get(D.key),
    sub = t => `<h4 class="ngl">${esc(t)}</h4>`;
  const own = mine.length
    ? (prPublic(D.c) ? sub(T('pr.yours')) : '') + `<div class="tbox">${prMineRows(mine, D.c.n)}</div>`
    : '';
  if (!prPublic(D.c)) return own || `<p class="hint">${esc(T('pr.none'))}</p>`;
  const theirs = X?.busy
    ? `<p class="hint" role="status">${esc(T('pr.loading'))}</p>`
    : X?.games
      ? X.games.length
        ? `<div class="tbox">${X.games.map((g, i) => prGameRow(g.opp, [g.score, prDay(g.at), g.d.opening.split(':')[0]], `data-prplay="${i}"`, T('gm.play'))).join('')}</div>`
        : `<p class="hint">${esc(T('pr.none'))}</p>`
      : (X?.err ? `<p class="hint" role="alert">${esc(T(X.err))}</p>` : '') +
        `<button type="button" class="btn" data-prload>${esc(T('pr.load', { n: D.c.n }))}</button>`;
  return own + sub(T('pr.theirs', { n: D.c.n })) + theirs;
}
/* Öffentliche Partien nur auf Knopfdruck und direkt im Browser. Sie zählen nicht zu deinen Partien. */
async function prFetch(c) {
  const name = c.n.toLowerCase(),
    out = [];
  const add = (san, x) => {
    if (san.length < 24) return;
    const g = new Chess();
    let end = '';
    for (const s of san) {
      if (!g.move(s, { sloppy: true })) return;
      if (!end) end = prEndKind(g.fen());
    }
    const white = x.white.toLowerCase() === name,
      win = white ? '1-0' : '0-1';
    out.push({
      opp: white ? x.black : x.white,
      at: x.at,
      end,
      elo: (white ? x.we : x.be) || 0,
      side: white ? 'w' : 'b',
      score: x.result === '1/2-1/2' ? '½' : x.result === win ? '1' : '0',
      d: {
        san,
        eval: x.eval,
        white: x.white,
        black: x.black,
        result: x.result,
        date: new Date(x.at * 1000).toISOString().slice(0, 10).replaceAll('-', '.'),
        event: x.event,
        opening: x.opening || '',
        url: x.url,
        pgn: x.pgn || '',
        plain: c.site === 'lichess' ? 'Lichess' : 'Chess.com',
      },
    });
  };
  if (c.site === 'lichess') {
    if ((PF.pause.lichess || 0) > Date.now()) throw Object.assign(Error('pause'), { pause: true });
    const r = await fetch(
      'https://lichess.org/api/games/user/' +
        encodeURIComponent(c.n) +
        '?' +
        new URLSearchParams({
          max: PR_MAX,
          opening: 'true',
          evals: 'true',
          pgnInJson: 'true',
          clocks: 'false',
          perfType: 'blitz,rapid,classical',
        }),
      { headers: { Accept: 'application/x-ndjson' } },
    );
    if (r.status === 429) {
      PF.pause.lichess = Date.now() + 60000;
      throw Object.assign(Error('pause'), { pause: true });
    }
    if (!r.ok) throw Error(String(r.status));
    for (const line of (await r.text()).split('\n')) {
      if (!line.trim()) continue;
      const g = JSON.parse(line),
        who = k => g.players?.[k]?.user?.name || 'Computer';
      if (g.variant !== 'standard' || !g.moves) continue;
      add(g.moves.split(' '), {
        white: who('white'),
        black: who('black'),
        we: g.players?.white?.rating,
        be: g.players?.black?.rating,
        at: Math.floor(g.createdAt / 1000),
        result: g.winner === 'white' ? '1-0' : g.winner === 'black' ? '0-1' : '1/2-1/2',
        eval: g.analysis?.map(a => (a.mate !== undefined ? '#' + a.mate : a.eval)),
        event: 'Lichess · ' + g.speed,
        opening: g.opening?.name,
        url: 'https://lichess.org/' + g.id,
        pgn: g.pgn,
      });
    }
    return out;
  }
  const base = 'https://api.chess.com/pub/player/' + encodeURIComponent(name) + '/games/archives',
    months = ((await pfGet('chesscom', base))?.archives || []).slice(-3).reverse();
  for (const url of months) {
    if (!/^https:\/\/api\.chess\.com\/pub\/player\/[^/]+\/games\/\d{4}\/\d{2}$/.test(url)) continue;
    for (const x of ((await pfGet('chesscom', url))?.games || []).reverse()) {
      if (out.length >= PR_MAX) break;
      if (x.rules !== 'chess' || x.time_class === 'bullet' || !x.pgn) continue;
      const g = new Chess();
      if (!g.load_pgn(x.pgn, { sloppy: true })) continue;
      const h = g.header(),
        op = /openings\/([^"?]+)/.exec(x.pgn);
      if (h.SetUp === '1' || h.FEN) continue;
      add(g.history(), {
        white: x.white.username,
        black: x.black.username,
        we: x.white.rating,
        be: x.black.rating,
        at: x.end_time,
        result: h.Result,
        event: 'Chess.com · ' + x.time_class,
        opening: op ? op[1].split(/-\d/)[0].replaceAll('-', ' ') : '',
        url: x.url,
        pgn: x.pgn,
      });
    }
    if (out.length >= PR_MAX) break;
  }
  return out;
}
async function prLoad(D) {
  if (PR_GAMES.get(D.key)?.busy) return;
  PR_GAMES.set(D.key, { busy: true });
  prPaint(D.key, 'games');
  try {
    PR_GAMES.set(D.key, { games: await prFetch(D.c) });
  } catch (e) {
    PR_GAMES.set(D.key, { err: e.pause ? 'find.pause' : 'pr.fail' });
  }
  prPaint(D.key, 'games');
}

/* ---------- Seite für alle anderen ---------- */
function prPaint(key, focus) {
  const w = $('cpw'),
    D = prOther(key);
  if (prKey !== key || !w || w.classList.contains('hide') || !D) return;
  const box = w.querySelector('.ced-b'),
    typing = document.activeElement?.id === 'gmQ' ? $('gmQ').selectionStart : null;
  const B = prOtherBody(D),
    pos = prShelf(key),
    // Nachgeladenes zeichnet die Seite neu. Der Fokus bleibt auf demselben Bedienelement.
    f = box.contains(document.activeElement) ? document.activeElement : null,
    f1 = f && Object.entries(f.dataset)[0],
    fk = f?.id ? '#' + CSS.escape(f.id) : f1 ? `[data-${f1[0]}="${CSS.escape(f1[1])}"]` : '';
  if (PRT[key] !== 'games' || !B.games) PRT[key] = 'over';
  tdShelfSave(box, pos);
  box.innerHTML =
    prHead(D) +
    (PRT[key] === 'games'
      ? `<section class="prPanel" data-pr="games" id="pr-games" tabindex="-1" aria-label="${esc(T('pr.games'))}">${prBack()}${B.games}</section>`
      : `<section class="prPanel">${B.over + prRows('cp', B) + (B.manage || '')}</section>`);
  w.setAttribute('aria-labelledby', 'prName');
  prBind(w, D, B);
  tdShelfOpen(box, pos);
  if (fk && !focus) box.querySelector(fk)?.focus({ preventScroll: true });
  if (D.kind === 'gm' && D.games) {
    if (GM_LISTS.has(D.id)) gmListPaint(D.id);
    else gmListLoad(D.id);
  }
  if (typing !== null && $('gmQ')) {
    $('gmQ').focus({ preventScroll: true });
    $('gmQ').setSelectionRange(typing, typing);
  }
  if (focus) ($('pr-' + focus) || $('cpGamesH') || $('prName'))?.focus({ preventScroll: true });
}
function prShow(key, tab, focus) {
  PRT[key] = tab;
  prPaint(key, focus);
}
function cpOpen(key, tab = 'over', from = null) {
  PRT.from = from && { ...from, key };
  if (key === 'held' || (key.startsWith('nc:') && HJ.board?.list?.[+key.slice(3)]?.me)) {
    document.querySelectorAll('.cedw:not(.hide)').forEach(w => w.__close?.());
    goTab('trainer');
    prTab('over');
    window.scrollTo(0, 0);
    $('tview').querySelector('.cpname')?.focus({ preventScroll: true });
    return;
  }
  if (!prOther(key)) return;
  if ($('cpw')?.__done) $('cpw').__close();
  const seq = ++prSeq;
  const row = document.activeElement?.dataset?.spc;
  // Zurück führt zur angetippten Kachel, auch wenn der Browser sie beim Antippen nicht fokussiert (Safari).
  const kachel = from?.td && document.querySelector(`[data-td="${CSS.escape(from.td)}"]`);
  hjPage(
    'cpw',
    '',
    '',
    quiet => {
      // Ohne Antwort zurück heißt: heute nicht. Danach steht dort wieder „Spielen“.
      if (!quiet && SPV.ask === key) rvAnswer(key, false);
      if (prSeq === seq) prKey = SPV.ask = null;
      // Merken oder Archivieren zeichnet die Liste darunter neu. Der Fokus findet trotzdem zur Zeile zurück.
      if (row)
        setTimeout(() => {
          if (document.activeElement === document.body || document.activeElement?.closest('#cpw'))
            $('spsetup')
              .querySelector(`[data-spc="${CSS.escape(row)}"]`)
              ?.focus({ preventScroll: true });
        }, 0);
    },
    null,
    kachel || document.activeElement,
  );

  PRT[key] = tab;
  prKey = key;
  prPaint(key);
  if (key.startsWith('gm:')) {
    prGmLoad(+key.slice(3));
    return;
  }
  if (key.startsWith('wc:')) {
    chpOpen(key.slice(3));
    return;
  }
  chpFresh(() => prPaint(key));
  hmLoad(() => prPaint(key));
  if (!TV.data && window.__SERVER && typeof api === 'function')
    api('/api/insights')
      .then(d => {
        if (!TV.data) {
          TV.data = d;
          TV.sk = null;
        }
        prPaint(key);
      })
      .catch(stErr);
}
function prBind(w, D, B) {
  const close = () => w.__close(),
    on = (sel, f) => w.querySelectorAll(sel).forEach(b => (b.onclick = () => f(b)));
  // „Alle Partien“ beginnt oben, „Überblick“ führt zur selben Karte zurück.
  on('[data-prtab]', b => {
    const all = b.dataset.prtab === 'games';
    if (all) PRT.y = window.scrollY;
    prShow(D.key, b.dataset.prtab, all ? 'games' : '');
    window.scrollTo(0, all ? 0 : PRT.y || 0);
    if (!all) w.querySelector('[data-td=all]')?.focus({ preventScroll: true });
    else if (prPublic(D.c) && !PR_GAMES.has(D.key)) prLoad(D);
  });
  on('[data-prcard]', b =>
    prCardOpen(
      D,
      B.cards.find(x => x.id === b.dataset.prcard),
      b,
    ),
  );
  on('[data-chpgame]', b => {
    const i = +b.dataset.chpgame;
    close();
    wmGame(chpEvent(D.id), CHP.games.get(D.id).games[i]);
  });
  if (D.kind === 'wc') chpArts(w, D.id);
  prStandBind(w, D);
  on('[data-prtrain]', b => prTrain(D, b.dataset.prtrain, w));
  on('[data-prload]', () => prLoad(D));
  on('[data-prgame]', b => {
    const from = view,
      tab = PRT[D.key],
      id = +b.dataset.prgame,
      y = window.scrollY,
      pos = prPos(w);
    close();
    prGameOpen(
      id,
      'cpw',
      () => {
        setView(from);
        cpOpen(D.key, tab);
      },
      y,
      pos,
    );
  });
  on('[data-prplay]', b => {
    const i = +b.dataset.prplay,
      g = PR_GAMES.get(D.key).games[i],
      from = view,
      tab = PRT[D.key];
    close();
    gmPlay(g.d, {
      side: g.side,
      from,
      label: T('pr.back'),
      back: () => {
        setView(from);
        cpOpen(D.key, tab);
        document.querySelector('#cpw [data-prplay="' + i + '"]')?.focus();
      },
    });
  });
  on('[data-prsrc]', b => {
    close();
    if (b.dataset.prsrc === 'edit') {
      openEditor(D.c.id);
      return;
    }
    goTab('spielen');
    spSelEnter('list');
    spSetup();
    SPV.grp = 'spezial';
    spRender();
    const open = document.querySelector('[data-spbuild=import]');
    if (!open) return;
    spBuildOpen(open);
    $('bname').value = D.c.n;
    playerFind();
  });
  on('[data-pract]', b => {
    const k = b.dataset.pract;
    if (k === 'chpbuild') return chpBuild(D);
    if (k === 'look') {
      // Erst die letzten Partien holen und auswerten, danach führt „Analyse“ in die Liste.
      if (prPublic(D.c) && !PR_GAMES.get(D.key)?.games) prLoad(D);
      else {
        prShow(D.key, 'games', 'games');
        window.scrollTo(0, 0);
      }
      return;
    }
    if (k === 'site') {
      window.open(D.url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (k === 'live') {
      close();
      lgPage(D.n);
      return;
    }
    if (k === 'match') {
      close();
      mtCreate(D.p);
      return;
    }
    if (k === 'analyse') {
      prShow(D.key, 'games', 'games');
      if (prPublic(D.c) && !PR_GAMES.has(D.key)) prLoad(D);
      return;
    }
    // Kein Umweg über eine Einrichtung. Nur wer gerade eine Revanche anbietet, fragt vorher.
    if (k === 'play' && rvAsks(D.c.id)) return rvAsk(D.c.id);
    close();
    try {
      closePicker();
    } catch (e) {
      stErr(e);
    }
    if (k === 'coach') {
      CO.id = D.key;
      CO.on = true;
      ls.set('ot-coach', D.key);
      ls.set('ot-coach-on', '1');
      if (window.__SERVER && typeof api === 'function')
        api('/api/ui', { method: 'PUT', body: JSON.stringify({ coach: D.key, coachOn: '1' }) }).catch(() => {});
      try {
        tvCoSel();
      } catch (e) {
        stErr(e);
      }
      hjToast(stT(['Dein Trainer: ', 'Your coach: ']) + D.n);
      return;
    }
    if (k === 'play') {
      const from = PRT.from,
        { col, tc } = prSettings();
      return spGuard(() => {
        goTab('spielen');
        spStart(D.c, col, tc);
        // Zurück geht es zu der Karte, von der man kam.
        if (from?.key === D.key) SPV.back = from;
      });
    }
  });
}

/* ---------- Üben: an dieser Person, im vorhandenen Gegner-Training ---------- */
function prTrain(D, k, w) {
  if (k === 'guess') {
    const g = GM_LISTS.get(D.id)?.games?.find(x => x.evals) || GM_LISTS.get(D.id)?.games?.[0];
    if (g) gmOpen(g.id, D.id);
    else prShow(D.key, 'games', 'games');
    return;
  }
  w.__close();
  try {
    closePicker();
  } catch (e) {
    stErr(e);
  }
  if (k === 'build') {
    makeBot(D.c?.plat ? D.c.site : 'chesscom', D.c?.plat ? D.n : D.acc);
    return;
  }
  guard(async () => {
    // Aus „Trainieren“ geöffnet: Zurück führt es wieder auf diese Seite.
    if (view === 'training') TR.back = { td: 'free-gegner', y: window.scrollY, all: trOffen(), cp: D.key };
    ls.set('ot-gegner', D.c.id);
    ls.set('ot-usub', 'gegner');
    setView('gegner');
    window.scrollTo(0, 0);
    await openPrep(D.c.id);
    if (view !== 'gegner' || PR.c?.id !== D.c.id || !PR.data) return;
    const [what, col] = k.split(':');
    if (what === 'quiz' && hasCol(col)) startQuiz(col);
    else if (what === 'rep' && hasCol(col === 'w' ? 'b' : 'w')) startRep(col);
    else if (what === 'drill') startPdrill();
    renderGegner();
  });
}

/* ---------- Dein Profil: derselbe Aufbau im Bereich „Profil“ ---------- */
function prMineData() {
  const names = L.names || {},
    src = [names.lichess ? 'Lichess' : '', names.chesscom ? 'Chess.com' : ''].filter(Boolean).join(' · ');
  return {
    key: 'me',
    kind: 'me',
    n: hjName(),
    sub: (HJ.s.title || HJT('appr')) + (HJ.s.ngp ? ' · ' + HJT('ngptag', { n: HJ.s.ngp + 1 }) : ''),
    q: HJ.s.q || '',
    elo: hjEloShown(),
    eloMix: hjEloMix(),
    // Das eigene Bild aus der Nextcloud. Wer keins hat, ist der Held der Geschichte.
    pic: window.__NC?.photo ? '' : hjAv('held'),
    face: window.__NC?.photo ? ncBild(window.__NC.uid, hjName(), 256) : '',
    scene: chpScene(CHP.me?.id),
    hm: hmMine() ?? null,
    source: { n: src || T('pr.accounts'), act: 'accounts' },
    acts: [],
  };
}
// Der eigene Trainer oben rechts im Kopf: ein Tipp öffnet die Auswahl. Am Handy bleibt nur das Gesicht, damit der Kopf nicht höher wird.
const coKnopf = () =>
  `<button type="button" class="tdStreak" id="prTrainer" title="${esc(T('co.change'))}">${coKlein(coach().id)}<span>${esc(T('co.change'))}</span></button>`;
const prMineHead = () => prHead(prMineData());
// Taktikwertung erst nach dem ersten gewerteten Versuch
function prTacRating() {
  const tac = TV.data?.tac,
    hist = Object.entries(tac?.hist || {})
      .filter(([d, r]) => Number.isFinite(Date.parse(d)) && Number.isFinite(r))
      .sort(([a], [b]) => a.localeCompare(b))
      .at(-1)?.[1];
  const r = tac?.n && Number.isFinite(tac.rating) ? tac.rating : hist;
  return Number.isFinite(r) ? Math.round(r) : null;
}
function prMineBody() {
  const all = TV.data?.games || [],
    sk = TV.sk || {},
    mot = prMotifs(all.slice(0, 30)),
    obs = (() => {
      try {
        return devObs();
      } catch (e) {
        return { state: 'loading' };
      }
    })();
  const share = k => (sk[k]?.v != null ? prRow(T('tv.net.' + k), Math.round(sk[k].v * 10) + ' %', sk[k].v * 10) : '');
  const find = obs.state === 'obs' ? [T('dev.' + obs.r.motif, { n: obs.r.hits, m: obs.r.total })] : [];
  const best = TVK.filter(k => sk[k]?.v != null && sk[k].n >= 3).sort((a, b) => sk[b].v - sk[a].v);
  if (best.length > 1) find.unshift(T('pr.best', { a: T('tv.net.' + best[0]), b: T('tv.net.' + best.at(-1)) }));
  const rt = TV.rt || {},
    ext = [
      ['Lichess', rt.li?.rapid || rt.li?.blitz || rt.li?.classical],
      ['Chess.com', rt.cc?.rapid || rt.cc?.blitz],
      ['Schachtrainer', hjEloOwn()],
    ].filter(x => x[1]);
  const ends = egRes(),
    done = ENDG.filter(e => ends[e.id]?.help === false).length,
    op = c =>
      prOpenings(all, c)
        .map(([k, n]) => k + ' · ' + n)
        .join(', '),
    top = prOpenings(all)[0]?.[0];
  const today = trainingDay(Date.now()),
    days = trainingHistory(today),
    streak = trainingStreak(days, today),
    trained = Object.keys(days).length,
    A = hjAch();
  const rating = prTacRating();
  return {
    over: prFind(find.slice(0, 2), prTags(hmMedal(hmMine()))),
    cards: prCardList([
      [
        'strength',
        T('pr.strength'),
        ext.map(([n, r]) => prRow(n, String(r.r || r))).join('') +
          (sk.kpi && sk.kpi.a !== '–' ? prRow(T('pr.acc'), sk.kpi.a + ' %', +sk.kpi.a) : ''),
        sk.kpi && sk.kpi.a !== '–' ? T('pr.acc') : hjEloShown() ? trRaw('Verlauf') : T('pr.none.yet'),
        // Die Elo steht groß im Kopf des Profils und nur dort.
        { ic: 'medal', n: sk.kpi && sk.kpi.a !== '–' ? sk.kpi.a + ' %' : '' },
        () => [$('tvBreakdown'), $('tvrate')],
      ],
      ...chpCard(CHP.me, true),
      ...wcTile(),
      [
        'open',
        T('sub.openings'),
        (op('w') ? prRow(T('pick.white'), op('w')) : '') +
          (op('b') ? prRow(T('pick.black'), op('b')) : '') +
          share('open'),
        top,
        { ...prLineArt(top), zoom: 1 },
      ],
      [
        'tac',
        T('pr.tactics'),
        (Number.isFinite(rating) ? prRow(T('pr.rating'), String(Math.round(rating))) : '') +
          share('tac') +
          share('safe') +
          share('mid') +
          ['hang', 'mate', 'mated']
            .filter(k => mot[k])
            .map(k => prRow(T('tv.l.mot.' + k), String(mot[k])))
            .join(''),
        Number.isFinite(rating) ? T('pr.rating') : T('pr.none.yet'),
        { ic: 'puzzle', n: Number.isFinite(rating) ? Math.round(rating) : '' },
      ],
      [
        'end',
        T('sub.endgames'),
        share('end') + prRow(T('pr.practised'), done + ' / ' + ENDG.length, (done / ENDG.length) * 100),
        T('today.of', { n: done, m: ENDG.length }),
        { fen: (ENDG.find(e => !ends[e.id] || ends[e.id].help) || ENDG[0]).fen, zoom: 1 },
      ],
      ...hmCard(HM?.me),
      [
        'course',
        T('pr.course'),
        '',
        streak
          ? streak === 1
            ? stT(['Tag in Folge', 'day in a row'])
            : stT(['Tage in Folge', 'days in a row'])
          : trained
            ? T('grow.total')
            : T('profile.stats'),
        { ic: 'flame', n: streak || trained || '' },
        () => [$('tvStats'), $('tvDevelopment')],
      ],
      ...(stgCur() >= 2
        ? [
            [
              'wins',
              T('pr.wins'),
              '',
              T('today.of', { n: A.filter(a => a.ok).length, m: A.length }),
              { ic: 'trophy', n: A.filter(a => a.ok).length },
              () => [$('tvtro'), $('prCloud')],
            ],
          ]
        : []),
    ]),
  };
}
function prTab(tab) {
  PRT.me = tab === 'games' ? 'games' : 'over';
  PV.on = tab === 'games';
  pvApply();
  const nav = $('prTabs');
  nav.innerHTML = PV.on ? prBack() : '';
  if (PV.on) nav.firstElementChild.onclick = pvBack;
}
function prMine() {
  const g = $('tvgrid'),
    el = $('prMine');
  if (!g || !el) return;
  hmLoad(prMine);
  chpFresh(prMine);
  const D = prMineData(),
    B = prMineBody(),
    all = TV.data?.games || [],
    pos = prShelf('me'),
    td = el.contains(document.activeElement) ? document.activeElement.dataset.td : null;
  g.innerHTML = prHead(D);
  B.list = [
    ...all.slice(0, PR_FEW).map(prOwnCard),
    all.length ? prAll(all.length) : { ...prAll(''), r: T('pr.accounts') },
  ];
  const co = coach(),
    m = tdMentor(),
    mentor = {
      id: 'coach',
      t: co.n,
      r: T('profile.coach'),
      k: T('kz.coach'),
      art: { face: co.id },
      body: m.id !== co.id ? `<p>${esc(T('path.role', { n: m.n }))}</p>` : '',
      nodes: () => [$('tvcosel'), $('tvhello')],
    };
  B.cards.push(mentor);
  tdShelfSave(el, pos);
  el.innerHTML = prGrow() + B.over + prRows('me', B);
  prGrowBind(el);
  tdShelfOpen(el, pos);
  el.querySelectorAll('[data-prcard]').forEach(
    b =>
      (b.onclick = () =>
        prCardOpen(
          D,
          B.cards.find(x => x.id === b.dataset.prcard),
          b,
        )),
  );
  el.querySelectorAll('[data-prgame]').forEach(
    b =>
      (b.onclick = () =>
        prGameOpen(+b.dataset.prgame, 'prMine', () => {
          setView('coach');
          prTab('over');
        })),
  );
  el.querySelector('[data-prtab]').onclick = () => {
    PRT.y = window.scrollY;
    goPartien();
  };
  if (td) el.querySelector(`[data-td="${CSS.escape(td)}"]`)?.focus({ preventScroll: true });
  prTab(PV.on ? 'games' : 'over');
  g.querySelector('[data-prsrc]').onclick = () => gTab('acc');
  $('prTrainer').onclick = openCoaches;
  if ($('prDozent')) $('prDozent').onclick = dzOpen;
  // Antippen macht den Spruch an Ort und Stelle bearbeitbar, Escape verwirft.
  $('prMotto').onclick = () => {
    const box = $('prQ'),
      label = esc(stT(['Spruch ändern', 'Edit motto']));
    box.innerHTML = `<form class="cpedit"><input id="cpq" maxlength="80" aria-label="${label}" value="${esc(HJ.s.q || '')}"><button class="btn" id="cpqs">${esc(stT(['Speichern', 'Save']))}</button></form>`;
    $('cpq').focus();
    $('cpq').onkeydown = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        prMine();
        $('prMotto').focus();
      }
    };
    box.querySelector('form').onsubmit = e => {
      e.preventDefault();
      HJ.s.q = $('cpq').value.trim().slice(0, 80);
      hjSave();
      prMine();
      $('prMotto').focus();
    };
  };
}
