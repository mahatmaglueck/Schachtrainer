/* ================= Heute: erst lernen, dann alles andere =================
   „Heute zu tun“ ist die Liste zum Abhaken (Wunsch von René vom 02.01.2027): eine Zeile je Lernaufgabe, ein Tipp startet sie. Was geschafft
   ist, bleibt bis zum Abend mit Haken stehen, darüber füllt sich der Balken. Die Liste steht morgens fest und wird tagsüber nicht länger.
   „Außerdem“ steht darunter: Freunde, Reise, Tagesrätsel, Partien und Herausforderungen als kleine Kacheln.
   Gibt es mehr zu lesen, öffnet die Kachel eine ganze Seite (#tdZoom). Das ist eine Seite mit Rückweg, kein Fenster. */
const TDL = {
  open: null,
  run: false,
  task: null,
  due: null, // Gerade läuft eine fällige Gruppe
  war: null, // Gruppen, die in diesem Durchgang schon dran waren, mit ihrer Restzahl (trainingWeiter)
  zeile: null, // Die Zeile der Liste, die gerade geübt wird
  items: new Map(),
  acts: new Map(),
  y: 0,
  html: '',
  gezeigt: null,
  karte: null,
  da: false,
};
// Aus „Heute“ gestartet: Der Rückweg am Brett führt wieder hierher (trainingBar).
function tdRun(go) {
  TDL.run = true;
  TDL.due = TDL.war = TDL.zeile = null;
  go();
}

/* ---------- Vorschaubild: echte Stellung, Figur, Szene oder Zeichen ---------- */
function tdFen(start, ucis) {
  const g = new Chess();
  if (start) g.load(start);
  for (const u of ucis) if (!mvUci(g, u)) break;
  return g.fen();
}
function tdArt(a) {
  // Übungen zeigen einen Ausschnitt, Partien das ganze Brett.
  if (a.bild) return biArt(a);
  if (a.later) return '<span class="tdArt" aria-hidden="true"></span>';
  if (a.fen)
    return `<span class="tdArt" aria-hidden="true">${(a.zoom ? miniZoom : miniBoard)(a.fen, a.flip, a.last)}</span>`;
  // Nur das Bild, nicht hjAv: Ein verknüpftes Porträt öffnete das Profil statt der Karte.
  if (a.face) a = HJ_PORT.includes(a.face) ? { scene: 'p-' + a.face } : { ic: 'user' };
  if (a.scene)
    return `<span class="tdArt tdPic${a.shade ? ' tdShade' : ''}${a.lock ? ' tdLock' : ''}" data-ui="background-image" style="--ui-background-image:url('${esc(hjPic(a.scene))}');--ui-klein:url('${esc(hjKlein(a.scene))}')" aria-hidden="true">${a.lock ? icon('lock') : ''}</span>`;
  if (a.n != null && a.n !== '')
    return `<span class="tdArt tdBig" aria-hidden="true">${a.ic ? icon(a.ic) : ''}<b>${esc(a.n)}</b></span>`;
  return `<span class="tdArt tdSign" aria-hidden="true">${icon(a.ic)}</span>`;
}
/* Bilder für Übungen: immer eine Stellung, die dort wirklich vorkommt. Der Gegner hat gerade gezogen, du bist dran. */
function artRow(row) {
  // Die Stellungen kommen kurz nach „Heute“ (00-nachladen.js), bis dahin steht ein Zeichen da.
  if (!row[1]) {
    MEHR.bild = true;
    return { ic: 'target' };
  }
  const first = row[2].split(' ')[0];
  return { fen: tdFen(row[1], [first]), flip: row[1].split(' ')[1] === 'w', last: first, zoom: 1 };
}
const artSkill = (id, k = 0) => artRow(LP_DECK[id][k] || LP_DECK[id][0]);
const artCard = c => {
  const row = LP_DECK[c.id]?.find(r => r[0] === c.key);
  return row ? artRow(row) : artSkill(16);
};
const artTheme = (theme, k) =>
  artSkill(
    {
      hangingPiece: 8,
      mateIn1: 9,
      mateIn2: 20,
      mateIn3: 37,
      backRankMate: 19,
      fork: 16,
      pin: 18,
      skewer: 26,
      discoveredAttack: 27,
      doubleCheck: 28,
      trappedPiece: 29,
      deflection: 33,
    }[theme] || 16,
    k,
  );
// „Schlagen oder warten?“: der Turm auf a4 zwischen zwei Bauern
const ART_TAKE = { fen: '6k1/1p6/n7/1p6/R7/8/8/6K1 w - - 0 1', last: 'b6b5', zoom: 1 };
// Dieselbe Stellung, mit der die Faustregel beginnt
function artRule(i) {
  const t = lpRuleTask(i);
  return artRow([, t.fen, t.moves]);
}
// Eine Kachel hat höchstens zwei Zeilen. tk und k sind Kurzfassungen von Titel und Angabe, der volle Text steht auf der Seite dahinter.
const tdKurz = s => String(s ?? '').replace(/(\S)\s*[(（][^()（）]*[)）]$/, '$1');
function tdCard(x) {
  const r = tdKurz(x.k || x.r);
  return `<li><button type="button" class="tdCard${x.done ? ' done' : ''}" data-td="${esc(x.id)}"${x.attr ? ' ' + x.attr : ''}${x.off ? ' disabled' : ''}>${tdArt(x.art)}${x.done ? `<span class="tdDone">${icon('check')}</span>` : ''}<span class="tdtx"><b>${esc(tdKurz(x.tk || x.t))}</b>${r ? `<small${x.hot ? ' class="hot"' : ''}>${esc(r)}</small>` : ''}</span></button></li>`;
}
const tdPager = () =>
  `<span class="tdPager" hidden><button type="button" class="btn" data-shelf="-1" aria-label="${esc(T('today.prev'))}">${icon('chevron', 'tdLeft')}</button><button type="button" class="btn" data-shelf="1" aria-label="${esc(T('today.more'))}">${icon('chevron', 'tdRight')}</button></span>`;
// few: Bis zu drei Karten stehen nebeneinander und müssen nicht gewischt werden.
// extra: ein Knopf ganz rechts in der Titelzeile, leer: der Satz, wenn die Reihe damit nichts zeigt, vor: fertiges HTML über den Karten
function tdGroup(id, title, items, few, note, extra = '', leer = '', vor = '') {
  return items.length || extra
    ? `<section class="tdGroup" id="${id}" aria-labelledby="${id}H"><div class="tdGroupH"><h3 id="${id}H" tabindex="-1">${esc(title)}</h3>${note ? `<small>${esc(note)}</small>` : ''}${tdPager()}${extra}</div>${leer ? `<p class="hint">${esc(leer)}</p>` : ''}${vor}<ul class="tdShelf${few && items.length < 4 ? ' tdFew' : ''}">${items.map(tdCard).join('')}</ul></section>`
    : '';
}

/* ---------- Eine Zeile in „Heute zu tun“ und eine Kachel in „Außerdem“ ---------- */
function tdZeile(x, next) {
  const in_ = `${tdArt(x.art)}<span class="tdTx"><b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}</span><span class="tdRing">${x.done ? icon('check') : ''}</span>`;
  return x.done
    ? `<div class="tdZeile tdOk">${in_}</div>`
    : `<button type="button" class="tdZeile"${next ? ' id="tdgo"' : ''} data-act="${esc(x.id)}">${in_}</button>`;
}
const tdKachel = x => tdCard({ ...x, t: x.t, r: x.r ?? x.line, hot: tdRang(x) < 1.1 }).slice(4, -5);
/* rang unter 1: Das läuft gerade · 1: Freunde, neueste zuerst (at) · 1.1: Partie des Tages · 1.2: Neu für dich · 1.5: Reise · 2: nur für kurze Zeit · 3: hat Zeit ·
   4: Herausforderungen · 5: Weltmeister. Innerhalb gilt die Reihenfolge der Liste. */
const tdRang = x => x.rang || 2;
const tdSort = list =>
  list.slice().sort((a, b) => tdRang(a) - tdRang(b) || (tdRang(a) === 1 ? (b.at || 0) - (a.at || 0) : 0));
/* Nur was sich geändert hat, wird neu gezeichnet. Alles andere bleibt samt Fokus stehen, sonst ginge ein Tipp verloren, der gerade beim Nachladen kommt. */
function tdMalen(box, list, html) {
  const alt = new Map([...box.children].map(n => [n.dataset.row, n]));
  let vor = null;
  for (const x of list) {
    const h = html(x);
    let n = alt.get(x.id);
    if (n?.__html !== h) {
      const m = document.createElement('li');
      m.dataset.row = x.id;
      m.innerHTML = m.__html = h;
      n?.replaceWith(m);
      n = m;
      const b = m.querySelector('button');
      if (b) b.onclick = () => TDL.acts.get(x.id)?.();
    }
    alt.delete(x.id);
    const platz = vor ? vor.nextSibling : box.firstChild;
    if (platz !== n) box.insertBefore(n, platz);
    vor = n;
  }
  alt.forEach(n => n.remove());
}
const tdWho = id => (spOpp(id) || hjMentor(id))?.n || '';
/* Aus einer Meldung werden ihre Befehle: starten, und wo es mehr zu lesen gibt, die ganze Seite. */
function tdActs(x) {
  const acts = [];
  if (x.main && x.go) acts.push({ t: x.main, r: x.done ? '' : x.r || '', art: x.art, go: () => tdRun(x.go) });
  if (x.body && (x.more || !acts.length))
    acts.push({
      t: x.more || T('today.look'),
      r: x.done || acts.length ? '' : x.r || '',
      art: acts.length ? { ic: 'trophy' } : x.art,
      zoom: x.id,
    });
  return { ...x, acts };
}
/* Wohin der Fokus geht, wenn „Heute“ aufgeht */
const tdStart = () => $('tdLos') || $('tdAlles') || $('tdTodoH');

// Der nächste Schritt, vom Kopfbild: erst die Liste, danach die oberste Kachel
function tdLos() {
  const x = tdListe().find(x => !x.done);
  // Der Kopf bleibt beim Nachladen stehen. Ist inzwischen etwas anderes dran, zeigt er das erst.
  if ((x || TDL.karte)?.id !== TDL.gezeigt) return tdRender();
  if (x) x.go();
  else if (TDL.karte.acts[0].zoom) tdOpenCard(TDL.karte.id);
  else TDL.karte.acts[0].go();
}
/* Ist alles gelernt, wechselt der goldene Knopf zur ersten Kachel in „Außerdem“, bis keine mehr da ist (Wunsch von René, 27.12.2026). */
function tdWeiter(list) {
  const x = (TDL.karte = list[0]),
    alt = $('tdLos'),
    html = x
      ? `<p class="tdsub"><span id="tdnext">${esc(x.t)}</span>${x.r ? ' · ' + esc(x.r) : ''}</p><button type="button" class="btn pri" id="tdLos">${esc(x.acts[0].t)}</button>`
      : '<p class="tdsub"></p>',
    kopf = $('today').querySelector('.tdMorgen');
  if (kopf.__html !== html) {
    const fokus = alt && document.activeElement === alt;
    kopf.__html = html;
    kopf.querySelectorAll('.tdsub,#tdLos').forEach(n => n.remove());
    kopf.querySelector('.tdhead').insertAdjacentHTML('afterend', html);
    if (x) $('tdLos').onclick = tdLos;
    if (fokus) tdStart()?.focus({ preventScroll: true });
  }
  TDL.gezeigt = x?.id;
}
/* Alles erledigt: Die Seite ist leer, dahinter steht groß das Zeichen der App mit einem Haken. Erst wenn auch der Server geantwortet hat. */
function tdEnde(leer) {
  const html =
    leer && TDL.da
      ? `<section class="tdEnde" id="tdAlles" tabindex="-1"><svg viewBox="0 0 28 27" aria-hidden="true"><path d="${APP_SPRINGER}"/><circle cx="21" cy="20" r="5.5"/><path class="tdHaken" d="m18.6 20.2 1.7 1.7 3.2-3.6"/></svg><h3>${esc(T('today.alldone'))}</h3></section>`
      : '';
  if ($('tdEnde').__html !== html) $('tdEnde').innerHTML = $('tdEnde').__html = html;
}
// Von diesen Szenen heute schon eine geschafft. Übersprungene zählen nicht.
const tdHeute = steps =>
  steps.some(s => HJ.s.done[s.k] && !HJ.s.skip?.[s.k] && trainingDay(HJ.s.done[s.k]) === trainingDay(Date.now()));
/* Deine Reise: weiterlesen oder zur Karte. Eine Szene am Tag genügt, dann ist die Karte bis morgen weg. */
function tdTrip() {
  const a = hjActive();
  if (!a || tdHeute(HCH.flatMap(c => c.steps))) return null;
  const i = HCH.findIndex(c => c.id == a.ch),
    m = tdMentor();
  return {
    id: 'trip',
    rang: 1.5,
    r: T('tab.hero'),
    who: m.id,
    line: HJT('chapter') + ' ' + (i + 1) + ' · ' + HL(HCH[i], 't'),
    t: HL(a, 't'),
    pic: a.k,
    art: { scene: a.k },
    main: T('today.tostory'),
    go: () => hjStory(a.ch),
  };
}
/* ---------- Bilder der Aufgaben im Tagesplan ---------- */
function tdTaskArt(t) {
  if (t.action === 'opening') {
    const l = REP[t.lesson?.rep]?.line,
      n = Math.min(l?.uci.length || 0, 2 * (t.lesson?.count || 3) - (t.lesson?.side === 'b' ? 0 : 1));
    if (n) return { fen: l.fen[n], flip: t.lesson.side === 'b', last: l.uci[n - 1], zoom: 1 };
  }
  if (t.action === 'end') {
    const e = ENDG.find(x => x.id === t.eg);
    if (e) return biEnd(e.fen);
  }
  if (t.action === 'reise') {
    const a = hjStep(t.step);
    if (a) return { scene: a.k };
  }
  if (t.action === 'nar') return { face: 'gustav' };
  if (t.action === 'again') {
    const x = studyAgainDue()[0];
    if (x) return { fen: x.fen, flip: x.fen.split(' ')[1] === 'b', zoom: 1 };
  }
  if (t.action === 'own') return biKraft();
  if (t.action === 'probe') return artSkill(LP_PLACE[0][0]);
  if (t.action === 'study') return ART_TAKE;
  if (t.action === 'lp' && t.cards?.length) return artCard(t.cards[Math.min(t.solved || 0, t.cards.length - 1)]);
  if (t.action === 'tac') return artTheme(t.theme);
  if (t.action === 'resume') return { face: t.bot };
  if (t.action === 'game') {
    const c = tdOpp();
    if (c && HJ_PORT.includes(c.id)) return { face: c.id };
  }
  return { ic: { game: 'swords' }[t.action] || 'book' };
}

/* ---------- Was unter „Trainieren“ fällig ist, aber nicht im Tagesplan steht ---------- */
/* Der Plan hat höchstens drei Aufgaben und eine Eröffnung am Tag. Alles andere Fällige fehlte hier (Hinweis von René, 27.12.2026).
   Grundsatz: „Heute“ ist die Pflicht, hier steht alles Fällige und Überfällige. Ist die Liste abgehakt, hat man laut Trainer genug gelernt.
   „Trainieren“ ist die Kür (trAdvice, trPicks). Aus jedem Bereich zuerst eine Aufgabe, dann die übrigen. Was nach einem Versuch heute offen bliebe, kommt erst morgen wieder,
   sonst wäre die Liste nie fertig. Nur eine Eröffnung bleibt stehen, bis sie einmal sitzt. Die eigenen Fehler haben kein Datum, davon genügen drei am Tag. */
// Diese Gruppen teilen sich eine Zeile (tdKarten).
const TD_KARTEN = ['karten', 'regel', 'strategie'];
function tdFaelligAlle(tasks) {
  const heute = hjToday(),
    offen = tasks.filter(t => !t.done),
    im = a => offen.some(t => t.action === a),
    s = lpLoad(),
    ends = egRes(),
    rest = trRepeats(true),
    art = k => rest.filter(x => x.id.startsWith(k)),
    lines = offen.filter(t => t.action === 'opening').map(t => 'line-' + t.lesson.rep),
    review = HJ.s.study?.review || {};
  const plan = new Set(offen.flatMap(t => (t.action === 'lp' ? t.cards.map(c => c.key) : []))),
    karten = lpFaellig().filter(c => !plan.has(c.key)),
    regeln = Object.keys(s.rules || {})
      .filter(k => +k >= 0 && +k < 22 && s.rules[k].next <= heute)
      .sort((a, b) => s.rules[a].next.localeCompare(s.rules[b].next)),
    eigene = tdEvents().items.filter(e => e.kind === 'tac' && e.own && hjDayOf(e.t) === heute).length,
    fehler = im('own') ? 0 : Math.min(3 - eigene, tdMine());
  const grund = grOpen().flatMap(i => {
    const n = grSteps(i).find(x => !x.done && !(x.x && mistState().at[mistKey(x.x)] === heute));
    return n
      ? [{ id: 'gr-' + i, t: grText(i), r: T('class.rule'), art: biKraft('bulb'), go: () => grStart(i, n.x) }]
      : [];
  });
  const faellig = T('kz.due'),
    eins = (id, t, bild, n, go, r = faellig) => (n ? [{ id, t, r, art: bild, n, go }] : []);
  // Der eigene Partiefehler nach seiner Pause (54-kette.js). Eine Lernkarten-Runde im Plan kann ihn schon enthalten.
  const own = chainCur(),
    schritt = own && !im('own') && ['rep', 'again'].includes(chainNext(own)) && chainCheck(own, own.color),
    imPlan = [...plan].some(k => String(k).startsWith('own:'));
  // Schlagen oder warten: die Runde nach Plan und die beiden Stellungen aus dem Unterricht
  const runde = HJ.s.study?.intro && HJ.s.study.intro < heute && !im('study') ? studyDue().length : 0,
    turm = Object.entries(s.lessons || {})
      .filter(([k, v]) => /^capture-[01]$/.test(k) && v.next <= heute)
      .sort((a, b) => a[1].next.localeCompare(b[1].next));
  // Strategiekarten gibt es nur auf Deutsch.
  const strategie = strategyDue();
  // Gelöste Endspiele kommen nach ein paar Tagen wieder.
  const alt = stgCur() >= 4 ? endDue().filter(e => !offen.some(t => t.action === 'end' && t.eg === e.id)) : [];
  const reihen = [
      im('again') ? [] : art('study-retry'),
      art('line-').filter(x => !lines.includes(x.id)),
      art('study-').filter(x => review[x.id.slice(6)]?.day < heute),
      grund,
      eins('kette', own ? T('chain.title.' + own.t) : '', biKraft(), schritt && !imPlan ? 1 : 0, () =>
        chainRun(chainNext(own)),
      ),
      eins(
        'own',
        T('mist.t'),
        biKraft(),
        Math.max(0, fehler),
        () => mistPlan({ target: fehler }),
        T('today.open', { n: fehler }),
      ),
      art('bs-'),
      eins('regel', T('class.rule'), { ic: 'bulb', n: regeln.length }, regeln.length, () => lpExample(+regeln[0])).map(
        x => ({ ...x, i: +regeln[0] }),
      ),
      eins('karten', T('class.cards'), { ic: 'book', n: karten.length }, karten.length, () => lpFaelligGo(karten)).map(
        x => ({ ...x, c: karten[0] }),
      ),
      eins('strategie', T('lp.deck'), { ic: 'book' }, strategie, () => strategyStart(1, Math.min(3, strategie))),
      eins('runde', T('learn.title'), ART_TAKE, runde, () => studyStart('due')),
      eins('turm', T('class.capture'), ART_TAKE, turm.length, () => lessonCapture(0, +turm[0][0].slice(-1))),
      alt.map(e => ({
        id: 'end-' + e.id,
        t: trRaw(e.t),
        r: faellig,
        art: biEnd(e.fen),
        go: () => tdGo({ action: 'end', eg: e.id }),
      })),
      art('end-').filter(
        x => ends[x.id.slice(4)]?.day !== heute && !offen.some(t => t.action === 'end' && 'end-' + t.eg === x.id),
      ),
    ],
    alle = [...reihen.map(l => l[0]).filter(Boolean), ...reihen.flatMap(l => l.slice(1))];
  return alle;
}
// Der kurze Name eines Themas („Gabel“ statt „Springergabel erkennen“), wo es einen gibt
// Kurzer Name eines Kartenthemas. Steht hier vorn, weil „Heute“ ihn schon vor dem zweiten Teil braucht.
const TAC_CARD = {
  'skill.fork.knight': 'fork',
  'skill.fork.other': 'fork',
  'skill.pin.absolute': 'pin',
  'skill.pin.relative': 'pin',
  'skill.skewer.line': 'skewer',
  'skill.attack.discovered': 'discoveredAttack',
  'skill.attack.doublecheck': 'doubleCheck',
  'skill.trap.piece': 'trappedPiece',
  'skill.deflect.guard': 'deflection',
  'skill.attract.target': 'attraction',
};
const lessonKurz = id => {
  const label = LP_SKILLS[id - 1].label,
    k = TAC_CARD[label] || { 8: 'hangingPiece', 9: 'mateIn1', 19: 'backRankMate', 20: 'mateIn2', 37: 'mateIn3' }[id];
  return T(k ? 'theme.' + k : label);
};
const lessonZeile = c => ({ art: artCard(c), t: lessonKurz(c.id) });
const lessonStrategie = x => ({
  art: artRow([0, x.card.fen, x.card.moves]),
  t: T(LP_SKILLS.find(k => k.id === x.card.skill).label),
});
const lessonRegel = i => {
  // Beim ersten Mal führt der Trainer den Grundsatz an seinem Beispiel vor (lpExample).
  const row = lpLoad().rules?.[i] && lpRulePick(i),
    { fen, moves } = row ? { fen: row[1], moves: row[2] } : lpRuleTask(i);
  return { art: artRow([0, fen, moves]), t: T('lp.rule' + i), regel: 1 };
};
/* Womit eine fällige Gruppe beginnt: Stellung und Thema. Die Stellungen kommen erst mit dem zweiten Teil (00-nachladen.js),
   bis dahin steht dort ein Zeichen. */
function lessonBild(x) {
  const b =
    x.id === 'karten' ? lessonZeile(x.c) : x.id === 'regel' ? lessonRegel(x.i) : lessonStrategie(strategyPick());
  if (MEHR.da) return b;
  MEHR.bild = true;
  return { t: b.t, regel: b.regel };
}
/* Lernkarten und Grundsätze, die dran sind, teilen sich eine Zeile mit der nächsten Stellung (Wunsch von René, 29.12.2026).
   Danach läuft „Weiter“ durch alles, was heute sonst noch fällig ist. */
function tdKarten(alle) {
  const L = TD_KARTEN.map(id => alle.find(x => x.id === id)).filter(Boolean),
    n = L.reduce((sum, x) => sum + x.n, 0),
    bild = n && lessonBild(L[0]);
  if (!n) return null;
  return {
    id: 'karten',
    t: T(n === 1 ? 'today.card1' : 'today.cards', { n }),
    s: T('today.cardnext', { t: bild.t }),
    art: bild.art || { ic: 'book' },
    rest: L,
    go: () => tdRun(() => trainingDueGo(L[0])),
  };
}

/* ---------- Heute zu tun: die Liste des Tages ---------- */
/* ls ot-heute = {d, l, u} hält fest, was am Morgen fällig war, getrennt vom Tagesplan: Der wird auch mitten am Tag neu aufgestellt, etwa beim
   Trainerwechsel. l: [{i, t, a, p}], p heißt: Diese Zeile deckt gerade eine Aufgabe im Plan ab. u: Training aus den Partien ist dabei.
   Fällt etwas aus dem Fälligen heraus, ist es geschafft. Neu Fälliges kommt am nächsten Tag dazu, nur was der Dozent schickt, steht sofort da.
   Was geschafft ist, merkt sich HJ.s.tl auf allen Geräten (tdFertig). */
function tdMorgen() {
  const H = JSON.parse(ls.get('ot-heute', 'null'));
  return H?.d === hjToday() ? H : { d: hjToday() };
}
const TD_ART = { line: 'theme.opening', bs: 'bs.t', end: 'theme.endgame' },
  TD_BELEG = {
    ursache: () => HJ.s.ut?.d === hjToday(),
    struktur: () => HJ.s.ix?.d === hjToday(),
    own: () => MISTS.by && tdEvents().items.some(e => e.own && hjDayOf(e.t) === hjToday()),
  },
  tdZeileId = id => (TD_KARTEN.includes(id) ? 'karten' : id);
// Was am Morgen noch nicht fällig war, wartet bis morgen.
const tdDran = id => {
  const { l } = tdMorgen();
  return !l || l.some(x => x.i === tdZeileId(id));
};
function tdListe() {
  const { tasks } = tdPlan(),
    H = tdMorgen(),
    vorher = JSON.stringify(H),
    fertig = tdFertig(),
    neu = [],
    plan = tasks
      .filter(t => TR_PLAN.includes(t.action) || tdProbe(t))
      .map(t => ({
        id: 'task-' + t.id,
        t: t.t,
        s: [t.action !== 'opening' && !tdProbe(t) && t.s, tdTaskMin(t)].filter(Boolean).join(' · '),
        art: tdTaskArt(t),
        done: t.done,
        task: t,
        go: () => tdRun(() => trainingLaunch(t)),
      })),
    // Training zur Ursache, die in den letzten Partien am häufigsten war (58c-ursachentraining.js), sonst zur Bauernstruktur (58d-index.js)
    U = MEHR.da ? utKarte() || ixKarte() : null,
    zeilen = L =>
      [
        tdKarten(L),
        ...L.filter(x => !TD_KARTEN.includes(x.id)).map(x => {
          const k = TD_ART[x.id.split('-')[0]];
          return {
            id: x.id,
            t: tdKurz(x.t),
            s: k ? T(k) : x.r,
            art: x.art,
            rest: [x],
            go: () => tdRun(() => trainingDueGo(x)),
          };
        }),
      ].filter(Boolean),
    los = U && { id: U.id, t: U.t, n: 1, go: U.acts[0].go },
    extra = U
      ? [
          {
            id: U.id,
            t: U.t,
            s: U.p,
            art: U.brett || { ic: U.ic },
            rest: [los],
            go: () => tdRun(() => trainingDueGo(los)),
          },
        ]
      : [],
    offen = [...extra, ...zeilen(tdFaelligAlle(tasks))],
    alle = zeilen(tdFaelligAlle([])),
    merk = x => ({ i: x.id, t: x.t, a: x.art });
  // Festgehalten wird erst, wenn der Server geantwortet hat. Das Training aus den Partien kennt erst der zweite Teil der App.
  if (TDL.da) {
    H.l ||= alle.map(merk);
    if (MEHR.da && !H.u) {
      H.l.unshift(...extra.map(merk));
      H.u = 1;
    }
  }
  const rest = (H.l || [...extra, ...alle].map(merk)).flatMap(m => {
    const x = offen.find(x => x.id === m.i),
      da = fertig.some(y => y.i === m.i);
    if (x && !da) {
      delete m.p;
      return x;
    }
    // Der Plan hat eine eigene Zeile dafür.
    if (alle.some(x => x.id === m.i) && !da) m.p = 1;
    // Diese drei fehlen auch, solange die Partien noch nicht geladen sind. Geschafft sind sie erst, wenn heute wirklich geübt wurde.
    if (m.p || (!da && TD_BELEG[m.i] && !TD_BELEG[m.i]())) return [];
    neu.push(m);
    return { id: m.i, t: m.t, art: m.a, done: true };
  });
  for (const x of plan) if (x.done) neu.push(merk(x));
  const dozent = dzCards().filter(x => x.dz);
  for (const t of SO.tasks || []) if (t.n >= t.goal) neu.push({ i: 'dz-' + t.id, t: dzTitel(t), a: dzArt(t) });
  if (vorher !== JSON.stringify(H)) ls.set('ot-heute', JSON.stringify(H));
  tdHak(neu);
  const da = [
    ...tdSort(dozent).map(x => ({
      id: x.id,
      t: x.t,
      s: [x.line, x.r || x.p].filter(Boolean).join(' · '),
      art: x.art,
      go: () => tdRun(x.go),
    })),
    ...plan,
    ...rest,
  ];
  // Zuerst, was auf einem anderen Gerät oder für den Dozenten schon geschafft ist
  return [
    ...tdFertig()
      .filter(y => !da.some(x => x.id === y.i))
      .map(y => ({ id: y.i, t: y.t, art: y.a, done: true })),
    ...da,
  ].map(x => (x.done ? { ...x, s: T('today.ok') } : x));
}

/* ---------- Wartet auf dich: Menschen und angefangene Partien ---------- */
function tdWaiting(tasks) {
  const out = [],
    R = spLoad(),
    c = R && spOpp(R.c);
  const spiel = tasks.find(t => t.action === 'game' && !t.done);
  if (spiel && !spOk(c))
    out.push({
      id: 'task-game',
      // Die Partie gehört zum Plan des Tages, deshalb gleich nach den Freunden
      rang: 1.1,
      t: spiel.t,
      r: tdTaskMin(spiel),
      art: tdTaskArt(spiel),
      main: tdGoText(spiel),
      go: () => trainingLaunch(spiel),
    });
  if (spOk(c))
    out.push({
      id: 'game',
      art: { fen: tdFen('', R.m), flip: R.side === 'b', last: R.m.at(-1) },
      who: c.id,
      line: c.n,
      rang: 3,
      at: R.ts,
      pic: HJ_GATE[c.id],
      t: T('today.game', { n: c.n }),
      r: T('mt.card.move', { n: Math.floor(R.m.length / 2) + 1 }),
      p: spMemory(c),
      main: T('today.resume'),
      go: tdPlay,
    });
  // Was von Menschen kommt, wartet nicht auf eine Stufe: Es steht vom ersten Tag an hier.
  const all = (Array.isArray(MT.list) ? MT.list : []).filter(
    d =>
      // Turnierpartien haben ihre eigene Karte (cpCards).
      (d.status === 'active' && d.myTurn && !SO.cups?.some(c => c.match?.id === d.id)) ||
      (d.status === 'open' && d.canJoin),
  );
  for (const d of all.slice(0, 6)) {
    const open = d.status === 'open';
    out.push({
      id: 'match-' + d.id,
      art: { fen: tdFen(d.start, d.uci), flip: d.my === 'b', last: d.uci.at(-1) },
      rang: open ? 4 : 1,
      at: (d.updated || 0) * 1000,
      line: open ? T('today.new') : T('mt.yourturn'),
      t: T(open ? 'today.invite' : 'today.moved', { n: d.oppName || T('mt.open.short') }),
      r: open ? '' : T('mt.card.move', { n: Math.floor(d.uci.length / 2) + 1 }),
      p: open ? T('mt.open.joinText') : '',
      main: T('today.togame'),
      go: () => {
        goTab('spielen');
        mtOpen(d.id);
      },
    });
  }
  if (all.length > 6)
    out.push({
      id: 'matches',
      art: { ic: 'swords' },
      ic: 'swords',
      rang: 1,
      t: T('today.games', { n: all.length - 6 }),
      main: T('today.togame'),
      go: () => {
        spSetup('freunde');
      },
    });
  const I = SO.inbox,
    list = (I?.in || []).filter(x => x.res == null),
    wait = (I?.sent || []).some(x => Object.keys(x.res || {}).length < (x.toNames || []).length);
  if (I && (list.length || wait || TDL.open === 'inbox')) {
    const p = list[0],
      u = p && String(p.moves).split(' ')[0];
    out.push({
      id: 'inbox',
      art: p ? { bild: 'puzzle', ic: 'mail' } : { ic: 'mail' },
      ic: 'mail',
      // Eigene verschickte Rätsel sind keine Aufgabe. Wie sie ausgehen, steht hinter der Flamme.
      done: !p,
      rang: 1,
      at: p ? p.ts * 1000 : 0,
      pic: 'prolog',
      line: p?.fromName || '',
      t: T('today.puzzles'),
      r: list.length > 1 ? T('today.open', { n: list.length }) : p?.fromName || '',
      p: p ? p.note : T('today.sent'),
      s: list.length ? '' : T('today.sent'),
      body: soInboxHTML(),
      bind: soInboxBind,
    });
  }
  const id = rvDue().find(k => rvAsks(k) && spOk(spOpp(k)));
  if (id)
    out.push({
      id: 'rival',
      art: { face: id },
      who: id,
      rang: 4,
      line: T('rv.tag'),
      r: '',
      pic: HJ_GATE[id],
      t: T('rv.back', { n: spOpp(id).n }),
      p: T('rv.say'),
      body: rvHTML(id),
      bind: el => {
        el.querySelector('[data-rvyes]').onclick = () => {
          TDL.open = null;
          rvAnswer(id, true);
          rvReady(id);
        };
        el.querySelector('[data-rvno]').onclick = () => {
          rvAnswer(id, false);
          tdCloseCard();
        };
      },
    });
  return out;
}

/* ---------- Läuft heute, diese Woche oder in wenigen Tagen ab ---------- */
const tdLeft = n => (n <= 1 ? T('today.last') : T('today.left', { n }));
function tdBrief() {
  const out = [],
    stage = stgCur(),
    D = SO.daily;
  if (stage >= 6 && D?.p) {
    // Schnelligkeit zählt in der Rangliste. Vor dem ersten Versuch zeigt die Karte deshalb keine Stellung.
    const me = D.me,
      board = D.board || [],
      u = String(D.p.moves).split(' ')[0];
    out.push({
      id: 'daily',
      art: me ? { fen: tdFen(D.p.fen, [u]), flip: D.p.fen.split(' ')[1] === 'w', last: u, zoom: 1 } : { ic: 'star' },
      who: 'fridolin',
      line: tdWho('fridolin'),
      pic: 'nb1',
      p: me ? (me.ok ? '' : T('today.failed')) : T('today.same'),
      more: T('today.board'),
      // Gewertet wird nur der erste Versuch, danach ist es für heute erledigt.
      done: !!me,
      t: stT(['Tagesrätsel', 'Daily puzzle']),
      r: me
        ? me.ok
          ? T('today.solved', { t: soFmt(me.ms) }) + (me.help ? ' · ' + T('today.help') : '')
          : stT(['Nicht gelöst', 'Not solved'])
        : '≈ ' + D.p.rating,
      s: me ? (me.ok ? '' : T('today.failed')) : T('today.same'),
      main: me ? stT(['Nochmal ansehen', 'Review again']) : stT(['Jetzt lösen', 'Solve now']),
      go: me ? soReview : soDaily,
      body: board.length ? `<h4>${esc(T('today.board'))}</h4>` + soBoardHTML(board) : '',
    });
  }
  // Aktionstage versteht erst, wer angekommen ist: ab der ersten Partie.
  if (stage >= 1)
    for (const c of hjSideOpen().filter(c => c.nar && !narHave(c)))
      if (narLeft(c) <= 1 || !tdHeute(c.steps))
        out.push({
          id: 'nar-' + c.id,
          art: { scene: c.steps[0].k },
          who: 'gustav',
          pic: c.steps[0].k,
          t: HL(c, 't'),
          r: tdLeft(narLeft(c)),
          line: stT(['Gustavs Narrenkalender', 'Gustav’s fool’s calendar']),
          main: T('today.tostory'),
          go: () => {
            HJ.open = c.id;
            goTab('held');
          },
        });
  if (stage >= 2) {
    const e = epTasks()[0];
    out.push({
      id: 'episode',
      art: { face: e.who },
      who: e.who,
      line: tdWho(e.who),
      p: e.teaser,
      pic: HJ_GATE[e.who] || 'dorf3',
      done: e.done,
      t: e.t,
      r: e.done ? '' : T('today.of', { n: Math.min(e.solved, 2), m: 2 }),
      body: epHTML(e),
      main: e.done ? '' : epAction(e),
      go: () => epStart(e),
    });
  }
  // Das Wochenziel zählt beim Spielen mit. Nach einer Partie ist es für heute erledigt.
  const M = stage >= 4 && wmEnsure();
  if (M)
    out.push({
      id: 'week',
      art: { face: coach().id },
      who: coach().id,
      line: coach().n,
      rang: 3,
      p: wmL(M.type, 1).replace('{n}', M.target),
      pic: 'dorf3',
      done: M.done || tdCnt().games > tdPlan().P.base.games,
      t: T('today.week'),
      r: T('today.of', { n: M.p, m: M.target }),
      s: wmL(M.type, 1).replace('{n}', M.target),
      body: wmMisHTML(M),
      more: T('today.look'),
      main: M.done ? '' : trRaw('Spielen'),
      go: () => goTab('spielen'),
    });
  return out;
}

/* ---------- Serie: klappt unter der Begrüßung auf ---------- */
function tdStreakHTML(days, today) {
  const day = HJ.s.day || {},
    n = day.d === hjToday() ? day.n : 0,
    stage = stgCur();
  let best = 0,
    run = 0;
  for (let d = today - 364; d <= today; d++) {
    run = days[d] ? run + 1 : 0;
    best = Math.max(best, run);
  }
  const row = (ic, t, v) => `<div><dt>${icon(ic)}<span>${esc(t)}</span></dt><dd>${esc(v)}</dd></div>`,
    list = x => T('today.days', { n: x });
  const week = `<button type="button" class="trainingHero" id="classWeek"><span>${esc(T('class.calendar'))}</span><span class="trWeek">${trainingWeek(today, days)}</span></button>`;
  return (
    week +
    `<dl>${row('target', HJT('goal'), T('today.of', { n: Math.min(n, HJ_GOAL), m: HJ_GOAL }))}${row('trophy', stT(['Beste Serie', 'Best streak']), list(best))}${row('flame', stT(['Tagesziel-Serie', 'Daily goal streak']), list(hjStreak()))}${stage >= 6 ? row('puzzle', stT(['Tagesrätsel-Serie', 'Daily puzzle streak']), list(SO.daily?.streak || 0)) : ''}${stage >= 4 ? row('shield', stT(['Missionen in Folge', 'Missions in a row']), String(wmWeekStreak())) : ''}</dl><p>${esc(T('profile.goalHint', { g: HJ_GOAL }))}</p>` +
    // Von „Heute“ verschwunden, hier noch nachzulesen: Rangliste, Wochenziel, verschickte Rätsel
    `<div class="btnrow">${[...TDL.items.values()]
      .filter(x => x.done)
      .map(x => `<button type="button" class="btn" data-td="${esc(x.id)}">${esc(x.t)}</button>`)
      .join('')}</div>`
  );
}
function tdStreakBind() {
  const b = $('tdStreak');
  if (b)
    b.onclick = () => {
      const box = $('tdStreakBox'),
        open = box.hidden,
        day = trainingDay(Date.now());
      if (open) {
        box.innerHTML = tdStreakHTML(trainingHistory(day), day);
        $('classWeek').onclick = () =>
          trainingCalendar(hjPage('classYear', esc(T('class.calendar')), trainingHero(), null, T('tab.today')));
      } else box.innerHTML = '';
      box.querySelectorAll('[data-td]').forEach(x => (x.onclick = () => tdOpenCard(x.dataset.td)));
      box.hidden = !open;
      b.setAttribute('aria-expanded', String(open));
    };
}

/* ---------- Neu für dich: Freischaltungen ohne Fenster (39-held-stufen.js) ---------- */
/* Neue Geschichten und Rätsel, die ohne App-Update dazukamen (PageController: news). Je Sache eine Karte, weggetippt kommt sie nicht wieder.
   HJ.s.news merkt sich das auf allen Geräten. Wird eine gemeldete Geschichte später geladen, gibt es dazu noch eine Karte. */
function tdFresh() {
  const N = window.__NC?.news,
    seen = HJ.s.news || {};
  if (!N || !HJ.synced || startNew()) return null;
  const day = d => {
    const [m, t] = d.split('-').map(Number);
    return new Date(2023, m - 1, t).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'long' });
  };
  for (const s of N.stories || []) {
    const key = 's-' + s.id + (s.ready ? '-da' : '');
    // Laden kann nur die Verwaltung. Alle anderen erfahren davon, wenn die Geschichte da ist.
    if (!seen[key] && (s.ready || window.__NC.manage))
      return {
        key,
        face: 'gustav',
        pic: 'prolog',
        t: T('news.story', { t: s.title }),
        p: T(s.ready ? 'news.story.ready' : 'news.story.get', { d: day(s.date) }),
        go: s.ready
          ? { t: T('news.calendar'), do: () => narAlbum() }
          : { t: T('news.load'), href: window.__NC.manage + '#stp-packs' },
      };
  }
  const p = N.puzzles;
  if (p && stgCur() >= 2 && !seen['r-' + p.stand])
    return {
      key: 'r-' + p.stand,
      face: coach().id,
      pic: 'dorf1',
      t: T('news.puzzles', { n: p.fresh.toLocaleString(LANG || 'de') }),
      p: T('news.puzzles.p'),
      go: { t: T('news.puzzles.go'), do: () => STG[2].go() },
    };
  return null;
}
function tdFreshBind(x) {
  const done = () => {
    // Nur Aktuelles merken, sonst wüchse die Liste für immer.
    const N = window.__NC.news,
      now = new Set([...(N.stories || []).flatMap(s => ['s-' + s.id, 's-' + s.id + '-da']), 'r-' + N.puzzles?.stand]);
    HJ.s.news = { ...Object.fromEntries(Object.entries(HJ.s.news || {}).filter(([k]) => now.has(k))), [x.key]: 1 };
    hjSave();
    tdCloseCard();
  };
  $('tdFreshOk').onclick = done;
  if (x.go.do)
    $('tdFreshGo').onclick = () => {
      done();
      x.go.do();
    };
}
function tdNews() {
  const i = HJ.s.stgQ?.[0],
    st = STG[i],
    x = !st && tdFresh();
  if (!st && !x) return null;
  const neu = stT(['Neu für dich', 'New for you']),
    knopf = (id, t, cls = '') => `<button type="button" class="btn${cls}" id="${id}">${esc(t)}</button>`;
  return {
    id: 'news',
    rang: 1.2,
    line: neu,
    art: { scene: st ? st.k : x.pic },
    t: st ? st.f.map(f => stT(f.slice(1))).join(' · ') : x.t,
    s: st ? stT(st.t) : x.p,
    bind: tdNewsBind,
    body: `<div class="btnrow">${
      st
        ? knopf('stggo', stT(['Zeig’s mir', 'Show me']), ' pri') +
          knopf('stglater', stT(['Später', 'Later'])) +
          (i === 1
            ? knopf(
                'stgall',
                stT(['Ich kenne Schach schon – alles freischalten', 'I already know chess – unlock everything']),
              )
            : '')
        : (x.go.href
            ? `<a class="btn pri" id="tdFreshGo" href="${esc(x.go.href)}" target="_top">${esc(x.go.t)}</a>`
            : knopf('tdFreshGo', x.go.t, ' pri')) + knopf('tdFreshOk', T('news.ok'))
    }</div>`,
  };
}
function tdNewsBind() {
  const i = HJ.s.stgQ?.[0],
    st = STG[i];
  if ($('tdFreshOk')) return tdFreshBind(tdFresh());
  if (!st || !$('stggo')) return;
  const done = () => {
    HJ.s.stgQ = HJ.s.stgQ.filter(x => x !== i);
    hjSave();
    tdCloseCard();
  };
  $('stglater').onclick = done;
  $('stggo').onclick = () => {
    done();
    stgToastOff();
    try {
      st.go();
    } catch (e) {
      stErr(e);
    }
  };
  if ($('stgall'))
    $('stgall').onclick = () => {
      TDL.open = null;
      stgAllSet(true);
      hjSave();
      stgApply();
      tdRender();
    };
}

/* ---------- Reihe: wischen, mit der Maus ziehen oder blättern ---------- */
function tdShelfBind(group) {
  const el = group.querySelector('.tdShelf'),
    pager = group.querySelector('.tdPager');
  if (!el) return;
  const ends = () => {
    // Liegt gerade eine Seite darüber (hjPage), hat die Reihe keine Breite. Gemessen wird, sobald sie wieder zu sehen ist.
    if (!el.clientWidth && window.ResizeObserver) {
      pager.hidden = false;
      const o = new ResizeObserver(() => {
        if (!el.clientWidth) return;
        o.disconnect();
        ends();
      });
      o.observe(el);
      return;
    }
    const max = el.scrollWidth - el.clientWidth;
    pager.hidden = max < 4;
    pager.querySelector('[data-shelf="-1"]').disabled = el.scrollLeft < 4;
    pager.querySelector('[data-shelf="1"]').disabled = el.scrollLeft > max - 4;
  };
  pager
    .querySelectorAll('[data-shelf]')
    .forEach(
      b =>
        (b.onclick = () =>
          el.scrollBy({ left: +b.dataset.shelf * el.clientWidth * 0.8, behavior: REDUCED ? 'auto' : 'smooth' })),
    );
  el.onscroll = ends;
  ends();
  // Ziehen nur mit der Maus. Finger scrollen von selbst. Erst ab 6 px, damit ein Klick ein Klick bleibt.
  let from = null,
    moved = false;
  el.onpointerdown = e => {
    moved = false;
    from = e.pointerType === 'mouse' && e.button === 0 ? { x: e.clientX, left: el.scrollLeft } : null;
  };
  el.onpointermove = e => {
    if (!from) return;
    if (!(e.buttons & 1)) {
      from = null;
      el.classList.remove('drag');
      return;
    }
    if (!moved && Math.abs(e.clientX - from.x) < 6) return;
    moved = true;
    el.classList.add('drag');
    el.scrollLeft = from.left - (e.clientX - from.x);
  };
  el.onpointerup = el.onpointerleave = () => {
    from = null;
    el.classList.remove('drag');
  };
  el.ondragstart = e => e.preventDefault();
  // Die Reihe des Trainings bleibt beim Nachladen bestehen, deshalb nur einmal anmelden.
  el.__drop?.();
  const stop = e => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  };
  el.addEventListener('click', stop, true);
  el.__drop = () => el.removeEventListener('click', stop, true);
}

/* Reihen einer Seite anmelden. pos merkt sich je Reihe, wie weit gewischt wurde. */
function tdShelfSave(root, pos) {
  root.querySelectorAll('.tdGroup').forEach(g => {
    const s = g.querySelector('.tdShelf');
    if (s) pos[g.id] = s.scrollLeft;
  });
}
function tdShelfOpen(root, pos) {
  root.querySelectorAll('.tdGroup').forEach(g => {
    if (pos[g.id]) g.querySelector('.tdShelf').scrollLeft = pos[g.id];
    tdShelfBind(g);
  });
}

/* ---------- Karte auf ganzer Seite ---------- */
function tdZoomPaint(x) {
  const html = `${pgBack('id="tdZoomBack"', T('tab.today'))}
 <div class="tdZoomIn">${tdArt({ ...x.art, zoom: 0 })}<div class="tdZoomTx"><h3 id="tdZoomH" tabindex="-1">${esc(x.t)}</h3>${x.r ? `<p class="tdZoomR">${esc(x.r)}</p>` : ''}${x.s ? `<p>${esc(x.s)}</p>` : ''}
 ${x.main ? `<button type="button" class="btn pri" id="tdZoomGo">${esc(x.main)}</button>` : ''}${x.body ? `<div class="tdZoomBody">${x.body}</div>` : ''}</div></div>`;
  // Unveränderter Inhalt bleibt stehen, damit Nachladen weder Fokus noch Eingabe stört.
  if (TDL.html !== html) {
    TDL.html = html;
    $('tdZoom').innerHTML = html;
  }
  $('tdZoomBack').onclick = tdCloseCard;
  if ($('tdZoomGo')) $('tdZoomGo').onclick = () => tdRun(x.go);
  if (x.bind) x.bind($('tdZoom'));
}
function tdOpenCard(id, grow = true) {
  const x = TDL.items.get(id),
    z = $('tdZoom'),
    el = $('today'),
    card = el.querySelector(`[data-td="${CSS.escape(id)}"]`);
  if (!x || !z) return;
  const a = card?.getBoundingClientRect();
  if (z.hidden) TDL.y = window.scrollY;
  TDL.open = id;
  TDL.html = '';
  z.hidden = false;
  el.classList.add('tdOpen');
  tdZoomPaint(x);
  window.scrollTo(0, 0);
  $('tdZoomH').focus({ preventScroll: true });
  if (grow) tdGrow(z, a);
}
// Die Karte wächst aus ihrem Platz in der Reihe.
function tdGrow(z, a) {
  if (!z || !a?.width || REDUCED || fxLevel() === 'aus' || !z.animate) return;
  const b = z.getBoundingClientRect(),
    h = Math.min(b.height, innerHeight);
  z.animate(
    [
      {
        transformOrigin: '0 0',
        transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / h})`,
        opacity: 0.35,
      },
      { transformOrigin: '0 0', transform: 'none', opacity: 1 },
    ],
    { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' },
  );
}
function tdCloseCard() {
  const id = TDL.open,
    z = $('tdZoom');
  TDL.open = null;
  TDL.html = '';
  if (!z || z.hidden) return;
  z.hidden = true;
  z.innerHTML = '';
  $('today').classList.remove('tdOpen');
  tdListPaint();
  window.scrollTo(0, TDL.y);
  ($('today').querySelector(`[data-td="${CSS.escape(id || '')}"]`) || tdStart())?.focus({ preventScroll: true });
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && view === 'heute' && TDL.open && !document.body.classList.contains('modal-on')) {
    e.preventDefault();
    tdCloseCard();
  }
});
document.addEventListener('click', e => {
  if (view === 'heute' && TDL.open && e.target.closest?.('#sw [data-v="heute"]')) tdCloseCard();
});

/* Nur Liste und Kacheln neu zeichnen. Nächste Übung, Fokus und Wischstand bleiben. */
const TD_SEITE = /^(daily|inbox|week|rival|wc|news)$/;
function tdListPaint() {
  const el = $('today'),
    box = $('tdListe');
  if (view !== 'heute' || !box) return;
  const at = document.activeElement,
    zeile = at?.closest?.('#tdListe>li,#tdDazu>li')?.dataset.row,
    L = tdListe(),
    { tasks } = tdPlan(),
    first = L.find(x => !x.done),
    n = L.filter(x => x.done).length,
    alle = [...dzCards().filter(x => !x.dz), tdNews(), tdTrip(), ...tdBrief(), ...tdWaiting(tasks), wcCard()]
      .filter(Boolean)
      .map(tdActs),
    // Was erledigt ist, verschwindet. Seine Seite bleibt über die Flamme erreichbar (tdStreakHTML).
    K = tdSort(alle.filter(x => !x.done)),
    offen = L.filter(x => !x.done),
    min = offen.every(x => x.task) && tdMinsLeft(offen.map(x => x.task));
  TDL.items = new Map(alle.map(x => [x.id, x]));
  TDL.acts = new Map([
    ...L.map(x => [x.id, x.go]),
    // Was mehr zu lesen hat oder gewertet wird, öffnet erst seine Seite. Alles andere beginnt sofort.
    ...K.map(x => [x.id, TD_SEITE.test(x.id) ? () => tdOpenCard(x.id) : x.acts[0].go]),
  ]);
  // Die Lernprobe steht schon im Kopf. Der übrige Tagesplan kommt danach.
  $('tdTodo').hidden = !L.length || (tdProbe(first?.task) && L.every(x => x.task));
  $('tdTodoH').textContent = T(first ? 'today.todo' : 'today.did');
  $('tdcount').textContent = T('today.of', { n, m: L.length });
  $('tddur').textContent = min ? ' · ' + T('today.duration', { m: min }) : '';
  $('tdBalken').innerHTML = L.map((x, i) => `<i${i < n ? ' class="an"' : ''}></i>`).join('');
  tdMalen(box, L, x => tdZeile(x, x === first));
  $('tdMehr').hidden = !K.length;
  $('tdDazu').classList.toggle('tdFew', K.length < 4);
  tdMalen($('tdDazu'), K, tdKachel);
  tdShelfBind($('tdMehr'));
  if (!first) tdWeiter(K);
  tdEnde(!first && !K.length);
  if (zeile && document.activeElement !== at)
    el.querySelector(`[data-row="${CSS.escape(zeile)}"] button`)?.focus({ preventScroll: true });
  if (TDL.open) {
    const x = TDL.items.get(TDL.open);
    if (!x) tdCloseCard();
    else if ($('tdZoom').hidden) tdOpenCard(TDL.open, false);
    else tdZoomPaint(x);
  }
}
/* Freundespartien und Rätsel kommen nach. Ohne Server oder bei einem Fehler bleibt die Seite vollständig bedienbar. */
async function tdLoad() {
  const jobs = [soLoad()];
  if (mtOK())
    jobs.push(
      api('/api/matches')
        .then(l => {
          if (Array.isArray(l)) MT.list = l;
        })
        .catch(stErr),
    );
  await Promise.all(jobs);
  TDL.da = true;
  tdListPaint();
}
function tdShow(id) {
  if (view !== 'heute') goTab('heute');
  TDL.open = id;
  tdListPaint();
}
