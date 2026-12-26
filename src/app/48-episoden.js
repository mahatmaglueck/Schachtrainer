/* ================= Würfel-Episoden und persönliche Quests (Reise) =================
   Episode des Tages: vier Würfe aus den Tabellen der Story-Bibel (Ort, Auftraggeber, Problem, Thema),
   fest je Tag. Aufgabe: 2 Taktikaufgaben zum Thema; die Wendung erzählt der Trainer am Ende (+20 XP).
   Persönliche Quest der Woche: aus deinem Fehlerprofil (hängende Figuren, verpasste Matts, Endspiel …), 3 Aufgaben (+30 XP).
   Zustand: localStorage ot-epi {d, seq, solved, done} und ot-quest {w, seq, solved, done}. */
const EP_T = {
  ort: [
    ['im Wirtshaus', 'at the inn'],
    ['an der Brücke', 'at the bridge'],
    ['im Festungshof', 'in the fortress yard'],
    ['am Donnerpass', 'at Thunder Pass'],
    ['in der Bibliothek', 'in the library'],
    ['an der Pappelallee', 'on the poplar avenue'],
  ],
  wer: ['lotte', 'ben', 'mira', 'kai', 'fridolin', 'vera'],
  prob: [
    ['Ein Brett ist verschwunden.', 'A board has gone missing.'],
    ['Jemand blockiert den Weg.', 'Someone is blocking the way.'],
    ['Es gibt Streit um eine Regel.', 'There is an argument about a rule.'],
    ['Ein Sturm zieht auf.', 'A storm is coming.'],
    ['Ein Buch hat leere Seiten.', 'A book has empty pages.'],
    ['Die Karte stimmt nicht.', 'The map is wrong.'],
  ],
  th: ['fork', 'pin', 'promotion', 'mateIn2', 'opening', 'endgame'],
};
function epRolls(seed) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = [];
  for (let i = 0; i < 4; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    r.push((h >>> 16) % 6);
  }
  return r;
}
function epName(id) {
  const c = CHARS.find(x => x.id == id) || COACHES.find(x => x.id == id);
  let n = c ? c.n : id;
  try {
    n = trS(n) || n;
  } catch (e) {}
  return n;
}
function epToday() {
  const d = hjToday(),
    [a, b, c, t] = epRolls('ep' + d);
  return { d, ort: EP_T.ort[a], wer: EP_T.wer[b], prob: EP_T.prob[c], th: EP_T.th[t], plot: c };
}
function epWeek() {
  const n = new Date(),
    j = new Date(n.getFullYear(), 0, 1);
  return n.getFullYear() + '-' + Math.ceil(((n - j) / 864e5 + j.getDay() + 1) / 7);
}
/* Persönliche Quest aus dem Fehlerprofil */
function qWeak() {
  const m = { hang: 0, mate: 0, mated: 0 },
    ph = { o: 0, m: 0, e: 0 };
  try {
    ((TV.data && TV.data.games) || []).forEach(g => {
      const s = g.summary;
      if (!s) return;
      if (s.mot) Object.keys(m).forEach(k => (m[k] += s.mot[k] || 0));
      if (s.ph) Object.keys(ph).forEach(k => (ph[k] += (s.ph[k] || [0])[0] || 0));
    });
  } catch (e) {
    stErr(e);
  }
  const top = Object.entries(m).sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] >= 2)
    return top[0] == 'hang'
      ? { k: 'hang', who: 'erna', th: 'hangingPiece' }
      : top[0] == 'mate'
        ? { k: 'mate', who: 'kai', th: 'mateIn2' }
        : { k: 'mated', who: 'theo', th: 'defensiveMove' };
  if (ph.e > ph.m && ph.e > ph.o && ph.e >= 2) return { k: 'end', who: 'irina', th: 'endgame' };
  return null;
}
const Q_TX = {
  hang: [
    [
      'Erna braucht Hilfe: „Meine Läufer stehen immer allein.“ Finde, was ungedeckt steht.',
      'Erna needs help: “My bishops always stand alone.” Find what is unprotected.',
    ],
    'erna',
  ],
  mate: [
    [
      'Kai wettet am Donnerpass: Findest du das Matt schneller als er?',
      'Kai bets at Thunder Pass: can you find the mate faster than him?',
    ],
    'kai',
  ],
  mated: [
    [
      'Theo sagt: „Du wirst zu oft überrascht.“ Finde die beste Verteidigung.',
      'Theo says: “You get surprised too often.” Find the best defence.',
    ],
    'theo',
  ],
  end: [
    [
      'Irina: „Wer die Brücke nicht bauen kann, kommt nicht nach oben.“ Endspielaufgaben.',
      'Irina: “Whoever cannot build the bridge will not reach the top.” Endgame puzzles.',
    ],
    'irina',
  ],
};
function epLoad(k, key, init) {
  let o = null;
  try {
    o = JSON.parse(ls.get(k, 'null'));
  } catch (e) {}
  if (!o || o.key !== key) {
    o = Object.assign({ key, seq: tdEvents().seq, solved: 0, done: false }, init || {});
    ls.set(k, JSON.stringify(o));
  }
  return o;
}
function epCount(o, th, target, k, xp, fin) {
  if (o.done) return;
  const E = tdEvents(),
    s = new Set(
      E.items
        .filter(e => e.seq > o.seq && e.kind === 'tac' && (e.themes || []).includes(th))
        .map(e => e.puzzle || e.seq),
    );
  o.solved = Math.max(o.solved, s.size);
  if (o.solved >= target) {
    o.done = true;
    HJ.s.xp = (HJ.s.xp || 0) + xp;
    try {
      hjSave();
    } catch (e) {
      stErr(e);
    }
    try {
      fin();
    } catch (e) {
      stErr(e);
    }
  }
  ls.set(k, JSON.stringify(o));
}
// Die Geschichten benutzen den vorhandenen Fortschritt. Der Einstieg ins
// Brett ist flüchtig, damit freies Training seine Auswahl behält.
let epRun = null;
function epTasks() {
  const out = [],
    E = epToday(),
    o = epLoad('ot-epi', E.d);
  epCount(o, E.th, 2, 'ot-epi', 20, () => hjToast(stT(['Episode geschafft!', 'Episode done!']), 20));
  out.push({
    kind: 'episode',
    teaser: stT(E.prob),
    who: E.wer,
    th: E.th,
    plot: E.plot,
    key: E.d,
    solved: o.solved,
    done: o.done,
    t: stT(['Episode: {n} {o}', 'Episode: {n} {o}']).replace('{n}', epName(E.wer)).replace('{o}', stT(E.ort)),
    tk: `${epName(E.wer)} ${stT(E.ort)}`,
    s: `${stT(E.prob)} ${stT(['2 Aufgaben: {t}', '2 puzzles: {t}']).replace('{t}', tvTheme(E.th))}${o.solved ? ' · ' + stT(['Gelöst: {n} von {m}', 'Solved: {n} of {m}']).replace('{n}', Math.min(o.solved, 2)).replace('{m}', 2) : ''}`,
  });
  const W = qWeak();
  if (W) {
    const q = epLoad('ot-quest', epWeek() + ':' + W.k);
    epCount(q, W.th, 3, 'ot-quest', 30, () =>
      hjToast(stT(['Persönliche Quest geschafft!', 'Personal quest done!']), 30),
    );
    out.push({
      kind: 'quest',
      teaser: T('meet.quest', { n: epName(W.who) }),
      who: W.who,
      th: W.th,
      key: q.key,
      solved: q.solved,
      done: q.done,
      t: stT(['Deine Quest der Woche', 'Your quest of the week']),
      s: `${stT(Q_TX[W.k][0])}${q.solved ? ' · ' + stT(['Gelöst: {n} von {m}', 'Solved: {n} of {m}']).replace('{n}', Math.min(q.solved, 3)).replace('{m}', 3) : ''}`,
    });
  }
  return out;
}

function epPart(item, index) {
  const endings = {
    1: ['Der Gegner war ein alter Freund.', 'The opponent was an old friend.'],
    2: ['Am Ende hatten beide recht.', 'In the end both were right.'],
    4: ['Die Lösung stand die ganze Zeit am Rand.', 'The answer was in the margin all along.'],
    5: ['Der Umweg war kürzer.', 'The detour was shorter.'],
  };
  if (index === 2 && endings[item.plot]) return stT(endings[item.plot]);
  return T('episode.' + item.plot + '.' + index, { n: epName(item.who) });
}
function epStart(item) {
  HJ.train = null;
  hjBackHide();
  epRun = { ...item, previous: TC.theme, level: TC.level, done: false };
  TC.own = null;
  TC.mt = null;
  TC.inject = null;
  TC.theme = item.th;
  TC.level = 'auto';
  setView('taktik');
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function epBack() {
  jrReturn('ep-' + epRun?.kind, 'jrSpecial');
}
function epProgress(run, ok) {
  run.story = '';
  const item = epTasks().find(i => i.kind === run.kind && i.key === run.key);
  if (!item) {
    run.done = true;
    return;
  }
  if (ok && item.kind === 'episode' && item.solved > run.solved) run.story = epPart(item, item.done ? 2 : 1);
  run.solved = item.solved;
  run.done = item.done;
  $('trainingLabel').textContent = T('journey.tasks', { n: item.solved, total: epSize(item) });
}
function epPortrait(item) {
  return hjImg('p-' + item.who, icon('map'), [ART.sky62, ART.sky29], 'sm');
}
const epSize = item => (item.kind === 'episode' ? 2 : 3);
const epAction = item => (item.done ? HJT('close') : item.solved ? T('journey.resume') : T('ng.go'));
function epHTML(item) {
  const parts = [0];
  if (item.solved) parts.push(1);
  if (item.done) parts.push(2);
  return `<p><b>${esc(stT(EP_T.prob[item.plot]))}</b></p>${parts.map(i => `<p>${esc(epPart(item, i))}</p>`).join('')}
 ${item.plot === 0 && item.th === 'fork' && !item.done ? `<p>${esc(T('episode.fork'))}</p>` : ''}
 <p class="hint">${esc(tvTheme(item.th))} · ${esc(T('journey.tasks', { n: Math.min(2, item.solved), total: 2 }))}</p>`;
}
// Erst die Geschichte, dann das Brett. Seite mit Rückweg, kein Fenster.
function epRead(item) {
  const quest = item.kind === 'quest';
  const w = hjPage(
    'epBook',
    esc(item.t),
    `<div class="epLead">${epPortrait(item)}</div>${quest ? `<p>${esc(item.s)}</p><p class="hint">${esc(tvTheme(item.th))} · ${esc(T('journey.tasks', { n: Math.min(3, item.solved), total: 3 }))}</p>` : epHTML(item)}<button type="button" class="btn pri" id="epGo">${esc(epAction(item))}</button>`,
    () => {
      delete JR.at[''];
    },
    T('tab.hero'),
  );
  hjImgs(w);
  $('epGo').onclick = () => {
    const at = JR.at[''];
    w.__close();
    if (!item.done && at) JR.at[''] = at;
    if (!quest && item.key !== hjToday()) {
      hjRender();
      return;
    }
    if (!item.done) epStart(item);
  };
}
