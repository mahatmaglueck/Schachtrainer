/* ================= Spielen: Auswahl ohne Brett, Schnellstart, gemeinsame Einrichtung =================
   „Spielen“ öffnet zuerst die Auswahl (body.spsel, kein Brett). Erst Start, Fortsetzen oder eine
   konkrete Freundespartie zeigen #board. Ein gespeicherter Botstand (ot-spsave) wird beim Anzeigen
   nur gelesen; ersetzt wird er erst nach Bestätigung („Partie ersetzen“) und erfolgreichem Start. */
const SPV = {
  sel: true,
  w: null, // Farbe und Zeit, auf einer Gegnerkarte gewählt und noch nicht gespielt
  ask: null, // Dieser Gegner fragt gerade nach einer Revanche.
  frei: null, // Über den Knopf „Gegner“ gewählt und noch nicht gespielt
  zweck: '', // Was ein Tipp auf der Seite „Gegner“ tut: '' öffnet die Karte, 'wahl' wählt für die nächste Partie, 'ueben' übt gegen ihn
  grp: 'reise',
  y: 0,
  eng: 'checking',
  retry: {},
  sent: {},
};
function spS(de, en, o) {
  let s = stT([de, en]);
  if (o) for (const k in o) s = s.split('{' + k + '}').join(o[k]);
  return s;
}
function spRaw() {
  try {
    const R = JSON.parse(ls.get('ot-spsave', '') || 'null');
    if (!R || !R.m || !R.m.length || Date.now() - R.ts > 14 * 864e5) return null;
    return R;
  } catch (e) {
    return null;
  }
}
function spOpp(id) {
  return id ? allOpp().find(c => c.id == id) : null;
}
function spOk(c) {
  return !!c && (!c.bot || c.status == 'ready') && !hjLocked(c.id);
}
function spPlace(c) {
  const ch = HCH.find(x => x.boss == c.id);
  if (ch && ch.id == 'dorf') return stT(['Bauernhain', 'Pawnhollow']);
  return ch ? HL(ch, 't') : c.sub || '';
}
function spElo(c) {
  return c && c.elo ? Number(c.elo).toLocaleString(LANG || 'de') + ' Elo' : '';
}
function spColTx(c) {
  return c == 'b' ? stT(['Schwarz', 'Black']) : c == 'r' ? stT(['Zufall', 'Random']) : stT(['Weiß', 'White']);
}
function spTcTx(tc) {
  return !tc || tc == 'off' ? spS('ohne Uhr', 'no clock') : tc;
}
function spTcHint(tc) {
  const [m, s] = tc.split('+');
  return spS('{m} Minuten plus {s} Sekunden je Zug', '{m} minutes plus {s} seconds per move', { m, s });
}
function spCand() {
  if (chosen()) return curChar();
  const L = allOpp();
  return L.find(c => c.id == 'lotte' && spOk(c)) || L.find(spOk) || null;
}
// Passender Gegner: der zuletzt gewählte, solange er zur eigenen Stärke passt. Sonst der nächste freie aus der Reise.
function spFit() {
  const last = spCand(),
    elo = hjEloShown(),
    gap = c => Math.abs(c.elo - elo);
  if (!elo || (chosen() && last && (!last.elo || gap(last) <= 300))) return last;
  return (
    spLists()
      .reise.filter(c => spOk(c) && c.elo)
      .sort((a, b) => gap(a) - gap(b))[0] || last
  );
}
/* Freie Partie: gewählt oder zuletzt gespielt, sonst der nächste passende. Wer in der Geschichte gerade dran ist, bleibt außen vor,
   denn gegen ihn zählt jede Partie als Duell (spStep). Kennt jemand erst diesen einen, geht es trotzdem mit einem Tipp los. */
function spFrei() {
  const w = spOpp(SPV.frei);
  if (spOk(w)) return w;
  const ok = c => spOk(c) && !c.wc && !spStep(c.id),
    last = spCand(),
    elo = hjEloShown() || last?.elo || 0,
    gap = c => Math.abs((c.elo || elo) - elo),
    L = spLists();
  if (chosen() && ok(last) && gap(last) <= 300) return last;
  return (
    L.reise
      .concat(L.spezial)
      .filter(ok)
      .sort((a, b) => gap(a) - gap(b))[0] || last
  );
}
function spAv(c, big) {
  return `<span class="oav${big ? ' big' : ''}"${hjAv(c.id)}>${esc(c.e)}</span>`;
}

/* Belegte Einordnung des Gegners: eigene Bilanz, sonst Vergleich mit der eigenen Wertung, sonst nichts. */
function spRec(c) {
  if (!c) return '';
  const r = (SP.rec || {})[c.bot ? c.n + '-Bot' : c.n],
    n = r ? r.w + r.d + r.l : 0;
  let t = '';
  if (n) t = T('sp.rec', { n: c.n, w: r.w, d: r.d, l: r.l });
  else {
    let me = null;
    try {
      me = hjRating();
    } catch (e) {
      stErr(e);
    }
    if (me && c.elo) {
      const d = c.elo - me,
        o = { n: c.n, r: Number(me).toLocaleString(LANG || 'de') };
      t = T(d > 150 ? 'sp.cmp.up' : d < -150 ? 'sp.cmp.down' : 'sp.cmp.even', o);
    }
  }
  return t ? `<p class="hint sprec" id="sprec">${esc(t)}</p>` : '';
}
/* Deine Partien gegen diesen Gegner als dezente Kreise (Wunsch von René, 26.12.2026): links die Lupe zu allen, dann jede einzeln, die neueste zuerst. */
function spKreise(c) {
  const L = krPartien(c),
    alle = esc(T('kr.alle', { n: c.n }));
  return L.length
    ? `<div class="spKr" role="group" aria-label="${esc(T('kr.gegen', { n: c.n }))}"><button type="button" class="kr" data-spkr="${esc(c.id)}" aria-label="${alle}" title="${alle}">${icon('search')}</button>${L.join('')}</div>`
    : '';
}
function spKreiseBind(el) {
  const zurueck = (y, sel) => () => {
    goTab('spielen');
    window.scrollTo(0, y);
    $('scur').querySelector(sel)?.focus({ preventScroll: true });
  };
  el.querySelectorAll('.spKr button').forEach(
    b =>
      (b.onclick = () => {
        SPV.back = null;
        if (b.dataset.spkr) return cpOpen(b.dataset.spkr, 'games');
        const y = window.scrollY;
        pvAnalyse(+b.dataset.kr);
        pvBackTo(zurueck(y, `[data-kr="${+b.dataset.kr}"]`));
      }),
  );
}
/* Erste Karte: laufende Partie fortsetzen oder Schnellstart gegen den benannten Gegner */
function spInvitation(c) {
  if (!c || c.bot || c.custom || !FX_ID.includes(c.id) || CUST[c.id]?.say?.start?.length) return '';
  const o = c.n && HJ.s?.opp?.[c.id];
  const text = o?.firstWin
    ? T('meet.win', { d: chainDate(o.firstWin / 1000) })
    : o?.firstStand && !o.w
      ? T('meet.stand', { d: chainDate(o.firstStand / 1000) })
      : o?.l >= 2 && !o.w
        ? T('meet.again')
        : T('invite.' + c.id);
  return text;
}
// Nur in der freien Bot-Auswahl. Keine Hinweise während des Spiels.
function spLearningGoal() {
  const log = HJ.s?.study;
  if (!log) return '';
  const day = k => log.practised?.[k] || '';
  return (
    ['mate', 'take', 'hold']
      .filter(k => day(k) && day(k) >= hjToday(7) && day(k) <= hjToday())
      .sort((a, b) => day(b).localeCompare(day(a)))[0] || ''
  );
}
function spLearningResult(g, my, goal) {
  if (!goal) return '';
  const moves = g.history({ verbose: true });
  if (goal === 'mate') {
    const last = moves[moves.length - 1];
    return last?.color === my && g.in_checkmate() ? T('open.good.mate', { m: studyMove(last.from + last.to) }) : '';
  }
  const copy = new Chess(g.header().FEN || START_FEN);
  let prev;
  for (const m of moves) {
    if (!copy.move(m)) return '';
    if (m.color === my && m.captured) {
      if (goal === 'hold' && prev?.captured && prev.to === m.to)
        return T('skill.hold') + ' · ' + studyMove(m.from + m.to);
      if (goal === 'take' && m.captured !== 'p' && !copy.moves({ verbose: true }).some(r => r.to === m.to))
        return T('bot.take', { sq: m.to });
    }
    prev = m;
  }
  return '';
}
/* Ist dieser Gegner in der Reise gerade dran? Dann ist jede Partie gegen ihn die Partie der Geschichte, egal wo sie beginnt
   (René, 27.12.2026). Die Hauptgeschichte geht vor Saison und Kalender. */
const spStep = id =>
  [hjActive(), ...hjSideAll()].find(s => s?.task.type === 'duel' && s.task.bot === id && !HJ.s.done[s.k]) || null;
// Wie in der Reise gilt dann die Bedenkzeit der Geschichte.
const spUhr = (id, tc) => {
  const s = spStep(id);
  return s ? s.task.tc || 'off' : tc;
};
/* Der nächste Gegner der Hauptgeschichte: das erste offene Duell ab der Szene, die gerade dran ist. */
function spNext() {
  const now = hjActive();
  if (!now) return null;
  const at = HCH.findIndex(c => c.steps.includes(now)),
    steps = HCH.slice(at).flatMap(c => c.steps),
    duel = steps.slice(steps.indexOf(now)).find(s => s.task.type === 'duel' && !HJ.s.done[s.k]);
  const c = duel && allOpp().find(x => x.id === duel.task.bot);
  return c ? { c, duel, now: duel === now, ch: HCH[at], no: at + 1 } : null;
}
// Oben steht derselbe Kopf wie auf „Heute“ (seitenKopf). Ist das Duell dran, beginnt es hier. Fehlt noch ein Stück Geschichte, führt es in die Reise.
function spKopf(k) {
  return seitenKopf({
    cls: 'spHero',
    szene: k.szene || spSzene(k.c),
    klein: `<span aria-hidden="true">${esc(T('tab.play'))}</span><span>${esc(k.klein)}</span>`,
    titel: k.titel,
    text: esc(k.text || ''),
    reihe: k.c ? spKreise(k.c) : '',
    knopf: `<button type="button" class="btn pri" data-sp="${k.sp}"${k.c && k.sp === 'quick' ? ` data-spc="${esc(k.c.id)}"` : ''}>${esc(k.knopf)}</button>`,
  });
}
// Das Bild aus der Geschichte, in dem dieser Gegner am Brett sitzt. Alle anderen spielen in der Gaststube.
function spSzene(c) {
  return HCH.flatMap(x => x.steps).find(s => s.task.type === 'duel' && s.task.bot === c?.id)?.k || 'dorf1';
}
function spCard() {
  const R = spRaw(),
    rc = R && spOpp(R.c);
  if (R && spOk(rc)) {
    const n = R.m.length,
      mine = (n % 2 == 0 ? 'w' : 'b') == R.side,
      mv = Math.floor(n / 2) + 1,
      left = R.tc && R.tc != 'off' && R.ck && R.ck[R.side] != null ? ckFmt(R.ck[R.side]) : '';
    return spKopf({
      c: rc,
      klein: spS('Laufende Partie', 'Game in progress'),
      titel: rc.n,
      text: [
        mine ? stT(['Du bist am Zug', 'Your move']) : spS('{n} ist am Zug', '{n} to move', { n: rc.n }),
        spS('{n}. Zug', 'move {n}', { n: mv }),
        spColTx(R.side),
        left && spS('{t} verbleibend', '{t} left', { t: left }),
      ]
        .filter(Boolean)
        .join(' · '),
      sp: 'resume',
      knopf: spS('Partie fortsetzen', 'Resume your game'),
    });
  }
  const c = spFrei();
  if (!c)
    return spKopf({
      szene: 'heim1',
      klein: stT(['Neue Partie', 'New game']),
      titel: spS('Zur Reise', 'To the journey'),
      text: spS(
        'Gerade ist kein Gegner spielbereit. Auf der Reise triffst du die ersten.',
        'No opponent is ready right now. You will meet the first ones on the journey.',
      ),
      sp: 'reise',
      knopf: spS('Zur Reise', 'To the journey'),
    });
  const elo = hjEloShown(),
    reise = spStep(c.id);
  return (
    spKopf({
      c,
      klein: stT(['Neue Partie', 'New game']),
      titel: c.n,
      text: [spElo(c), reise ? T('tab.hero') : elo && c.elo && Math.abs(c.elo - elo) <= 300 && T('sp.fit')]
        .filter(Boolean)
        .join(' · '),
      sp: 'quick',
      knopf: T('tab.play'),
    }) + spWahl(c)
  );
}
// Gegner, Farbe und Bedenkzeit der nächsten Partie. Farbe und Zeit schalten beim Tippen weiter, wie auf der Karte des Gegners.
function spWahl(c) {
  const { col, tc } = prSettings(),
    uhr = spUhr(c.id, tc) || 'off',
    b = (attr, name, bild, t) =>
      `<button type="button" class="btn" ${attr} aria-label="${esc(name + ': ' + t)}">${bild}<span>${esc(t)}</span></button>`;
  return `<div class="spW" role="group" aria-label="${esc(T('mt.new'))}">${b('data-spw', T('kz.opp'), spAv(c), c.n)}${b(
    `data-spcol="${prNach(['w', 'b', 'r'], col)}"`,
    stT(['Deine Farbe', 'Your colour']),
    `<span class="krFarbe ${col}" aria-hidden="true"></span>`,
    spColTx(col),
  )}${b(spStep(c.id) ? 'disabled' : `data-sptc="${prNach(PR_ZEIT, uhr)}"`, stT(['Bedenkzeit', 'Time control']), icon('clock'), spTcTx(uhr))}</div>`;
}
/* ---------- Gegner aussuchen: eine Seite für alle Wege (René, 29.12.2026) ---------- */
const spReise = id => G_REISE.includes(id) || String(id).startsWith('wc:');
function spLists() {
  const all = gegnerList();
  const R = G_REISE.map(id => all.find(c => c.id == id) || CHARS.find(c => c.id == id)).filter(
    c => c && (!c.hid || !hjLocked(c.id)) && !(c.id == 'frost' && typeof HJ_SEASON == 'function' && !HJ_SEASON()),
  );
  // Wer dich gerade herausfordert, steht hinter den Gegnern der Reise.
  const W = all.filter(c => c.wc && !c.hid);
  return {
    reise: R.filter(c => !hjLocked(c.id)).concat(
      W,
      R.filter(c => hjLocked(c.id)),
    ),
    ...spOwn(all),
  };
}
/* Favoriten stehen in „Spezial“ zuerst. Archivierte fehlen überall außer im aufgeklappten Archiv. */
function spOwn(all) {
  const S = all.filter(c => !spReise(c.id) && !c.hid),
    live = S.filter(c => !ARCH.has(c.id)),
    fav = c => FAVS.has(c.id);
  return {
    spezial: live.filter(fav).concat(live.filter(c => !fav(c))),
    archiv: S.filter(c => ARCH.has(c.id)),
    fav: all.filter(c => fav(c) && !c.hid && !ARCH.has(c.id) && !hjLocked(c.id)),
  };
}
function spArchive(rows) {
  if (!rows.length) return '';
  return (
    `<button type="button" class="btn sparch" data-sparch aria-expanded="${!!SPV.arch}">${icon('archive')} ${esc(T('mk.archive', { n: rows.length }))}</button>` +
    (SPV.arch ? `<div class="spG">${rows.map(spRow).join('')}</div>` : '')
  );
}
/* Stand der Revanche beim gewählten Gegner: offene Frage oder angenommene Stärke mit Rückweg */
function spRival(c) {
  const b = rvBonus(c.id),
    live = rvLive(c.id);
  return (
    (b ? `<p class="hint sprv">${icon('swords')} ${esc(T('rv.on', { e: b }))}</p>` : '') +
    (live
      ? (rvWins(c.id) > 0 ? `<p class="hint">${esc(T('path.memory', { n: c.n }))}</p>` : '') +
        `<p class="hint">${esc(coach().n)} · ${esc(mentorCue(coach().id))}</p>`
      : '') +
    (rvDue().includes(c.id)
      ? `<button type="button" class="btn" data-rvgo="${esc(c.id)}">${esc(T('rv.see'))}</button>`
      : b
        ? `<button type="button" class="btn" data-rvoff="${esc(c.id)}">${esc(T('rv.off'))}</button>`
        : '')
  );
}
// Bild, Name und eine kurze Zeile. Jede Auswahl eines Gegners besteht aus diesen Karten.
const spKarteHTML = (attr, bild, name, klein, cls = '') =>
  `<button type="button" class="sprow${cls}" ${attr}>${bild}<span class="tgh"><b>${name}</b><small${klein.hot ? ' class="rvTag"' : ''}>${esc(klein.t ?? klein)}</small></span></button>`;
function spRow(c) {
  const av = `<span class="oav"${hjAv(c.id)}>${HJ_PORT.includes(c.id) || c.wc || c.id === 'schatten' ? '' : esc(c.e)}</span>`;
  if (hjLocked(c.id)) {
    const i = HCH.findIndex(x => x.id === hjStep(HJ_GATE[c.id])?.ch) + 1;
    return `<div class="sprow lockd" aria-disabled="true">${av}<span class="tgh"><b>${esc(c.n)}</b><small><span class="vh">${esc(spS('Gesperrt', 'Locked'))} · </span>${esc(i ? HJT('chapter') + ' ' + i : HJT('later'))}</small></span></div>`;
  }
  const busy = c.bot && c.status != 'ready',
    due = rvDue().includes(c.id);
  return spKarteHTML(
    `data-spc="${esc(c.id)}"${busy ? ' disabled' : ''}`,
    av,
    mkSign(c.id) + esc(c.n),
    due ? { hot: 1, t: T('rv.tag') } : busy ? spBotState(c) : spElo(c) || spPlace(c),
  );
}
// Unfertige Importe (Spezial): wartend, im Bau oder fehlgeschlagen. Fertige erscheinen als normale Zeile.
function spPending() {
  return (SP.bots || []).filter(b => b && b.status !== 'ready');
}
const spSite = s => ({ lichess: 'Lichess', wm: 'PGN Mentor' })[s] || 'Chess.com';
function spBotState(b) {
  if (b.status === 'error') return T('sp.failed');
  if (b.status === 'running') {
    const p = Number(b.progress);
    return p > 0 && p < 100 ? T('sp.buildingPct', { p: Math.round(p) }) : T('sp.building');
  }
  return T('sp.waiting');
}
// Vorübergehend: alles außer eindeutig dauerhaften Ursachen (Spieler unbekannt, keine Partien).
function spTemp(b) {
  return !/nicht gefunden|not found|keine (geeigneten )?partien|no games|unbekannt|unknown/i.test(String(b.msg || ''));
}
function spPendRow(b) {
  const err = b.status === 'error',
    busy = !!SPV.retry[b.site + ':' + String(b.name).toLowerCase()];
  (SPV.botState ||= {})[b.id] = b.status;
  return `<div class="sprow sppend${err ? ' sperr' : ''}" data-spbot="${esc(String(b.id))}"><span class="oav">${icon(err ? 'warn' : 'link')}</span><span class="tgh"><b>${esc(b.name)}</b><small><span class="spstate">${esc(spBotState(b))}</span> · ${esc(spSite(b.site))}${err && b.msg ? `<br><span class="spwhy">${esc(String(b.msg).slice(0, 200))}</span>` : ''}</small></span>${err && spTemp(b) ? `<button type="button" class="btn kr" data-spretry="${esc(String(b.id))}"${busy ? ' disabled aria-busy="true"' : ''} aria-label="${esc(T('sp.retry') + ': ' + b.name)}" title="${esc(T('sp.retry'))}">${icon('undo')}</button>` : ''}${err ? `<button type="button" class="btn kr" data-mkdel="b${esc(String(b.id))}" aria-label="${esc(T('mk.del') + ': ' + b.name)}" title="${esc(T('mk.del'))}">${icon('trash')}</button>` : ''}</div>`;
}
// Anlegen und Nachbauen geht vom ersten Tag an, hier wie unter „Trainieren“.
function spBuildRows() {
  return [
    ['import', 'link'],
    ['create', 'plus'],
  ]
    .map(([key, symbol]) =>
      spKarteHTML(
        `data-spbuild="${key}"${key === 'import' ? ' aria-haspopup="dialog"' : ''}`,
        `<span class="oav">${icon(symbol)}</span>`,
        esc(T('sp.' + key)),
        key === 'import' ? spEngNote() : '',
      ),
    )
    .join('');
}
// 1.76.0 (04): Engine-Zustand am Import – geprüft, eingerichtet, nicht eingerichtet, Prüfung fehlgeschlagen.
function spEngNote() {
  return SPV.eng === 'off'
    ? T('sp.engOff')
    : SPV.eng === 'checking'
      ? T('sp.engCheck')
      : SPV.eng === 'fail'
        ? T('sp.engFail')
        : '';
}
function spBuildOpen(button) {
  if (SPV.grp !== 'spezial' || !spSeite()) return;
  const action = button.dataset.spbuild;
  // Safari fokussiert Knöpfe beim Antippen nicht. Ohne Fokus führte Escape zum Zurück-Pfeil statt zur Kachel.
  button.focus({ preventScroll: true });
  const back = () => {
    if (!button.isConnected)
      spSeite()
        ?.querySelector('[data-spbuild="' + action + '"]')
        ?.focus();
  };
  // Bestätigt fehlende Engine: Erklärung statt Formular, kein Startversuch.
  if (action === 'import' && SPV.eng === 'off') {
    const note = document.createElement('div');
    note.innerHTML = `<p>${esc(T('sp.engOff'))}</p><p class="hint">${esc(T('sp.engOffWhy'))}</p>`;
    personBox('import', T('sp.import'), [], back).querySelector('.ced-b').append(note);
    return;
  }
  if (action === 'create') {
    openEditor(null, button, back);
    return;
  }
  // Dasselbe Formular wie in der Vorbereitung, einschließlich Baufortschritt.
  const form = $('botmake').parentElement;
  personBox('import', T('sp.import'), [form], back);
  $('botmake').classList.toggle('hide', !window.__SERVER);
  $('botmakeoff').classList.toggle('hide', !!window.__SERVER);
  renderBuild();
  if (SPV.eng === 'fail') engHint(true);
  if (window.__SERVER) $('bname').focus();
}
// Farbe, Zeit und Revanche stehen auf der Karte des Gegners (prWahl, 65-profil.js; René, 27.12.2026).
const spSeite = () => ($('spsetup')?.__done ? $('spsetup').querySelector('.ced-b') : null);
function spSetupHTML() {
  const L = spLists(),
    k = SPV.grp,
    own = k === 'spezial',
    list = L[k] || [],
    tabs = [
      ['reise', stT(['Reise', 'Journey'])],
      ['spezial', stT(['Spezial', 'Special'])],
      ...(mtOK() && SPV.zweck !== 'neun' ? [['freunde', T('kz.nc')]] : []),
    ]
      .map(
        ([id, t]) =>
          `<button type="button" data-spg="${id}" aria-pressed="${k === id}"${k === id ? ' class="on"' : ''}>${esc(t)}</button>`,
      )
      .join(''),
    leer = list.some(spOk)
      ? ''
      : `<p class="hint spempty">${esc(T(own ? 'sp.emptySpecial' : 'sp.emptyJourney'))}</p>` +
        (own
          ? ''
          : `<button type="button" class="btn pri" data-spfirst>${esc(spS('Zur Reise', 'To the journey'))}</button>`);
  return `<div class="splist"><div class="seg tabs" role="group" aria-label="${esc(T('mt.tab'))}">${tabs}</div>${
    k === 'freunde'
      ? (SPV.zweck === 'ueben'
          ? ''
          : `<form class="mtsuche" id="mtsuche" role="search">${mtFeld()}</form><div class="mtres" id="mtres" aria-live="polite"></div>`) +
        '<div id="so-friends"></div>'
      : `${leer}<div class="spG">${own ? spBuildRows() + spPending().map(spPendRow).join('') : ''}${list.map(spRow).join('')}</div>${spArchive(own ? L.archiv : [])}`
  }</div>`;
}
/* Liegt als Seite über allem. Zurück führt deshalb immer genau dorthin, woher man kam.
   grp: Reiter ('reise', 'spezial', 'freunde'), sonst der des zuletzt gewählten Gegners. zweck: siehe SPV. */
function spSetup(grp, zweck = '') {
  const c = spCand();
  SPV.zweck = zweck;
  SPV.grp = grp || (c && !spReise(c.id) ? 'spezial' : 'reise');
  MT.q = '';
  MT.res = [];
  MT.wen = null;
  hjPage('spsetup', esc(T(zweck === 'ueben' ? 'kz.opp' : 'mt.tab')), '', quiet => {
    if (!quiet) SPV.back = null;
  });
  spSeitePaint();
}
function spSeitePaint() {
  const st = spSeite();
  if (!st) return;
  // Nachgeladene Gegner zeichnen neu. Der Fokus bleibt auf demselben Bedienelement.
  const f = st.contains(document.activeElement) ? document.activeElement : null,
    key = f && (f.id ? '#' + f.id : Object.entries(f.dataset).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`)[0]);
  st.innerHTML = spSetupHTML();
  spBindSetup(st);
  if (key && !st.contains(document.activeElement)) st.querySelector(key)?.focus({ preventScroll: true });
  if (SPV.grp !== 'freunde') return;
  if ($('mtsuche')) mtSuche($('mtsuche'));
  mtRender();
  mtList();
  spPeopleLoad();
  hmLoad(mtHuman);
}
function spSeiteZu() {
  $('spsetup')?.__done && $('spsetup').__close();
}
// Der Knopf „Gegner“ neben „Spielen“: gewählt ist gewählt, gestartet wird mit dem goldenen Knopf.
function spNimm(id) {
  SPV.frei = id;
  spSeiteZu();
  spRender();
  window.scrollTo(0, 0);
  $('scur').querySelector('[data-spw]')?.focus({ preventScroll: true });
}
function spReturn() {
  const from = SPV.back,
    card = from && $('spside')?.querySelector(`[data-td="${CSS.escape(from.td)}"]`);
  SPV.back = null;
  if (!from) return false;
  // Vom Brett zurück stünde die Brettansicht (91-brettlayout.js) sonst noch ein Bild lang, und die Stelle rutschte danach weg.
  cancelAnimationFrame(BL.raf);
  blLayout();
  window.scrollTo(0, from.y);
  card?.focus({ preventScroll: true });
  return !!card;
}

/* Auswahl darstellen */
function spRender() {
  spSeitePaint();
  if (view != 'spiel') return;
  renderChars();
}
function spPaint() {
  const el = $('scur');
  if (!el) return;
  try {
    spSide();
  } catch (e) {
    stErr(e);
  }
  if (!SPV.sel) {
    el.innerHTML = '';
    krPaint();
    return;
  }
  el.innerHTML = spCard();
  spBindCard(el);
}
function spBindCard(el) {
  spKreiseBind(el);
  // Auch ein Tipp auf das Bild startet.
  const bild = el.querySelector('.spHero');
  if (bild)
    bild.onclick = e => {
      if (!e.target.closest('button')) bild.querySelector('.btn').click();
    };
  const on = (sel, f) =>
    el.querySelectorAll(sel).forEach(
      b =>
        (b.onclick = () => {
          f(b);
          if (sel === '[data-spw]') return;
          spPaint();
          el.querySelector(sel)?.focus({ preventScroll: true });
        }),
    );
  on('[data-spw]', () => spSetup('', 'wahl'));
  on('[data-spcol]', b => (SPV.w = { ...prSettings(), col: b.dataset.spcol }));
  on('[data-sptc]', b => (SPV.w = { ...prSettings(), tc: b.dataset.sptc }));
  el.querySelectorAll('[data-sp]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.sp;
        SPV.back = null;
        if (k == 'resume') spResume();
        else if (k == 'reise') goTab('held');
        else if (k == 'quick') {
          const c = spOpp(b.dataset.spc);
          if (spOk(c)) spGuard(() => spStart(c, prSettings().col, prSettings().tc));
        }
      }),
  );
}
function spBindSetup(st) {
  const keep = a => {
    spSeitePaint();
    spSeite().querySelector(a)?.focus({ preventScroll: true });
  };
  st.querySelectorAll('[data-spbuild]').forEach(b => (b.onclick = () => spBuildOpen(b)));
  st.querySelectorAll('[data-spg]').forEach(
    b =>
      (b.onclick = () => {
        SPV.grp = b.dataset.spg;
        keep(`[data-spg="${SPV.grp}"]`);
      }),
  );
  st.querySelectorAll('[data-sparch]').forEach(
    b =>
      (b.onclick = () => {
        SPV.arch = !SPV.arch;
        keep('[data-sparch]');
      }),
  );
  st.querySelectorAll('[data-spretry]').forEach(b => (b.onclick = () => spRetry(b.dataset.spretry)));
  st.querySelectorAll('[data-spfirst]').forEach(b => (b.onclick = () => goTab('held')));
  // Ein Tipp öffnet die Karte des Gegners. Wer dich gerade herausfordert, fragt dort zuerst.
  st.querySelectorAll('[data-spc]').forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.spc;
        if (SPV.zweck === 'wahl') return spNimm(id);
        if (SPV.zweck === 'neun') return neunNimm(id); // 46b-schach960.js
        if (SPV.zweck !== 'ueben') return (rvAsks(id) ? rvChallenge : cpOpen)(id);
        // Auf „Trainieren“ stehen die Übungen auf der Karte des Gegners. In der Vorbereitung wechselt er gleich.
        if (view !== 'gegner') return cpOpen(id);
        spSeiteZu();
        guard(() => openPrep(id));
        window.scrollTo(0, 0);
      }),
  );
}
/* 02: Laufende Importe aktualisieren, ohne Auswahl, Fokus oder Scrollposition zu verlieren.
   Gleiche Zeilen werden anhand der Bot-ID ersetzt; Statuswechsel (nicht jeder Prozentpunkt) werden angesagt. */
function spBotsUpdate() {
  const st = spSeite();
  if (!st || SPV.grp === 'freunde') return renderChars();
  const prev = SPV.botState || {},
    now = {},
    say = [];
  for (const b of SP.bots || []) {
    now[b.id] = b.status;
    if (prev[b.id] && prev[b.id] !== b.status)
      say.push(b.status === 'ready' ? T('sp.ready', { n: b.name }) : b.name + ': ' + spBotState(b));
  }
  SPV.botState = now;
  const rows = [...st.querySelectorAll('[data-spbot]')].map(r => r.dataset.spbot).join(),
    want =
      SPV.grp === 'spezial'
        ? spPending()
            .map(b => String(b.id))
            .join()
        : rows;
  const readyIds = spLists()
      .spezial.map(c => c.id)
      .join(),
    same = rows === want && SPV.readyIds === readyIds;
  SPV.readyIds = readyIds;
  if (same && SPV.grp === 'spezial') {
    for (const b of spPending()) {
      const r = st.querySelector(`[data-spbot="${CSS.escape(String(b.id))}"]`),
        x = r?.querySelector('.spstate');
      if (x && x.textContent !== spBotState(b)) x.textContent = spBotState(b);
      const rb = r?.querySelector('[data-spretry]'),
        busy = !!SPV.retry[b.site + ':' + String(b.name).toLowerCase()];
      if (rb) {
        rb.disabled = busy;
        if (busy) rb.setAttribute('aria-busy', 'true');
        else rb.removeAttribute('aria-busy');
      }
    }
  } else if (!same) {
    const a = document.activeElement,
      key =
        a &&
        ['spc', 'spbuild', 'spg', 'spretry']
          .map(k => (a.dataset?.[k] != null ? `[data-${k}="${CSS.escape(a.dataset[k])}"]` : ''))
          .find(Boolean);
    const y = window.scrollY;
    spSeitePaint();
    window.scrollTo(0, y);
    const f = key && $('spsetup')?.querySelector(key);
    if (f) f.focus({ preventScroll: true });
  }
  spEngPaint();
  if (say.length) spSay(say.join(' · '));
}
function spSay(t) {
  let el = $('splive');
  if (!el) {
    el = document.createElement('p');
    el.id = 'splive';
    el.className = 'vh';
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = t;
}
// 04: Hinweis am Importeintrag und im Formular nach dem Engine-Zustand.
function spEngPaint() {
  // Läuft alles, steht auf der Kachel nur der Name.
  const name = spSeite()?.querySelector('[data-spbuild=import] b'),
    note = spEngNote();
  name?.parentElement.querySelector('small')?.remove();
  if (note) name?.insertAdjacentHTML('afterend', `<small>${esc(note)}</small>`);
  const h = $('botengoff');
  if (h) h.classList.toggle('hide', SPV.eng !== 'off');
  const g = $('bgo');
  if (g) g.disabled = SPV.eng === 'off';
  pfPaint();
}
// 03: Erneut versuchen mit ursprünglicher Plattform und ursprünglichem Namen; Mehrfachklicks blockiert.
async function spRetry(id) {
  const b = (SP.bots || []).find(x => String(x.id) === String(id));
  if (!b) return;
  const k = b.site + ':' + String(b.name).toLowerCase();
  if (SPV.retry[k]) return;
  SPV.retry[k] = 1;
  spBotsUpdate();
  const btn = $('spsetup')?.querySelector(`[data-spretry="${CSS.escape(String(id))}"]`);
  if (btn) {
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
  }
  try {
    await makeBot(b.site, b.name, { row: b });
  } finally {
    delete SPV.retry[k];
    spBotsUpdate();
  }
}

/* Schutz laufender Partien: zurück zur Partie oder bewusst neu anfangen */
function spGuard(fn) {
  const R = spRaw();
  if (!R) {
    fn();
    return;
  }
  const c = spOpp(R.c),
    to = spOk(c) && {
      no: T('today.togame'),
      // Steht die Partie schon am Brett, genügt es, das Fenster zu schließen.
      back: () => (view == 'spiel' && mode == 'play' && !SPV.sel) || spResume(),
    };
  askBox(spS('Laufende Partie', 'Game in progress'), {
    danger: true,
    yes: spS('Neue Partie', 'New game'),
    done: fn,
    ...to,
    text: spS(
      'Du spielst noch gegen {n}. Wenn du neu startest, geht diese Partie verloren.',
      'You are still playing {n}. If you start again, that game will be lost.',
      { n: c ? c.n : stT(['deinen Gegner', 'your opponent']) },
    ),
  });
}

/* Start, Fortsetzen, Rückweg */
function spStart(c, col, tc, practice) {
  // Vorgaben und Lernpartien bleiben Übung. Sonst zählt die Partie für die Reise, wenn er dort gerade dran ist.
  const s = practice ? null : spStep(c.id),
    prevTc = CK.tc;
  ls.set('ot-ngcol', col);
  CK.tc = s ? s.task.tc || 'off' : tc;
  if (!s) ls.set('ot-tc', tc);
  SP.c = c.id;
  ls.set('ot-char', c.id);
  side = col == 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : col;
  SP.resume = null;
  SP.startMoves = null;
  SPV.w = SPV.ask = SPV.frei = null;
  // Eine früher abgebrochene Station zählt hier nicht mehr. Wer eine Revanche angenommen hat, spielt gegen die höhere Stärke (rv).
  if (s || HJ.s.duel) {
    HJ.s.duel = s ? { k: s.k, bot: c.id, prevTc, again: false, rv: rvBonus(c.id) > 0 } : null;
    hjSave();
  }
  if (s) hjUseMentor(s);
  SPV.y = window.scrollY || 0;
  setMode('play', true, practice);
  if (s) hjCoachStart();
  window.scrollTo(0, 0);
}
function spResume() {
  const R = spRaw(),
    c = R && spOpp(R.c);
  if (!spOk(c)) return;
  SP.c = R.c;
  ls.set('ot-char', R.c);
  side = R.side;
  if (R.tc) CK.tc = R.tc;
  SP.resume = R;
  SP.startMoves = null;
  SPV.y = window.scrollY || 0;
  SPV.res = true;
  try {
    setMode('play', true);
  } finally {
    SPV.res = false;
  }
  window.scrollTo(0, 0);
}
function spSelEnter() {
  TDL.run = false;
  if (SP.look) SP.look();
  vgRestore();
  rnEpoch++;
  if (mode === 'match') tchLeave();
  if (mode === 'gm') {
    gmClear();
    mode = 'learn';
  }
  if (view == 'spiel' && !SPV.sel && mode == 'play' && game && game.history().length) {
    try {
      if (CK.run) {
        CK.t[CK.run] = ckLeft(CK.run);
        CK.run = null;
      }
      spSave();
    } catch (e) {
      stErr(e);
    }
  }
  if (mode == 'match')
    try {
      mtStop();
    } catch (e) {
      stErr(e);
    }
  reqId++;
  thinking = false;
  busy = false;
  if (CK.iv) {
    clearInterval(CK.iv);
    CK.iv = null;
  }
  CK.run = null;
  SPV.sel = true;
  oTab('spiel', 'list');
  spSync();
  renderChars();
  spPeopleLoad();
}
// Woher die Partie kam: vom Tagesplan, aus einem Duell der Reise oder aus der Auswahl (null)
function spFrom() {
  if (TDL.run) return { art: 'plan', t: T('today.back'), go: () => goTab('heute') };
  // Zu zweit von einer Aufgabe aus (73d-gegner.js): zurück geht es wieder dorthin.
  if (mode === 'duo' && ZZ.heim) return { art: 'aufgabe', t: trRaw('Zurück'), go: ZZ.heim };
  const ch = mode === 'play' && game?.__story;
  return ch ? { art: 'story', t: T('tab.hero'), go: () => hjStory(ch) } : null;
}
function spBack() {
  if (mode === 'gm' && !SPV.sel) return gmLeave();
  if (mode === 'discuss' && !SPV.sel) return rnBack();
  const from = spFrom();
  if (from) return from.go();
  const y = SPV.y;
  spSelEnter();
  if (spReturn()) return;
  try {
    $('sph').focus({ preventScroll: true });
  } catch (e) {
    stErr(e);
  }
  window.scrollTo(0, y);
}
function spSync() {
  const sp = view == 'spiel',
    sel = sp && SPV.sel;
  document.body.classList.toggle('spsel', sel);
  $('spcrumb').classList.toggle('hide', !sp || SPV.sel);
  $('spback').classList.toggle('hide', mode === 'lichess' && lgLive());
  if (sp) {
    if (SPV.sel) bdHeadClear();
    else {
      if (['play', 'duo'].includes(mode)) bdBack($('spback'), spFrom()?.t || trRaw('Zur Spielauswahl'));
      bdHead($('spback'));
    }
  }
  if (sp) {
    $('sphead').classList.toggle('hide', !sel);
    $('sph').textContent = T('tab.play');
    if (!sel) {
      $('so-list').classList.toggle('hide', ['match', 'discuss', 'gm', 'lichess', 'duo'].includes(mode));
      $('so-add').classList.add('hide');
    }
  }
  try {
    syncTopAction();
  } catch (e) {
    stErr(e);
  }
}
$('spback').onclick = spBack;

/* Einhängen: Brett nur nach Start; Uhr ruht in der Auswahl; Rivalen öffnen die Einrichtung */
{
  const s0 = setMode;
  setMode = function (m) {
    if (view == 'spiel' && m == 'play') SPV.sel = false;
    const r = s0.apply(this, arguments);
    try {
      if (view == 'spiel') {
        spSync();
        spPaint();
        coPlace();
      }
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
{
  const e0 = extEnter;
  extEnter = function (m) {
    if (view == 'spiel') SPV.sel = false;
    const r = e0.apply(this, arguments);
    try {
      if (view == 'spiel') spSync();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
{
  const k0 = ckOn;
  ckOn = function () {
    return !(view == 'spiel' && SPV.sel) && k0();
  };
}
{
  const o0 = oTab;
  oTab = function (ctx, t) {
    const r = o0.apply(this, arguments);
    try {
      if (ctx == 'spiel' && view == 'spiel') {
        spSync();
      }
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
{
  const r0 = renderChars;
  renderChars = function () {
    // Kommen Ergebnisse nach, bleiben Fokus und Wischstand der Kreise stehen.
    const el = $('scur'),
      an = el?.contains(document.activeElement) ? document.activeElement.dataset : {},
      links = el?.querySelector('.spKr')?.scrollLeft || 0;
    const r = r0.apply(this, arguments);
    try {
      if (view == 'spiel') {
        spPaint();
        const kr = el.querySelector('.spKr');
        if (kr && links) kr.scrollLeft = links;
        if (kr && (an.kr || an.spkr))
          kr.querySelector(an.kr ? `[data-kr="${an.kr}"]` : '[data-spkr]')?.focus({ preventScroll: true });
        coPlace();
      }
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
{
  const v0 = setView0;
  setView0 = function (v) {
    const r = v0.apply(this, arguments);
    try {
      if (view != 'spiel') spSync();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
