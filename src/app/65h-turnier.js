/* ================= Turnier =================
   Jeder in der Nextcloud kann eines beginnen und andere einladen: über „Spielen“ mit der Namenssuche, im Dozenten-Bereich mit der ganzen Gruppe.
   Online legt der Server die Partien jeder Runde als Fernschach an und liest die Ergebnisse dort ab (Cups.php). Vor Ort öffnet sich die Seite mit QR-Code (src/turnier).
   Mit einem Termin steht es bei allen im Nextcloud-Kalender (CupDates.php). Online beginnt es an diesem Tag von selbst, vor Ort lädt die App nur ein.
   SO.cups: {id, group, name, own, by:{uid, name}, mode, rounds, days, round, status, due, since, begins, at, me, state, seen, in, ask, all, ready, match, place}
   mode: swiss, rr, ort · begins: Tag des Termins, at: Zeitpunkt vor Ort in Sekunden
   status: invite, run, done · state (man selbst): ask, in, sonst leer · me: die eigene Nummer in games und table
   Eine Seite holt dazu people:[{id, uid, name, state}], games:[{id, round, w, b, r, played}] und table:[{id, points, place, tie}]. */
const CP_TAKT = 20000,
  CP_RUNDEN = [3, 4, 5, 7],
  CP_TAGE = [1, 3, 7],
  CP_ERG = { w: '1 : 0', d: '½ : ½', b: '0 : 1' };
const cpTitel = c =>
  c.group && c.name ? T('cup.t.group', { n: c.name }) : c.own ? T('cup.t.mine') : T('cup.t.by', { n: c.by.name });
const cpPunkte = p => (p % 1 ? (p > 1 ? Math.floor(p) : '') + '½' : String(p));
const cpErg = g => (g.b ? CP_ERG[g.r === '+' ? 'w' : g.r] || '–' : T('cup.free'));
const cpRunde = c => T('cup.round', { a: c.round, b: c.rounds });
// In den nächsten Tagen reicht der Wochentag.
const cpBis = c =>
  T('dz.until', {
    d: dzTag(c.due, c.due < hjToday(-6) ? { weekday: 'long' } : { weekday: 'long', day: 'numeric', month: 'long' }),
  });
const cpVorOrt = c => c.mode === 'ort';
// Vor Ort mit Uhrzeit, jeder sieht sie in seiner eigenen Zeitzone.
const cpWann = (c, w = 'long') =>
  cpVorOrt(c)
    ? new Date(c.at * 1000).toLocaleString(LANG, {
        weekday: w,
        day: 'numeric',
        month: w,
        hour: '2-digit',
        minute: '2-digit',
      })
    : dzTag(c.begins, { weekday: w, day: 'numeric', month: w });
const cpKurz = c =>
  c.status === 'done'
    ? T('cup.over')
    : c.status === 'run'
      ? cpRunde(c)
      : c.state === 'ask'
        ? T('cup.new.ask')
        : c.begins
          ? cpVorOrt(c)
            ? cpWann(c, 'short')
            : T('cup.from', { d: cpWann(c, 'short') })
          : T('cup.ready.in', { n: c.in });
// Der neue Stand eines Turniers gilt überall gleich, auch auf der Seite darunter.
function cpMerk(c) {
  const L = (SO.cups || []).filter(x => x.id !== c.id);
  SO.cups = c.weg ? L : [c, ...L].sort((a, b) => b.id - a.id);
  cpMalen();
}
function cpMalen() {
  if (view === 'heute') tdListPaint();
  else if (view === 'spiel') spSide();
}
async function cpHolen() {
  const alt = JSON.stringify(SO.cups || []);
  SO.cups = (await api('/api/cups')).cups;
  if (alt !== JSON.stringify(SO.cups)) cpMalen();
}
function cpPartie(c) {
  goTab('spielen');
  mtOpen(c.match.id);
}

/* ---------- Karten auf „Heute“, Kacheln unter „Spielen“ und im Dozenten-Bereich ---------- */
const cpCards = () =>
  (SO.cups || []).flatMap(c => {
    const k = {
      id: 'cup-' + c.id,
      ic: 'trophy',
      pic: 'dorf4',
      nc: c.by,
      line: c.by.name,
      t: cpTitel(c),
      art: { ic: 'trophy' },
      main: T('today.look'),
      go: () => cpSeite(c),
    };
    if (c.status === 'invite' && c.state === 'ask')
      return { ...k, rang: 0.6, r: T('today.new'), p: T('cup.card.ask', { n: dzVor(c.by.name) }) };
    if (c.status === 'invite' && cpVorOrt(c)) {
      const d = new Date(c.at * 1000);
      if (d.toDateString() !== new Date().toDateString()) return [];
      const t = d.toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' });
      return { ...k, rang: 0.7, r: t, p: T('cup.today', { t }) };
    }
    if (c.status === 'invite' && c.own && !c.begins && !c.ask && c.in > 1)
      return { ...k, rang: 0.7, r: T('cup.ready.in', { n: c.in }), p: T('cup.card.go') };
    if (c.status === 'done' && c.round && c.state === 'in' && !c.seen)
      return {
        ...k,
        rang: 0.8,
        r: c.place ? T('tour.place', { n: c.place, m: Math.max(c.in, c.place) }) : T('cup.over'),
        p: c.place ? T('tour.yourPlace', { n: c.place }) : T('cup.over'),
      };
    if (!c.match?.myTurn) return [];
    const m = c.match;
    return {
      ...k,
      nc: { uid: m.opp, name: m.oppName },
      rang: 1,
      at: (m.updated || 0) * 1000,
      line: T('mt.yourturn'),
      t: T('mt.vs', { n: m.oppName }),
      art: { fen: tdFen('', m.uci), flip: m.my === 'b', last: m.uci.at(-1) },
      r: cpRunde(c),
      p: cpTitel(c),
      main: T(m.uci.length > 1 ? 'today.resume' : 'today.togame'),
      go: () => cpPartie(c),
    };
  });
const cpKacheln = (alle, group) =>
  (SO.cups || [])
    .filter(c => (alle || c.status !== 'done') && (group == null || (c.own && c.group === group)))
    .map(c => ({
      id: 'cup-' + c.id,
      art: { ic: 'trophy' },
      t: cpTitel(c),
      r: c.status === 'invite' && c.state === 'ask' ? T('today.invite', { n: dzVor(c.by.name) }) : cpKurz(c),
      k: cpKurz(c),
      hot: c.status === 'invite' && c.state === 'ask',
      attr: `data-cup="${c.id}"`,
      go: () => cpSeite(c),
    }));
const cpLaeuft = g => (SO.cups || []).find(c => c.own && c.group === g.id && c.status !== 'done');
function cpKachel(g, i) {
  const c = cpLaeuft(g);
  return {
    id: 'cup',
    t: T('tour.title'),
    r: c ? cpKurz(c) : T('cup.sub'),
    art: { ic: 'trophy' },
    attr: `data-dzcup="${i}"`,
  };
}
function cpAuf(g, w) {
  const c = cpLaeuft(g),
    zu = () => dzPaint(w, `[data-dzcup="${DZ.groups.findIndex(x => x.id === g.id)}"]`);
  if (c) cpSeite(c, zu);
  else cpNeu(g, zu);
}

/* ---------- Wann? ----------
   Beim Anlegen und beim Verschieben. D: {begins, time, datum}, nichts: das erste Wort der Auswahl, zum Beispiel „Jetzt gleich“ */
function cpWannFeld(box, D, ort, nichts, stand) {
  const mal = fokus => {
    const tage = dzTage(),
      fest = tage.some(([d]) => d === D.begins);
    box.innerHTML =
      dzKnoepfe(
        'cupwann',
        [...(nichts ? [['', nichts]] : []), ...tage, ['+', T('dz.date')]],
        D.datum || (D.begins && !fest) ? '+' : D.begins,
      ) +
      `<div class="cupTag">${
        D.datum || (D.begins && !fest)
          ? `<input type="date" id="cupTag" aria-label="${esc(T('dz.date'))}" min="${hjToday(ort ? 0 : -1)}" max="${hjToday(-365)}" value="${D.begins}">`
          : ''
      }${ort && D.begins ? `<input type="time" id="cupUhr" aria-label="${esc(T('cup.time'))}" value="${D.time}">` : ''}</div>`;
    box.querySelectorAll('[data-cupwann]').forEach(
      b =>
        (b.onclick = () => {
          const v = b.dataset.cupwann;
          D.datum = v === '+';
          D.begins = D.datum ? D.begins || hjToday(-7) : v;
          mal(D.datum ? '#cupTag' : `[data-cupwann="${v}"]`);
        }),
    );
    const tag = box.querySelector('#cupTag'),
      uhr = box.querySelector('#cupUhr');
    if (tag)
      tag.onchange = e => {
        D.begins = e.target.validity.valid ? e.target.value : '';
        stand();
      };
    if (uhr)
      uhr.onchange = e => {
        D.time = e.target.value;
        stand();
      };
    if (fokus) box.querySelector(fokus)?.focus({ preventScroll: true });
    stand();
  };
  mal();
}
const cpZeit = D => Math.floor(new Date(`${D.begins}T${D.time}`).getTime() / 1000) || 0;
// Ein gewähltes Datum fehlt noch, oder die Uhrzeit ist schon vorbei.
const cpZeitGut = (D, ort) => (!D.datum || !!D.begins) && (!ort || !D.begins || cpZeit(D) * 1000 > Date.now());

/* ---------- Leute in der Nextcloud suchen ----------
   feld, liste und meldung sind Kennungen, ohne: wen die Liste auslässt, nimm(uid, name): wer angetippt wurde */
function cpSuche(feld, liste, meldung, offen, ohne, nimm) {
  let lauf = 0,
    tm = null;
  const treffer = L => {
      const N = L.filter(x => !ohne(x));
      $(liste).innerHTML = N.map(x =>
        dzKopf({ uid: x.id, name: x.name }, `data-cupadd="${esc(x.id)}"`, false).replace(' aria-pressed="false"', ''),
      ).join('');
      $(liste)
        .querySelectorAll('[data-cupadd]')
        .forEach(
          (b, i) =>
            (b.onclick = () => {
              $(feld).value = $(liste).innerHTML = '';
              nimm(N[i].id, N[i].name);
            }),
        );
    },
    such = async () => {
      if (!offen()) return;
      const q = $(feld).value.trim(),
        n = ++lauf;
      if (q.length < 2) return treffer([]);
      try {
        const L = await api('/api/players?q=' + encodeURIComponent(q));
        if (n !== lauf || !offen()) return;
        treffer(L);
        $(meldung).textContent = L.length ? '' : T('mt.nobody');
      } catch (e) {
        stErr(e);
        if (n === lauf && offen()) $(meldung).textContent = T('rn.fail');
      }
    };
  $(feld).oninput = () => {
    clearTimeout(tm);
    tm = setTimeout(such, 300);
  };
}

/* ---------- Neues Turnier ----------
   g: die Gruppe aus dem Dozenten-Bereich, dann sind alle schon gewählt. Ohne g sucht man die Leute.
   Das eigene Gesicht steht mit dabei: Wer es antippt, spielt selbst mit. */
function cpNeu(g = null, zu) {
  const ich = window.__NC?.uid || '',
    leute = new Map([[ich, T('chat.you')]]),
    D = { wo: 'on', mode: 'swiss', rounds: 5, days: 3, begins: '', time: '15:00', datum: false, to: new Set() };
  if (g) for (const m of g.members) m.uid !== ich && leute.set(m.uid, m.name) && D.to.add(m.uid);
  else D.to.add(ich);
  let weiter = false;
  const s = hjPage(
      'cupn',
      esc(T('cup.new')),
      `<div id="cupAlt"></div>${tdGroup(
        'cupWo',
        T('cup.where'),
        [
          { id: 'on', t: T('cup.on'), r: T('cup.on.r'), art: { ic: 'globe' }, attr: 'data-cupwo="on"' },
          { id: 'ort', t: T('kz.local'), r: T('cup.ort.r'), art: { ic: 'users' }, attr: 'data-cupwo="ort"' },
        ],
        true,
      )}
<h3 class="gl-h">${esc(T('cup.when'))}</h3><div id="cupWann"></div>
<div id="cupOn"><h3 class="gl-h">${esc(T('cup.how'))}</h3><div id="cupMode">${dzKnoepfe(
        'cupmode',
        [
          ['swiss', T('cup.swiss')],
          ['rr', T('tour.rr')],
        ],
        D.mode,
      )}</div><div id="cupRunden"><h3 class="gl-h">${esc(T('cup.rounds'))}</h3>${dzKnoepfe(
        'cuprounds',
        CP_RUNDEN.map(n => [String(n), String(n)]),
        String(D.rounds),
      )}</div><h3 class="gl-h">${esc(T('cup.days'))}</h3>${dzKnoepfe(
        'cupdays',
        CP_TAGE.map(n => [String(n), T('cup.d' + n)]),
        String(D.days),
      )}</div>
<div id="cupWer"><h3 class="gl-h">${esc(T('dz.who'))}</h3>${
        g
          ? ''
          : `<input type="search" id="cupQ" autocomplete="off" aria-label="${esc(T('mt.search'))}" placeholder="${esc(T('mt.search'))}"><div class="dzLeute" id="cupF"></div>`
      }<div class="dzLeute" id="cupL"></div></div>
<p class="hint" id="cupM" role="status"></p><button type="button" class="btn pri" id="cupLos"></button>`,
      () => {
        if (!weiter) zu?.();
      },
    ),
    offen = glOffen(s),
    an = (name, v) =>
      s.querySelectorAll(`[data-${name}]`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[name] === v))),
    andere = () => [...D.to].filter(u => u !== ich),
    stand = () => {
      const n = andere().length,
        ort = D.wo === 'ort',
        jetzt = ort && !D.begins && !D.datum;
      an('cupwo', D.wo);
      $('cupOn').classList.toggle('hide', ort);
      $('cupWer').classList.toggle('hide', jetzt && !g);
      $('cupRunden').classList.toggle('hide', D.mode === 'rr');
      $('cupLos').textContent = jetzt
        ? T('cup.open')
        : n === 1
          ? T('cup.invite1', { n: leute.get(andere()[0]) })
          : n
            ? T('cup.invite', { n })
            : T('cup.invite0');
      $('cupLos').disabled = !jetzt && (!n || D.to.size < 2 || !cpZeitGut(D, ort));
      $('cupM').textContent = jetzt
        ? T(g ? 'cup.names' : 'tour.subtitle')
        : D.begins
          ? T(ort ? 'cup.cal' : 'cup.cal.on')
          : '';
    },
    wer = fokus => {
      $('cupL').innerHTML = [...leute]
        .map(([uid, name]) => dzKopf({ uid, name }, `data-cupto="${esc(uid)}"`, D.to.has(uid)))
        .join('');
      $('cupL')
        .querySelectorAll('[data-cupto]')
        .forEach(
          b =>
            (b.onclick = () => {
              const u = b.dataset.cupto;
              if (!D.to.delete(u)) D.to.add(u);
              b.setAttribute('aria-pressed', String(D.to.has(u)));
              stand();
            }),
        );
      if (fokus) $('cupQ').focus({ preventScroll: true });
      stand();
    },
    alt = () => {
      const L = cpKacheln(true, g?.id);
      $('cupAlt').innerHTML = tdGroup('cupMein', T('cup.all'), L, true);
      $('cupAlt')
        .querySelectorAll('[data-cup]')
        .forEach((b, i) => (b.onclick = () => L[i].go()));
    };
  const wann = () =>
    cpWannFeld($('cupWann'), D, D.wo === 'ort', T(D.wo === 'ort' ? 'cup.when.now' : 'cup.when.self'), stand);
  wann();
  alt();
  // Wer von „Spielen“ kommt, hat seine Turniere vielleicht noch nicht geladen.
  cpHolen()
    .then(() => offen() && alt())
    .catch(stErr);
  if (!g) {
    cpSuche(
      'cupQ',
      'cupF',
      'cupM',
      offen,
      x => x.id === ich || D.to.has(x.id),
      (uid, name) => {
        leute.set(uid, name);
        D.to.add(uid);
        wer(true);
      },
    );
    // Mit wem man schon gespielt hat, steht gleich da, aber nicht gewählt.
    const bekannt = L => {
      for (const d of Array.isArray(L) ? L : [])
        if (d.opp && !/^[*?]$/.test(d.opp) && leute.size < 9 && !leute.has(d.opp)) leute.set(d.opp, d.oppName);
      wer();
    };
    bekannt(MT.list);
    if (!Array.isArray(MT.list))
      api('/api/matches')
        .then(L => offen() && bekannt(L))
        .catch(stErr);
  } else wer();
  s.querySelectorAll('[data-cupwo]').forEach(
    b =>
      (b.onclick = () => {
        D.wo = b.dataset.cupwo;
        wann();
      }),
  );
  for (const k of ['mode', 'rounds', 'days'])
    s.querySelectorAll(`[data-cup${k}]`).forEach(
      b =>
        (b.onclick = () => {
          const v = b.dataset['cup' + k];
          D[k] = k === 'mode' ? v : +v;
          an('cup' + k, v);
          stand();
        }),
    );
  $('cupLos').onclick = async () => {
    const b = $('cupLos');
    b.disabled = true;
    if (D.wo === 'ort' && !D.begins) {
      const ok = await cpOrt(g ? [...D.to].map(u => (u === ich ? window.__NC?.name || '' : leute.get(u))) : []);
      if (!offen()) return;
      b.disabled = false;
      if (!ok) $('cupM').textContent = T('rn.fail');
      return;
    }
    try {
      const c = await api('/api/cups', {
        method: 'POST',
        body: JSON.stringify({
          group: g?.id || '',
          to: andere(),
          me: D.to.has(ich),
          mode: D.wo === 'ort' ? 'ort' : D.mode,
          rounds: D.rounds,
          days: D.days,
          begins: D.begins,
          at: D.wo === 'ort' ? cpZeit(D) : 0,
        }),
      });
      cpMerk(c);
      if (!offen()) return;
      weiter = true;
      s.__close();
      cpSeite(c, zu);
    } catch (e) {
      stErr(e);
      if (!offen()) return;
      b.disabled = false;
      const viele = (SO.cups || []).filter(c => c.own && c.status !== 'done').length >= 5;
      $('cupM').textContent = T(viele ? 'cup.many' : 'rn.fail');
    }
  };
}

/* ---------- Vor Ort: die Namen eintragen und die Seite öffnen ----------
   Ein Turnier, in dem schon gespielt wird, bleibt unberührt. Das leere Fenster öffnet sich sofort, später ließe es der Browser nicht mehr zu. */
async function cpOrt(namen) {
  const u = new URL(window.__NC.tournament, location.origin),
    api = u.pathname + '/leitung',
    f = window.open('', '_blank'),
    ruf = async b => {
      const r = await fetch(api, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-Tournament': '1' },
          body: JSON.stringify(b),
        }),
        j = await r.json().catch(() => ({}));
      if (!r.ok && !['duplicate', 'limit', 'invalid'].includes(j.error)) throw new Error(j.error || r.status);
      return j;
    };
  u.searchParams.set('lang', LANG);
  try {
    if (namen.length) {
      let S = (await ruf({ op: 'sync' })).state;
      const da = new Set(S.players.map(p => p.name.toLowerCase()));
      for (const n of S.rounds.length || S.finished ? [] : namen) {
        const name = [...n.trim()].slice(0, 30).join('');
        if (!name || da.has(name.toLowerCase())) continue;
        const x = await ruf({ op: 'add', name, v: S.v });
        if (x.error === 'limit') break;
        if (x.state) S = x.state;
        da.add(name.toLowerCase());
      }
    }
  } catch (e) {
    stErr(e);
    f?.close();
    return false;
  }
  if (!f) return false;
  f.opener = null;
  f.location.href = u.href;
  return true;
}

/* ---------- Ein Turnier: Einladung, laufende Runde, Ergebnis ----------
   Alle sehen dieselbe Seite. Wer leitet, hat ein paar Knöpfe mehr. */
function cpSeite(c, zu) {
  let x = null,
    runde = 0,
    werten = 0,
    termin = null,
    busy = false,
    weiter = false;
  const s = hjPage(
      'cupw',
      esc(cpTitel(c)),
      `<div id="cupB"><p class="hint" role="status">${esc(T('cup.load'))}</p></div><p class="hint" id="cupE" role="alert"></p>`,
      () => weiter || zu?.(),
    ),
    offen = glOffen(s),
    box = $('cupB'),
    pfad = '/api/cups/' + c.id,
    neu = y => {
      if (JSON.stringify(y) === JSON.stringify(x)) return;
      if (y.round !== x?.round) runde = y.round;
      x = y;
      const { people, games, table, ...kurz } = y;
      cpMerk(kurz);
      mal();
    },
    weg = () => {
      cpMerk({ id: c.id, weg: true });
      if (!offen()) return;
      x = null;
      box.innerHTML = `<p class="hint">${esc(T('cup.gone'))}</p>`;
    },
    laden = async () => {
      if (busy || termin) return;
      try {
        const y = await api(pfad);
        if (offen() && !busy && !termin) neu(y);
      } catch (e) {
        if (e.status === 404) return weg();
        stErr(e);
        if (offen() && !x) box.innerHTML = `<p class="hint" role="alert">${esc(T('rn.fail'))}</p>`;
      }
    },
    // Was ein Knopf auslöst. Der Server antwortet mit dem neuen Stand oder nur mit „ok“.
    tu = async (p, method = 'POST', body) => {
      if (busy) return false;
      busy = true;
      $('cupE').textContent = '';
      try {
        const y = await api(pfad + p, { method, ...(body ? { body: JSON.stringify(body) } : {}) });
        busy = false;
        if (y.status && offen()) neu(y);
        return true;
      } catch (e) {
        busy = false;
        stErr(e);
        if (!offen()) return false;
        // Inzwischen kann jemand gezogen haben oder die Runde weitergegangen sein.
        $('cupE').textContent = T('rn.fail');
        laden();
        return false;
      }
    },
    frag = async (titel, text, yes, p, method, body, danger = true) => {
      if (await askBox(titel, { text, yes, danger })) return tu(p, method, body);
      return false;
    },
    dabei = async ja => {
      if ((await tu('/me', 'POST', { join: ja })) && offen()) {
        if (ja) return laden();
        cpMerk({ ...c, ...x, weg: !x.own });
        if (x.own) laden();
        else s.__close();
      }
    },
    name = (P, id) => (id === x.me ? T('chat.you') : P.get(id)?.name || '–'),
    gesicht = p => `<span class="cprav">${ncBild(p.uid, p.name, 64)}</span>`,
    knopf = (id, text, art = '') => `<button type="button" class="btn${art}" id="${id}">${esc(text)}</button>`,
    einladung = () => {
      const da = x.people.filter(p => p.state === 'in'),
        ort = cpVorOrt(x),
        frage = x.state === 'ask' ? [T('cup.say.ask')] : [],
        sagt = (
          ort
            ? [T('cup.say.ort', { d: cpWann(x) }), ...frage]
            : [
                x.mode === 'rr' ? T('cup.say.rr') : T('cup.say.swiss', { n: x.rounds }),
                T('cup.say.d' + x.days),
                ...(x.begins ? [T('cup.say.from', { d: cpWann(x) })] : []),
                ...frage,
              ]
        ).join(/^(zh|ja)$/.test(LANG) ? '' : ' '),
        einer = p => esc(p.id === x.me ? T('chat.you') : p.name);
      if (x.own)
        return `<p class="hint">${esc(
          x.begins
            ? cpWann(x) + ' · ' + T(ort ? 'cup.cal' : 'cup.cal.on')
            : T(da.length < 2 ? 'cup.need' : x.ask ? 'cup.open.ask' : 'cup.card.go'),
        )}</p>${termin ? `<div id="cupNeuer"></div><div class="cupTun">${knopf('cupSave', T('tour.save'), ' pri')}${knopf('cupLass', trRaw('Abbrechen'))}</div>` : ort ? knopf('cupOrt', T('cup.open'), ' pri') : knopf('cupGo', T('cup.start'), x.begins ? '' : ' pri')}
<h3 class="gl-h">${esc(T('cup.asked'))}</h3><ul class="dzListe">${x.people.map(p => `<li>${gesicht(p)}<span>${einer(p)}</span><small class="dzIst" data-stand="${p.state === 'in' ? 'done' : 'open'}">${p.state === 'in' ? icon('check') : ''}${esc(T('cup.s.' + p.state))}</small></li>`).join('')}</ul>
<div class="cupTun">${termin ? '' : knopf('cupPlan', T(x.begins ? 'cup.move' : 'cup.plan'))}${knopf('cupEnd', T('cup.cancel'))}</div>`;
      return `${pbSagt(x.by, x.state === 'ask' ? sagt : x.begins ? T('cup.joined.on', { d: cpWann(x) }) : T('cup.joined'))}
${x.state === 'ask' ? knopf('cupJa', T('cup.join'), ' pri') : ''}<div class="cupTun">${knopf('cupNein', T(x.state === 'ask' ? 'cup.no' : 'cup.undo'))}</div>
${da.length ? `<h3 class="gl-h">${esc(T('cup.in'))}</h3><ul class="cupDa">${da.map(p => `<li>${gesicht(p)}<span>${einer(p)}</span></li>`).join('')}</ul>` : ''}
<p class="hint">${esc(T(ort ? 'cup.privacy.ort' : 'cup.privacy'))}</p>`;
    },
    meine = () => {
      if (x.status !== 'run' || x.state !== 'in') return '';
      const m = x.match;
      if (m?.status === 'active')
        return `<div class="cupMein">${tdArt({ fen: tdFen('', m.uci), flip: m.my === 'b', last: m.uci.at(-1) })}<span><b>${esc(T('mt.vs', { n: m.oppName }))}</b><small>${esc(m.myTurn ? T('mt.yourturn') : T('mt.theirturn', { n: m.oppName }))}</small></span></div>
${knopf('cupPlay', T(m.myTurn && m.uci.length > 1 ? 'today.resume' : 'today.togame'), m.myTurn ? ' pri' : '')}`;
      const g = x.games.find(g => g.round === x.round && [g.w, g.b].includes(x.me));
      return `<p class="cupWarte">${esc(T(g && !g.b ? 'cup.bye' : x.round < x.rounds ? 'cup.wait' : 'cup.wait.last'))}</p>`;
    },
    paarungen = P =>
      `<ul class="cupP">${x.games
        .filter(g => g.round === runde)
        .map(g => {
          const laeuft = !g.r && g.b,
            tipp = laeuft ? x.own && x.status === 'run' && ![g.w, g.b].includes(x.me) : g.played,
            inner = `<span>${esc(name(P, g.w))}${g.b ? ` – ${esc(name(P, g.b))}` : ''}</span><small>${esc(laeuft ? T('cup.runs') : cpErg(g))}</small>`;
          return `<li${[g.w, g.b].includes(x.me) ? ' class="ich"' : ''}>${tipp ? `<button type="button" data-cupg="${g.id}"${laeuft ? ` aria-expanded="${werten === g.id}"` : ''}>${inner}${icon('chevron')}</button>` : `<div>${inner}</div>`}${
            laeuft && tipp && werten === g.id
              ? `<div class="cupWert"><small>${esc(T('cup.score'))}</small>${dzKnoepfe('cupr', Object.entries(CP_ERG), '')}</div>`
              : ''
          }</li>`;
        })
        .join('')}</ul>`,
    tabelle = P =>
      `<ol class="cupT">${x.table
        .map(z => {
          const p = P.get(z.id);
          return `<li${z.id === x.me ? ' class="ich"' : ''}><i>${z.place}</i>${gesicht(p)}<b>${esc(name(P, z.id))}${p.state === 'out' ? ` <small>${esc(T('cup.s.out'))}</small>` : ''}</b><strong>${cpPunkte(z.points)}</strong></li>`;
        })
        .join('')}</ol>${x.table.some(z => z.tie) ? `<p class="hint">${esc(T('cup.tie'))}</p>` : ''}`,
    laeuft = () => {
      const P = new Map(x.people.map(p => [p.id, p])),
        fertig = x.status === 'done';
      return `<p class="hint">${esc(
        [
          fertig ? T('cup.over') : cpRunde(x),
          ...(fertig ? [] : [cpBis(x), T('cup.ready', { a: x.ready, b: x.all })]),
          ...(fertig && x.place ? [T('tour.yourPlace', { n: x.place })] : []),
        ].join(' · '),
      )}</p>${meine()}
<div class="cup2"><section${fertig ? '' : ' class="cupVor"'}><h3 class="gl-h">${esc(T('cup.table'))}</h3>${tabelle(P)}</section><section><h3 class="gl-h">${esc(T('wm.round', { n: runde }))}</h3>${
        x.round > 1
          ? dzKnoepfe(
              'cuprd',
              Array.from({ length: x.round }, (_, i) => [String(i + 1), String(i + 1)]),
              String(runde),
            )
          : ''
      }${paarungen(P)}</section></div>
<div class="cupTun">${x.own ? (fertig ? '' : knopf('cupMehr', T('cup.longer')) + knopf('cupEnd', T('cup.end'))) + knopf('cupNeu', T('cup.new')) : ''}${!fertig && x.state === 'in' ? knopf('cupNein', T('cup.leave')) : ''}</div>`;
    },
    mal = () => {
      // Nachgeladen wird von selbst, dabei bleibt der Fokus auf demselben Knopf.
      const da = box.contains(document.activeElement) ? document.activeElement : null,
        sel = da?.id
          ? '#' + da.id
          : ['cupg', 'cuprd'].map(k => da?.dataset[k] && `[data-${k}="${da.dataset[k]}"]`).find(Boolean);
      box.innerHTML =
        x.status === 'invite' ? einladung() : x.round ? laeuft() : `<p class="hint">${esc(T('cup.over'))}</p>`;
      if (sel) box.querySelector(sel)?.focus({ preventScroll: true });
      const an = (id, f) => $(id) && ($(id).onclick = f);
      if ($('cupGo')) $('cupGo').disabled = x.in < 2;
      an('cupGo', () =>
        x.ask ? frag(T('cup.start.q'), T('cup.start.x'), T('cup.start'), '/start', 'POST', null, false) : tu('/start'),
      );
      an('cupJa', () => dabei(true));
      an('cupNein', async () => {
        if (
          x.status === 'invite' ||
          (await askBox(T('cup.leave.q'), { text: T('cup.leave.x'), yes: T('cup.leave'), danger: true }))
        )
          dabei(false);
      });
      an('cupMehr', () => tu('/extend'));
      an('cupEnd', async () => {
        const vor = x.status === 'invite';
        if (
          !(await frag(
            T(vor ? 'cup.cancel.q' : 'cup.end.q'),
            T(vor ? 'cup.cancel.x' : 'cup.end.x'),
            T(vor ? 'cup.cancel' : 'cup.end'),
            '',
            'DELETE',
          ))
        )
          return;
        if (!vor) return laden();
        cpMerk({ id: c.id, weg: true });
        if (offen()) s.__close();
      });
      an('cupNeu', () => {
        weiter = true;
        s.__close();
        cpNeu((x.group && DZ.groups?.find(g => g.id === x.group)) || null, zu);
      });
      an('cupOrt', async () => {
        $('cupOrt').disabled = true;
        const ok = await cpOrt(x.people.filter(p => p.state === 'in').map(p => p.name));
        if (!offen()) return;
        if ($('cupOrt')) $('cupOrt').disabled = false;
        $('cupE').textContent = ok ? '' : T('rn.fail');
      });
      an('cupPlan', () => {
        const d = new Date(x.at * 1000);
        termin = {
          begins: x.begins || hjToday(-7),
          time: x.at ? String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : '15:00',
          datum: false,
        };
        mal();
        cpWannFeld($('cupNeuer'), termin, cpVorOrt(x), '', () => {
          $('cupSave').disabled = !termin.begins || !cpZeitGut(termin, cpVorOrt(x));
        });
        box.querySelector('[data-cupwann][aria-pressed="true"]')?.focus({ preventScroll: true });
      });
      an('cupLass', () => {
        termin = null;
        mal();
        $('cupPlan').focus({ preventScroll: true });
      });
      an('cupSave', async () => {
        const D = termin,
          body = { begins: D.begins, at: cpVorOrt(x) ? cpZeit(D) : 0 },
          andere = x.people.some(p => p.state === 'in' && p.id !== x.me);
        if (andere && !(await askBox(T('cup.move.q'), { text: T('cup.move.x'), yes: T('tour.save') }))) return;
        termin = null;
        if (!(await tu('/plan', 'POST', body)) && offen()) mal();
      });
      an('cupPlay', () => {
        weiter = true;
        const m = x;
        // Darunter kann noch der Dozenten-Bereich liegen, die Partie steht unter „Spielen“.
        document.querySelectorAll('.pg').forEach(p => p.__done && p.__close?.());
        cpPartie(m);
      });
      box.querySelectorAll('[data-cuprd]').forEach(
        b =>
          (b.onclick = () => {
            runde = +b.dataset.cuprd;
            mal();
          }),
      );
      box.querySelectorAll('[data-cupg]').forEach(
        b =>
          (b.onclick = () => {
            const g = x.games.find(g => g.id === +b.dataset.cupg);
            if (g.r) return cpZeigen(c.id, g);
            werten = werten === g.id ? 0 : g.id;
            mal();
          }),
      );
      box.querySelectorAll('[data-cupr]').forEach(
        b =>
          (b.onclick = () => {
            const g = x.games.find(g => g.id === werten),
              P = new Map(x.people.map(p => [p.id, p]));
            frag(
              T('cup.score.q', { r: b.textContent }),
              T('cup.score.x', { a: name(P, g.w), b: name(P, g.b) }),
              T('cup.score'),
              '/games/' + g.id,
              'POST',
              { result: b.dataset.cupr },
            );
          }),
      );
    };
  laden().then(() => {
    if (x?.status !== 'done' || x.state !== 'in' || x.seen) return;
    api(pfad + '/seen', { method: 'POST' })
      .then(() => cpMerk({ ...(SO.cups || []).find(y => y.id === c.id), seen: true }))
      .catch(stErr);
  });
  glTakt(offen, CP_TAKT, () => x && x.status !== 'done' && !document.querySelector('#askw:not(.hide)') && laden());
}
// Eine beendete Partie des Turniers zum Durchblättern
async function cpZeigen(id, g) {
  const s = hjPage('cupg', '', `<p class="hint" role="status">${esc(T('cup.load.g'))}</p>`),
    offen = glOffen(s),
    box = s.querySelector('.ced-b');
  try {
    const x = { fen: '', side: 'w', ...(await api(`/api/cups/${id}/games/${g.id}`)) };
    if (!offen()) return;
    const kopf = s.querySelector('.pgH');
    kopf.textContent = `${x.white} – ${x.black}`;
    kopf.classList.remove('hide');
    box.innerHTML = `<p class="hint">${esc([cpErg(g), T('mt.reason.' + (x.reason || 'draw'))].join(' · '))}</p>${x.moves ? dzfTafel('') : `<p>${esc(T('cup.nomoves'))}</p>`}`;
    if (!x.moves) return;
    const N = dzfNamen(x);
    let at = 0;
    const geh = (i, fokus) => {
      at = Math.max(0, Math.min(N.length, i));
      dzfTafelMal(x, N, at);
      if (fokus) s.querySelector(fokus)?.focus({ preventScroll: true });
    };
    dzfTafelAn(x, N, () => at, geh);
    geh(0);
  } catch (e) {
    stErr(e);
    if (offen()) box.innerHTML = `<p class="hint" role="alert">${esc(T('rn.fail'))}</p>`;
  }
}
// War „Heute“ schneller als dieser Teil, fehlen dort noch die Turnierkarten.
mehrDanach(() => SO.cups?.length && cpMalen());
