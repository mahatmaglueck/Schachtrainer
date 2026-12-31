/* ================= Heute: alles, was heute möglich ist =================
   Dein Training · Wartet auf dich · Nur für kurze Zeit · Deine Reise. Leere Gruppen entfallen.
   Jede Meldung ist gleich gebaut (tdRow, Wunsch von René vom 26.12.2026). Am Handy: eine Karte in voller Breite, der Pfeil
   am rechten Rand oder Wischen holt die kleine Kachel, und die startet. Dort ist „Heute“ ein Feed mit dem Neuesten oben (tdFeedPaint). Am Rechner: ein Bild, daneben stehen die Befehle offen.
   Gibt es mehr zu lesen, öffnet die Kachel eine ganze Seite (#tdZoom). Das ist eine Seite mit Rückweg, kein Fenster.
   Hierher gehören Tagesrätsel, Wochenziel, Tagesziel und Rätsel von Freunden. */
const TDL = {
  open: null,
  run: false,
  task: null,
  due: null, // Gruppen aus „Wiederholen“, die in diesem Durchgang schon dran waren, mit ihrer Restzahl (trainingDue)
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
  TDL.due = null;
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

/* ---------- Eine Meldung ---------- */
/* c: ein Befehl auf einer kleinen Kachel. zoom öffnet die ganze Seite, href ist ein Link, sonst läuft go (TDL.acts). */
function tdAct(key, c) {
  const at = `class="tdCard${c.done ? ' done' : ''}"${c.id ? ` id="${c.id}"` : ''}${c.zoom ? ` data-td="${esc(c.zoom)}"` : ` data-act="${esc(key)}"`}${c.by ? ` aria-describedby="${c.by}"` : ''}`,
    inner = `${tdArt(c.art)}<span class="tdtx"><b>${esc(tdKurz(c.t))}</b>${c.r ? `<small>${esc(tdKurz(c.r))}</small>` : ''}</span>`;
  return `<li class="tdFix">${c.href ? `<a ${at} href="${esc(c.href)}" target="_top">${inner}</a>` : `<button type="button" ${at}>${inner}</button>`}</li>`;
}
/* direkt: ein Tipp startet gleich, auch am Handy. Neben der Karte liegt dort dann nichts mehr.
   x: id, who (Gesicht) oder ic, line (wer spricht), t, r (rechts daneben), p (ein Satz), pic (Bild am Rechner), acts */
const tdFace = x =>
  x.brett
    ? `<span class="tdav tdBrett" aria-hidden="true">${miniBoard(x.brett.fen, x.brett.flip, x.brett.last)}</span>`
    : x.nc
      ? `<span class="tdav tdNc" aria-hidden="true">${ncBild(x.nc.uid, x.nc.name, 64)}</span>`
      : x.av
        ? `<span class="tdav" id="tdcoach" ${x.av} aria-hidden="true"></span>`
        : hjWcPic(x.who)
          ? `<span class="tdav" data-av="${esc(x.who)}" data-ui="background-image" style="--ui-background-image:url('${esc(hjWcPic(x.who))}');--ui-klein:url('${esc(hjWcPic(x.who))}')" aria-hidden="true"></span>`
          : HJ_PORT.includes(x.who)
            ? `<span class="tdav" data-ui="background-image" style="--ui-background-image:url('${esc(hjPic('p-' + x.who))}');--ui-klein:url('${esc(hjKlein('p-' + x.who))}')" aria-hidden="true"></span>`
            : `<span class="tdav tdIcon" aria-hidden="true">${icon(x.ic || 'user')}</span>`;
function tdRowHTML(x, over) {
  return `<ul class="tdShelf tdRow${x.direkt ? ' tdDirekt' : ''}" id="tdRow-${esc(x.id)}" data-row="${esc(x.id)}" style="--td-scene:url('${esc(hjPic(x.pic || 'dorf4'))}');--td-n:${x.acts.length}"><li class="tdNow"><p class="tdOver" aria-hidden="true">${esc(over)}</p><div class="tdco">${tdFace(x)}
 <div class="tdsay">${x.line ? `<span class="tdWho">${esc(x.line)}</span>` : ''}<div class="tdTitle"><h4${x.tid ? ` id="${x.tid}"` : ''}>${esc(x.t)}</h4>${!over && x.at ? '<time class="tdmin"></time>' : ''}${x.r && (over || !x.at) ? `<span class="tdmin">${x.rHTML || esc(x.r)}</span>` : ''}</div>${x.p ? `<p>${esc(x.p)}</p>` : ''}</div></div>
 <button type="button" class="tdMore" ${x.direkt ? `aria-label="${esc(x.t + ' · ' + x.p)}"` : `aria-expanded="false" aria-controls="tdRow-${esc(x.id)}" aria-label="${esc(T('today.choose', { t: x.t }))}"`}>${icon('chevron', 'tdRight')}</button></li>${x.acts.map((c, i) => tdAct(x.id + ':' + i, c)).join('')}${(x.mehr || []).map(tdCard).join('')}</ul>`;
}
/* ---------- Feed am Handy (Wunsch von René, 26.12.2026): dieselben Karten wie bisher, nur enger, das Neueste oben ---------- */
/* rang unter 1: Aufgabe vom Dozenten, ganz oben · 1: gerade passiert, neueste zuerst (at) · 2: heute dran · 3: hat Zeit · 4: Herausforderungen · 5: Weltmeister · Erledigtes steht nicht mehr da. Innerhalb von 2 bis 5 gilt die Reihenfolge der Liste. */
const tdRang = x => x.rang || 2;
const tdSort = list =>
  list.slice().sort((a, b) => tdRang(a) - tdRang(b) || (tdRang(a) === 1 ? (b.at || 0) - (a.at || 0) : 0));
function tdAgo(ts) {
  const min = Math.max(1, Math.round((Date.now() - ts) / 6e4)),
    tage = Math.round((new Date().setHours(12, 0, 0, 0) - new Date(ts).setHours(12, 0, 0, 0)) / 864e5);
  try {
    const f = new Intl.RelativeTimeFormat(LANG || 'de', { numeric: 'auto', style: 'short' });
    if (min < 60) return f.format(-min, 'minute');
    if (tage < 1) return f.format(-Math.round(min / 60), 'hour');
    if (tage < 7) return f.format(-tage, 'day');
    return new Date(ts).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'short' });
  } catch (e) {
    return '';
  }
}
/* Nur was sich geändert hat, wird neu gezeichnet. Alles andere bleibt samt Wischstand und Fokus stehen, auch wenn oben etwas dazukommt. */
function tdFeedPaint(list) {
  const box = $('tdFeed'),
    alt = new Map([...box.children].map(n => [n.dataset.id, n])),
    neu = [];
  let vor = null;
  for (const x of tdSort(list)) {
    const html = tdRowHTML(x.at ? { ...x, p: x.p || x.r } : x, '');
    let n = alt.get(x.id);
    if (n?.__html !== html) {
      const m = document.createElement('div');
      m.dataset.id = x.id;
      m.innerHTML = m.__html = html;
      n?.replaceWith(m);
      n = m;
      neu.push(m);
    }
    alt.delete(x.id);
    const zeit = n.querySelector('time'),
      sagt = zeit && tdAgo(x.at);
    if (zeit && zeit.textContent !== sagt) zeit.textContent = sagt;
    const platz = vor ? vor.nextSibling : box.firstChild;
    if (platz !== n) box.insertBefore(n, platz);
    vor = n;
  }
  alt.forEach(n => n.remove());
  return neu;
}
function tdHome(id, title, items, note, noteHTML) {
  return items.length
    ? `<section class="tdGroup" id="${id}" aria-labelledby="${id}H"><div class="tdGroupH"><h3 id="${id}H" tabindex="-1">${esc(title)}</h3>${note ? `<small>${noteHTML || esc(note)}</small>` : ''}</div>${items.map(x => tdRowHTML(x, note ? title + ' · ' + note : title)).join('')}</section>`
    : '';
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
  if (x.also) acts.push(x.also);
  return { ...x, acts };
}
const tdSchmal = matchMedia('(max-width:850px)'),
  tdHandy = () => tdSchmal.matches;
tdSchmal.addEventListener?.('change', () => {
  if (view === 'heute' && $('today')?.childElementCount) tdRender();
});
/* Wohin der Fokus geht, wenn „Heute“ aufgeht: am Handy auf den Pfeil, denn die Startkachel liegt noch dahinter. */
function tdStart() {
  if ($('tdLos') || $('tdAlles')) return $('tdLos') || $('tdAlles');
  const go = $('tdgo'),
    more = go?.closest('.tdRow').querySelector('.tdMore');
  return more?.getClientRects().length && !go.closest('.tdRow').scrollLeft ? more : go;
}
function tdRowBind(ul) {
  const more = ul.querySelector('.tdMore'),
    card = ul.querySelector('.tdNow'),
    direkt = ul.classList.contains('tdDirekt'),
    los = () => ul.querySelector('.tdFix>.tdCard').click(),
    open = () => ul.scrollLeft > 20,
    sync = () => more.setAttribute('aria-expanded', String(open()));
  more.onclick = () => {
    if (direkt) return los();
    const a = card.getBoundingClientRect(),
      b = ul.children[1].getBoundingClientRect();
    ul.scrollTo({ left: open() ? 0 : b.right - a.right, behavior: REDUCED ? 'auto' : 'smooth' });
  };
  if (!direkt) {
    ul.onscroll = sync;
    sync();
  }
  // Ein Tipp auf die Karte selbst tut dasselbe wie der Pfeil. Am Rechner startet er den ersten Befehl, der steht offen daneben.
  card.onclick = e => {
    if (e.target.closest('button')) return;
    if (tdHandy()) more.click();
    else los();
  };
  ul.querySelectorAll('[data-act]').forEach(b => {
    b.onclick = () => TDL.acts.get(b.dataset.act)?.();
  });
}

// Der nächste Schritt, vom Kopfbild oder aus der Reihe „Dein Training“: erst das Training, danach die oberste Karte
function tdLos() {
  const task = tdPlan().tasks.find(t => !t.done);
  // Der Kopf bleibt beim Nachladen stehen. Ist inzwischen etwas anderes dran, zeigt er das erst.
  if ((task || TDL.karte)?.id !== TDL.gezeigt) return tdRender();
  if (task) tdRun(() => trainingLaunch(task));
  else
    $('tdRow-' + TDL.karte.id)
      .querySelector('.tdFix>.tdCard')
      .click();
}
/* Ist das Training geschafft, wechselt der goldene Knopf zur obersten Karte, bis keine mehr da ist (Wunsch von René, 27.12.2026).
   Er tut dasselbe wie die erste kleine Kachel dieser Karte. */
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
/* ---------- Dein Training: die nächste Aufgabe, dahinter die übrigen ---------- */
function tdTrain(tasks, first) {
  if (!first || tdProbe(first)) return null;
  const co = tdMethod(),
    weak = tdWeak(),
    bild = 'p-' + co.id,
    mins = tdMinsLeft(tasks.filter(t => !t.done)),
    n = tasks.filter(t => t.done).length,
    of = T('today.of', { n, m: tasks.length }),
    dur = mins ? T('today.duration', { m: mins }) : '',
    acts = [
      {
        id: 'tdgo',
        by: 'tdnext',
        t: tdGoText(first, first.solved || n),
        r: tdTaskMin(first),
        art: tdTaskArt(first),
        go: tdLos,
      },
    ];
  if (first.action === 'game' && !spRaw())
    acts.push({
      id: 'tdOther',
      t: T('sp.other'),
      art: { ic: 'swords' },
      go: () => {
        spSetup();
      },
    });
  return {
    id: 'train',
    av: `data-ui="background-image" style="--ui-background-image:url(${HJ_IMG}${bild}-${tdMood(tasks, weak)}.jpg),url(${HJ_IMG}${bild}.jpg);--ui-klein:url(${hjKlein(BILD_KLEIN.includes(bild + '-' + tdMood(tasks, weak)) ? bild + '-' + tdMood(tasks, weak) : bild)})"`,
    line: tdGuide(),
    tid: 'tdnext',
    t: first.t,
    r: tdTaskMin(first),
    p: tdFocusInfo(first).text || tdWelcome(co.id, weak, first),
    pic: 'dorf1',
    titel: T('today.training'),
    note: [of, dur].filter(Boolean).join(' · '),
    noteHTML: `<span id="tdcount">${esc(of)}</span>${dur ? ` · <span id="tddur">${esc(dur)}</span>` : ''}`,
    acts,
    dur,
  };
}
const tdTrainHTML = x => tdHome('tdTrain', x.titel, [x], x.note, x.noteHTML);
// Von diesen Szenen heute schon eine geschafft. Übersprungene zählen nicht.
const tdHeute = steps =>
  steps.some(s => HJ.s.done[s.k] && !HJ.s.skip?.[s.k] && trainingDay(HJ.s.done[s.k]) === trainingDay(Date.now()));
/* Deine Reise: weiterlesen oder zur Karte. Eine Szene am Tag genügt, dann ist die Karte bis morgen weg. */
function tdTrip() {
  const a = hjActive();
  if (!a || tdHeute(HCH.flatMap(c => c.steps))) return null;
  const i = HCH.findIndex(c => c.id == a.ch),
    m = tdMentor();
  const map = {
    id: 'tdreise',
    t: trRaw('Zur Karte'),
    art: { scene: 'atlas-s' },
    go: () => {
      HJ.open = null;
      HJ.diary = false;
      goTab('held');
    },
  };
  return {
    id: 'trip',
    rang: 3,
    who: m.id,
    line: HJT('chapter') + ' ' + (i + 1) + ' · ' + HL(HCH[i], 't'),
    t: HL(a, 't'),
    pic: a.k,
    acts: [{ t: T('today.tostory'), art: { scene: a.k }, go: () => hjStory(a.ch) }, map],
  };
}
/* ---------- Dein Training: die Aufgaben nach der nächsten ---------- */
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
function tdTasks(tasks, first) {
  return tasks
    .filter(t => t !== first && !t.done)
    .map(t => ({
      id: 'task-' + t.id,
      art: tdTaskArt(t),
      t: t.t,
      // Die kleine Kachel am Handy nennt nur die Eröffnung, der volle Titel braucht dort drei Zeilen.
      tk: t.lesson && tdHandy() ? trRaw(t.lesson.name) : '',
      r: tdTaskMin(t),
      s: t.s,
      body: [tdReason(t)]
        .filter(x => x && x !== t.s)
        .map(x => `<p>${esc(x)}</p>`)
        .join(''),
      main: tdGoText(t, t.solved),
      go: () => trainingLaunch(t),
    }));
}

/* ---------- Wiederholen: was unter „Trainieren“ fällig ist, aber nicht im Tagesplan steht ---------- */
/* Der Plan hat höchstens drei Aufgaben und eine Eröffnung am Tag. Alles andere Fällige fehlte hier (Hinweis von René, 27.12.2026).
   Grundsatz: „Heute“ ist die Pflicht, hier steht alles Fällige und Überfällige. Ist die Liste leer, hat man laut Trainer genug gelernt.
   „Trainieren“ ist die Kür (trAdvice, trPicks). Eine Karte für alles: aus jedem Bereich zuerst eine Aufgabe, dann die übrigen. Was nach einem Versuch heute offen bliebe, kommt erst morgen wieder,
   sonst käme „Alles erledigt“ nie. Nur eine Eröffnung bleibt stehen, bis sie einmal sitzt. Die eigenen Fehler haben kein Datum, davon genügen drei am Tag. */
const TD_FAELLIG = 4,
  // Diese Gruppen haben ihre eigene Karte (tdKarten).
  TD_KARTEN = ['karten', 'regel', 'strategie'];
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
/* Lernkarten und Grundsätze, die dran sind, bekommen eine eigene Karte mit der nächsten Stellung (Wunsch von René, 29.12.2026).
   Danach läuft „Weiter“ durch alles, was heute sonst noch fällig ist. */
function tdKarten(alle) {
  const L = TD_KARTEN.map(id => alle.find(x => x.id === id)).filter(Boolean),
    n = L.reduce((sum, x) => sum + x.n, 0),
    bild = n && lessonBild(L[0]);
  if (!n) return null;
  const t = T(n === 1 ? 'today.card1' : 'today.cards', { n });
  return {
    id: 'karten',
    line: T('class.cards'),
    ic: 'book',
    brett: bild.art,
    t,
    r: '',
    p: T('today.cardnext', { t: bild.t }),
    direkt: 1,
    acts: [{ t: T('start.go'), art: bild.art || { ic: 'book' }, go: () => tdRun(() => trainingDueGo(L[0])) }],
  };
}
function tdFaellig(alles) {
  const alle = alles.filter(x => !TD_KARTEN.includes(x.id)),
    n = alle.reduce((sum, x) => sum + (x.n || 1), 0);
  if (!n) return null;
  return {
    id: 'faellig',
    who: tdMethod().id,
    line: tdMethod().n,
    pic: 'gew1',
    t: T('train.repeat'),
    r: T(n === 1 ? 'again.due1' : 'again.due', { n }),
    n,
    p: alle
      .slice(0, TD_FAELLIG)
      .map(x => tdKurz(x.t))
      .join(' · '),
    acts: alle
      .slice(0, TD_FAELLIG)
      .map(x => ({ t: x.t, r: x.k || x.r, art: x.art, go: () => tdRun(() => trainingDueGo(x)) })),
  };
}

/* ---------- Wartet auf dich: Menschen und angefangene Partien ---------- */
function tdWaiting(tasks) {
  const out = [],
    R = spLoad(),
    c = R && spOpp(R.c);
  if (spOk(c) && !tasks.some(t => ['resume', 'game'].includes(t.action) && !t.done))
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
      also: {
        t: T('sp.other'),
        art: { ic: 'swords' },
        go: () => {
          spSetup();
        },
      },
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
      r: list.length ? T('today.open', { n: list.length }) : '',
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

/* ---------- Nur für kurze Zeit: läuft heute, diese Woche oder in wenigen Tagen ab ---------- */
const TD_KURZ = /^(daily|nar-.*|episode|week)$/;
const tdLeft = n => (n <= 1 ? T('today.last') : T('today.left', { n }));
function tdBrief(tasks) {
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
      if (!tasks.some(t => t.nar === c.id && !t.done) && (narLeft(c) <= 1 || !tdHeute(c.steps)))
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
    tdListPaint();
  };
  $('tdFreshOk').onclick = () => {
    done();
    ($('tdFreshOk') || tdStart())?.focus({ preventScroll: true });
  };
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
  const art = { scene: st ? st.k : x.pic };
  return st
    ? {
        id: 'news',
        rang: 1,
        kopf: stT(['Neu für dich', 'New for you']),
        who: st.m,
        line: tdWho(st.m),
        t: st.f.map(f => stT(f.slice(1))).join(' · '),
        p: stT(st.t),
        pic: st.k,
        acts: [
          { id: 'stggo', t: stT(['Zeig’s mir', 'Show me']), art },
          { id: 'stglater', t: stT(['Später', 'Later']), art: { ic: 'clock' } },
          ...(i === 1
            ? [
                {
                  id: 'stgall',
                  t: stT(['Ich kenne Schach schon – alles freischalten', 'I already know chess – unlock everything']),
                  art: { ic: 'lock' },
                },
              ]
            : []),
        ],
      }
    : {
        id: 'news',
        rang: 1,
        kopf: stT(['Neu für dich', 'New for you']),
        who: x.face,
        line: tdWho(x.face),
        t: x.t,
        p: x.p,
        pic: x.pic,
        acts: [
          { id: 'tdFreshGo', t: x.go.t, art, href: x.go.href },
          { id: 'tdFreshOk', t: T('news.ok'), art: { ic: 'check' } },
        ],
      };
}
const tdNewsHTML = () => {
  const x = tdNews();
  return x ? tdHome('tdNews', x.kopf, [x]) : '';
};
function tdNewsBind() {
  const i = HJ.s.stgQ?.[0],
    st = STG[i];
  if ($('tdFreshOk')) return tdFreshBind(tdFresh());
  if (!st || !$('stggo')) return;
  const done = () => {
    HJ.s.stgQ = HJ.s.stgQ.filter(x => x !== i);
    hjSave();
    tdListPaint();
  };
  $('stglater').onclick = () => {
    done();
    ($('stglater') || tdStart())?.focus({ preventScroll: true });
  };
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

/* Nur die Karten neu zeichnen. Nächste Übung, Fokus und Scrollstand der Reihen bleiben. */
function tdListPaint() {
  const el = $('today'),
    feed = $('tdFeed'),
    wait = $('tdWait'),
    brief = $('tdShort');
  if (view !== 'heute' || !(feed || wait)) return;
  const at = document.activeElement,
    a = at?.dataset?.td,
    act = at?.dataset?.act,
    left = Object.fromEntries([...el.querySelectorAll('.tdRow')].map(u => [u.id, u.scrollLeft]));
  const { tasks } = tdPlan(),
    first = tasks.find(t => !t.done),
    K = tdTasks(tasks, first),
    alle = [...dzCards(), ...tdWaiting(tasks), ...tdBrief(tasks)].map(tdActs),
    wc = [wcCard()].filter(Boolean).map(tdActs)[0],
    // Was erledigt ist, verschwindet. Seine Seite bleibt über die Flamme erreichbar (tdStreakHTML).
    offen = alle.filter(x => !x.done),
    B = offen.filter(x => TD_KURZ.test(x.id)),
    // Herausforderungen kommen zuletzt, die der Weltmeister ganz am Ende (Entscheidung von René, 27.12.2026).
    D = tdSort([...offen, wc].filter(x => x && tdRang(x) > 3)),
    // Aufgaben vom Dozenten stehen über allem, auch über dem eigenen Training
    Z = offen.filter(x => x.dz),
    F = tdFaelligAlle(tasks),
    L = tdKarten(F),
    // Training zur Ursache, die in den letzten Partien am häufigsten war (58c-ursachentraining.js), sonst zur Bauernstruktur (58d-index.js)
    U = MEHR.da ? utKarte() || ixKarte() : null,
    W = [U, tdFaellig(F), ...offen.filter(x => !x.dz && !B.includes(x) && !D.includes(x))].filter(Boolean),
    J = [tdTrip()].filter(Boolean),
    H = tdTrain(tasks, first),
    N = tdNews(),
    karten = [N, ...Z, L, ...W, ...B, ...J, ...D].filter(Boolean);
  TDL.items = new Map([...K, ...alle, ...D].map(x => [x.id, x]));
  TDL.acts = new Map(
    [H, ...Z, L, ...W, ...B, ...J, ...D].filter(Boolean).flatMap(x => x.acts.map((c, i) => [x.id + ':' + i, c.go])),
  );
  // Unveränderte Meldungen bleiben stehen. Sonst ginge ein Tipp verloren, der gerade beim Nachladen kommt.
  const paint = (
    box,
    html,
    put = h => {
      box.innerHTML = h;
    },
  ) => {
    if (box.__html === html) return false;
    box.__html = html;
    put(html);
    return true;
  };
  let news, fresh;
  if (feed) {
    fresh = tdFeedPaint(
      [
        N,
        // Was jetzt dran ist, nennt schon der Kopf. Die Karte steht für den ganzen Plan.
        H && {
          ...H,
          t: H.titel,
          tid: '',
          ...(H.dur ? { r: H.dur, rHTML: `<span id="tddur">${esc(H.dur)}</span>` } : {}),
          mehr: K,
        },
        // Direkt unter dem Training, damit man sie am Handy ohne Scrollen sieht
        L,
        ...Z,
        ...W,
        ...B,
        ...J,
        ...D,
      ].filter(Boolean),
    );
    news = fresh.some(n => n.dataset.id === 'news');
  } else {
    news = paint($('tdNew'), tdNewsHTML());
    const plan = $('tdRow-train');
    fresh = [
      news && $('tdNew'),
      plan &&
        paint(plan, K.map(tdCard).join(''), h => {
          plan.querySelectorAll('li:not(.tdNow,.tdFix)').forEach(x => x.remove());
          plan.insertAdjacentHTML('beforeend', h);
          plan.style.setProperty('--td-n', plan.children.length - 1);
        }) &&
        $('tdTrain'),
      paint($('tdDozent'), tdHome('tdDoz', T('dz.from'), Z)) && $('tdDozent'),
      paint(wait, tdHome('tdWaiting', T('today.waiting'), [L, ...W].filter(Boolean))) && wait,
      paint(brief, tdHome('tdBrief', T('today.brief'), B)) && brief,
      paint($('tdTripBox'), tdHome('tdTrip', stT(['Deine Reise', 'Your journey']), J)) && $('tdTripBox'),
      paint($('tdDuell'), tdHome('tdDuelle', T('train.challenges'), D)) && $('tdDuell'),
    ].filter(Boolean);
    // Am Rechner stehen je zwei nebeneinander. Bleibt eine übrig, nimmt die letzte die ganze Breite.
    const paare = [...(L ? [L] : []), ...W, ...B, ...J, ...D];
    paare.forEach((x, i) =>
      $('tdRow-' + x.id).classList.toggle('tdWide', i === paare.length - 1 && paare.length % 2 === 1),
    );
  }
  for (const g of fresh) {
    g.querySelectorAll('[data-td]').forEach(b => (b.onclick = () => tdOpenCard(b.dataset.td)));
    g.querySelectorAll('.tdRow').forEach(u => {
      if (left[u.id]) u.scrollLeft = left[u.id];
      tdRowBind(u);
    });
  }
  if (news) tdNewsBind();
  if (!first) {
    // Eine Karte vom Morgen kann noch stehen, wenn das Training gerade erst fertig wurde.
    $('tdTrain')?.remove();
    tdWeiter(feed ? tdSort(karten) : karten);
  }
  tdEnde(!first && !karten.length);
  if ((a || act) && document.activeElement !== at)
    el.querySelector(a ? `[data-td="${CSS.escape(a)}"]` : `[data-act="${CSS.escape(act)}"]`)?.focus({
      preventScroll: true,
    });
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
