/* ================= Dozenten-Bereich =================
   Zugang im Kopf des eigenen Profils, nur für Gruppenadministration in Nextcloud. Der Server prüft das bei jeder Abfrage noch einmal
   (GroupController). Je Gruppe eine Reihe: neue Aufgabe, gemeinsam lösen (65g-gemeinsam.js), Klassenrunde (65i-klassenrunde.js), Turnier (65h-turnier.js), dahinter die laufenden. Ganz oben stehen die Analysen (65k-analyseseite.js), darunter je Gruppe gezeigte Partien (65f-partie-besprechen.js) und die Mitglieder.
   Wie die Aufgaben bei den Lernenden ankommen, steht in 40c-aufgaben.js. Alles zur Partie mit Fragen: 65e-partie-aufgeben.js. */
const dzKnopf = () =>
  window.__NC?.teach
    ? `<button type="button" class="tdStreak" id="prDozent" title="${esc(T('dz.title'))}">${icon('users')}<span>${esc(T('dz.title'))}</span></button>`
    : '';
const DZ = { groups: [], neu: null };
const dzKurzTag = due => T('dz.until', { d: dzTag(due, { weekday: 'short', day: 'numeric', month: 'short' }) });
function dzGruppe(g, i) {
  const n = g.members.length,
    karten = [
      ...(n ? [{ id: 'neu', t: T('dz.new'), r: T('dz.new.sub'), art: { ic: 'plus' }, attr: `data-dzneu="${i}"` }] : []),
      ...(glAndere(g) ? [glKachel(g, i), klKachel(g, i), cpKachel(g, i)] : []),
      ...(g.tasks || []).map(t => ({
        id: 't' + t.id,
        t: dzTitel(t),
        r: dzKurzTag(t.due),
        art: dzArt(t),
        // Der Haken kommt, wenn alle fertig sind.
        done: t.done.length === t.to.length,
        attr: `data-dztask="${t.id}"`,
      })),
    ],
    zahl = T(n === 1 && !g.more ? 'dz.count1' : 'dz.count', { n: g.more ? n + '+' : n });
  return `<div class="dzGruppe">${
    karten.length
      ? tdGroup('dzG' + i, g.name, karten, true, zahl)
      : `<section class="tdGroup"><div class="tdGroupH"><h3>${esc(g.name)}</h3><small>${esc(zahl)}</small></div></section>`
  }${tdGroup('dzP' + i, T('pb.row'), (g.talks || []).map(pbKarte), true)}${n ? `<div data-dzweak="${i}">${dzSchwer(g, i)}</div>` : ''}${
    n
      ? `<ul class="dzListe">${g.members.map(m => `<li><span class="cprav">${ncBild(m.uid, m.name, 64)}</span><span>${esc(m.name)}</span></li>`).join('')}</ul>`
      : ''
  }</div>`;
}
/* ---------- Was der ganzen Gruppe schwerfällt ----------
   Nur Werte der Gruppe, nie von Einzelnen (GroupWeak.php). weak: null, solange zu wenige genug geübt haben, leer, wenn nichts schwerfällt.
   Kommt nach der Übersicht. Bis dahin und ohne Netz fehlt die Reihe einfach. */
function dzSchwer(g, i) {
  if (!DZ.weak?.has(g.id)) return '';
  const L = DZ.weak.get(g.id);
  return L
    ? tdGroup(
        'dzW' + i,
        T('dz.weak'),
        L.filter(x => dzWahl('tac').includes(x.item)).map(x => ({
          id: 'w' + x.item,
          t: T('theme.' + x.item),
          r: T('dz.weak.r', { n: x.of10 }),
          art: dzArt({ kind: 'tac', item: x.item }),
          attr: `data-dzub="${x.item}"`,
        })),
        true,
      )
    : `<section class="tdGroup"><div class="tdGroupH"><h3>${esc(T('dz.weak'))}</h3></div><p class="hint">${esc(T('dz.weak.few'))}</p></section>`;
}
async function dzSchwerLoad(w) {
  const zeig = () =>
    w.querySelectorAll('[data-dzweak]').forEach(el => {
      const g = DZ.groups[+el.dataset.dzweak];
      el.innerHTML = dzSchwer(g, el.dataset.dzweak);
      el.querySelectorAll('[data-dzub]').forEach(b => (b.onclick = () => dzNeu(g, w, b.dataset.dzub)));
    });
  zeig();
  try {
    DZ.weak = new Map((await api('/api/groups/weak')).groups.map(x => [x.id, x.weak]));
    if (w.isConnected) zeig();
  } catch (e) {
    stErr(e);
  }
}
async function dzOpen() {
  const w = hjPage('dozw', esc(T('dz.title')), `<p class="hint" role="status">${esc(T('dz.load'))}</p>`);
  await dzPaint(w);
}
async function dzPaint(w, fokus) {
  const box = w.querySelector('.ced-b');
  try {
    // Turniere sind nicht an eine Gruppe gebunden. Kommen sie nicht, bleibt der Rest trotzdem nutzbar.
    const cups = api('/api/cups').catch(stErr),
      blatt = daLaden().catch(stErr);
    DZ.groups = (await api('/api/groups')).groups;
    SO.cups = (await cups)?.cups || SO.cups;
    await blatt;
  } catch (e) {
    box.innerHTML = `<p class="hint" role="alert">${esc(T('dz.fail'))}</p>`;
    return;
  }
  box.innerHTML = daReiheDozent() + DZ.groups.map(dzGruppe).join('');
  daReiheBind(box, w);
  box.querySelectorAll('[data-dzneu]').forEach(b => (b.onclick = () => dzNeu(DZ.groups[+b.dataset.dzneu], w)));
  box.querySelectorAll('[data-dzgl]').forEach(b => (b.onclick = () => glAuf(DZ.groups[+b.dataset.dzgl], w)));
  box.querySelectorAll('[data-dzkl]').forEach(b => (b.onclick = () => klAuf(DZ.groups[+b.dataset.dzkl], w)));
  box.querySelectorAll('[data-dzcup]').forEach(b => (b.onclick = () => cpAuf(DZ.groups[+b.dataset.dzcup], w)));
  box.querySelectorAll('[data-dztask]').forEach(
    b =>
      (b.onclick = () => {
        const g = DZ.groups.find(g => g.tasks?.some(t => t.id === +b.dataset.dztask));
        dzAufgabe(
          g,
          g.tasks.find(t => t.id === +b.dataset.dztask),
          w,
        );
      }),
  );
  box.querySelectorAll('[data-pbd]').forEach(
    b =>
      (b.onclick = () =>
        pbSchreiben(
          DZ.groups.flatMap(g => g.talks || []).find(x => x.id === +b.dataset.pbd),
          () => dzPaint(w, `[data-pbd="${b.dataset.pbd}"]`),
        )),
  );
  if (fokus) box.querySelector(fokus)?.focus({ preventScroll: true });
  dzSchwerLoad(w);
}

/* ---------- Eine laufende Aufgabe: wer ist fertig, bis wann, zurücknehmen ----------
   Die Reihenfolge ist die der Gruppe, nicht die des Könnens. Wie viele jemand gelöst hat, gibt der Server nicht heraus.
   Bei einer Partie mit Fragen stehen hier die Antworten (dzfLesen). */
function dzStand(g, t) {
  const da = g.members.filter(m => t.to.includes(m.uid));
  return `<div class="tdGroupH"><h3>${esc(T('dz.state'))}</h3><small>${esc(T('dz.ready', { n: t.done.length, m: t.to.length }))}</small></div>
<ul class="dzListe">${da
    .map(m => {
      const s = t.done.includes(m.uid) ? 'done' : t.begun.includes(m.uid) ? 'begun' : 'open';
      return `<li><span class="cprav">${ncBild(m.uid, m.name, 64)}</span><span>${esc(m.name)}</span><small class="dzIst" data-stand="${s}">${s === 'done' ? icon('check') : ''}${esc(T('dz.is.' + s))}</small></li>`;
    })
    .join('')}</ul>`;
}
function dzAufgabe(g, t, w) {
  const s = hjPage(
    'dzaw',
    esc(dzTitel(t)),
    `<p class="hint">${esc([g.name, t.goal > 1 && t.kind !== 'game' ? T('dz.goal', { n: t.goal }) : '', T('dz.until', { d: dzTag(t.due) })].filter(Boolean).join(' · '))}</p>
<section class="tdGroup" id="dzStand"></section>
<button type="button" class="btn" id="dzDruck">${icon('print')} ${esc(T('dr.t'))}</button>
<button type="button" class="btn" id="dzWeg">${icon('trash')} ${esc(T('dz.take'))}</button>`,
  );
  let k = 0;
  const zeig = (g, t) => {
    const box = s.querySelector('#dzStand');
    box.innerHTML = t.kind === 'game' ? dzfLesen(g, t, k) : dzStand(g, t);
    box.querySelectorAll('[data-dzfnr]').forEach(
      b =>
        (b.onclick = () => {
          k = +b.dataset.dzfnr;
          zeig(g, t);
          box.querySelector(`[data-dzfnr="${k}"]`).focus({ preventScroll: true });
        }),
    );
  };
  zeig(g, t);
  // Seit dem Öffnen der Übersicht kann jemand weitergekommen sein.
  api('/api/groups')
    .then(j => {
      const g2 = j.groups.find(x => x.id === g.id),
        t2 = g2?.tasks.find(x => x.id === t.id);
      if (t2 && s.isConnected) zeig(g2, t2);
    })
    .catch(stErr);
  $('dzDruck').onclick = () => drOpen(g, t);
  $('dzWeg').onclick = async () => {
    const ok = await askBox(T('dz.take.q'), {
      text: T('dz.take.x'),
      yes: T('dz.take'),
      danger: true,
      run: () => api('/api/groups/tasks/' + t.id, { method: 'DELETE' }),
    });
    if (!ok) return;
    s.__close?.();
    dzPaint(w, `#dzG${DZ.groups.indexOf(g)} .tdCard`);
  };
}

/* ---------- Neue Aufgabe: eine Seite, vier Fragen ---------- */
const DZ_ZAHL = [3, 5, 10],
  DZ_KURZ = 4;
// Was es je Art zu wählen gibt, das Übliche zuerst
const dzWahl = kind =>
  ({
    tac: () => [
      'fork',
      'pin',
      'skewer',
      'discoveredAttack',
      'mateIn1',
      'mateIn2',
      'mateIn3',
      'backRankMate',
      'hangingPiece',
      'trappedPiece',
      'deflection',
      'attraction',
      'doubleCheck',
      'sacrifice',
      'promotion',
      'defensiveMove',
    ],
    opening: () => REP.map((r, i) => String(i)),
    end: () => ENDG.map(e => e.id),
    card: () => LP_SKILLS.map((s, i) => String(i + 1)).filter(id => LP_DECK[id]?.some(r => lpActive(+id, r))),
    pos: () => [],
    game: () => [],
  })[kind]();
const DZ_ART = { game: 'archive', tac: 'puzzle', opening: 'book', end: 'crown', card: 'bulb', pos: 'edit' };
const dzArten = () =>
  Object.keys(DZ_ART).map(kind => ({
    id: kind,
    t: T(
      {
        tac: 'sub.tactics',
        opening: 'theme.opening',
        end: 'theme.endgame',
        card: 'dz.card',
        pos: 'dz.pos',
        game: 'dzf.k',
      }[kind],
    ),
    r: kind === 'game' ? T('dzf.with') : kind === 'pos' ? T('dz.own') : T('dz.choices', { n: dzWahl(kind).length }),
    art: { ic: DZ_ART[kind] },
    attr: `data-dzkind="${kind}" aria-pressed="${DZ.neu.kind === kind}"`,
  }));
const dzKnoepfe = (name, L, an) =>
  `<div class="dzWahl">${L.map(([v, t]) => `<button type="button" data-${name}="${esc(v)}" aria-pressed="${v === an}">${esc(t)}</button>`).join('')}</div>`;
function dzWas() {
  const D = DZ.neu,
    alle = dzWahl(D.kind);
  if (D.kind === 'game') return dzfWas(D);
  if (D.kind === 'pos')
    return `<label for="dzFen">${esc(T('dz.fen'))}</label><input type="text" id="dzFen" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(D.text)}">
<div id="dzBrett"></div><label for="dzSol">${esc(T('dz.sol'))}</label><input type="text" id="dzSol" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(D.sol)}"><p class="hint" id="dzPosMsg" role="status"></p>`;
  // Die gewählte bleibt sichtbar, auch wenn sie erst unter „Mehr“ steht.
  const kurz = D.mehr || alle.length <= DZ_KURZ + 1 ? alle : alle.slice(0, DZ_KURZ);
  return (
    `<h3 class="gl-h">${esc(T('dz.topic'))}</h3>` +
    dzKnoepfe(
      'dzitem',
      [
        ...kurz.map(item => [item, dzTitel({ kind: D.kind, item })]),
        ...(kurz.length < alle.length ? [['+', T('dz.more')]] : []),
      ],
      D.item,
    ) +
    (['tac', 'card'].includes(D.kind)
      ? dzKnoepfe(
          'dzgoal',
          DZ_ZAHL.map(n => [n, T('dz.goal', { n })]),
          D.goal,
        )
      : '')
  );
}
const dzTage = () => [
  [hjToday(-1), T('dz.tomorrow')],
  [hjToday(-7), T('dz.week')],
  [hjToday(-14), T('dz.weeks')],
];
// thema: das Taktikthema, wenn es schon feststeht. vor: was aus einer Analyse schon mitkommt (65k-analyseseite.js)
function dzNeu(g, w, thema = 'fork', vor = {}) {
  // Alle sind gewählt, nur man selbst nicht.
  const D = (DZ.neu = {
    kind: 'tac',
    item: thema,
    goal: 5,
    to: new Set(g.members.map(m => m.uid).filter(u => u !== window.__NC?.uid)),
    due: hjToday(-7),
    datum: false,
    mehr: dzWahl('tac').indexOf(thema) >= DZ_KURZ,
    text: '',
    sol: '',
    pos: null,
    lauf: 0,
    quiz: dzfEntwurf(),
    ...vor,
  });
  const s = hjPage(
      'dznw',
      esc(T('dz.new')),
      `${tdGroup('dzKind', T('dz.what'), dzArten(), true)}<div id="dzWas"></div>
<h3 class="gl-h">${esc(T('dz.who'))}</h3><div class="dzLeute">${g.members
        .map(m => dzKopf(m, `data-dzto="${esc(m.uid)}"`, D.to.has(m.uid)))
        .join('')}</div>
<h3 class="gl-h">${esc(T('dz.when'))}</h3><div id="dzWann"></div>
<button type="button" class="btn pri" id="dzGeben"></button><button type="button" class="btn" id="dzBlatt">${icon('print')} ${esc(T('dr.t'))}</button><p class="hint" id="dzMsg" role="alert"></p>`,
    ),
    los = $('dzGeben'),
    an = (sel, f) => s.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', String(f(b)))),
    stand = () => {
      const n = D.to.size,
        fertig = (D.kind !== 'pos' || D.pos) && (D.kind !== 'game' || dzfBereit(D.quiz));
      los.textContent = n === 1 ? T('dz.give1', { n: g.members.find(m => D.to.has(m.uid)).name }) : T('dz.give', { n });
      los.disabled = !n || !D.due || !fertig;
      // Drucken geht auch, ohne die Aufgabe jemandem zu geben.
      $('dzBlatt').disabled = !fertig;
      $('dzMsg').textContent = '';
    },
    was = () => {
      $('dzWas').innerHTML = dzWas();
      if (D.kind === 'pos') dzStellung(D, stand);
      if (D.kind === 'game') dzfWasBind(D, was);
      s.querySelectorAll('[data-dzitem]').forEach(
        b =>
          (b.onclick = () => {
            if (b.dataset.dzitem === '+') {
              const n = D.mehr ? 0 : DZ_KURZ;
              D.mehr = true;
              was();
              return s.querySelectorAll('[data-dzitem]')[n].focus();
            }
            D.item = b.dataset.dzitem;
            an('[data-dzitem]', x => x === b);
          }),
      );
      s.querySelectorAll('[data-dzgoal]').forEach(
        b =>
          (b.onclick = () => {
            D.goal = +b.dataset.dzgoal;
            an('[data-dzgoal]', x => x === b);
          }),
      );
      stand();
    },
    wann = () => {
      $('dzWann').innerHTML =
        dzKnoepfe('dzdue', [...dzTage(), ['+', T('dz.date')]], D.datum ? '+' : D.due) +
        (D.datum
          ? `<input type="date" id="dzDatum" aria-label="${esc(T('dz.date'))}" min="${hjToday()}" max="${hjToday(-365)}" value="${D.due}">`
          : '');
      s.querySelectorAll('[data-dzdue]').forEach(
        b =>
          (b.onclick = () => {
            D.datum = b.dataset.dzdue === '+';
            if (!D.datum) D.due = b.dataset.dzdue;
            D.due ||= hjToday(-7);
            wann();
            (D.datum ? $('dzDatum') : s.querySelector(`[data-dzdue="${D.due}"]`)).focus();
          }),
      );
      if (D.datum)
        $('dzDatum').onchange = e => {
          D.due = e.target.validity.valid ? e.target.value : '';
          stand();
        };
      stand();
    };
  s.querySelectorAll('[data-dzkind]').forEach(
    b =>
      (b.onclick = () => {
        if (D.kind === b.dataset.dzkind) return;
        D.kind = b.dataset.dzkind;
        D.item = dzWahl(D.kind)[0] || '';
        D.mehr = false;
        an('[data-dzkind]', x => x === b);
        was();
      }),
  );
  s.querySelectorAll('[data-dzto]').forEach(
    b =>
      (b.onclick = () => {
        const uid = b.dataset.dzto;
        if (!D.to.delete(uid)) D.to.add(uid);
        b.setAttribute('aria-pressed', String(D.to.has(uid)));
        stand();
      }),
  );
  $('dzBlatt').onclick = () =>
    drOpen(g, {
      kind: D.kind,
      item: D.item,
      goal: D.goal,
      due: D.due,
      ...(D.kind === 'pos' ? D.pos : {}),
      ...(D.kind === 'game' ? { quiz: dzfPaket(D.quiz) } : {}),
    });
  los.onclick = async () => {
    los.disabled = true;
    const viele = ['tac', 'card'].includes(D.kind);
    try {
      const { id } = await api('/api/groups/tasks', {
        method: 'POST',
        body: JSON.stringify({
          group: g.id,
          to: [...D.to],
          kind: D.kind,
          item: D.item,
          goal: viele ? D.goal : 1,
          due: D.due,
          ...(D.kind === 'pos' ? D.pos : {}),
          ...(D.kind === 'game' ? { quiz: dzfPaket(D.quiz) } : {}),
        }),
      });
      if (D.kind === 'game') ls.set(dzfEKey(), 'null');
      s.__close?.();
      // Wer selbst in der Gruppe ist, hat sie vielleicht auch bekommen.
      dzLoad().catch(stErr);
      await dzPaint(w, `[data-dztask="${id}"]`);
    } catch (e) {
      stErr(e);
      if (!s.isConnected) return;
      los.disabled = false;
      $('dzMsg').textContent = T('rn.fail');
    }
  };
  was();
  wann();
}

/* ---------- Eigene Stellung ----------
   Eine Aufgabe beginnt immer mit dem Zug des Gegners. Zur eingegebenen Stellung wird deshalb einer gesucht, der zu ihr führt. */
function dzVorher(fen) {
  const [brett, dran, rochade, ep, , nr] = fen.split(' '),
    er = dran === 'w' ? 'b' : 'w',
    ziel = new Chess(fen),
    probe = (figur, von, nach) => {
      const g = new Chess(fen);
      g.remove(nach);
      g.put(figur, von);
      const f = g.fen().split(' ')[0],
        davor = [f, er, rochade, '-', 0, er === 'b' ? Math.max(1, nr - 1) : nr].join(' '),
        a = new Chess();
      if (!a.load(davor)) return null;
      // Vor seinem Zug darf unser König nicht schon im Schach stehen.
      const b = new Chess();
      if (!b.load([f, dran, rochade, '-', 0, 1].join(' ')) || b.in_check()) return null;
      const m = a.moves({ verbose: true }).find(m => m.from === von && m.to === nach && !m.promotion);
      if (!m || !a.move(m)) return null;
      const [x, y, z, e] = a.fen().split(' ');
      return x === brett && y === dran && z === rochade && e === ep ? { fen: davor, zug: von + nach } : null;
    },
    felder = ziel.SQUARES;
  // Ein Schlagen en passant geht nur nach genau diesem Doppelschritt.
  if (ep !== '-') {
    const nach = ep[0] + (er === 'w' ? 4 : 5),
      p = ziel.get(nach);
    return p && p.type === 'p' && p.color === er ? probe(p, ep[0] + (er === 'w' ? 2 : 7), nach) : null;
  }
  // Am liebsten zieht eine Figur, zuletzt der Bauer.
  const seine = felder
    .map(f => [f, ziel.get(f)])
    .filter(([, p]) => p?.color === er)
    .sort((a, b) => 'nbrqkp'.indexOf(a[1].type) - 'nbrqkp'.indexOf(b[1].type));
  for (const [nach, p] of seine)
    for (const von of felder) {
      if (ziel.get(von)) continue;
      const x = probe(p, von, nach);
      if (x) return x;
    }
  return null;
}
// Züge, wie man sie schreibt: „Sf3“, „1. Nf3“ oder „g1f3“. Liefert Züge für das Brett oder null.
function dzZuege(fen, text) {
  // Der längste Name zuerst: Auf Russisch ist „К“ der Springer und „Кр“ der König.
  const namen = Object.entries(PL).sort((a, b) => b[1].length - a[1].length),
    figur = s => {
      const f = namen.find(([, n]) => n && s.startsWith(n));
      return f ? f[0] + s.slice(f[1].length) : s;
    },
    g = new Chess(fen),
    out = [],
    L = String(text)
      .replace(/\d+\.+/g, ' ')
      .replace(/[!?]+/g, '')
      .split(/[\s,;–]+/)
      .filter(Boolean);
  for (const x of L) {
    const eigen = figur(x).replace(/=(.+)/, (_, y) => '=' + figur(y)),
      m = g.move(eigen, { sloppy: true }) || g.move(x, { sloppy: true });
    if (!m) return null;
    out.push(m);
  }
  return out;
}
function dzStellung(D, stand) {
  const sag = k => ($('dzPosMsg').textContent = k ? T(k) : ''),
    brett = () => {
      const fen = D.text.trim();
      $('dzBrett').innerHTML = D.gut ? tdArt({ fen, flip: fen.split(' ')[1] === 'b' }) : '';
    },
    loesung = () => {
      D.pos = null;
      const L = D.gut && D.sol.trim() ? dzZuege(D.text.trim(), D.sol) : [];
      if (L?.length) {
        // Den letzten Zug macht immer die lernende Person.
        const z = L.slice(0, 7);
        if (z.length % 2 === 0) z.pop();
        D.pos = { fen: D.vor.fen, moves: [D.vor.zug, ...z.map(m => m.from + m.to + (m.promotion || ''))].join(' ') };
      }
      sag(L ? '' : 'dz.sol.bad');
      stand();
    };
  $('dzSol').oninput = e => {
    D.sol = e.target.value;
    D.lauf++;
    loesung();
  };
  $('dzFen').oninput = e => {
    const lauf = ++D.lauf,
      fen = (D.text = e.target.value).trim(),
      ok = new Chess().validate_fen(fen).valid && !new Chess(fen).game_over();
    D.vor = ok ? dzVorher(fen) : null;
    D.gut = !!D.vor;
    D.sol = $('dzSol').value = '';
    brett();
    loesung();
    if (!D.gut) return sag(fen ? 'dz.fen.bad' : '');
    // Ein Vorschlag, den man überschreiben kann
    vorschlag(fen, lauf);
  };
  const vorschlag = async (fen, lauf) => {
    sag('dz.sol.wait');
    const r = await evalPos(fen, 1200).catch(() => null);
    if (lauf !== D.lauf || !$('dzSol')) return;
    const g = new Chess(fen),
      matt = Math.abs(r?.mate || 0),
      pv = (r?.pv || []).slice(0, matt && matt <= 3 ? 2 * matt - 1 : 1);
    D.sol = $('dzSol').value = pv.map(u => de(mvUci(g, u).san)).join(' ');
    loesung();
  };
  brett();
  if (D.text) loesung();
  if (D.gut && !D.sol) vorschlag(D.text, D.lauf);
}

/* ---------- Lernende: eine Aufgabe beginnen ---------- */
function dzGo(t) {
  if (t.kind === 'game') return dzfPlay(t);
  if (t.kind === 'tac') return tdGo({ action: 'tac', theme: t.item });
  if (t.kind === 'end') return tdGo({ action: 'end', eg: t.item });
  if (t.kind === 'card') return lpFree(+t.item, true);
  if (t.kind === 'opening') {
    const r = REP[t.item],
      count = ST_LEARNING.sections(r.line, r.side).at(-1);
    return olStart(olSpec(+t.item) || { rep: +t.item, count, stage: 'recall', review: true, mentor: coach().id });
  }
  soPlay({
    id: null,
    fen: t.fen,
    moves: t.moves,
    rating: '',
    themes_de: [T('dz.by', { n: t.from.name })],
    task: t.id,
  });
}

/* ---------- Lernende: Was sieht mein Dozent? ---------- */
/* Genau das, was der Server herausgibt (Tasks.php, Groups.php, Talks.php, Live.php und GroupWeak.php, geprüft in tests/aufgaben.php). L: ein Dozent oder mehrere, dann wählt man oben. */
function dzSieht(L) {
  const s = hjPage('dzsw', esc(T('dz.sees.t')), ''),
    zeig = i => {
      s.querySelector('.ced-b').innerHTML =
        (L.length > 1
          ? `<div class="dzLeute">${L.map((x, k) => dzKopf(x, `data-dzsee="${k}"`, k === i)).join('')}</div>`
          : '') + dzSiehtText(L[i]);
      pbReihe(s.querySelector('#pbMeine'), L[i]);
      daReihe(s.querySelector('#daMeine'), L[i]);
      s.querySelectorAll('[data-dzsee]').forEach(
        b =>
          (b.onclick = () => {
            zeig(+b.dataset.dzsee);
            s.querySelector(`[data-dzsee="${b.dataset.dzsee}"]`).focus();
          }),
      );
    };
  zeig(0);
}
// Ein Gesicht mit Namen darunter, zum Antippen
const dzKopf = (m, attr, an) =>
  `<button type="button" ${attr} aria-pressed="${an}"><span class="cprav">${ncBild(m.uid, m.name, 64)}</span><span>${esc(m.name)}</span></button>`;
function dzSiehtText(from) {
  const n = dzVor(from.name),
    liste = (keys, ic, art) =>
      `<ul class="dzListe dzSieht${art}">${keys.map(k => `<li>${icon(ic)}<span>${esc(T(k, { n }))}</span></li>`).join('')}</ul>`;
  return `<p class="hint">${esc(from.name)} · ${esc(from.group)}</p>
<h3 class="gl-h">${esc(T('dz.yes', { n }))}</h3>${liste(['dz.yes.name', 'dz.yes.task', 'dz.yes.state', 'dz.yes.answer', 'dz.yes.games', 'dz.yes.live', 'dz.yes.round', 'dz.yes.cup', 'dz.yes.weak'], 'check', '')}<div id="pbMeine"></div><div id="daMeine"></div>
<h3 class="gl-h">${esc(T('dz.no', { n }))}</h3>${liste(['dz.no.elo', 'dz.no.games', 'dz.no.human', 'dz.no.rest'], 'x', ' dzNein')}
<p class="hint">${esc(T('dz.leave', { n }))}</p>`;
}
