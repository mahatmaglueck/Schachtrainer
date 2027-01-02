// Lokale Kalendertage als fortlaufende Nummern, auch beim Wechsel der Sommerzeit.
function trainingDay(t) {
  const d = new Date(t);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
function trainingCounts(today, ...sources) {
  const counts = {};
  for (const source of sources)
    for (const [key, n] of Object.entries(source || {})) {
      const day = Number(key);
      if (Number.isInteger(day) && day > today - 365 && day <= today && Number.isInteger(n) && n > 0)
        counts[day] = Math.max(counts[day] || 0, Math.min(n, 4));
    }
  return counts;
}
function trainingHistory(today) {
  const retained = {};
  for (const e of [...tdEvents().items, ...(HJ.s.eloH || [])]) {
    if (!e || !Number.isFinite(e.t) || e.t < (HJ.s.rst || 0)) continue;
    if (e.kind && !(e.kind === 'tac' || e.kind === 'end' || (e.kind === 'opening' && e.passed))) continue;
    const day = trainingDay(e.t);
    retained[day] = (retained[day] || 0) + 1;
  }
  return trainingCounts(today, retained, HJ.s.trainDays);
}
// Vor dem Eintragen ins begrenzte Ereignisprotokoll sichern, damit nichts doppelt zählt.
function trainingRecord() {
  if (!HJ.s) return;
  const today = trainingDay(Date.now()),
    days = trainingHistory(today);
  days[today] = Math.min(4, (days[today] || 0) + 1);
  HJ.s.trainDays = days;
  hjSave();
}
function trainingStreak(days, today) {
  let n = 0,
    last = days[today] ? today : today - 1;
  while (days[last - n]) n++;
  return n;
}
function trainingWeek(today, history) {
  const weekday = new Intl.DateTimeFormat(LANG, { weekday: 'short', timeZone: 'UTC' });
  return Array.from({ length: 7 }, (_, i) => {
    const day = today - 6 + i;
    return `<span><small>${esc(weekday.format(new Date(day * 86400000)))}</small><i>${history[day] ? icon('check') : '–'}</i></span>`;
  }).join('');
}
function trainingHero() {
  const today = trainingDay(Date.now()),
    days = trainingHistory(today),
    n = trainingStreak(days, today);
  const date = i => new Date(i * 86400000);
  const format = opts => new Intl.DateTimeFormat(LANG, { timeZone: 'UTC', ...opts });
  const month = format({ month: 'short' }),
    weekday = format({ weekday: 'short' }),
    full = format({ dateStyle: 'long' });
  const start = today - 364,
    monday = start - ((date(start).getUTCDay() + 6) % 7);
  let weeks = '',
    record = 0,
    run = 0;
  for (let j = start; j <= today; j++) {
    run = days[j] ? run + 1 : 0;
    record = Math.max(record, run);
  }
  for (let i = monday; i <= today; i += 7) {
    const first =
      i <= today - 14 &&
      date(i + 6).getUTCDate() <= 7 &&
      date(i + 6).getUTCMonth() === date(Math.min(i + 6, today)).getUTCMonth();
    let cells = '';
    for (let j = i; j < i + 7; j++) {
      const k = days[j] || 0;
      cells +=
        j < start || j > today
          ? '<i></i>'
          : `<i data-day="${j}" data-heat="${k}" ${j === today ? 'aria-current="date"' : ''} title="${esc(full.format(date(j)) + ' · ' + k + (k === 4 ? '+' : ''))}"></i>`;
    }
    weeks += `<div><small>${first ? esc(month.format(date(i + 6))) : ''}</small>${cells}</div>`;
  }
  const summary = T('train.active', { n: Object.keys(days).length });
  return `<section class="trainingHero">
 <div class="trainingFire">${icon('flame')}<strong>${n === 365 ? '365+' : n}</strong>
 <b>${esc(n === 1 ? stT(['Tag in Folge', 'day in a row']) : stT(['Tage in Folge', 'days in a row']))}</b>
 <span>${esc(T('train.record'))} · ${record}</span></div>
 <div class="trainingYear"><b>${esc(summary)}</b>
 <div class="trainingChart"><div aria-hidden="true"><small></small>${Array.from({ length: 7 }, (_, i) => `<small>${i % 2 ? '' : esc(weekday.format(date(monday + i)))}</small>`).join('')}</div>
 <div class="trainingScroll" tabindex="0" role="region" aria-label="${esc(summary)}">${weeks}</div></div>
 <div class="trDates"><span class="trDayNav"><button type="button" class="btn" data-dd="-1" aria-label="${esc(stT(['Vorheriger Tag', 'Previous day']))}">${icon('chevron', 'trPrev')}</button><button type="button" class="trSelected"></button><button type="button" class="btn" data-dd="1" aria-label="${esc(stT(['Nächster Tag', 'Next day']))}">${icon('chevron', 'trNext')}</button></span><div class="trainingKey"><span>0</span>${[0, 1, 2, 3, 4].map(k => `<i data-heat="${k}"></i>`).join('')}<span>4+</span></div></div></div></section>`;
}

// Die Matrix dient auch als Datumsauswahl. Ein einziger Tabstopp für 365 Tage.
function trainingCalendar(el) {
  const grid = el.querySelector('.trainingScroll'),
    details = el.querySelector('.trSelected');
  const cells = [...grid.querySelectorAll('[data-day]')];
  let index = cells.length - 1;
  function select(i, scroll) {
    cells[index].classList.remove('trChosen');
    index = Math.max(0, Math.min(cells.length - 1, i));
    const cell = cells[index];
    cell.classList.add('trChosen');
    details.textContent =
      cell.title.split(' · ')[0] +
      ' · ' +
      (+cell.dataset.heat
        ? T('train.units') + ' ' + cell.dataset.heat + (+cell.dataset.heat === 4 ? '+' : '')
        : T('train.rest'));
    grid.setAttribute('aria-label', cell.title);
    if (scroll) cell.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function open() {
    const cell = cells[index],
      day = +cell.dataset.day;
    const activities = new Map();
    function add(t, key) {
      if (t >= (HJ.s.rst || 0) && trainingDay(t) === day) activities.set(key, (activities.get(key) || 0) + 1);
    }
    for (const entry of tdEvents().items) {
      if (entry.kind === 'opening' && entry.passed) add(entry.t, 'sub.openings');
      if (entry.kind === 'tac') add(entry.t, entry.own ? 'own.title' : 'sub.tactics');
      if (entry.kind === 'end') add(entry.t, 'sub.endgames');
    }
    for (const game of HJ.s.eloH || []) add(game.t, 'tab.play');
    const rows = [...activities].map(([key, count]) => `<li>${esc(T(key))} · ${count}</li>`).join('');
    const status = +cell.dataset.heat
      ? T('train.units') + ' · ' + cell.dataset.heat + (+cell.dataset.heat === 4 ? '+' : '')
      : T('train.rest');
    // Der Tag steht direkt unter dem Kalender. Ein zweiter Druck räumt ihn weg.
    let box = el.querySelector('.trDay');
    if (!box) {
      box = document.createElement('div');
      box.className = 'trDay';
      box.setAttribute('role', 'status');
      el.querySelector('.trainingYear').append(box);
    }
    const same = box.dataset.day === String(day) && box.childElementCount;
    box.dataset.day = day;
    box.innerHTML = same
      ? ''
      : `<b>${esc(cell.title.split(' · ')[0])}</b><p>${esc(status)}</p>${rows ? '<ul>' + rows + '</ul>' : ''}`;
  }
  grid.onclick = e => {
    const cell = e.target.closest('[data-day]');
    if (cell) {
      select(cells.indexOf(cell));
      details.focus({ preventScroll: true });
    }
  };
  grid.onkeydown = e => {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -365, End: 365 }[e.key];
    if (step) {
      e.preventDefault();
      select(index + step, true);
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  };
  details.onclick = open;
  el.querySelectorAll('[data-dd]').forEach(b => (b.onclick = () => select(index + +b.dataset.dd, true)));
  const align = () => {
    const left = grid.getBoundingClientRect().left;
    grid.querySelectorAll('small').forEach(label => {
      label.style.visibility = label.getBoundingClientRect().left < left ? 'hidden' : 'visible';
    });
  };
  grid.onscroll = align;
  grid.scrollLeft = grid.scrollWidth;
  align();
  select(index);
}

function trainingOptions() {
  const mot = TV.sk?.W?.mot || {};
  const kind = ['hang', 'mate', 'mated', 'other'].sort((a, b) => (mot[b] || 0) - (mot[a] || 0))[0];
  return [
    [
      'taktik',
      'puzzle',
      T('sub.tactics'),
      T('tile.goal.tactics'),
      () => {
        TC.own = null;
        TC.inject = null;
        TC.mt = null;
        if (TC.p?.lp || TC.p?.own) {
          tacLeer();
        }
        tvGo('tac');
      },
      'tactics',
    ],
    ['endspiel', 'rook', T('sub.endgames'), T('class.end'), () => tvGo('end'), 'basics'],
    [
      'own',
      'target',
      T('class.errors'),
      T('class.retry'),
      () => {
        TC.inject = null;
        TC.mt = null;
        tvGo('mist:' + (chainCur()?.t || kind));
      },
      'apply',
    ],
    [
      'game',
      'chart',
      stT(['Partieanalyse', 'Game analysis']),
      T('class.game'),
      () => guard(() => goPartien()),
      'apply',
    ],
    ['gegner', 'search', T('class.opponent'), T('class.style'), () => spSetup('', 'ueben'), 'apply'],
  ];
}
// Zurück geht es dorthin, wo die Übung begann.
function trainingHome() {
  // Von der Ergebniskarte an die eigene Stellung: Zurück geht es zur Partie.
  if (TR.game) return { t: T('gmv.back'), home: true, go: TR.game };
  if (JR.lehre && !TDL.run) return { t: T('lt.back'), home: true, go: () => goTab('held') };
  return TDL.run
    ? { t: T('today.back'), home: true, go: () => goTab('heute') }
    : { t: T('train.back'), home: true, go: () => goTab('train') };
}
// Auf „Heute“ begonnen und erledigt: Der Hauptknopf führt zur nächsten Übung des Tages.
// Partie und Reise bekommen ihren eigenen Start auf „Heute“, ebenso das Ende des Plans und die Lernprobe.
function trainingOn() {
  if (!TDL.run) return null;
  if (TDL.due) return trainingWeiter() || trainingHome();
  if (!TDL.task) return null;
  const own = tdPlan().P.tasks.find(t => t.id === TDL.task);
  if (!own?.done) return null;
  if (own.probe) return trainingHome();
  return trainingWeiter() || trainingHome();
}
/* „Weiter“ geht die Liste „Heute zu tun“ genau so durch, wie sie dasteht (Wunsch von René, 2.1.2027): von der Zeile, die gerade geübt
   wurde, nach unten, danach oben, was noch offen ist. Dieselbe Gruppe kommt nur wieder, wenn darin etwas geschafft wurde. Sonst liefe
   eine Eröffnung, die noch nicht sitzt, im Kreis. Partie, Reise und Aufgaben vom Dozenten beginnen auf „Heute“. */
const TR_PLAN = ['opening', 'tac', 'end', 'study', 'lp', 'again', 'own'];
function trainingDueRest() {
  return tdFaelligAlle(tdPlan().tasks).filter(x => tdDran(x.id) && !trainingWar(x));
}
const trainingWar = x => TDL.war?.[x.id] <= (x.n || 1);
function trainingWeiter() {
  const L = tdListe(),
    i = Math.max(
      0,
      L.findIndex(x => x.id === TDL.zeile),
    );
  for (const z of [...L.slice(i), ...L.slice(0, i)]) {
    if (z.done) continue;
    if (z.task && TR_PLAN.includes(z.task.action)) return { t: T('train.next'), go: () => trainingLaunch(z.task) };
    const x = z.rest?.find(x => !trainingWar(x));
    if (x) return { t: T('train.on', { t: tdKurz(x.t) }), go: () => trainingDueGo(x) };
  }
  return null;
}
function trainingDueGo(x) {
  TDL.zeile = tdZeileId(x.id);
  TDL.war = { ...TDL.war, [x.id]: x.n || 1 };
  trainingLaunch({ go: x.go });
  TDL.due = true;
}
// Wie viel heute noch zu wiederholen ist, in einem Satz
function trainingLeft() {
  const n = trainingDueRest().reduce((sum, x) => sum + (x.n || 1), 0);
  return T(n > 1 ? 'train.left' : n ? 'train.left1' : 'train.alldue', { n });
}
const trainingEnd = () => trainingOn() || trainingHome();
function trainingLaunch(item) {
  HJ.train = null;
  TDL.task = (!item.done && item.id) || null;
  if (item.id) {
    TDL.due = null;
    TDL.zeile = 'task-' + item.id;
  }
  hjBackHide();
  trainingPending = ['opening', 'tac', 'end', 'study', 'lp'].includes(item.action) ? tdMethod() : null;
  try {
    item.go();
  } finally {
    trainingPending = null;
  }
  if (view !== 'training') window.scrollTo({ top: 0, behavior: 'instant' });
  if (!item.done && item.id && ['opening', 'tac', 'end', 'lp'].includes(item.action)) {
    trainingCurrent = item.id;
    if (item.action !== 'tac') $('trainingLabel').textContent = item.t;
  }
}
let trainingCurrent = null,
  trainingPending = null;
function trainingBar(v) {
  // Die Zugzahl gilt nur, solange man am Taktikbrett bleibt.
  if (v !== 'taktik') TC.bs = null;
  if (v !== 'taktik' && TC.len) {
    TC.len = 0;
    tacLeer();
  }
  if (['heute', 'training', 'held', 'coach', 'spiel'].includes(v)) TDL.run = false;
  if (v !== 'heute') TDL.open = null;
  if (['heute', 'held', 'coach', 'spiel'].includes(v)) TR.back = null;
  if (['heute', 'training', 'held', 'coach', 'spiel'].includes(v)) TR.game = null;
  if (['heute', 'training', 'coach', 'spiel'].includes(v)) {
    JR.at = {};
    JR.shelf = {};
  }
  if (v !== 'held') JR.drawn = '';
  if (['heute', 'training', 'held', 'coach', 'spiel'].includes(v)) JR.lehre = false;
  if (v !== 'game') {
    GV.from = null;
    PV.open = false;
  }
  trainingCurrent = null;
  trainingCoach = trainingPending;
  if (!trainingCoach && HJ.train && ['auto', 'taktik', 'endspiel'].includes(v)) {
    const step = hjStep(HJ.train);
    if (step?.m) trainingCoach = tdMethod();
  }
  // Karten und Regeln stellt die Lehrperson des Unterrichts, auch bei der nächsten Aufgabe.
  if (!trainingCoach && v === 'taktik' && TC.inject?.lp) trainingCoach = tdMethod();
  const bar = $('trainingBar');
  bar.classList.toggle('hide', !['study', 'mini'].includes(v) && !LVIEWS.includes(v) && !UVIEWS.includes(v));
  bdHeadClear();
  document.body.classList.toggle('tacticView', v === 'taktik');
  bar.replaceChildren();
  if (bar.classList.contains('hide')) return;
  const episode = v === 'taktik' && epRun;
  const home = trainingHome();
  const [label, go] =
    v === 'game' && !GV.from && PV.open
      ? [PV.back ? T('pr.back') : stT(['Meine Partien', 'My games']), pvReturn]
      : v === 'mini'
        ? [MGS.from?.t || T('tab.hero'), mgQuit]
        : GV.from
          ? [GV.from.t, GV.from.go]
          : TDL.run
            ? [home.t, home.go]
            : episode
              ? [T('tab.hero'), epBack]
              : v === 'taktik' && lpFreeRound?.way
                ? [T('tab.hero'), () => hjStory(hjStep(lpFreeRound.way).ch)]
                : [home.t, home.go];
  bar.innerHTML = '<button type="button" id="trainingBack"></button><span id="trainingLabel" role="status"></span>';
  const back = $('trainingBack');
  bdBack(back, label);
  back.onclick = go;
  if (episode) $('trainingLabel').textContent = epRun.t;
  bdHead(back);
}
function trainingResult() {
  if (TDL.run && TDL.due && LVIEWS.includes(view)) {
    $('trainingLabel').textContent = trainingLeft();
    return;
  }
  if (!trainingCurrent) return;
  const { tasks } = tdPlan(),
    current = tasks.find(t => t.id === trainingCurrent);
  if (!current) return;
  const label = $('trainingLabel');
  if (!current.done) {
    label.textContent = current.action === 'tac' ? current.s || '' : current.t + (current.s ? ' · ' + current.s : '');
    return;
  }
  trainingCurrent = null;
  const next = tasks.find(t => !t.done),
    L = tdListe();
  label.classList.add('trSuccess');
  if (fxLevel() === 'voll') label.classList.add('trCelebrate');
  label.innerHTML =
    icon('check') + '<span>' + esc(T('train.progress', { n: L.filter(x => x.done).length, m: L.length })) + '</span>';
  if (current.action === 'tac' && current.solved) {
    const detail = document.createElement('span');
    detail.textContent = tdPracticeText(current);
    label.append(detail);
  }
  // Aus dem Tagesplan führt schon der Hauptknopf am Brett weiter.
  if (!next || TDL.run) return;
  const button = document.createElement('button');
  button.className = 'btn trNext';
  button.textContent = T('train.next');
  button.onclick = () => trainingLaunch(next);
  $('trainingBar').append(button);
}

// Der Link bietet genau eine Stellung an. Erst die bewusste Auswahl öffnet das Brett.
let bellPractice = null;
function bellPracticeItem(kind) {
  const log = HJ.s.study || {};
  const skill = kind === 'pause' ? STUDY_GOALS.find(k => log.review?.[k]) || 'take' : kind;
  if (!STUDY_GOALS.includes(skill)) return null;
  const level = kind === 'pause' ? 0 : Math.max(0, Number(log.sched?.[skill]?.lvl) || 0);
  const id = studyPick(skill, level, log.side === 'w' ? 'b' : 'w', log);
  return {
    position: id,
    skill,
    t: T(kind === 'pause' ? 'mentor.warm' : 'skill.' + skill),
    s:
      exCo(coach().id).n +
      ' · ' +
      T(coach().id === 'fridolin' ? 'mentor.formal' : 'mentor.pause') +
      ' ' +
      T('learn.unrated'),
  };
}
/* ---------- Die Seite: eine Empfehlung, drei Karten zur Wahl, „Alle Übungen“ ----------
   Die drei Karten passen zu Spielstärke und offenen Aufgaben (trPicks). Alles andere klappt darunter auf (trAll), nach Themen sortiert,
   gesperrt ist nichts. Bilder: ein Ausschnitt nur bei echten Stellungen, sonst ein eigenes Zeichen je Thema.
   Karten und Reihen wie auf „Heute“ (tdGroup, 40b-heute-liste.js). Der Tagesplan steht nur auf „Heute“. */
const TR = { back: null, game: null, shelf: {} };
// Immer aus der Sicht der Seite, die ziehen muss
const trFen = fen => ({ fen, flip: fen.split(' ')[1] === 'b', zoom: 1 });
const trDay = day => spWhen(Date.parse(day + 'T12:00') / 1000);
// Alles, was fällig ist oder zuletzt nur mit Hilfe gelang. Am längsten Fälliges zuerst.
function trRepeats(alle) {
  const out = [],
    seen = new Set(),
    ends = egRes();
  for (const r of ST_LEARNING.reviews(REP, lmGet(), Date.now())) {
    if (seen.has(r.rep)) continue;
    seen.add(r.rep);
    const o = olSpec(r.rep);
    if (o)
      out.push({
        id: 'line-' + r.rep,
        why: T('adv.line'),
        art: tdTaskArt({ action: 'opening', lesson: o }),
        t: trRaw(o.name),
        r: T('tr.due', { d: spWhen(r.due / 1000) }),
        k: r.due > Date.now() ? '' : T('kz.due'),
        hot: true,
        go: () => olStart(o),
      });
  }
  studyExtras(out);
  // Misslungenes zuerst
  out.sort((a, b) => (b.id === 'study-retry') - (a.id === 'study-retry'));
  for (const { k } of BS)
    if (lqDue(k))
      out.push({
        id: 'bs-' + k,
        why: T('lq.why'),
        art: bsArt(k),
        t: T('bs.' + k),
        r: T('tr.due', { d: spWhen(Date.now() / 1000) }),
        k: T('kz.due'),
        hot: true,
        go: () =>
          lqOpen(k, {
            back: T(view === 'heute' ? 'tab.today' : 'tab.train'),
            // Beantwortet geht es mit dem Nächsten weiter. Der Pfeil zurück hört auf.
            done: () =>
              TDL.run && TDL.due
                ? (lqDue(k) ? trainingHome() : trainingEnd()).go()
                : view === 'heute'
                  ? tdListPaint()
                  : trRepaint(),
          }),
      });
  for (const e of ENDG)
    if (ends[e.id]?.help)
      out.push({
        id: 'end-' + e.id,
        why: T('reason.end.help'),
        art: biEnd(e.fen),
        t: trRaw(e.t),
        r: T('tr.helped'),
        go: () => {
          EG.i = ENDG.indexOf(e);
          ls.set('ot-egi', String(EG.i));
          tvGo('end');
        },
      });
  return alle ? out : out.slice(0, 10);
}
/* Die Unterrichtsformen. Lernkarten und Grundsätze gehören zusammen: Was dran ist, kommt zuerst, sonst wählt der Trainer.
   Die Kachel zeigt die Stellung, mit der es losgeht, dazu Thema und Anzahl (Wunsch von René, 29.12.2026). */
// Eine Zeile auf der schmalsten Kachel. Chinesische und japanische Zeichen sind doppelt so breit.
const trPasst = s => [...s].reduce((a, c) => a + (c > '\u2e80' ? 2 : 1), 0) <= 15;
// „3 · Gabel“. Was abgeschnitten würde, bekommt das kurze Wort.
function trThema(n, { t, regel }) {
  const mit = x => [n || '', x].filter(Boolean).join(' · ');
  return t && trPasst(mit(t)) ? mit(t) : mit(T(regel ? 'class.rule' : n ? 'kz.due' : 'kz.you'));
}
function trLessons() {
  const F = TD_KARTEN.map(id => tdFaelligAlle(tdPlan().tasks).find(x => x.id === id)).filter(Boolean),
    n = F.reduce((sum, x) => sum + x.n, 0),
    naechste = n ? null : lessonWahl(),
    bild = n ? lessonBild(F[0]) : naechste;
  return [
    {
      id: 'lpStart',
      art: bild.art || { ic: 'book' },
      t: T('class.cards'),
      // Stehen die fälligen Karten schon im Plan von „Heute“, zählen sie hier trotzdem.
      r: trThema(n || lpFaellig().length, bild),
      go: n ? F[0].go : naechste.go,
    },
    {
      id: 'free-study',
      art: ART_TAKE,
      t: T('learn.title'),
      r: T('tile.goal.study'),
      k: T('kz.safe'),
      go: () => lessonCapture(),
    },
  ];
}
// Die Lernprobe startet nur an einer Stelle: oben auf „Heute“, solange sie dort dran ist, sonst hier bei den Lernkarten.
function trProbe() {
  const s = lpLoad(),
    running = s.probe && !s.probe.finished;
  if (tdProbeHeute() || !(running || lpPlacement(s))) return [];
  return [
    {
      id: 'lpProbe',
      art: { ic: 'compass' },
      t: T('lp.probe'),
      r:
        running && s.probe.solved
          ? T('path.count', { n: s.probe.solved, m: s.probe.cards.length })
          : T(running ? 'lp.resume' : 'prof.begin'),
      k: T('kz.probe'),
      hot: !!running,
      go: lpProbeGo,
    },
  ];
}
// Eigener Stand, wo es ihn gibt. Sonst sagt die Karte, was man dort übt.
function trOptions() {
  const ends = egRes(),
    solved = ENDG.filter(e => ends[e.id]?.help === false).length,
    ziel = ENDG.find(e => ends[e.id]?.help !== false);
  const rating = prTacRating(),
    n = TV.data?.games?.length || 0,
    mot = TV.sk?.W?.mot || {};
  const own = chainCur(),
    kind = own?.t || ['hang', 'mate', 'mated'].filter(k => mot[k] > 0).sort((a, b) => mot[b] - mot[a])[0];
  const state = {
    taktik: rating ? { art: { ic: 'puzzle', n: rating }, r: T('pr.rating') } : { art: { ic: 'puzzle' } },
    // Das nächste ungelöste Endspiel im Bild. Es öffnet sich auch.
    endspiel: {
      art: ziel ? { fen: ziel.fen, flip: ziel.fen.split(' ')[1] === 'b', zoom: 1 } : { ic: 'king' },
      r: ziel && trPasst(trRaw(ziel.t)) ? trRaw(ziel.t) : T('today.of', { n: solved, m: ENDG.length }),
    },
    own: { art: biKraft(), r: kind ? T('tv.l.mot.' + kind) : null },
    game: n ? { art: { ic: 'chart', n: n >= 300 ? '300+' : n }, r: T('sub.mygames') } : { art: { ic: 'chart' } },
    gegner: { art: { ic: 'search' } },
  };
  return trainingOptions().map(([id, ic, t, sub, go, group]) => ({
    id: 'free-' + id,
    group,
    t,
    go,
    art: state[id]?.art || { ic },
    r: state[id]?.r || (id === 'taktik' ? T('tm.mixd') : sub),
    tk: id === 'gegner' ? T('kz.opp') : '',
    k:
      id === 'own'
        ? T('kz.retry')
        : state[id]?.r
          ? ''
          : { taktik: T('kz.mix'), endspiel: T('kz.end'), game: T('kz.moves'), gegner: T('kz.style') }[id],
  }));
}
/* ---------- Taktik nach Zugzahl: erst kurz rechnen, dann weit voraus, dann planen wie ein Großmeister ---------- */
const TM_LENGTHS = [2, 3, 5, 8];
function trTactics() {
  const solved = TV.data?.tac?.lengths || {},
    out = TM_LENGTHS.map(n => ({
      id: 'moves-' + n,
      art: { ic: 'puzzle', n },
      t: T('tm.t', { n }),
      r: solved[n] ? T('tm.solved', { n: solved[n] }) : T('tm.d' + n),
      k: !solved[n] && n === 5 ? T('kz.far') : '',
      go: () => tmStart(n),
    }));
  // Nur, wenn wirklich Partien geladen sind. Eine Karte ohne Inhalt hilft niemandem.
  if (TR.gm?.length)
    out.push({ id: 'moves-gm', art: { ic: 'crown' }, t: T('tm.gm'), r: T('tm.gmd'), k: T('kz.gm'), go: tmGm });
  return out;
}
function tmStart(n) {
  TC.own = null;
  TC.inject = null;
  TC.mt = null;
  tacLeer();
  TC.len = n;
  tvGo('tac');
}
// Nachgeladenes kommt dazu, ohne Reihen, Fokus und Scrollstand zu verschieben.
function trRepaint() {
  const at = document.activeElement,
    td = at?.dataset?.td;
  if (!$('trPick')) return;
  if (td) TR.back = { td, y: window.scrollY, all: !!at.closest('#trAllW') };
  tdRender();
}
// Einmal je Besuch nachsehen, ob es Großmeisterpartien gibt. Fehlt die Engine, bleibt die Reihe einfach kürzer.
async function tmGmLoad() {
  if (TR.gm || TR.gmAsk || !window.__NC || typeof api !== 'function') return;
  TR.gmAsk = true;
  try {
    const j = await api('/api/gm?q=');
    TR.gm = j?.ready ? j.players.filter(p => p.games > 0) : [];
    if (!TR.gm.length || view !== 'training') return;
    trRepaint();
  } catch (e) {
    TR.gmAsk = false;
    stErr(e);
  }
}
// Zufällige Partie eines Großmeisters. An den Schlüsselstellen zieht man selbst (64-grossmeister.js).
async function tmGm() {
  const from = TR.back || { td: 'moves-gm', y: window.scrollY },
    p = TR.gm[Math.floor(Math.random() * TR.gm.length)];
  try {
    const l = await api('/api/gm/' + p.id + '/games?offset=' + Math.floor(Math.random() * Math.max(1, p.games - 10))),
      rows = (l?.games || []).filter(g => g.evals);
    const g = rows[Math.floor(Math.random() * rows.length)];
    if (!g) throw Error('Keine Partie');
    const d = await api('/api/gm/game/' + g.id);
    if (view !== 'training') return;
    await gmPlay(d, {
      gid: g.id,
      side: d.white_id === p.id ? 'w' : 'b',
      label: T('train.back'),
      back: () => {
        TR.back = from;
        goTab('train');
      },
    });
  } catch (e) {
    stErr(e);
    if (view === 'training') hjToast(T('find.err'), '');
  }
}
/* Drei Stufen (Entscheidung von René, 27.12.2026): „Heute“ ist die Pflicht mit allem Fälligen (tdListe), hier oben steht die Kür,
   und „Alle Übungen“ enthält den Rest. Fälliges und Aufgaben, die im Tagesplan noch offen sind, empfiehlt diese Seite deshalb nicht.
   Der Reihe nach: der eigene Partiefehler, eine belegte Schwäche, neuer Stoff. Jeder Grund stammt aus gespeicherten Ergebnissen. */
function trAdvice(options) {
  // Nur lesen: Der Besuch hier legt keinen Tagesplan an.
  let P = null;
  try {
    P = JSON.parse(ls.get('ot-today', 'null'));
  } catch (e) {}
  const plan = P?.d === hjToday() && Array.isArray(P.tasks) ? P.tasks.filter(t => !t.done) : [],
    frei = a => !plan.some(t => t.action === a);
  const opt = id => options.find(o => o.id === 'free-' + id),
    own = chainCur();
  if (own && frei('own') && ['orig', 'cmp'].includes(chainNext(own)) && chainCheck(own, own.color))
    return {
      ...opt('own'),
      id: 'advice',
      why: T('chain.source', { d: new Date(own.at * 1000).toLocaleDateString(LANG) }) + '. ' + T('own.goal') + '.',
    };
  // Nach der Wiederholung wartet eine neue Stellung mit demselben Thema.
  if (own && chainNext(own) === 'game' && chainFresh(own))
    return {
      ...opt('own'),
      id: 'advice',
      t: chainTopic(own),
      why: T('proof.go') + '.',
      go: () => chainRun('transfer'),
    };
  const p = stgCur() >= 2 && tdPractice();
  if (p && !plan.some(t => t.action === 'tac' && t.theme === p.theme)) {
    const theme = tvTheme(p.theme);
    return {
      id: 'advice',
      art: artTheme(p.theme),
      t: theme,
      why: p.motif
        ? T('focus.game.' + p.motif, { n: p.hits, m: p.total, theme })
        : T('focus.practice', { theme, n: p.clean, m: p.total }),
      go: () => tdGo({ action: 'tac', theme: p.theme }),
    };
  }
  // Eine Eröffnung sitzt: Jetzt kommt, was darauf aufbaut.
  const way = lwAdvice();
  if (way)
    return {
      id: 'advice',
      art: way.art,
      t: way.t,
      why: T('lw.after', { o: trRaw(REP[way.rep].line.name) }) + ' ' + lwWhy(way),
      go: () => (way.k === 'plan' ? way.go() : lwGo(way)),
    };
  const e = stgCur() >= 4 && frei('end') && ENDG.length && endNew();
  if (e)
    return {
      id: 'advice',
      art: biEnd(e.fen),
      t: trRaw(e.t),
      why: T('reason.end.new'),
      go: () => tdGo({ action: 'end', eg: e.id }),
    };
  const line = frei('opening') && olSpec(undefined, tdMethod().id, true);
  if (line && !line.review)
    return {
      id: 'advice',
      art: tdTaskArt({ action: 'opening', lesson: line }),
      t: olTitle(line),
      why: tdReason({ action: 'opening', lesson: line }) || T('path.next') + '.',
      go: () => olStart(line),
    };
  return { ...trLessons()[0], id: 'advice', why: T('path.next') + '.' };
}
// Was es gerade gibt: Empfehlung und alle Reihen. Feste Zugänge stehen in jeder Reihe vorn.
function trContent(first) {
  const repeats = trRepeats(),
    options = trOptions(),
    free = lessonFree(),
    advice = first ? null : trAdvice(options);
  return {
    repeats,
    options,
    advice,
    groups: [
      ['trRepeat', T('train.repeat'), repeats],
      [
        'trGames',
        T('tr.g.games'),
        options.filter(o => o.group === 'apply').map(o => (o.id === 'free-own' ? { ...o, ...mistCard() } : o)),
      ],
      [
        'trTactics',
        T('sub.tactics'),
        [
          ...options.filter(o => o.group === 'tactics').map(o => ({ ...o, t: T('tm.mix') })),
          ...trTactics(),
          ...free.filter(x => x.row === 'tactics'),
        ],
      ],
      [
        'trPhases',
        T('tr.g.phases'),
        [
          lwCard(),
          ...options.filter(o => o.group === 'basics'),
          { id: 'chp', art: wcArt('capablanca'), t: T('chp.title'), r: '1886–' + WC_ALL.at(-1).y, go: () => chpPage() },
          // Erst zu sehen, wenn die Partien da sind. Die Verwaltung sieht die Karte vorher und kommt von dort zum Laden.
          ...(window.__NC?.wm || (window.__NC?.manage && window.__NC.wm === 0)
            ? [
                {
                  id: 'wm',
                  art: { fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b - - 0 1' },
                  t: T('wm.t'),
                  r: T('wm.why'),
                  k: '1886–2024',
                  go: () => wmPage(),
                },
              ]
            : []),
          ...free.filter(x => x.row === 'phases'),
        ],
      ],
      ['trRules', T('tr.g.rules'), [...trLessons(), ...trProbe(), ...free.filter(x => x.row === 'rules')]],
      ['trOdds', T('tr.g.odds'), free.filter(x => x.row === 'odds'), T('jr.unrated')],
    ],
  };
}
/* Drei Karten zur Wahl: erst die eigenen Fehler, dann Taktik, dann was zur Spielstärke passt. Fälliges steht in „Heute“.
   Die Eröffnungen kommen vor den Lernkarten, wenn man eine begonnen hat oder etwa 1000 Elo spielt, sonst danach. */
function trPicks({ options, advice }) {
  const opt = id => options.find(o => o.id === 'free-' + id),
    open = mistGroups().reduce((n, g) => n + g.open, 0),
    lessons = trLessons();
  const elo = (typeof strategyElo === 'function' ? strategyElo() : null) ?? lpLoad().probe?.level ?? 0;
  return (
    [
      open > 0 && { ...opt('own'), ...mistCard(), r: T('tr.open', { n: open }) },
      opt('taktik'),
      (elo >= 1000 || REP.some((_, i) => lwSteps(i)[0].n > 0)) && lwCard(),
      lessons[0],
      opt('endspiel'),
      lessons.find(x => x.id === 'free-study'),
    ]
      // Was oben schon empfohlen wird, steht hier nicht noch einmal.
      .filter((x, i, L) => x && ![x.t, x.r].includes(advice?.t) && L.findIndex(y => y?.id === x.id) === i)
      .slice(0, 3)
  );
}
const TR_ALL = { first: '' };
const trFrom = () => T('tab.train');
/* „Alle Übungen“ klappt auf der Seite auf (Wunsch von René, 26.12.2026). TR.offen gilt, bis man „Trainieren“ in der Leiste antippt.
   Am Rechner ist immer alles offen, dort ist der Platz da (reise.css, ab 851 px). */
const trWeit = () => matchMedia('(min-width:851px)');
const trOffen = () => TR.offen || trWeit().matches;
function trAll(from) {
  TR.offen = true;
  trAllPaint();
  if (!from) return;
  window.scrollTo(0, from.y);
  $('trAllW')
    .querySelector(`[data-td="${CSS.escape(from.td)}"]`)
    ?.focus({ preventScroll: true });
}
function trAllZu() {
  if ($('trAllW')) tdShelfSave($('trAllW'), TR.shelf);
  TR.offen = false;
  trAllPaint();
}
function trAllPaint() {
  const w = $('trAllW'),
    b = $('trAll');
  if (!w || !b) return;
  const offen = trOffen();
  b.setAttribute('aria-expanded', String(offen));
  w.hidden = !offen;
  if (!offen) {
    w.innerHTML = '';
    return;
  }
  const { groups } = trContent(TR_ALL.first);
  w.innerHTML = `<div class="tdcolumns" id="trainingFree">${groups
    .map(([id, t, items, note]) => tdGroup(id, t, items, true, note))
    .join('')}</div>`;
  trBind(
    w,
    groups.flatMap(g => g[2]),
    true,
  );
  tdShelfOpen(w, TR.shelf);
  stgApply();
}
// Jede Karte merkt sich den Rückweg: dieselbe Seite, dieselbe Karte, dieselbe Stelle.
function trBind(el, list, all) {
  const items = new Map(list.map(x => [x.id, x]));
  el.querySelectorAll('[data-td]').forEach(
    b =>
      (b.onclick = () => {
        if (all) tdShelfSave(el, TR.shelf);
        TR.back = { td: b.dataset.td, y: window.scrollY, all };
        trainingLaunch({ go: items.get(b.dataset.td).go });
        // Nur eine Seite oder ein Dialog darüber: Es gibt keinen Rückweg zu merken.
        if (view === 'training') TR.back = null;
      }),
  );
}
function trainingRender(el, av) {
  tmGmLoad();
  mistLoad();
  const bell = bellPractice,
    at = document.activeElement;
  // Beim Nachladen im Hintergrund bleibt der Fokus auf derselben Karte.
  if (!TR.back && el.contains(at) && (at.dataset.td || at.id === 'trAll'))
    TR.back = { td: at.dataset.td || '', y: window.scrollY, all: !!at.closest('#trAllW') };
  // Vorrang hat nur der Übungslink einer Erinnerung. Die Lernprobe startet auf „Heute“ (tdProbe, 40-heute.js).
  const first = bell ? ['bellPractice', bell.t, bell.s, stT(['Training beginnen', 'Start training'])] : null;
  TR_ALL.first = first?.[0] || '';
  if (trOffen() && $('trAllW')) tdShelfSave($('trAllW'), TR.shelf);
  const content = trContent(TR_ALL.first),
    advice = content.advice,
    picks = trPicks(content).map(x => ({ ...x, id: 'pick-' + x.id }));
  // „Trainieren“ erkennt man an der Tafel, wer empfiehlt, steht mit Gesicht in der goldenen Zeile.
  const start = stT(['Training beginnen', 'Start training']),
    kopf = {
      cls: first ? 'trStart' : 'trStart trAdvice',
      kopf: 'trHead',
      szene: 'gew1',
      klein: `<h2 tabindex="-1">${esc(T('tab.train'))}</h2><span class="trBy"><span class="trFace" aria-hidden="true" ${av}></span><span>${esc(first ? tdMethod().n : T('adv.by', { n: tdMethod().n }))}</span></span>`,
      titel: first ? first[1] : advice.t,
      text: first ? esc(first[2]) : esc(advice.why),
      knopf: first
        ? `<button type="button" class="btn pri" id="${first[0]}">${esc(first[3])}</button>`
        : `<button type="button" class="btn pri" data-td="${esc(advice.id)}">${esc(start)}</button>`,
    };
  el.innerHTML = `${seitenKopf(kopf)}
 ${tdGroup('trPick', T('tr.pick'), picks, true)}
 <button type="button" class="geMore" id="trAll" aria-expanded="false" aria-controls="trAllW"><span>${esc(T('tr.all'))}</span>${icon('chevron', 'tdDown')}</button><div id="trAllW" hidden></div>`;
  trBind(el, [...picks, ...(advice ? [advice] : [])], false);
  $('trAll').onclick = () => {
    if (!trOffen()) return trAll();
    trAllZu();
  };
  trAllPaint();
  stgApply();
  if (bell)
    $('bellPractice').onclick = () => {
      bellPractice = null;
      trainingLaunch({ go: () => studyStart('review', null, bell.position, true) });
    };
  // Vom Brett zurück: dieselbe Karte, dieselbe Stelle.
  const from = TR.back,
    card = from && el.querySelector(`[data-td="${CSS.escape(from.td)}"]`);
  TR.back = null;
  if (from?.all) return trAll(from);
  if (from) {
    window.scrollTo(0, from.y);
    (card || $('trAll')).focus({ preventScroll: true });
  }
  if (from?.td === 'bauern') {
    lwPage();
    bsPage();
  }
  if (from?.td === 'wm') wmPage();
  if (from?.td === 'chp') chpPage();
  if (from?.td === 'mist') mistPage();
  if (from?.gr != null) grPage(from.gr);
  if (from?.lw != null) lwPage(from.lw);
  if (from?.cp) cpOpen(from.cp);
}
