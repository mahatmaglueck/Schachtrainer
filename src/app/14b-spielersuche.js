/* Spielersuche für nachgebaute Gegner: ein Feld, Enter, Treffer nach Fundort.
   Abfragen laufen im Browser und erst nach Enter, je Anbieter nacheinander. */
const PF = { seq: 0, q: '', groups: null, list: null, cache: new Map(), pause: {} };
const PF_SITES = [
  ['lichess', 'Lichess'],
  ['chesscom', 'Chess.com'],
  ['gm', ''],
];
// Echte Namen zu Chess.com-Konten, belegt durch Turniertabellen. Angezeigt nur, wenn das Konto in der aktuellen GM-Liste steht.
const PF_GM = {
  Hikaru: 'Hikaru Nakamura',
  FabianoCaruana: 'Fabiano Caruana',
  Firouzja2003: 'Alireza Firouzja',
  lachesisQ: 'Ian Nepomniachtchi',
  GHANDEEVAM2003: 'Arjun Erigaisi',
  ChessWarrior7197: 'Nodirbek Abdusattorov',
  Polish_fighter3000: 'Jan-Krzysztof Duda',
  Parhamov: 'Parham Maghsoodloo',
  Msb2: 'Matthias Blübaum',
  mishanick: 'Alexey Sarana',
  Andreikka: 'Andrey Esipenko',
  Jospem: 'Jose Martinez',
  LiemLe: 'Liem Le',
  wonderfultime: 'Tuan Minh Le',
  DenLaz: 'Denis Lazavik',
  Oleksandr_Bortnyk: 'Oleksandr Bortnyk',
  DanielNaroditsky: 'Daniel Naroditsky',
  jefferyx: 'Jeffery Xiong',
  Grandelicious: 'Nils Grandelius',
  legendisback1: 'Yagiz Kaan Erdogmus',
};
// Lebende Weltmeister schlägt die App nicht als Gegner vor (47b-herausforderung.js).
const PF_NOT = ['magnuscarlsen', 'gukeshdommaraju'];
const pfFold = s =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
async function pfGet(site, url, opt) {
  if ((PF.pause[site] || 0) > Date.now()) throw Object.assign(Error('pause'), { pause: true });
  const r = await fetch(url, opt);
  if (r.status === 429) {
    PF.pause[site] = Date.now() + 60000;
    throw Object.assign(Error('pause'), { pause: true });
  }
  if (r.status === 404) return null;
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
// Die Spielstärke aus Schnellschach, sonst Blitz oder klassisch. Bullet sagt über lange Partien wenig.
function pfRating(perfs, keys) {
  for (const [key, label] of keys) {
    const n = Number(perfs?.[key]?.rating ?? perfs?.[key]?.last?.rating);
    if (n > 0) return label + ' ' + n;
  }
  return '';
}
async function pfLichess(q) {
  const name = q.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9_-]{2,30}$/.test(name)) return [];
  const rate = u =>
    pfRating(u.perfs, [
      ['rapid', 'Rapid'],
      ['blitz', 'Blitz'],
      ['classical', 'Classical'],
    ]);
  const row = u => ({
    site: 'lichess',
    name: u.username || u.name,
    title: u.title || '',
    rating: rate(u),
    seen: u.seenAt || 0,
  });
  // Die Vorschlagssuche verlangt vier Zeichen. Kürzere Namen direkt abrufen.
  if (name.length < 4) {
    const u = await pfGet('lichess', 'https://lichess.org/api/user/' + encodeURIComponent(name));
    return u && !u.disabled ? [row(u)] : [];
  }
  const found = (
    (await pfGet('lichess', 'https://lichess.org/api/player/autocomplete?object=true&term=' + encodeURIComponent(name)))
      ?.result || []
  ).slice(0, 8);
  if (!found.length) return [];
  try {
    const full = await pfGet('lichess', 'https://lichess.org/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: found.map(u => u.id).join(','),
    });
    const by = new Map((full || []).map(u => [u.id, u]));
    return found.filter(u => !by.get(u.id)?.disabled).map(u => row({ ...u, ...by.get(u.id) }));
  } catch (e) {
    return found.map(row);
  }
}
async function pfChesscom(q) {
  const name = q.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9_-]{2,30}$/.test(name)) return [];
  const base = 'https://api.chess.com/pub/player/' + encodeURIComponent(name.toLowerCase()),
    u = await pfGet('chesscom', base);
  if (!u || /^closed/.test(u.status || '')) return [];
  let stats = null;
  try {
    stats = await pfGet('chesscom', base + '/stats');
  } catch (e) {}
  // Die Adresse des Profils enthält die übliche Schreibweise des Namens.
  const shown = String(u.url || '')
    .split('/')
    .pop();
  return [
    {
      site: 'chesscom',
      name: shown.toLowerCase() === u.username ? shown : u.username,
      real: u.name || '',
      title: u.title || '',
      rating: pfRating(stats, [
        ['chess_rapid', 'Rapid'],
        ['chess_blitz', 'Blitz'],
      ]),
      seen: (u.last_online || 0) * 1000,
    },
  ];
}
async function pfGmList() {
  let saved = null;
  try {
    saved = JSON.parse(ls.get('ot-gmlist', 'null'));
  } catch (e) {}
  if (Array.isArray(saved?.p) && Date.now() - saved.t < 7 * 864e5) return saved.p;
  try {
    const list = (await pfGet('chesscom', 'https://api.chess.com/pub/titled/GM'))?.players;
    if (!Array.isArray(list)) throw Error('list');
    ls.set('ot-gmlist', JSON.stringify({ t: Date.now(), p: list }));
    return list;
  } catch (e) {
    if (Array.isArray(saved?.p)) return saved.p;
    throw e;
  }
}
function pfGm(q, list) {
  const words = pfFold(q).split(/\s+/).filter(Boolean),
    names = new Map(Object.entries(PF_GM).map(([k, v]) => [k.toLowerCase(), [k, v]])),
    hits = [];
  for (const id of list) {
    if (PF_NOT.includes(id)) continue;
    const known = names.get(id),
      text = pfFold((known ? known[1] + ' ' : '') + id);
    if (words.every(w => text.includes(w)))
      hits.push({
        site: 'chesscom',
        name: known ? known[0] : id,
        real: known ? known[1] : '',
        title: 'GM',
        rating: '',
        seen: 0,
        rank: known ? 0 : id.startsWith(words[0]) ? 1 : 2,
      });
  }
  return hits.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name)).slice(0, 8);
}
// Großmeister der FIDE. Ein bekanntes Chess.com-Konto hängt an derselben Zeile.
const PF_HITS = 8;
async function pfFide(q) {
  let r;
  await chpLoad();
  const chp = chpRows(q);
  try {
    r = await api('/api/gm?q=' + encodeURIComponent(q));
  } catch (e) {
    r = { state: 'off' };
  }
  // Ohne FIDE-Liste bleiben nur die Konten von Chess.com. Den Grund zeigt gmNote.
  if (!r.ready) {
    let rows = [];
    try {
      rows = pfGm(q, await pfGmList());
    } catch (e) {
      if (e.pause) throw e;
    }
    return Object.assign(chp.concat(rows), { state: r.state || 'off' });
  }
  let accounts = [];
  try {
    accounts = pfGm(q, await pfGmList());
  } catch (e) {}
  const rows = r.players.slice(0, PF_HITS).map(p => pfGmRow(p));
  return Object.assign(
    chp.concat(
      rows,
      accounts.filter(a => !rows.some(x => x.acc === a.name)),
    ),
    { total: r.total, q },
  );
}
const pfWords = s =>
  pfFold(s)
    .split(/[\s,]+/)
    .filter(Boolean)
    .sort()
    .join(' ');
// Ist dieser nachgebaute Gegner ein Großmeister? Dann steht auf seiner Seite, dass er nicht mitmacht.
function pfIsGm(c) {
  if (c.site !== 'chesscom') return c.site === 'wm';
  const id = String(c.n).toLowerCase();
  let list = null;
  try {
    list = JSON.parse(ls.get('ot-gmlist', 'null'))?.p;
  } catch (e) {}
  return PF_NOT.includes(id) || Object.keys(PF_GM).some(k => k.toLowerCase() === id) || !!list?.includes?.(id);
}
function pfAccount(name) {
  const hit = Object.entries(PF_GM).find(([, real]) => pfWords(real) === pfWords(name));
  let list = null;
  try {
    list = JSON.parse(ls.get('ot-gmlist', 'null'))?.p;
  } catch (e) {}
  return hit && Array.isArray(list) && list.includes(hit[0].toLowerCase()) ? hit[0] : null;
}
function pfGmRow(p) {
  GM_SEEN.set(p.id, p);
  return {
    gm: p,
    site: 'fide',
    name: String(p.id),
    real: gmName(p.name),
    title: 'GM',
    seen: 0,
    rating: gmFacts(p),
    acc: pfAccount(p.name),
  };
}
function pfBot(r) {
  return (SP.bots || []).find(b => b.site === r.site && String(b.name).toLowerCase() === r.name.toLowerCase());
}
function pfRow(r) {
  if (r.chp) return chpRow(r);
  if (r.gm) {
    const build = r.acc ? pfAction({ site: 'chesscom', name: r.acc }, r.real) : '';
    return `<div class="trow pfrow"><span class="tgh"><b>${mkSign('gm:' + r.gm.id)}<span class="pftitle">GM</span> ${esc(r.real)}</b><small>${esc(r.rating)}</small></span>${build}<button type="button" class="btn" data-gm="${r.gm.id}" aria-label="${esc(T('pr.title') + ': ' + r.real)}">${esc(T('pr.title'))}</button></div>`;
  }
  const info = [
    r.real && pfFold(r.real) !== pfFold(r.name) ? r.name : '',
    r.rating,
    r.seen ? T('find.seen', { d: new Date(r.seen).toLocaleDateString(LANG || 'de') }) : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return `<div class="trow pfrow"><span class="tgh"><b>${r.title ? `<span class="pftitle">${esc(r.title)}</span> ` : ''}${esc(r.real || r.name)}</b>${info ? `<small>${esc(info)}</small>` : ''}</span>${pfAction(r, r.real || r.name)}</div>`;
}
function pfAction(r, label) {
  const b = pfBot(r),
    key = r.site + ':' + r.name,
    sent = !!SPV.sent[key.toLowerCase()];
  if (b && b.status === 'ready' && ARCH.has('b' + b.id))
    return mkManage({ id: 'b' + b.id, bot: b.id }).split('</button>')[0] + '</button>';
  return b && b.status !== 'error'
    ? '<small class="pfstate">' + esc(b.status === 'ready' ? T('find.have') : spBotState(b)) + '</small>'
    : `<button type="button" class="btn" data-find="${esc(key)}" aria-label="${esc(T('find.build') + ': ' + label)}"${sent || SPV.eng === 'off' || SPV.eng === 'checking' ? ' disabled' : ''}>${esc(T('find.build'))}</button>`;
}
function pfPaint() {
  const el = $('bfound');
  if (!el) return;
  if (PF.list) return gmDirPaint();
  const active = el.contains(document.activeElement) ? document.activeElement.dataset?.find : null;
  el.innerHTML = !PF.groups
    ? ''
    : PF_SITES.filter(([id]) => PF.groups[id])
        .map(([id, label]) => {
          const g = PF.groups[id];
          return (
            `<section aria-labelledby="pf-${id}"><h4 class="ngl" id="pf-${id}">${esc(label || T('find.gm'))}</h4>` +
            (g.rows?.length
              ? `<div class="tbox">${g.rows.map(pfRow).join('')}</div>`
              : `<p class="hint">${esc(!g.done ? T('find.busy') : g.error ? (g.error.pause ? T('find.pause') : T('find.err')) : T(id === 'chesscom' ? 'find.exact' : 'find.none'))}</p>`) +
            (g.total > PF_HITS
              ? `<button type="button" class="btn" data-gmall>${esc(T('gm.hitsall', { n: g.total }))}</button>`
              : '') +
            (g.state ? gmNote(g.state) : '') +
            '</section>'
          );
        })
        .join('');
  el.querySelectorAll('[data-find]').forEach(
    b =>
      (b.onclick = () => {
        if (b.disabled) return;
        const [site, name] = b.dataset.find.split(':');
        makeBot(site, name);
      }),
  );
  el.querySelectorAll('[data-gm]').forEach(
    b =>
      (b.onclick = () => {
        cpOpen('gm:' + b.dataset.gm);
      }),
  );
  chpBind(el);
  const all = el.querySelector('[data-gmall]');
  if (all) all.onclick = () => gmDirOpen(PF.groups.gm.q);
  if (active) el.querySelector('[data-find="' + CSS.escape(active) + '"]')?.focus();
}
// Dasselbe Konto nur einmal zeigen: Der genaue Chess.com-Treffer hat Vorrang vor der GM-Liste.
function pfUnique(groups) {
  const exact = new Set((groups.chesscom?.rows || []).map(r => r.name.toLowerCase()));
  return groups.gm?.rows
    ? {
        ...groups,
        gm: { ...groups.gm, rows: groups.gm.rows.filter(r => r.gm || r.chp || !exact.has(r.name.toLowerCase())) },
      }
    : groups;
}
async function playerFind(raw) {
  const q = String(raw).trim().replace(/\s+/g, ' '),
    key = pfFold(q),
    say = t => {
      $('bmsg').textContent = t;
    };
  if (q.length < 2) {
    say(T('find.short'));
    return;
  }
  gmEpoch++;
  PF.list = null;
  if (PF.q === key && PF.groups && Object.values(PF.groups).some(g => !g.done)) return;
  const n = ++PF.seq,
    now = Date.now(),
    saved = PF.cache.get(key);
  PF.q = key;
  const count = () =>
    say(T('find.count', { n: Object.values(PF.groups).reduce((s, g) => s + (g.rows?.length || 0), 0) }));
  if (saved && now - saved.t < 600000) {
    PF.groups = saved.groups;
    pfPaint();
    count();
    return;
  }
  PF.groups = { lichess: {}, chesscom: {}, gm: {} };
  say(T('find.busy'));
  pfPaint();
  const run = async (id, job) => {
    let g;
    try {
      const rows = await job();
      g = { done: true, rows: [...rows], total: rows.total, state: rows.state, q: rows.q };
    } catch (error) {
      g = { done: true, error };
    }
    // Eine neuere Suche ersetzt diese. Verspätete Treffer verwerfen.
    if (n !== PF.seq) return;
    PF.groups = pfUnique({ ...PF.groups, [id]: g });
    pfPaint();
  };
  await Promise.all([
    run('lichess', () => pfLichess(q)),
    run('chesscom', () => pfChesscom(q)).then(() => n === PF.seq && run('gm', () => pfFide(q))),
  ]);
  if (n !== PF.seq) return;
  if (Object.values(PF.groups).every(g => !g.error)) {
    PF.cache.set(key, { t: now, groups: PF.groups });
    if (PF.cache.size > 20) PF.cache.delete(PF.cache.keys().next().value);
  }
  count();
}
// Aus „Meine Partien“ sind Anbieter und Name schon bekannt, eine Abfrage entfällt.
function playerKnown(site, name) {
  PF.seq++;
  PF.q = '';
  PF.list = null;
  PF.groups = { [site]: { done: true, rows: [{ site, name, title: '', rating: '', seen: 0 }] } };
  $('bname').value = name;
  pfPaint();
}
$('bname').placeholder = T('find.ph');
$('bname').setAttribute('aria-label', T('find.ph'));
$('bgo').onclick = () => playerFind($('bname').value);
$('bgall').onclick = () => gmDirOpen('');
$('bname').onkeydown = e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('bgo').click();
  }
};
