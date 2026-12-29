/* ================= Aufgaben vom Dozenten =================
   Wer in einer Gruppe ist, bekommt sie auf „Heute“ ganz oben, mit dem Namen des Dozenten. Verteilt wird im Dozenten-Bereich (65d-dozenten.js).
   Es zählt, was gelöst wird, egal von wo aus es begonnen wurde. Der Stand steht am Server (Tasks.php), so stimmt er auf jedem Gerät.
   SO.tasks: {id, kind, item, goal, n, due, fen, moves, from:{uid, name, group}, created}
   kind: tac (Thema), opening (Platz in REP), end (Kennung aus ENDG), card (Lernkarte), pos (eigene Stellung in fen und moves),
   game (Partie mit Fragen, 64b-partiefragen.js): quiz {white, black, event, date, result, moves, q:[{at, k, t, o, m}]} und answers, die eigenen Antworten */
async function dzLoad() {
  if (!window.__SERVER || typeof api != 'function') return;
  const j = await api('/api/tasks'),
    neu = j?.tasks || [],
    alt = SO.tasks || [],
    post = nrList();
  // Was gerade erst gelöst wurde oder noch auf das Netz wartet, kennt der Server noch nicht.
  SO.tasks = neu.map(t => {
    const da = [t, alt.find(x => x.id === t.id), ...post.filter(x => x.path === '/api/tasks/' + t.id).map(x => x.body)]
      .filter(Boolean)
      .sort((a, b) => b.n - a.n)[0];
    return { ...t, n: da.n, ...(t.kind === 'game' ? { answers: da.answers } : {}) };
  });
  // Neue Anmerkungen zu gezeigten Partien (65f-partie-besprechen.js)
  SO.talks = j?.talks || [];
  const vorher = JSON.stringify(SO.teachers || []);
  SO.teachers = j?.teachers || [];
  if (view === 'coach' && vorher !== JSON.stringify(SO.teachers)) prMine();
}
const dzTitel = t =>
  t.kind === 'tac'
    ? T('theme.' + t.item)
    : t.kind === 'opening'
      ? tdKurz(trRaw(REP[t.item].line.name))
      : t.kind === 'end'
        ? trRaw(ENDG.find(e => e.id === t.item).t)
        : t.kind === 'card'
          ? T(LP_SKILLS[t.item - 1].label)
          : t.kind === 'game'
            ? dzfTitel(t.quiz)
            : T('dz.pos');
function dzArt(t) {
  if (t.kind === 'game') return dzfArt(t.quiz, t.quiz.q[Math.min(t.n || 0, t.goal - 1)].at);
  if (t.kind === 'tac') return artTheme(t.item);
  if (t.kind === 'opening')
    return tdTaskArt({ action: 'opening', lesson: { rep: +t.item, side: REP[t.item].side, count: 3 } });
  if (t.kind === 'end') return biEnd(ENDG.find(e => e.id === t.item).fen);
  if (t.kind === 'card') return artSkill(+t.item);
  const u = t.moves.split(' ')[0];
  return { fen: tdFen(t.fen, [u]), flip: t.fen.split(' ')[1] === 'w', last: u, zoom: 1 };
}
const dzTag = (due, o = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  new Date(due + 'T12:00').toLocaleDateString(LANG || 'de', o);
// Vorname. Steht der Nachname vorn, bleibt der ganze Name.
const dzVor = name => (/,/.test(name) ? name : String(name).trim().split(/\s+/)[0]);

/* Partie mit Fragen: was „Heute“, das Spielen und das Lesen der Antworten gemeinsam haben */
const dzfTitel = q => [q.white, q.black].map(n => String(n || '?').split(',')[0]).join(' – ');
// Aus Sicht der Seite, die zuerst selbst ziehen soll, sonst aus der von Weiß
const dzfSeite = q => ((q.q.find(f => f.k === 'move')?.at || 0) % 2 ? 'b' : 'w');
function dzfArt(q, at) {
  const L = q.moves.split(' ').slice(0, at);
  return { fen: tdFen('', L), last: L.at(-1)?.slice(0, 4), flip: dzfSeite(q) === 'b' };
}
const dzfStimmt = (f, a) =>
  f.k === 'pick' ? f.o.every(([, ok], i) => ok === a.includes(i)) : f.k === 'move' ? f.m.some(m => m === a) : null;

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
const dzCards = () => [
  ...(SO.talks || []).map(x => ({
    id: 'pb-' + x.id,
    dz: true,
    nc: x.from,
    ic: 'users',
    rang: 0.4,
    pic: 'dorf3',
    art: pbArt(x),
    line: x.from.name,
    t: dzfTitel(x),
    p: T('pb.wrote', { n: dzVor(x.from.name) }),
    main: T('pb.read'),
    go: () => pbLesen(x),
  })),
  ...(SO.tasks || [])
    .filter(t => t.n < t.goal)
    .map(t => ({
      id: 'dz-' + t.id,
      dz: true,
      nc: t.from,
      ic: 'users',
      // Vor allem anderen (tdRang)
      rang: 0.5,
      pic: 'dorf3',
      art: dzArt(t),
      line: t.from.name,
      t: dzTitel(t),
      r: t.goal > 1 ? T('today.of', { n: t.n, m: t.goal }) : '',
      p: T('dz.due', { d: dzTag(t.due) }),
      main: T(t.n ? 'dz.go' : 'dz.start'),
      go: () => dzGo(t),
      also: { t: T('dz.sees', { n: dzVor(t.from.name) }), art: { ic: 'eye' }, go: () => dzSieht([t.from]) },
    })),
];
// Eine gezeigte Partie: die Stelle der ersten Anmerkung, sonst der Schluss
function pbArt(x) {
  const U = x.moves.split(' '),
    L = U.slice(0, x.notes.find(([at]) => at)?.[0] ?? U.length);
  return { fen: tdFen(x.fen, L), last: L.at(-1).slice(0, 4), flip: x.side === 'b' };
}

/* Etwas ist gelöst: Jede offene Aufgabe, zu der es passt, rückt einen Schritt weiter. */
async function dzTat(passt) {
  if (!window.__SERVER) return;
  try {
    // Wer nicht über „Heute“ kam, hat seine Aufgaben noch nicht geladen.
    if (!SO.tasks) await dzLoad();
  } catch (e) {
    return;
  }
  for (const t of SO.tasks || []) {
    if (t.n >= t.goal || !passt(t)) continue;
    t.n++;
    if (t.n >= t.goal) hjToast(T('dz.done', { n: t.from.name }), '', true);
    nrPost('/api/tasks/' + t.id, { n: t.n }).catch(stErr);
  }
  if (view === 'heute') tdListPaint();
}
function dzEvent(kind, x) {
  if (kind === 'tac' && !x.own) dzTat(t => t.kind === 'tac' && x.themes.includes(t.item));
  if (kind === 'end') dzTat(t => t.kind === 'end' && t.item === x.id);
  if (kind === 'opening' && x.passed && x.stage !== 'see')
    dzTat(t => t.kind === 'opening' && REP[t.item].line.name === x.name && REP[t.item].side === x.side);
}

/* „Was sieht mein Dozent?“ steht ganz unten im eigenen Profil, sobald jemand eine der eigenen Gruppen verwaltet, auch ohne Aufgabe.
   Außerdem an jeder Aufgabe. */
const dzMein = () =>
  SO.teachers?.length
    ? `<button type="button" class="btn" id="prSieht">${icon('eye')} ${esc(T('dz.sees.t'))}</button>`
    : '';
/* Genau das, was der Server herausgibt (Tasks.php, Groups.php, Talks.php und GroupWeak.php, geprüft in tests/aufgaben.php). L: ein Dozent oder mehrere, dann wählt man oben. */
function dzSieht(L) {
  const s = hjPage('dzsw', esc(T('dz.sees.t')), ''),
    zeig = i => {
      s.querySelector('.ced-b').innerHTML =
        (L.length > 1
          ? `<div class="dzLeute">${L.map((x, k) => dzKopf(x, `data-dzsee="${k}"`, k === i)).join('')}</div>`
          : '') + dzSiehtText(L[i]);
      pbReihe(s.querySelector('#pbMeine'), L[i]);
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
<h3 class="gl-h">${esc(T('dz.yes', { n }))}</h3>${liste(['dz.yes.name', 'dz.yes.task', 'dz.yes.state', 'dz.yes.answer', 'dz.yes.games', 'dz.yes.weak'], 'check', '')}<div id="pbMeine"></div>
<h3 class="gl-h">${esc(T('dz.no', { n }))}</h3>${liste(['dz.no.elo', 'dz.no.games', 'dz.no.human', 'dz.no.rest'], 'x', ' dzNein')}
<p class="hint">${esc(T('dz.leave', { n }))}</p>`;
}
