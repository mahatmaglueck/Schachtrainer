/* ================= Heute: persönlicher Einstieg =================
   Begrüßung, der eigene Trainer mit einer Empfehlung und ein kleiner Tagesplan (höchstens drei Übungen).
   Der Plan wird einmal am Tag festgelegt (ls ot-today) und hakt sich selbst ab, sobald die Zähler steigen. */
const TD_IC = {
  play: '<path d="M8 5v14l11-7z"/>',
  rep: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  tac: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  end: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  game: '<circle cx="12" cy="6" r="2.5"/><path d="M9 21h6l-1-8h-4zM7 21h10"/>',
  ok: '<path d="m5 12 5 5 9-10"/>',
  go: '<path d="m9 6 6 6-6 6"/>',
};
const tdIc = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TD_IC[k]}</svg>`;
const TD_HI = {
  gustav: ['Schön, dass du da bist.', 'Good to have you here.'],
  erna: ['Da bist du ja, Kind.', 'There you are, child.'],
  theo: ['Gut, dass du da bist. Der Plan für heute:', 'Good that you’re here. Today’s plan:'],
  fridolin: ['Sie sind da. Gut. Der Plan:', 'You’re here. Good. The plan:'],
  irina: ['Training. Jetzt.', 'Training. Now.'],
};
function tdName() {
  const n = String(hjName() || '')
    .trim()
    .split(/\s+/)[0];
  return n || HJT('hero');
}
function tdGreet() {
  const h = new Date().getHours();
  return h < 5
    ? stT(['Gute Nacht', 'Good night'])
    : h < 11
      ? stT(['Guten Morgen', 'Good morning'])
      : h < 18
        ? stT(['Guten Tag', 'Good afternoon'])
        : stT(['Guten Abend', 'Good evening']);
}
function tdCnt() {
  const c = (HJ.s && HJ.s.cnt) || {};
  return { line: c.line || 0, tac: (c.tac || 0) + (c.own || 0), end: c.end || 0, games: (HJ.s && HJ.s.eloN) || 0 };
}
/* Schwächste Fähigkeit aus dem Leistungsprofil (nur mit genug Daten) */
function tdWeak() {
  try {
    if (!TV.data) return null;
    const sk = TV.sk || tvSkills();
    let w = null;
    TVK.forEach(k => {
      const s = sk[k];
      if (s && s.v != null && s.n >= 3 && (!w || s.v < w.v)) w = { k, v: s.v, l: s.l };
    });
    return w && w.v < 6.5 ? w : null;
  } catch (e) {
    return null;
  }
}
/* Daily tasks are concrete snapshots. Rendering never changes their target. */
function tdEvents() {
  try {
    return JSON.parse(ls.get('ot-training-events', 'null')) || { seq: 0, items: [] };
  } catch (e) {
    return { seq: 0, items: [] };
  }
}
function tdEvent(kind, payload) {
  if (
    typeof trainingRecord === 'function' &&
    (kind === 'tac' || kind === 'end' || kind === 'again' || (kind === 'opening' && payload.passed))
  )
    trainingRecord();
  if (typeof trainingResult === 'function') queueMicrotask(trainingResult);
  dzEvent(kind, payload);
  if (MEHR.da) ixEreignis(kind, payload);
  const E = tdEvents();
  E.seq++;
  E.items.push(Object.assign({ seq: E.seq, kind, t: Date.now() }, payload));
  E.items = E.items.slice(-300);
  ls.set('ot-training-events', JSON.stringify(E));
  try {
    const P = JSON.parse(ls.get('ot-today', 'null'));
    if (P && P.v === 2) tdPlan();
  } catch (e) {
    stErr(e);
  }
}
// Das Kapitel liefert das Thema. Die ausdrücklich gewählte Lehrperson bestimmt die Methode.
function tdMethod() {
  const selected = ls.get('ot-coach', '');
  return selected && selected === CO.id && !hjLocked(selected)
    ? COACHES.find(c => c.id === selected) || tdMentor()
    : tdMentor();
}
function tdGuide() {
  const m = tdMentor(),
    teacher = tdMethod();
  return teacher.n + (m.id !== teacher.id ? ' · ' + m.n + ' · ' + tdRole(m) : tdRole(m) ? ' · ' + tdRole(m) : '');
}
function tdRole(co) {
  try {
    if (!co || co.id === coach().id) return '';
    const a = hjActive(),
      k = a ? HCH.findIndex(c => c.id == a.ch) + 1 : 0;
    return k
      ? stT(['Mentor in Kapitel {k}', 'Mentor in chapter {k}']).replace('{k}', k)
      : stT(['Mentor auf der Reise', 'Mentor on the journey']);
  } catch (e) {
    stErr(e);
    return '';
  }
}
function tdMentor() {
  const step = hjActive();
  return step?.m ? hjMentor(step.m) : coach();
}
// Was im Endspiel als Nächstes dran ist. Ohne fälligen Stoff null, mit any die Stellung, die am längsten zurückliegt.
// Endspiele, die ohne Hilfe gelangen und nach ihrer Pause wieder dran sind
function endDue() {
  const elo = typeof strategyElo === 'function' ? strategyElo() : null,
    R = egRes(),
    out = [];
  let rest = ENDG.filter(e => R[e.id]?.day && !R[e.id].help);
  for (let e; (e = ST_LEARNING.endgamePick(rest, R, elo, hjToday())); rest = rest.filter(x => x !== e)) out.push(e);
  return out;
}
// Das nächste Endspiel, das noch ganz neu ist
function endNew() {
  const elo = typeof strategyElo === 'function' ? strategyElo() : null,
    R = egRes(),
    neu = ENDG.filter(e => !R[e.id]);
  return ST_LEARNING.endgamePick(neu, R, elo, hjToday(), hjActive()?.task?.eg);
}
function endNext(any) {
  const elo = typeof strategyElo === 'function' ? strategyElo() : null,
    R = egRes(),
    e = ST_LEARNING.endgamePick(ENDG, R, elo, hjToday(), hjActive()?.task?.eg);
  if (e || !any) return e;
  const fit = ENDG.filter(x => (elo ?? 800) >= (x.min ?? 0) && (elo ?? 800) <= (x.max ?? 9999));
  return fit.sort((a, b) => (R[a.id]?.day || '').localeCompare(R[b.id]?.day || ''))[0] || ENDG[0];
}
// Belegte Schwäche aus Aufgaben oder eigenen Partien, sonst null
const tdPractice = () =>
  ST_LEARNING.tacticFocus(tdEvents().items, Date.now(), TV.data?.games, tvPuzzleRating(), HJ.s.rst || 0);
const tdPuzzles = co => (ST_LEARNING.profiles[co] || ST_LEARNING.profiles.erna).puzzles;
// Eigene Partien gegen Bots und von verbundenen Spielkonten. Bei fünf Minuten Lernzeit passt keine Partie in den Tag, vor der ersten Lernprobe hat diese Vorrang.
function tdGameDue() {
  const m = typeof lpLoad === 'function' ? lpLoad().minutes : 0;
  if ((m && m < 10) || (typeof lpFirst === 'function' && lpFirst())) return false;
  return ST_LEARNING.gameDue(tdPlayed(), Date.now(), tdOffer());
}
// Offene Stellungen aus eigenen Partien
const tdMine = () => (typeof mistDue === 'function' ? mistDue().length : 0);
const tdPlayed = () => [...(HJ.s?.eloH || []).map(x => x.t), ...(TV.data?.games || []).map(g => g.played_at * 1000)];
const tdOffer = () => {
  try {
    return JSON.parse(ls.get('ot-game-offer', 'null'));
  } catch (e) {
    return null;
  }
};
// Merkt sich einmal am Tag, dass eine Partie im Plan steht.
function tdOffered() {
  const o = tdOffer(),
    d = hjToday();
  if (o?.d === d) return;
  ls.set('ot-game-offer', JSON.stringify({ d, n: o && !tdPlayed().some(t => hjDayOf(t) >= o.d) ? o.n + 1 : 1 }));
}
/* Mit fester Lernzeit hat jeder Übungstag neben den Karten einen Schwerpunkt. Eigene Partiefehler sind jeden zweiten Übungstag dran,
   dazwischen Taktik, Grundübung, Eröffnung oder Endspiel: was am längsten nicht dran war, eine belegte Schwäche bei Gleichstand zuerst. Die Karten bekommen, was übrig bleibt.
   Vorher ging die Zeit immer zuerst an die Karten. Eine angesehene Eröffnung (fünf Minuten zum Üben) kam deshalb nie wieder. */
function tdLead() {
  const m = typeof lpLoad === 'function' ? lpLoad().minutes : 0;
  if (!m) return null;
  const again = 2 * Math.min(3, studyAgainDue().length),
    game = tdGameDue();
  if (again && game) return null;
  const st = stgCur(),
    co = tdMethod().id,
    today = hjToday(),
    last = {},
    L = [],
    log = HJ.s.study;
  for (const e of tdEvents().items) {
    const d = hjDayOf(e.t);
    const k = e.kind === 'tac' && e.own ? 'own' : e.kind;
    if (d < today && d > (last[k] || '')) last[k] = d;
  }
  // Bei fünf Minuten passt nur eins von beiden: Karten und Schwerpunkt wechseln sich ab.
  if (
    m < 10 &&
    (last.lp || '') <=
      ['own', 'tac', 'study', 'opening', 'end']
        .map(k => last[k] || '')
        .sort()
        .at(-1)
  )
    return null;
  const practice = st >= 2 && tdPractice();
  if (practice) L.push({ id: 'tac', min: Math.max(3, tdPuzzles(co)) });
  if ((st === 0 && !log?.intro) || (log?.intro && log.intro < today && studyDue().length))
    L.push({ id: 'study', min: 3 });
  const o = olSpec(undefined, co, true);
  if (o) L.push({ id: 'opening', min: o.stage === 'see' ? 3 : 5 });
  if (st >= 4 && endNext()) L.push({ id: 'end', min: 5 });
  if (st >= 2 && !practice) L.push({ id: 'tac', min: Math.max(3, tdPuzzles(co)) });
  const left = m - again - (game ? 10 : 0),
    own = Math.min(3, tdMine());
  if (
    own &&
    2 * own <= left &&
    (last.own || '') <=
      ['tac', 'study', 'opening', 'end']
        .map(k => last[k] || '')
        .sort()
        .at(-1)
  )
    return { id: 'own', min: 2 * own };
  return L.filter(x => x.min <= left).sort((a, b) => (last[a.id] || '').localeCompare(last[b.id] || ''))[0] || null;
}
function tdCands() {
  const out = [],
    st = stgCur(),
    add = o => {
      if (!out.some(x => x.id === o.id)) out.push(o);
    },
    co = tdMethod().id;
  let R = null;
  try {
    R = spLoad();
  } catch (e) {}
  if (R) {
    const c = allOpp().find(x => x.id === R.c);
    add({
      id: 'resume',
      ic: 'play',
      action: 'resume',
      bot: R.c,
      t: olT('Partie fortsetzen', 'Resume your game'),
      s: c ? c.n : '',
      min: 5,
      f: olT('Deine angefangene Partie wartet auf dich.', 'Your unfinished game is waiting for you.'),
    });
  }
  const cards = typeof lpTask === 'function' && !lpFirst() && lpTask();
  if (cards) out.unshift(cards);
  // Ganz am Anfang kennt die App dein Können noch nicht. Eine kurze Probe geht dem Plan voraus.
  if (typeof lpFirst === 'function' && lpFirst())
    out.unshift({ id: 'probe', ic: 'tac', action: 'probe', min: LP_PLACE.length });
  // Eigene Partiefehler: jeden zweiten Übungstag als Schwerpunkt (tdLead). Ohne feste Lernzeit stehen sie da, solange welche offen sind.
  const mine = tdMine();
  if (mine) add({ id: 'own', ic: 'tac', action: 'own', target: Math.min(3, mine), min: 2 * Math.min(3, mine) });
  // Was zuletzt nicht gelang, kommt vor neuem Stoff.
  const again = typeof studyAgainDue === 'function' ? studyAgainDue().length : 0;
  if (again) add({ id: 'again', ic: 'tac', action: 'again', target: Math.min(3, again), min: 2 * Math.min(3, again) });
  const log = HJ.s.study;
  // Lernprobe: erste Runde ganz am Anfang, danach nur an Tagen mit fälligen Motiven (1.68.0).
  if ((st === 0 && !log?.intro) || (log?.intro && log.intro < hjToday() && studyDue().length))
    add({ id: 'study', ic: 'tac', action: 'study', set: log?.intro ? 'due' : 'intro', min: 3 });
  const o = olSpec(undefined, co, true);
  if (o)
    add({
      id: 'opening',
      ic: 'rep',
      action: 'opening',
      lesson: o,
      t: olTitle(o),
      s: olDetail(o),
      min: o.stage === 'see' ? 3 : 5,
      f:
        o.stage === 'see'
          ? olT('Heute lernen wir einen kleinen Abschnitt kennen.', 'Today we discover one short section.')
          : o.stage === 'guide'
            ? olT('Wir üben gemeinsam. Hinweise sind ausdrücklich erlaubt.', 'We practise together. Hints are welcome.')
            : olT(
                'Zeig mir den bekannten Abschnitt. Bei Bedarf üben wir ihn gemeinsam weiter.',
                'Show me the familiar section. We can keep practising together if needed.',
              ),
    });
  if (st >= 2) {
    const practice = tdPractice();
    const theme = practice?.theme || tvDefaultTheme(tvPuzzleRating());
    const target = tdPuzzles(co);
    add({
      id: 'tac',
      ic: 'tac',
      action: 'tac',
      theme,
      target,
      practice,
      personal: true,
      t: olT('Taktik trainieren', 'Train tactics'),
      s: olT('{n} Aufgaben: {t}', '{n} puzzles: {t}').replace('{n}', target).replace('{t}', tvTheme(theme)),
      min: Math.max(3, target),
      f: olT('Heute üben wir gezielt: {t}.', 'Today we focus on: {t}.').replace('{t}', tvTheme(theme)),
    });
  }
  if (st >= 4) {
    const e = endNext();
    if (e)
      add({
        id: 'end',
        ic: 'end',
        action: 'end',
        eg: e.id,
        t: olT('Endspiel üben', 'Practise an endgame'),
        s: e.t,
        min: 5,
        f: olT('Wir üben heute genau diese Endstellung.', 'Today we practise this specific endgame.'),
      });
  }
  // The journey is supplementary to the daily learning lesson, never a competing mandatory opening curriculum.
  const a = hjActive();
  if (a && !(R && HJ.s.duel))
    add({
      id: 'reise',
      ic: 'map',
      action: 'reise',
      step: a.k,
      t: olT('Reise: {t}', 'Journey: {t}').replace('{t}', HL(a, 't')),
      s: olT('Ein Schritt in deiner Geschichte', 'One step in your story'),
      ...(['duel', 'play'].includes(a.task?.type) ? { min: 10, due: tdGameDue() } : { min: 5 }),
      f: olT('Deine Geschichte wartet auf dich.', 'Your story is waiting for you.'),
    });
  if (!R && !['duel', 'play'].includes(a?.task?.type))
    add({
      id: 'game',
      ic: 'game',
      action: 'game',
      t: olT('Eine Partie spielen', 'Play a game'),
      s: olT('Gelerntes anwenden', 'Apply what you learned'),
      min: 10,
      f: olT('Wende das Gelernte in einer Partie an.', 'Apply what you learned in a game.'),
      due: tdGameDue(),
    });
  try {
    (typeof hjSideOpen === 'function' ? hjSideOpen() : [])
      .filter(c => c.nar && !narHave(c))
      .slice(0, 1)
      .forEach(c =>
        add({
          id: 'nar',
          ic: 'cal',
          action: 'nar',
          nar: c.id,
          t: HL(c, 't'),
          s: olT('Gustavs Narrenkalender', 'Gustav’s Fool’s Calendar'),
          min: 5,
        }),
      );
  } catch (e) {
    stErr(e);
  }
  if (!R && a?.task?.eg && out.findIndex(t => t.id === 'end') > 2) {
    out.splice(
      2,
      0,
      ...out.splice(
        out.findIndex(t => t.id === 'end'),
        1,
      ),
    );
  }
  if (!R && ['duel', 'play'].includes(a?.task?.type) && out.findIndex(t => t.id === 'reise') > 2) {
    const i = out.findIndex(t => t.id === 'reise');
    out.splice(2, 0, ...out.splice(i, 1));
  }
  // Üben ersetzt das Spielen nicht: Ist wieder eine Partie dran, schließt sie den Tag ab.
  const play = out.findIndex(t => t.action === 'game' && t.due);
  if (play > 2) out.splice(2, 0, ...out.splice(play, 1));
  // Ein belegtes Muster aus eigenen Partien hat Vorrang vor einer neuen Eröffnung.
  // Mit fester Lernzeit gilt das für jede belegte Schwäche und jede Eröffnung, sonst fiele sie aus dem Tag.
  const timed = typeof lpLoad === 'function' && lpLoad().minutes > 0;
  const personal = out.findIndex(t => (timed ? t.practice : t.practice?.motif));
  const intro = out.findIndex(t => t.action === 'opening' && (timed || t.lesson.stage === 'see'));
  if (intro >= 0 && personal > intro) out.splice(intro, 0, ...out.splice(personal, 1));
  const lead = tdLead(),
    k = lead ? out.findIndex(t => t.id === lead.id) : -1;
  if (k >= 0) {
    const [t] = out.splice(k, 1);
    t.focus = true;
    out.splice(1 + out.findLastIndex(x => ['lp', 'again', 'probe', 'resume'].includes(x.action)), 0, t);
  }
  return out;
}
function tdGo(t) {
  if (t.action === 'lp') return lpLaunch(t);
  if (t.action === 'probe') return lpProbeGo();
  if (t.action === 'again') return studyAgainStart();
  if (t.action === 'own') return mistPlan(t);
  if (t.action === 'study') return studyStart(t.set);
  if (t.action === 'opening') {
    olStart(t.lesson);
    return;
  }
  if (t.action === 'tac') {
    HJ.train = null;
    hjBackHide();
    TC.own = null;
    TC.inject = null;
    TC.mt = null;
    tacLeer();
    tvGo('tac:' + t.theme);
    return;
  }
  if (t.action === 'end') {
    HJ.train = null;
    hjBackHide();
    const i = ENDG.findIndex(e => e.id === t.eg);
    if (i >= 0) {
      EG.i = i;
      ls.set('ot-egi', String(i));
    }
    tvGo('end');
    return;
  }
  if (t.action === 'reise') {
    const a = hjStep(t.step);
    if (a) HJ.open = a.ch;
    goTab('held');
    return;
  }
  if (t.action === 'nar') {
    HJ.open = t.nar;
    goTab('held');
    return;
  }
  tdPlay();
}
// Wer im Tagesplan mitspielt: die angefangene Partie geht vor.
function tdOpp() {
  const R = spRaw(),
    c = R && spOpp(R.c);
  return spOk(c) ? c : spFit();
}
// Vom Tagesplan direkt ans Brett, mit der zuletzt gewählten Farbe und Bedenkzeit
function tdPlay() {
  const run = TDL.run,
    R = spRaw(),
    c = tdOpp();
  goTab('spielen');
  if (!c) return;
  // Von hier führt der Rückweg nach „Heute“, auch aus der Analyse danach.
  TDL.run = run;
  if (R && R.c === c.id) return spResume();
  // Ein Duell der Reise mit Uhr nennt beim Start seine Zeit.
  const s = spStep(c.id);
  if (s && spUhr(c.id) !== 'off') return hjDuel(s);
  spGuard(() => spStart(c, ngFarbe(), CK.tc));
}
// Der Startknopf sagt, was gleich passiert.
function tdGoText(t, going) {
  const c = t.action === 'game' && tdOpp();
  if (t.action === 'resume' || (c && spRaw()?.c === c.id)) return T('today.resume');
  if (c) return spS('Gegen {n} spielen', 'Play {n}', { n: c.n });
  return going ? T('train.continue') : stT(['Training beginnen', 'Start training']);
}
// Pro Aufgaben-ID zählt der erste bearbeitete Versuch. Vorführen und danach
// nachspielen ist Übung mit Hilfe. Unbekannte Altdaten bleiben ohne Einstufung.
function tdTacticEvidence(t, events) {
  const records = (t.evidence ||= []),
    seen = new Set(records.map(r => r.id));
  const shown = new Set();
  for (const e of events) {
    if (e.own || !Array.isArray(e.themes) || !e.themes.includes(t.theme)) continue;
    const id = String(e.puzzle || 'seq-' + e.seq);
    if (e.kind === 'tacShown') {
      shown.add(id);
      continue;
    }
    if (e.kind !== 'tac' || seen.has(id) || records.length >= t.target) continue;
    seen.add(id);
    records.push({
      id,
      result: shown.has(id)
        ? 'help'
        : ['clean', 'retry', 'clue', 'piece', 'help'].includes(e.result)
          ? e.result
          : 'unknown',
    });
  }
  t.solved = Math.max(t.solved || 0, records.length);
  t.done = t.solved >= t.target;
}
function tdEvidenceText(t) {
  const list = t.evidence || [],
    n = list.filter(x => x.result === 'clean').length,
    h = list.filter(x => ['help', 'clue', 'piece'].includes(x.result)).length;
  const r = list.filter(x => x.result === 'retry').length;
  if (!t.solved || n + h + r !== t.solved) return '';
  return T('path.split', { n, h }) + (r ? ' · ' + T('proof.corrected') + ' · ' + r : '');
}
function tdPracticeText(t) {
  return [T('path.count', { n: Math.min(t.solved, t.target), m: t.target }), tdEvidenceText(t)]
    .filter(Boolean)
    .join(' · ');
}
function tdText(t) {
  const x = Object.assign({}, t);
  if (t.action === 'lp') {
    const c = t.cards[t.solved],
      skill = c?.id && LP_SKILLS[c.id - 1],
      label = t.probe ? T('lp.probe') : T('lp.deck');
    const detail = skill && !t.probe ? T(skill.label) : '';
    return {
      ...x,
      t: label,
      s: [T('path.count', { n: t.solved, m: t.target }), detail].filter(Boolean).join(' · '),
      f: detail || T(t.probe ? 'lp.aim' : 'learn.unrated'),
    };
  }
  if (t.action === 'probe') return Object.assign(x, { t: T('lp.probe'), s: T('lp.aim'), f: T('lp.first') });
  if (t.action === 'own')
    return Object.assign(x, {
      t: T('class.errors'),
      s: T('path.count', { n: t.solved || 0, m: t.target }),
      f: T('own.plan'),
    });
  if (t.action === 'again')
    return Object.assign(x, {
      t: T('learn.retry'),
      s: T('path.count', { n: t.solved || 0, m: t.target }),
      f: T('again.why'),
    });
  if (t.action === 'study') return Object.assign(x, { t: T('learn.title'), s: T('learn.unrated'), f: T('learn.ask') });
  if (t.action === 'opening') {
    x.t = olTitle(t.lesson);
    x.s = olDetail(t.lesson);
    x.f =
      t.lesson.stage === 'see'
        ? olT('Heute lernen wir einen kleinen Abschnitt kennen.', 'Today we discover one short section.')
        : t.lesson.stage === 'guide'
          ? olT('Wir üben gemeinsam. Hinweise sind ausdrücklich erlaubt.', 'We practise together. Hints are welcome.')
          : olT(
              'Zeig mir den bekannten Abschnitt. Bei Bedarf üben wir ihn gemeinsam weiter.',
              'Show me the familiar section. We can keep practising together if needed.',
            );
  }
  if (t.action === 'tac') {
    x.t = olT('Taktik trainieren', 'Train tactics');
    x.s = olT('{n} Aufgaben: {t}', '{n} puzzles: {t}').replace('{n}', t.target).replace('{t}', tvTheme(t.theme));
    x.f = olT('Heute üben wir gezielt: {t}.', 'Today we focus on: {t}.').replace('{t}', tvTheme(t.theme));
  }
  if (t.action === 'tac' && t.practice?.theme === t.theme)
    x.f = t.practice.motif
      ? T('focus.game.' + t.practice.motif, { n: t.practice.hits, m: t.practice.total, theme: tvTheme(t.theme) })
      : T('focus.practice', { theme: tvTheme(t.theme), n: t.practice.clean, m: t.practice.total });
  if (t.action === 'tac' && t.solved) x.s = tvTheme(t.theme) + ' · ' + tdPracticeText(t);
  if (t.action === 'end') {
    x.t = olT('Endspiel üben', 'Practise an endgame');
    const e = ENDG.find(e => e.id === t.eg);
    x.s = e ? trRaw(e.t) : '';
    x.f = olT('Wir üben heute genau diese Endstellung.', 'Today we practise this specific endgame.');
  }
  if (t.action === 'game') {
    const c = !t.done && tdOpp();
    x.t = c ? T('today.game', { n: c.n }) : olT('Eine Partie spielen', 'Play a game');
    x.s = (c && spElo(c)) || olT('Gelerntes anwenden', 'Apply what you learned');
    x.f = t.due ? T('plan.game') : olT('Wende das Gelernte in einer Partie an.', 'Apply what you learned in a game.');
  }
  if (t.action === 'resume') {
    x.t = olT('Partie fortsetzen', 'Resume your game');
    x.f = olT('Deine angefangene Partie wartet auf dich.', 'Your unfinished game is waiting for you.');
  }
  if (t.action === 'reise') {
    const a = hjStep(t.step);
    if (a) x.t = olT('Reise: {t}', 'Journey: {t}').replace('{t}', HL(a, 't'));
    x.s = olT('Ein Schritt in deiner Geschichte', 'One step in your story');
    x.f = olT('Deine Geschichte wartet auf dich.', 'Your story is waiting for you.');
  }
  if (t.action === 'nar') {
    const n = HNAR.find(n => n.id === t.nar);
    if (n) x.t = HL(n, 't');
    x.s = olT('Gustavs Narrenkalender', 'Gustav’s Fool’s Calendar');
  }
  return x;
}
function tdPlan() {
  const d = hjToday(),
    co = tdMentor().id,
    method = tdMethod().id,
    E = tdEvents();
  let P = null;
  try {
    P = JSON.parse(ls.get('ot-today', 'null'));
  } catch (e) {}
  if (!P || P.v !== 2 || P.d !== d || P.coach !== co || (P.method && P.method !== method) || !Array.isArray(P.tasks)) {
    const old = P?.v === 2 && P.d === d && Array.isArray(P.tasks) ? P : null;
    const kept = (old?.tasks || []).filter(t => t.done || t.solved > 0 || t.probe);
    const tasks = kept.concat(tdCands().filter(t => !kept.some(k => k.id === t.id))).slice(0, 3);
    P = {
      v: 2,
      d,
      coach: co,
      method,
      tasks,
      base: old?.base || tdCnt(),
      first: old?.first ?? (typeof lpFirst === 'function' && lpFirst()),
      seq: old?.seq ?? E.seq,
      started: old?.started || Date.now(),
    };
  }
  P.method = method;
  const minutes = globalThis.__NC?.ui?.planMinutes;
  if (['0', '5', '10', '20'].includes(minutes) && lpLoad().minutes !== Number(minutes)) {
    const state = lpLoad();
    if (state.probe?.active) {
      state.minutes = Number(minutes);
      lpStore(state);
    } else lpSetBudget(Number(minutes), P);
  }
  const now = tdCnt(),
    events = E.items.filter(e => e.seq > P.seq);
  for (const t of P.tasks) {
    if (t.done) continue;
    switch (t.action) {
      case 'lp': {
        // Eine fehlerfreie Probe geht mit schwereren Stellungen weiter.
        const probe = t.probe && lpLoad().probe?.cards;
        if (probe?.length > t.cards.length) {
          t.cards = probe.slice();
          t.target = t.min = probe.length;
        }
        const keys = new Set(events.filter(e => e.kind === 'lp' && e.outcome !== 'shown').map(e => e.key));
        while (t.solved < t.target && keys.has(t.cards[t.solved].key)) t.solved++;
        // Eine Probe darf früher enden, wenn es zweimal nacheinander nicht klappt.
        if (t.probe && t.solved && lpLoad().probe?.finished) {
          t.cards = t.cards.slice(0, t.solved);
          t.target = t.solved;
        }
        t.done = t.solved >= t.target;
        break;
      }
      case 'probe':
        t.done = !!lpLoad().probe?.finished;
        break;
      case 'own':
        t.solved = Math.min(t.target, events.filter(e => e.kind === 'tac' && e.own).length);
        t.done = t.solved >= t.target || !tdMine();
        break;
      case 'again':
        t.solved = Math.min(t.target, events.filter(e => e.kind === 'again').length);
        t.done = t.solved >= t.target || !studyAgainDue().length;
        break;
      case 'study':
        t.done = events.some(e => e.kind === 'study' && e.set === t.set);
        break;
      case 'opening':
        t.done = ST_LEARNING.completed(t.lesson, E.items, P.seq, lmGet()[t.lesson.name], P.started);
        break;
      case 'tac': {
        tdTacticEvidence(t, events);
        break;
      }
      case 'end':
        t.done = events.some(e => e.kind === 'end' && e.id === t.eg);
        break;
      case 'game':
      case 'resume':
        t.done = now.games > P.base.games;
        break;
      case 'reise':
        t.done = !!HJ.s.done[t.step];
        break;
      case 'nar':
        t.done = !!(HJ.s.nar && HJ.s.nar[t.nar]);
        break;
    }
  }
  // Nach der allerersten Probe geht es mit der Geschichte weiter.
  if (P.first && P.tasks.some(t => t.probe && t.done) && !P.tasks.some(t => t.action === 'reise')) {
    const story = tdCands().find(t => t.action === 'reise');
    if (story) P.tasks.push(story);
  }
  ls.set('ot-today', JSON.stringify(P));
  // Zusatzziele bei Trainingsereignissen mitwerten, aber getrennt vom Plan speichern.
  try {
    if (typeof epTasks === 'function') epTasks();
  } catch (e) {
    stErr(e);
  }
  const visible = typeof lpBudget === 'function' ? lpBudget(P.tasks, P.first) : P.tasks;
  if (visible.some(t => t.due && !t.done)) tdOffered();
  return { P, tasks: visible.map(t => Object.assign(tdText(t), { go: () => tdGo(t) })) };
}

function tdMood(tasks, weak) {
  if (tasks.length && tasks.every(t => t.done)) return 'begeistert';
  if (hjStreak() >= 2) return 'stolz';
  if (weak) return 'besorgt';
  return 'nachdenklich';
}
// Nur tatsächlich ausgewertete Partien zitieren. Der Tagesplan bleibt unverändert.
function tdWelcome(id, weak, first) {
  if (id === 'erna' && first?.action === 'opening')
    return stT([
      'Der Apfelkuchen ist noch im Ofen, Kind. Setz dich zu mir ans Brett!',
      'The apple pie is still in the oven, dear. Come sit at the board!',
    ]);
  if (first?.personal || first?.practice) return stT(TD_HI[id] || TD_HI.gustav);
  if (
    id === 'theo' &&
    TV.data &&
    (!first || (first.action === 'tac' && first.theme === 'hangingPiece' && !first.solved))
  ) {
    const w = (TV.sk || tvSkills()).W;
    if (w?.motG && w.mot.hang > 0)
      return (
        T('tv.mot.hang', { n: w.mot.hang }) +
        ' ' +
        stT(['Was steht nach deinem Zug ungedeckt?', 'What will be undefended after your move?'])
      );
    if (!first && w?.g && weak && { open: w.o, mid: w.m, end: w.e, tac: w.motG, safe: w.motG }[weak.k])
      return stT([
        'In deinen Partien sehe ich Übungsbedarf im Bereich „{t}“.',
        'Your games suggest we work on {t}.',
      ]).replace('{t}', weak.l);
  }
  return stT(TD_HI[id] || TD_HI.gustav);
}
// Belegter Grund für die erste offene Aufgabe. Nur gespeicherte Daten, sonst leer (neutral).
// „Gestern“ nur, wenn der gespeicherte lokale Tag genau gestern ist.
function tdWhen(day) {
  if (!day) return null;
  if (day === hjToday()) return { k: 'today' };
  if (day === hjToday(1)) return { k: 'yday' };
  const [y, m, d] = day.split('-').map(Number);
  let txt = day;
  try {
    txt = new Date(y, m - 1, d).toLocaleDateString(LANG === 'zh' ? 'zh-CN' : LANG || 'de', {
      day: 'numeric',
      month: 'long',
    });
  } catch (e) {}
  return { k: 'date', d: txt };
}
function tdReason(item) {
  try {
    if (item.action === 'study' && item.set === 'due') {
      const sched = HJ.s.study?.sched;
      const goal = STUDY_GOALS.filter(
        k => sched?.[k]?.next <= hjToday() && ['clean', 'help'].includes(sched[k].last),
      ).sort((a, b) => sched[a].next.localeCompare(sched[b].next))[0];
      if (goal) return T('reason.due.' + sched[goal].last, { goal: T('skill.' + goal) });
    }
    if (item.action === 'study' && item.set === 'later') {
      const w = tdWhen(HJ.s.study?.intro);
      if (w) return T('reason.study.' + w.k, { d: w.d || '' });
    }
    if (item.action === 'opening' && item.lesson) {
      const o = item.lesson,
        e = lmGet()[o.name],
        segs = Object.entries(e?.learning || {})
          .filter(([k]) => k.startsWith(o.side + ':'))
          .map(([, v]) => v.last || 0);
      const last = Math.max(0, ...segs),
        w = last ? tdWhen(hjDayOf(last)) : null;
      if (w) return T('reason.open.' + w.k, { line: trRaw(o.name), d: w.d || '' });
    }
    if (item.action === 'end' && item.eg) {
      const r = egRes()[item.eg];
      if (r?.help) return T('reason.end.help');
      if (!r) return T('reason.end.new');
    }
    if (item.action === 'resume') {
      const R = spRaw(),
        c = R && allOpp().find(x => x.id === R.c),
        w = R?.ts ? tdWhen(hjDayOf(R.ts)) : null;
      if (c && w) return T('reason.resume.' + w.k, { n: c.n, d: w.d || '' });
    }
  } catch (e) {
    stErr(e);
  }
  return '';
}
function hjDayOf(t) {
  const d = new Date(t);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
// Die Momentaufnahme des Tagesplans ist maßgeblich, auch nach einem Sprachwechsel.
// Die Ausgabe kennt die Aufgabe, wenn der Satz selbst die konkrete Übung benennt.
function tdFocusInfo(item) {
  if (!item) return { text: '', named: false };
  const why = tdReason(item);
  if (why) return { text: why, named: item.action === 'opening' && !!item.lesson?.name };
  if (item.action === 'opening' && item.lesson) {
    const o = item.lesson;
    if (o.count > 1 && ['see', 'guide', 'recall'].includes(o.stage))
      return {
        text: T('focus.' + o.stage, {
          line: trRaw(o.name),
          n: o.count,
          side: trRaw(o.side === 'b' ? 'Schwarz' : 'Weiß'),
        }),
        named: !!o.name,
      };
  }
  if (item.action === 'tac' && item.solved > 0 && item.solved < item.target)
    return { text: tvTheme(item.theme) + ' · ' + tdPracticeText(item), named: !!item.theme };
  if (item.action === 'end' && item.s) return { text: item.t + ' · ' + item.s, named: true };
  return { text: item.f || '', named: item.action === 'tac' && !!item.theme && !!item.f };
}
function tdFocus(item) {
  return tdFocusInfo(item).text;
}
/* 1.71.0: Einzelzeit einer Aufgabe, identisch in Aufgabenzeile und erster Aktion. Unbekannt oder erledigt: leer. */
function tdTaskMin(t) {
  if (!t || t.done || !(t.min > 0)) return '';
  return t.target > 0 && t.solved > 0 && t.solved < t.target
    ? stT(['Noch {m} Min.', '{m} min left']).replace('{m}', Math.ceil(tdTaskLeft(t) - 1e-9))
    : stT(['{m} Min.', '{m} min']).replace('{m}', t.min);
}
/* Restdauer der offenen Aufgaben: angefangene Taktik anteilig, unbekannte Dauer → keine Schätzung. */
function tdTaskLeft(t) {
  if (!t || t.done) return 0;
  if (!(t.min > 0)) return null;
  if (t.target > 0 && typeof t.solved == 'number')
    return t.min * Math.max(0, 1 - Math.max(0, Math.min(t.solved, t.target)) / t.target);
  return t.min;
}
function tdMinsLeft(open) {
  if (!open || !open.length) return null;
  let s = 0;
  for (const t of open) {
    const x = tdTaskLeft(t);
    if (x == null) return null;
    s += x;
  }
  return Math.ceil(s - 1e-9) || null;
}
/* Vom Profil zum Tagesplan. Der Start hat den Fokus, es beginnt keine Übung von selbst. */
function tdGoPlan() {
  goTab('heute');
  tdStart()?.focus({ preventScroll: true });
}
// Kopf einer Hauptseite nach dem Vorbild von „Heute“ (Wunsch von René, 26.12.2026): Bild, goldene Zeile, große Überschrift, Knopf.
// klein, text, reihe und knopf sind fertiges HTML, titel ist bloßer Text. reihe steht links neben dem Knopf, der Satz rückt dann neben die Überschrift.
function seitenKopf({ cls = '', kopf = '', szene, klein, titel, text = '', reihe = '', knopf }) {
  const satz = text ? `<p class="tdsub">${text}</p>` : '';
  return `<section class="tdhero kopf ${cls}" style="--td-scene:url('${esc(hjPic(szene))}')"><header class="tdhead ${kopf}"><div class="tddate">${klein}</div><div class="tdTitel"><h3 class="tdhi">${esc(titel)}</h3>${reihe ? satz : ''}</div></header>${reihe || satz}${knopf}</section>`;
}
// Der Springer aus img/app.svg, als Pfad für größere Zeichen
const APP_SPRINGER =
  'M9 20h10v-2.2c0-1.2-.6-2.3-1.6-3l-1.4-1c-.4-.3-.5-.8-.3-1.2l2.9-5.4c.3-.6.2-1.3-.3-1.7L14.6 2.6c-.4-.4-1-.5-1.5-.3L11 3.4 9.2 2.2c-.4-.3-1-.1-1.1.4L7.6 5 5.3 7.6c-.5.6-.6 1.4-.2 2l.6 1c.4.6 1.2.8 1.8.4L10 9.5l-2.2 4c-.5 1-.6 2.1-.2 3.1L9 20zm-1 1a1 1 0 0 0-1 1v1h14v-1a1 1 0 0 0-1-1H8z';
/* Der eine nächste Schritt steht im Kopfbild, golden wie auf Trainieren und Spielen (Wunsch von René, 27.12.2026).
   Die Karten darunter bleiben ohne Knöpfe. Nach dem Training führt er Karte für Karte weiter (tdWeiter). */
/* Die Lernprobe steht nur an einer Stelle: oben auf „Heute“ (Wunsch von René, 28.12.2026). Solange sie dran ist, entfällt „Dein Training“,
   denn danach passt sich der Plan ohnehin an. Den Trainer wählt man so lange im Kopf. */
const tdProbe = t => t?.action === 'probe' || !!t?.probe;
// Nur lesen: Wer hier fragt, legt keinen Tagesplan an.
function tdProbeHeute() {
  let P = null;
  try {
    P = JSON.parse(ls.get('ot-today', 'null'));
  } catch (e) {
    stErr(e);
  }
  if (P?.d === hjToday() && Array.isArray(P.tasks)) return P.tasks.some(t => tdProbe(t) && !t.done);
  const { probe } = lpLoad();
  return lpFirst() || !!(probe?.active && !probe.finished);
}
// Das kleine Gesicht im Knopf. Ohne data-cp, sonst öffnete ein Tipp das Profil des Trainers.
const coKlein = id =>
  `<i class="coKl" aria-hidden="true" data-ui="background-image" style="--ui-background-image:url('${hjPic('p-' + id)}');--ui-klein:url('${hjKlein('p-' + id)}')"></i>`;
// Gesicht, Name und Pfeil: Hier wechselt man den Trainer, im Profil mit coKnopf(). Er steht an jedem Tag im Kopfbild.
const tdCoachHTML = c =>
  `<button type="button" id="tdcoachname" aria-label="${esc(T('co.change') + ': ' + c.n)}">${coKlein(c.id)}<span>${esc(c.n)}</span> ${tdIc('go')}</button>`;
function tdKopfHTML(tasks, first) {
  const wer = tdCoachHTML(tdMethod());
  if (!first) return `<div class="tdsub">${wer}</div>`;
  return `<div class="tdsub"><p><span${tdHandy() || tdProbe(first) ? ' id="tdnext"' : ''}>${esc(first.t)}</span>${esc(tdTaskMin(first) ? ' · ' + tdTaskMin(first) : '')}</p>${wer}</div><button type="button" class="btn pri" id="tdLos">${esc(tdGoText(first, first.solved || tasks.some(t => t.done)))}</button>`;
}
function tdRender() {
  const el = $('today');
  if (!el || !HJ.s || !['heute', 'training'].includes(view)) return;
  if (HJ.synced) zhMessen();
  // Dieselbe Fläche dient auch Trainieren. Eine offene Karte öffnet tdListPaint bei Bedarf wieder.
  el.classList.remove('tdOpen');
  JourneyAtlas.unmount();
  const { tasks } = tdPlan(),
    co = tdMethod(),
    weak = tdWeak(),
    mood = tdMood(tasks, weak),
    open = tasks.filter(t => !t.done),
    first = open[0],
    all = tasks.length && !open.length;
  let date = '';
  try {
    date = new Date().toLocaleDateString(LANG == 'zh' ? 'zh-CN' : LANG, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  } catch (e) {}
  const scene = { gustav: 'dorf2', erna: 'dorf3', theo: 'gew1', fridolin: 'hoe1', irina: 'turm1' }[co.id] || 'dorf3';
  const av = `data-ui="background-image" style="--ui-background-image:url(${HJ_IMG}p-${co.id}-${mood}.jpg),url(${HJ_IMG}p-${co.id}.jpg)"`;
  if (view === 'training') {
    trainingRender(el, av);
    return;
  }
  const day = trainingDay(Date.now()),
    streak = trainingStreak(trainingHistory(day), day),
    goal = HJ.s.day?.d === hjToday() ? HJ.s.day.n : 0;
  const chip = streak
    ? streak + ' ' + (streak === 1 ? stT(['Tag in Folge', 'day in a row']) : stT(['Tage in Folge', 'days in a row']))
    : HJT('goal') + ' ' + Math.min(goal, HJ_GOAL) + ' / ' + HJ_GOAL;
  el.innerHTML = `
<section class="tdhero kopf tdMorgen" style="--td-scene:url('${esc(hjPic(scene))}')">
 <header class="tdhead"><p class="tddate">${esc(date)}</p><h2 class="tdhi">${esc(tdGreet())}, <em>${esc(tdName())}!</em></h2></header>
 ${tdKopfHTML(tasks, first)}
 ${stgCur() >= 2 ? `<button type="button" class="tdStreak" id="tdStreak" aria-expanded="false" aria-controls="tdStreakBox">${icon('flame')} <span class="tzLang">${esc(chip)}</span><span class="tzKurz" aria-hidden="true">${esc(streak ? String(streak) : Math.min(goal, HJ_GOAL) + ' / ' + HJ_GOAL)}</span> ${icon('chevron', 'tdDown')}</button>` : ''}
</section>
<section class="tdStreakBox" id="tdStreakBox" aria-label="${esc(HJT('goal'))}" hidden></section>
${
  tdHandy()
    ? `<h3 class="vh">${esc(T('tab.today'))}</h3><div class="tdFeed" id="tdFeed"></div>`
    : `<div class="tdcolumns tdHome"><div id="tdNew"></div><div id="tdDozent"></div>
${first && !tdProbe(first) ? tdTrainHTML(tdTrain(tasks, first)) : ''}
<div id="tdWait"></div><div id="tdShort"></div><div id="tdTripBox"></div><div id="tdDuell"></div>
</div>`
}
<div id="tdEnde"></div>
<article id="tdZoom" aria-labelledby="tdZoomH" hidden></article>
`;
  TDL.gezeigt = first?.id;
  tdStreakBind();
  if ($('tdLos')) $('tdLos').onclick = tdLos;
  $('tdcoachname').onclick = openCoaches;
  tdListPaint();
  stgApply();
}
async function tdOpen() {
  const el = $('today');
  if (el && !el.childElementCount)
    el.textContent = olT('Dein Lernfortschritt wird geladen …', 'Loading your learning progress …');
  try {
    const ins = (async () => {
      try {
        if (!TV.data && window.__SERVER && typeof api == 'function') {
          TV.data = await api('/api/insights');
          TV.sk = null;
        }
      } catch (e) {
        stErr(e);
      }
    })();
    await Promise.all([hjSync(), stPull(), ins]);
    try {
      if (TV.data) TV.sk = tvSkills();
    } catch (e) {
      stErr(e);
    }
  } catch (e) {
    stErr(e);
  }
  if (TV.data && !TV.data.err)
    try {
      tvRecordCrests(tvLearningGoals());
    } catch (e) {
      stErr(e);
    }
  if (view === 'heute' || (view === 'training' && !$('trainingFree'))) tdRender();
  if (view === 'heute') tdLoad().catch(stErr);
  startCheck();
}

/* Tagesziel am Brett (Wunsch von René, 27.12.2026): Nach jeder Aufgabe, die zählt, steht unter dem Menüband, wie weit man heute ist.
   Es bleibt stehen, bis die nächste Aufgabe kommt. Ist das Ziel erreicht, sagt es danach nichts mehr. */
const tzWo = () =>
  [
    view,
    mode,
    mode === 'tactic' ? TC.p?.id : mode === 'study' ? STUDY?.i : mode === 'endg' ? EG.i + '/' + EG.v : '',
  ].join();
function tzPaint() {
  const el = $('tagesziel'),
    z = HJ.tz && HJ.tz.wo === tzWo() ? HJ.tz : null;
  if (!z) HJ.tz = null;
  el.classList.toggle('hide', !z);
  const text = z ? HJT('goal') + ' · ' + T('today.of', { n: z.n, m: HJ_GOAL }) : '';
  if (el.__t === text) return;
  el.__t = text;
  el.innerHTML = z
    ? `${icon('flame')}<span>${esc(text)}</span><i aria-hidden="true">${Array.from({ length: HJ_GOAL }, (_, i) => `<b${i < z.n ? ' class="on"' : ''}></b>`).join('')}</i>`
    : '';
}
{
  const d0 = draw;
  draw = function () {
    const r = d0.apply(this, arguments);
    tzPaint();
    return r;
  };
}
