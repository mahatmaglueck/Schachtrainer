/* Reise: Karte mit dem nächsten Schritt, darunter Hauptgeschichte, Saison und Minispiele (43b-nebenabenteuer.js).
   Das Tagebuch öffnet die letzte Karte der Hauptgeschichte. Es ist eine reine Rückschau, kein weiterer Weg zum Erwerb von XP. */
function hjOverview(el) {
  if (HJ.diary) {
    el.innerHTML =
      `<button type="button" class="btn pgBack hjback" id="hjback">${icon('chevron', 'tdLeft')} <span>${esc(T('tab.hero'))}</span></button>` +
      hjDiary();
    $('hjback').onclick = () => {
      HJ.diary = false;
      JR.at[jrKey()] ||= { td: 'diary', y: 0 };
      hjRender();
    };
    hjImgs(el);
    hjBind(el);
    hjDiaryBind(el);
    return;
  }
  const a = hjActive(),
    index = a ? HCH.findIndex(c => c.id === a.ch) : HCH.length - 1,
    sk = HCH.find(hjCanSkip);
  const title = esc(HJ.s.title || HJT('appr')) + (HJ.s.ngp ? ' · ' + esc(HJT('ngptag', { n: HJ.s.ngp + 1 })) : '');
  el.innerHTML = `<div class="trHead"><h2 tabindex="-1">${esc(T('tab.hero'))}</h2><p>${title} · ${esc(HL(HCH[index], 'act'))}</p></div>
 ${a ? '' : `<section class="jrFinal"><p>${esc(HJT('fin'))}</p><div id="hjngp"><button class="btn" id="hjngpb">${esc(HJT('ngp', { n: (HJ.s.ngp || 0) + 2 }))}</button></div></section>`}
 <section id="hjAtlas" class="hjAtlas"></section>
 ${sk ? `<p class="hint">${esc(HJT('canskip', { t: HL(sk, 't') }))} <button class="btn" data-hjskip="${sk.id}">${esc(HJT('skip'))}</button></p>` : ''}`;
  // Zuerst die Karte: Käme sie später, schöbe sie die Reihen unter dem Finger weg.
  JourneyAtlas.mount();
  jrShelves(el, [
    ['jrChapters', T('jr.main'), jrChapters(), T('today.of', { n: HCH.filter(hjChDone).length, m: HCH.length })],
    ['jrSpecial', T('jr.season'), jrSeason()],
    ['jrSide', T('jr.mini'), jrMinis()],
  ]);
  hjImgs(el);
  hjBind(el);
  const skip = el.querySelector('[data-hjskip]');
  if (skip) skip.onclick = () => hjSkip(HCH.find(c => c.id === skip.dataset.hjskip));
  if ($('hjngpb')) $('hjngpb').onclick = hjNgp;
}

/* 1.70.0: Nach dem Kapitelabschluss knapp, was geübt und was selbst gelöst wurde.
   Ein freigeschaltetes oder übersprungenes Kapitel belegt nichts; ältere Spielstände ohne Einzelnachweis werden so benannt. */
function hjStepSkill(s) {
  const t = s.task;
  if (t.type === 'count' && t.eg) {
    const e = ENDG.find(x => x.id === t.eg);
    return e ? trRaw(e.t) : null;
  }
  if (t.type === 'count' && t.th?.length) return t.th.map(k => tvTheme(k)).join(' · ');
  if (t.type === 'count' && t.m === 'own') return T('own.title');
  if (t.type === 'count' && t.m === 'line') {
    const r = t.rep != null && REP[t.rep];
    return r ? trRaw(r.line.name) : T('journey.skill.line');
  }
  if (t.type === 'duel' && !HJ.s.way?.[s.k] && (t.need === 'win' || (t.need === 'face' && HJ.s.res?.[s.k] === 'win'))) {
    const c = CHARS.find(x => x.id === t.bot);
    return c ? T('journey.skill.duel', { n: c.n }) : null;
  }
  return null;
}
// true: ohne Hilfe, false: mit Hilfe, null: kein Einzelnachweis (älterer Spielstand)
function hjStepSolo(s) {
  const p = HJ.s.proofs?.[s.k];
  if (hjEvidence(s) && Array.isArray(p) && p.length && p.every(h => typeof h.help === 'boolean'))
    return !p.some(h => h.help);
  const h = HJ.s.stepHelp?.[s.k];
  return typeof h === 'boolean' ? !h : null;
}
function hjChapterSkills(c, profile = false) {
  if (!hjChDone(c)) return '';
  const solo = [],
    help = [];
  let legacy = false;
  function add(result, text) {
    if (result == null) legacy = true;
    else (result ? solo : help).push(text);
  }
  for (const s of c.steps) {
    if (HJ.s.skip?.[s.k] || !HJ.s.done[s.k]) continue;
    const name = hjStepSkill(s);
    if (!name) continue;
    const t = s.task;
    if (t.th?.length) {
      // Ein Tipp zur Verteidigung ändert den Nachweis für eine andere Aufgabe nicht.
      for (const theme of new Set(t.th)) {
        const hits = (HJ.s.proofs?.[s.k] || []).filter(h => h.theme === theme);
        const result = hits.length && hits.every(h => typeof h.help === 'boolean') ? !hits.some(h => h.help) : null;
        add(
          result,
          ['defensiveMove', 'hangingPiece', 'fork', 'pin'].includes(theme)
            ? T('recap.' + theme)
            : T('recap.task', { name: tvTheme(theme) }),
        );
      }
    } else if (t.type === 'duel') {
      add(hjStepSolo(s), T('recap.win', { name: CHARS.find(x => x.id === t.bot).n }));
    } else add(hjStepSolo(s), T(t.m === 'line' ? 'recap.line' : 'recap.task', { name }));
  }
  const line = (k, l) =>
    l.length
      ? `<small data-skill="${k}"><b>${esc(T('journey.' + k))}</b> <span class="jrProofText">${esc(l.join(' '))}</span></small>`
      : '';
  if (profile) return legacy ? HL(c, 't') : '';
  const memory =
    legacy && !solo.length && !help.length ? c.steps.find(s => !HJ.s.skip[s.k] && HJ.s.done[s.k] && s.task.bot) : null;
  const out =
    line('solo', solo) +
    line('practised', help) +
    (memory ? `<small data-memory-name>${esc(T('meet.chapter', { n: epName(memory.task.bot) }))}</small>` : '');
  return out ? `<span class="jrSkills">${out}</span>` : '';
}

// Eine Zeile je gelesener Szene bleibt beim Start einer neuen Reise erhalten.
function hjEntries() {
  const entries = { ...HJ.s.journal };
  for (const s of HSTEPS) {
    if (!HJ.s.done[s.k] || HJ.s.skip[s.k]) continue;
    const result = HJ.s.res[s.k];
    const won =
      s.task.type === 'duel' &&
      !HJ.s.way?.[s.k] &&
      (s.task.need === 'win' || result === 'win' || (s.task.need === 'play' && HJ.s.stars[s.k] > 0));
    entries[s.k] = { won: !!(entries[s.k]?.won || won), result };
  }
  return entries;
}
function hjKnownOpenings() {
  const lm = lmGet();
  return REP.filter(r =>
    ST_LEARNING.sections(r.line, r.side).every(
      n => ST_LEARNING.state(lm[r.line.name], r.line, r.side, n).days?.length >= 2,
    ),
  );
}
function hjKnowledge() {
  const end = egRes();
  const skills = [
    ...Object.entries(lpLoad().skills)
      .filter(([id, x]) => LP_SKILLS[id - 1] && lpReady(x) && !lpRefresh(x))
      .map(([id]) => ['check', T(LP_SKILLS[id - 1].label)]),
    ...hjKnownOpenings().map(r => ['book', trRaw(r.line.name)]),
    ...ENDG.filter(e => end[e.id]?.help === false).map(e => ['rook', trRaw(e.t)]),
    ...HJ_MOT.filter(([id]) => hjThN(id) > 0).map(([id]) => ['puzzle', tvTheme(id)]),
  ];
  if (!skills.length) return '';
  return `<h3 class="gl-h">${esc(T('journey.learned'))}</h3><div class="jrKnowledge">${skills.map(([i, t]) => `<span>${icon(i)} ${esc(t)}</span>`).join('')}</div>`;
}
function hjGameMemory() {
  const entries = Object.values(HJ.s.chain?.items || {})
    .map(i => ({ i, e: chainEvidence(i) }))
    .filter(x => x.e.done)
    .sort((a, b) => b.e.last.at - a.e.last.at);
  if (!entries.length) return '';
  const { i, e } = entries[0],
    mentor = COACHES.find(c => c.id === i.orig?.mentor);
  const line = T('journey.fromGame', { d: chainDate(i.at), topic: chainTopic(i), end: chainDate(e.last.at) });
  return `<section class="jrPage"><h3>${esc(mentor?.n || T('journey.learned'))}</h3><p>${esc(line)}</p></section>`;
}
function hjDiary() {
  const entries = hjEntries(),
    seen = HSTEPS.filter(s => entries[s.k]);
  const people = new Set(['gustav']),
    wins = new Set();
  for (const s of seen) {
    people.add(s.m);
    if (s.task.bot) people.add(s.task.bot);
    if (entries[s.k].won) wins.add(s.task.bot);
  }
  for (const c of CHARS)
    if (HJ.s.opp?.[c.id]?.firstWin && FX_ID.includes(c.id)) {
      people.add(c.id);
      wins.add(c.id);
    }
  const active = hjActive();
  if (active) people.add(active.m);
  const stamp = id => {
    const p = COACHES.find(c => c.id === id) || CHARS.find(c => c.id === id);
    const name = esc(p?.n || id),
      win = HJ.s.opp?.[id]?.firstWin;
    return `<span class="jrPerson"><span class="hjav"${hjAv(id)}>${HJ_PORT.includes(id) ? '' : esc(p?.e || '♟')}</span>${name}${wins.has(id) ? `<span class="jrWon">${icon('trophy')} ${esc(win ? T('meet.first', { d: chainDate(win / 1000) }) : T('journey.won'))}</span>` : ''}</span>`;
  };
  const crests = tvLearningGoals().filter(g => g.best);
  tvRecordCrests(crests);
  const badges = HJ.s.badges || [];
  const chapters = [...HCH, ...HSIDE]
    .map(c => {
      const parts = c.steps.filter(s => entries[s.k]);
      if (!parts.length) return '';
      return `<section class="jrPage"><h3>${esc(HL(c, 't'))}</h3>${parts.map(s => `<button data-memory="${s.k}"><img loading="lazy" alt="" src="${esc(hjPic(s.k))}"><span>${esc(HL(s, 't'))}</span>${icon('book')}</button>`).join('')}</section>`;
    })
    .join('');
  const dv = ['week', 'teach', 'album'].includes(HJ.dv) ? HJ.dv : 'week';
  return `<article class="jrBook">
 <div class="jrFront"><h2>${esc(T('journey.diary'))}</h2><button class="btn sm" id="hjprolb">${icon('book')} ${esc(hjProT('Prolog nochmal ansehen', 'Watch the prologue again'))}</button></div>
 <div class="rnActions jcViews" role="group" aria-label="${esc(T('journey.diary'))}">${[
   ['week', 'jc.week'],
   ['teach', 'jc.teach'],
   ['album', 'jc.album'],
 ]
   .map(
     ([k, t]) =>
       `<button type="button" class="chip${k === dv ? ' on' : ''}" data-jcview="${k}" aria-pressed="${k === dv}">${esc(T(t))}</button>`,
   )
   .join('')}</div>
 ${
   dv !== 'album'
     ? jcHTML()
     : `<h3 class="gl-h">${esc(T('journey.people'))}</h3>
 <div class="jrPeople">${[...people].filter(Boolean).map(stamp).join('')}<button class="btn sm" id="hjfigb">${esc(HJT('figs'))}</button></div>
 ${hjGameMemory()}${hjKnowledge()}
 ${
   crests.length || badges.length
     ? `<h3 class="gl-h">${esc(stT(['Wappen', 'Crests']))}</h3><div class="jrSeals">
 ${crests.map(g => `<button data-crest="${g.cat}">${tvLearningCrest(g)}<span>${esc(T('tv.net.' + g.cat))} · ${esc(tvMetal(g.best))}<b>${esc(g.title)}</b></span></button>`).join('')}
 ${badges
   .map(b => {
     const t = WM_T[b.type] || WM_T.play;
     return `<button data-badge>${hjCrest({ ico: t.ico, col: t.col, ok: true }, true)}<span>${esc(b.lbl || b.wk)}<b>${esc(trRaw(wmL(b.type, 0)))}</b></span></button>`;
   })
   .join('')}</div>`
     : ''
 }
 <h3 class="gl-h">${esc(T('journey.chapters'))}</h3>
 ${chapters ? `<div class="jrPages">${chapters}</div>` : `<p class="hint">${esc(T('journey.empty'))}</p>`}`
 }</article>`;
}
function hjDiaryBind(el) {
  $('hjprolb').onclick = () => hjProlog(0);
  jcBind(el);
  if ($('hjfigb'))
    $('hjfigb').onclick = () =>
      hjImgs(
        hjPage(
          'figw',
          esc(HJT('figs')),
          `<div class="hjscn"><img alt="" data-src="${HJ_IMG}figuren.jpg"></div>`,
          null,
          T('journey.diary'),
        ),
      );
  el.querySelectorAll('[data-crest]').forEach(b => (b.onclick = () => tvCrestCollection(b.dataset.crest)));
  el.querySelectorAll('[data-badge]').forEach(b => (b.onclick = hjAchOpen));
  el.querySelectorAll('[data-memory]').forEach(
    b =>
      (b.onclick = () => {
        const s = hjStep(b.dataset.memory),
          entry = hjEntries()[s.k];
        if (!entry) return;
        const outcome = vlOutcome(s, entry.result);
        const pages = [...HL(s, 'story').map((p, i) => [p, i + 1]), [HL(s, outcome), VL_END[outcome]]].filter(
          ([p]) => p,
        );
        const w = hjPage(
          'jrScene',
          esc(HL(s, 't')),
          `<div class="mitB"><div class="hjscn"><img alt="" data-src="${hjPic(s.k)}"></div></div>` +
            vlButton(s.k) +
            pages.map(([p, id]) => `<p class="hjp" data-vl="${s.k}-${id}">${hjNm(esc(p))}</p>`).join(''),
          null,
          T('journey.diary'),
        );
        hjImgs(w);
        vlBind(w);
        mlStart('buch-' + s.k, w);
      }),
  );
}
function hjSettings() {
  if (window.__NC) return;
  const visible = window.__SERVER
    ? `<label class="hjpub"><input type="checkbox" id="hjpub"${HJ.s.pub !== false ? ' checked' : ''}> ${esc(HJT('pub'))}</label>
 <label class="hjpub"><input type="checkbox" id="hjprof"${HJ.s.prof ? ' checked' : ''}> ${esc(stT(['Meine Charakterseite für andere zeigen', 'Show my character page to others']))}</label>`
    : '';
  hjPage(
    'jrPrefs',
    esc(stT(['Einstellungen', 'Settings'])),
    `<label class="hjpub"><input type="checkbox" id="jrMotion"${ls.get('ot-journey-motion', '1') === '1' ? ' checked' : ''}> ${esc(T('journey.motion'))}</label>${visible}`,
  );
  $('jrMotion').onchange = e => {
    ls.set('ot-journey-motion', e.target.checked ? '1' : '0');
    if ($('hjAtlas')) $('hjAtlas').classList.toggle('still', !hjMapMotion());
  };
  for (const key of ['pub', 'prof']) {
    const b = $('hj' + key);
    if (b)
      b.onchange = () => {
        HJ.s[key] = b.checked;
        hjSave();
        const board = $('hjboard');
        if (board && !board.hidden) {
          board.hidden = true;
          $('tvc-cloud').setAttribute('aria-expanded', 'false');
        }
      };
  }
}
if (window.__NC)
  window.addEventListener('storage', e => {
    if (e.key === 'ot-journey-motion' && $('hjAtlas')) $('hjAtlas').classList.toggle('still', !hjMapMotion());
  });
function hjMapMotion() {
  return ls.get('ot-journey-motion', '1') === '1' && fxLevel() !== 'aus';
}
