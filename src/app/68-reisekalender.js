/* ================= Reisekalender =================
   Merkt sich, an welchem Tag ein Erfolg dazukam. Grundlage ist der Vergleich „was gibt es jetzt“ mit „was war schon bekannt“.
   Echte ältere Zeitpunkte (Kapitel, Wappen, letzte Siege) werden übernommen. Alles ohne Datum steht unter „Früher erreicht“, nie an einem geratenen Tag.
   Arten: s Etappe, w Sieg, a Medaille, b Wochenwappen, c Lernwappen, t Taktikmotiv, e Endspiel, o Eröffnung, l Lernkarten, x Trainerprüfung. */
const jcKey = () => 'ot-kalender' + (window.__NC?.uid ? ':' + window.__NC.uid : '');
const JC = { d: null, ok: false, fail: false, dirty: new Set(), timer: 0, push: 0, view: 'week', week: 0 };
const jcBlank = rst => ({ v: 1, rst, base: false, seen: {}, days: {}, by: {} });
const jcPad = n => String(n).padStart(2, '0');
const jcDay = t => {
  const d = new Date(t);
  return d.getFullYear() + '-' + jcPad(d.getMonth() + 1) + '-' + jcPad(d.getDate());
};
const jcDate = s => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const jcTime = t => (Number.isFinite(t) && t > 1e12 && t <= Date.now() ? jcDay(t) : '');
const jcStr = s => (/^\d{4}-\d\d-\d\d$/.test(s || '') && s <= jcDay(Date.now()) ? s : '');
function jcFacts() {
  const S = HJ.s,
    out = [],
    add = (id, n, day = '') => {
      if (Number.isInteger(n) && n > 0) out.push({ id, n, day });
    };
  for (const s of HSTEPS)
    if (S.done[s.k] && !S.skip[s.k]) add('s:' + s.k + (S.ngp ? '@' + S.ngp : ''), 1, jcTime(S.done[s.k]));
  for (const [id, o] of Object.entries(S.opp || {})) add('w:' + id, Number(o?.w) || 0);
  for (const a of hjAch()) if (a.cat !== 'opp' && !/^(st_|mot_|crest$)/.test(a.id)) add('a:' + a.id, a.n);
  for (const [k, n] of HJ_MOT) {
    const c = S.th?.[k] || 0;
    add('a:mot_' + k, Math.floor(c / n));
    add('t:' + k, c ? 1 : 0);
  }
  for (const b of S.badges || []) add('b:' + b.wk + ' ' + b.type, 1, jcTime(b.ts));
  for (const [id, n] of Object.entries(S.learningCrests || {})) add('c:' + id, n);
  // 'alt' heißt: ohne Prüfung freigeschaltet.
  for (const [id, v] of Object.entries(S.exam || {})) if (v === 'ok') add('x:' + id, 1);
  const end = egRes(),
    lm = lmGet();
  for (const e of ENDG) if (end[e.id]?.help === false) add('e:' + e.id, 1);
  for (const r of hjKnownOpenings()) {
    // Bekannt ist eine Eröffnung, sobald jeder Abschnitt an zwei Tagen frei gelang.
    const second = ST_LEARNING.sections(r.line, r.side).map(
      n => ST_LEARNING.state(lm[r.line.name], r.line, r.side, n).days || [],
    );
    add(
      'o:' + r.line.name,
      1,
      second.every(d => d.length < 12)
        ? jcStr(
            second
              .map(d => d[1])
              .sort()
              .at(-1),
          )
        : '',
    );
  }
  for (const [id, x] of Object.entries(lpLoad().skills))
    if (LP_SKILLS[id - 1] && lpReady(x)) add('l:' + id, 1, jcStr(x.qualified));
  return out;
}
function jcPut(day, id, n) {
  const D = (JC.d.days[day] ||= {});
  D[id] = (D[id] || 0) + n;
  JC.dirty.add(day);
}
function jcScan() {
  if (!JC.ok || !HJ.s) return;
  const rst = HJ.s.rst || 0;
  if (rst > JC.d.rst) {
    JC.d = { ...jcBlank(rst), base: true };
    JC.dirty.clear();
    JC.changed = true;
  }
  const D = JC.d,
    first = !D.base,
    today = jcDay(Date.now()),
    coach = CO.on && COACHES.some(c => c.id === CO.id) ? CO.id : '';
  for (const f of jcFacts()) {
    const plus = f.n - (D.seen[f.id] || 0);
    if (plus <= 0) continue;
    D.seen[f.id] = f.n;
    JC.changed = true;
    const level = f.id[0] === 'c' ? f.n : plus;
    if (f.day) jcPut(f.day, f.id, level);
    else if (!first) {
      jcPut(today, f.id, level);
      if ('teol'.includes(f.id[0]) && coach) D.by[f.id] ||= coach;
    }
  }
  if (first) {
    // Die letzten Siege stehen mit Zeit im Elo-Verlauf.
    const left = {};
    for (const g of HJ.s.eloH || []) {
      const id = 'w:' + g?.o,
        day = g?.s === 1 && jcTime(g.t);
      if (!day || !D.seen[id]) continue;
      left[id] ??= D.seen[id];
      if (left[id]-- > 0) jcPut(day, id, 1);
    }
    D.base = true;
    JC.changed = true;
  }
  if (JC.changed) jcStore();
}
function jcStore() {
  JC.changed = false;
  ls.set(jcKey(), JSON.stringify(JC.d));
  if (!window.__NC) return;
  clearTimeout(JC.push);
  JC.push = setTimeout(jcPush, 1200);
}
async function jcPush() {
  const D = JC.d,
    days = [...JC.dirty];
  JC.dirty.clear();
  try {
    await api('/api/calendar', {
      method: 'PUT',
      body: JSON.stringify({ ...D, days: Object.fromEntries(days.filter(d => D.days[d]).map(d => [d, D.days[d]])) }),
    });
  } catch (e) {
    days.forEach(d => JC.dirty.add(d));
    stErr(e);
  }
}
function jcMerge(a, b) {
  if (!b || b.v !== 1) return a;
  if (a.rst !== b.rst) return a.rst > b.rst ? a : b;
  const max = (x, y) => {
    const o = { ...x };
    for (const [k, n] of Object.entries(y || {})) o[k] = Math.max(o[k] || 0, n);
    return o;
  };
  const days = { ...a.days };
  for (const [d, x] of Object.entries(b.days || {})) days[d] = max(days[d], x);
  return { ...a, base: a.base || b.base, seen: max(a.seen, b.seen), days, by: { ...b.by, ...a.by } };
}
/* Erst nach dem Abgleich vergleichen, sonst gälte auf einem neuen Gerät alles Alte als neu. */
async function jcInit() {
  let local = null;
  try {
    local = JSON.parse(ls.get(jcKey(), 'null'));
  } catch (e) {}
  JC.d = local?.v === 1 ? jcMerge(jcBlank(local.rst || 0), local) : jcBlank(HJ.s.rst || 0);
  if (window.__NC) {
    try {
      const server = (await api('/api/calendar'))?.cal,
        mine = JC.d;
      JC.d = jcMerge(mine, server);
      if (JC.d.rst === mine.rst)
        for (const [d, x] of Object.entries(mine.days))
          if (Object.entries(x).some(([k, n]) => n > (server?.days?.[d]?.[k] || 0))) JC.dirty.add(d);
      JC.changed = JC.dirty.size > 0;
    } catch (e) {
      JC.fail = !JC.d.base;
      if (JC.fail) return;
    }
  }
  JC.ok = true;
  JC.fail = false;
  jcScan();
  if (view === 'held' && HJ.diary && HJ.dv !== 'album' && !HJ.open) hjRender();
}
/* Viele Stellen speichern kurz nacheinander. Ein Vergleich danach genügt. */
function jcTouch() {
  clearTimeout(JC.timer);
  JC.timer = setTimeout(() => {
    try {
      jcScan();
    } catch (e) {
      stErr(e);
    }
  }, 900);
}
{
  const save = hjSave;
  hjSave = function () {
    const r = save.apply(this, arguments);
    jcTouch();
    return r;
  };
  const push = stPush;
  stPush = function () {
    const r = push.apply(this, arguments);
    jcTouch();
    return r;
  };
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && JC.ok)
    try {
      jcScan();
    } catch (e) {
      stErr(e);
    }
});
setTimeout(async () => {
  try {
    await Promise.all([hjSync(), stPull()]);
    await jcInit();
  } catch (e) {
    stErr(e);
  }
}, 1800);

/* ---------- Anzeige ---------- */
const jcWho = id => COACHES.find(c => c.id === id);
function jcFace(id) {
  const c = jcWho(id) || CHARS.find(x => x.id === id);
  return (
    '<span class="hjav" aria-hidden="true"' +
    hjAv(id) +
    '>' +
    (HJ_PORT.includes(id) ? '' : esc(c?.e || '♟')) +
    '</span>'
  );
}
/* Ein Eintrag: Gruppe für die Zählung, Bild, Text, Zusatz. null, wenn es ihn in dieser Version nicht mehr gibt. */
function jcItem(id, n, ach) {
  const kind = id[0],
    key = id.slice(2),
    by = JC.d.by[id],
    mark = i => '<span class="jcIcon">' + icon(i) + '</span>',
    times = n > 1 ? ' ×' + n : '';
  const skill = (i, t) => ({
    g: 'skill',
    by,
    face: by ? jcFace(by) : mark(i),
    t,
    s: T('jc.learned') + (jcWho(by) ? ' · ' + T('jc.with', { n: jcWho(by).n }) : ''),
  });
  if (kind === 's') {
    const s = hjStep(key.split('@')[0]);
    if (!s) return null;
    const what = hjStepSkill(s);
    return {
      g: what ? 'skill' : 'step',
      by: s.m,
      skill: what,
      face: jcFace(s.m),
      t: HL(s, 't'),
      s: [jcWho(s.m)?.n, what].filter(Boolean).join(' · '),
    };
  }
  if (kind === 'w') {
    const c = CHARS.find(x => x.id === key) || spOpp(key);
    return {
      g: 'win',
      face: c ? jcFace(key) : mark('trophy'),
      t: (c ? T('jc.win', { n: c.n }) : T('jc.winold')) + times,
      s: '',
    };
  }
  if (kind === 'a') {
    const a = ach.find(x => x.id === key);
    if (!a) return null;
    return {
      g: 'medal',
      face:
        '<span class="jcMedal">' + hjBadge({ ...a, n: Math.max(1, JC.d.seen[id] || n), ok: true }, true) + '</span>',
      t: a.t + times,
      s: T('jc.medal'),
    };
  }
  if (kind === 'b') {
    const type = key.slice(key.indexOf(' ') + 1),
      b = (HJ.s.badges || []).find(x => x.wk + ' ' + x.type === key),
      w = WM_T[type] || WM_T.play;
    return {
      g: 'medal',
      face: '<span class="jcMedal">' + hjCrest({ ico: w.ico, col: w.col, ok: true }, true) + '</span>',
      t: b?.lbl || trRaw(wmL(type, 0)),
      s: T('jc.crest'),
    };
  }
  if (kind === 'c') {
    const g = JC.goals.find(x => x.id === key);
    if (!g) return null;
    return {
      g: 'medal',
      face: '<span class="jcMedal">' + tvLearningCrest({ ...g, best: Math.min(3, n) }) + '</span>',
      t: g.title,
      s: T('jc.crest') + ' · ' + tvMetal(Math.min(3, n)),
    };
  }
  if (kind === 'x') {
    const c = jcWho(key) || CHARS.find(x => x.id === key);
    return c ? { g: 'step', by: key, face: jcFace(key), t: T('jc.exam', { n: c.n }), s: '' } : null;
  }
  if (kind === 't') return HJ_MOT.some(m => m[0] === key) ? skill('puzzle', tvTheme(key)) : null;
  if (kind === 'e') {
    const e = ENDG.find(x => x.id === key);
    return e ? skill('rook', trRaw(e.t)) : null;
  }
  if (kind === 'o') return skill('book', trRaw(key));
  if (kind === 'l') {
    const s = LP_SKILLS[key - 1];
    return s ? skill('check', T(s.label)) : null;
  }
  return null;
}
const jcRow = x =>
  '<li class="jcRow">' +
  x.face +
  '<span><b>' +
  esc(x.t) +
  '</b>' +
  (x.s ? '<small>' + esc(x.s) + '</small>' : '') +
  '</span></li>';
const JC_ORDER = ['step', 'skill', 'win', 'medal'];
function jcList(o, ach) {
  return Object.entries(o || {})
    .map(([id, n]) => {
      const x = jcItem(id, n, ach);
      return x && { ...x, id, n };
    })
    .filter(Boolean)
    .sort((a, b) => JC_ORDER.indexOf(a.g) - JC_ORDER.indexOf(b.g));
}
function jcMonday(week) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7 * week);
  return d;
}
function jcFmt(d, o) {
  return d.toLocaleDateString(LANG || 'de', o);
}
/* Alles ohne belegten Tag: bekannte Anzahl minus datierte Einträge. */
function jcOld() {
  const left = { ...JC.d.seen };
  for (const x of Object.values(JC.d.days))
    for (const [id, n] of Object.entries(x)) if (left[id] !== undefined) left[id] = id[0] === 'c' ? 0 : left[id] - n;
  return Object.fromEntries(Object.entries(left).filter(x => x[1] > 0));
}
function jcTrained() {
  try {
    return trainingHistory(trainingDay(Date.now()));
  } catch (e) {
    return HJ.s.trainDays || {};
  }
}
function jcWeekHTML(ach) {
  const start = jcMonday(JC.week),
    days = [...Array(7)].map((_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return d;
    }),
    end = days[6],
    today = jcDay(Date.now()),
    trained = jcTrained();
  const lists = days.map(d => jcList(JC.d.days[jcDay(d)], ach)),
    sum = g =>
      lists
        .flat()
        .filter(x => x.g === g)
        .reduce((a, x) => a + (g === 'skill' || x.id[0] === 'c' ? 1 : x.n), 0);
  const first = [
    ...Object.keys(JC.d.days),
    ...Object.keys(trained).map(n => new Date(+n * 864e5).toISOString().slice(0, 10)),
  ].sort()[0];
  const facts = [
    ['skill', 'jc.nskill'],
    ['win', 'jc.nwin'],
    ['medal', 'jc.nmedal'],
  ]
    .map(([g, t]) => [sum(g), t])
    .filter(x => x[0])
    .map(([n, t]) => T(t, { n }))
    .join(' · ');
  const rows = days
    .map((d, i) => {
      const key = jcDay(d),
        L = lists[i],
        did = trained[trainingDay(d)],
        later = key > today;
      return (
        '<li class="jcDay' +
        (key === today ? ' now' : '') +
        (later ? ' later' : '') +
        '"' +
        (key === today ? ' aria-current="date"' : '') +
        '><div class="jcDate"><b>' +
        esc(jcFmt(d, { weekday: 'short' })) +
        '</b><span>' +
        esc(jcFmt(d, { day: 'numeric', month: 'numeric' })) +
        '</span></div><div class="jcBox">' +
        (L.length ? '<ul>' + L.map(jcRow).join('') + '</ul>' : '') +
        (did
          ? '<p class="jcDid">' + icon('check') + ' ' + esc(T('jc.trained')) + '</p>'
          : !L.length
            ? '<p class="jcNone">' + (later ? '' : '–') + '</p>'
            : '') +
        '</div></li>'
      );
    })
    .join('');
  const old = jcList(jcOld(), ach);
  return (
    '<div class="jcNav"><button type="button" class="btn" data-jcgo="1" aria-label="' +
    esc(T('jc.prev')) +
    '"' +
    (!first || first >= jcDay(start) ? ' disabled' : '') +
    '>' +
    icon('chevron') +
    '</button><h3 id="jcTitle" tabindex="-1">' +
    esc(
      jcFmt(start, { day: 'numeric', month: 'short' }) +
        ' – ' +
        jcFmt(end, { day: 'numeric', month: 'short', year: 'numeric' }),
    ) +
    '</h3><button type="button" class="btn" data-jcgo="-1" aria-label="' +
    esc(T('jc.next')) +
    '"' +
    (JC.week ? '' : ' disabled') +
    '>' +
    icon('chevron') +
    '</button></div>' +
    '<p class="jcSum" role="status">' +
    esc(facts || T(JC.week ? 'jc.quiet' : 'jc.start')) +
    '</p>' +
    (JC.week ? '<button type="button" class="btn sm" data-jcnow>' + esc(T('jc.now')) + '</button>' : '') +
    '<ol class="jcWeek">' +
    rows +
    '</ol>' +
    (old.length
      ? '<details class="jcOld"><summary>' +
        esc(T('jc.old')) +
        ' (' +
        old.length +
        ')</summary><p class="hint">' +
        esc(T('jc.oldhint')) +
        '</p><ul>' +
        old.map(jcRow).join('') +
        '</ul></details>'
      : '')
  );
}
/* Wer hat mir was beigebracht? Etappen gehören dem Trainer der Geschichte, freie Übungen dem damals gewählten Trainer. */
function jcTeachHTML(ach) {
  const when = {},
    by = new Map();
  for (const [d, x] of Object.entries(JC.d.days))
    for (const id of Object.keys(x)) if (!when[id] || d < when[id]) when[id] = d;
  for (const x of jcList(JC.d.seen, ach)) {
    if (x.g !== 'skill' && x.id[0] !== 's') continue;
    const who = jcWho(x.by) ? x.by : '';
    if (!by.has(who)) by.set(who, { skills: [], steps: 0 });
    const o = by.get(who);
    if (x.id[0] === 's') o.steps++;
    if (x.g === 'skill') o.skills.push({ t: x.skill || x.t, d: when[x.id] });
  }
  const order = [...COACHES.map(c => c.id), ''].filter(id => by.has(id));
  if (!order.length) return '<p class="hint">' + esc(T('jc.noteach')) + '</p>';
  return (
    '<div class="jcTeach">' +
    order
      .map((id, i) => {
        const o = by.get(id),
          c = jcWho(id),
          skills = [
            ...new Map(o.skills.sort((a, b) => (b.d || '').localeCompare(a.d || '')).map(s => [s.t, s])).values(),
          ];
        return (
          '<details name="jcTeach"' +
          (i ? '' : ' open') +
          ' data-jcteach="' +
          esc(id) +
          '"><summary>' +
          (c ? jcFace(id) : '<span class="jcIcon">' + icon('user') + '</span>') +
          '<span><b>' +
          esc(c ? c.n : T('jc.noone')) +
          '</b><small>' +
          esc(
            [skills.length ? T('jc.nskill', { n: skills.length }) : '', o.steps ? T('jc.nstep', { n: o.steps }) : '']
              .filter(Boolean)
              .join(' · '),
          ) +
          '</small></span></summary>' +
          (skills.length
            ? '<ul>' +
              skills
                .map(
                  s =>
                    '<li><span>' +
                    esc(s.t) +
                    '</span><small>' +
                    esc(
                      s.d ? jcFmt(jcDate(s.d), { day: 'numeric', month: 'short', year: 'numeric' }) : T('jc.nodate'),
                    ) +
                    '</small></li>',
                )
                .join('') +
              '</ul>'
            : '<p class="hint">' + esc(T('jc.onlysteps')) + '</p>') +
          '</details>'
        );
      })
      .join('') +
    '</div>'
  );
}
function jcHTML() {
  if (!JC.ok)
    return (
      '<p class="hint" role="status">' +
      esc(T(JC.fail ? 'jc.fail' : 'find.busy')) +
      '</p>' +
      (JC.fail ? '<button type="button" class="btn" data-jcretry>' + esc(T('sp.retry')) + '</button>' : '')
    );
  try {
    jcScan();
  } catch (e) {
    stErr(e);
  }
  JC.goals = tvLearningGoals();
  const ach = hjAch();
  return HJ.dv === 'teach' ? jcTeachHTML(ach) : jcWeekHTML(ach);
}
function jcBind(el) {
  const again = sel => {
    hjRender();
    const b = document.querySelector(sel);
    (b && !b.disabled ? b : $('jcTitle'))?.focus({ preventScroll: true });
  };
  el.querySelectorAll('[data-jcview]').forEach(
    b =>
      (b.onclick = () => {
        HJ.dv = b.dataset.jcview;
        again('[data-jcview="' + HJ.dv + '"]');
      }),
  );
  el.querySelectorAll('[data-jcgo]').forEach(
    b =>
      (b.onclick = () => {
        JC.week = Math.max(0, JC.week + Number(b.dataset.jcgo));
        again('[data-jcgo="' + b.dataset.jcgo + '"]');
      }),
  );
  const now = el.querySelector('[data-jcnow]'),
    retry = el.querySelector('[data-jcretry]');
  if (now)
    now.onclick = () => {
      JC.week = 0;
      again('[data-jcgo="1"]');
    };
  if (retry)
    retry.onclick = async () => {
      retry.disabled = true;
      await jcInit();
      if (HJ.diary) hjRender();
    };
}
