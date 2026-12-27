/* ================= Rivalen kehren zurück =================
   Wen du besiegt hast, der übt weiter: 7 Tage nach deiner letzten Partie will er eine Revanche.
   Beim Auswählen fragt er selbst. Nach „Annehmen“ steht er 200 Elo stärker in der Bot-Liste (höchstens dreimal).
   Schlägst du ihn so, behält er die Stärke und fragt nach weiteren 7 Tagen erneut.
   Zustand: HJ.s.riv[id] = {lv: gewonnene Revanchen, next: Rückkehr, on: angenommene Stufe, no: Tag der Absage}.
   RV beschreibt die laufende Partie: Gegner, Bonus und ob sie als Revanche zählt. */
const RV_IDS = ['lotte', 'ben', 'mira', 'kai', 'vera', 'schatten'],
  RV_DAY = 864e5,
  RV_WAIT = 7,
  RV_MAX = 3,
  RV_STEP = 200;
const RV = { active: null, id: null, b: 0 };
const RV_SAY = {
  lotte: [
    'Ich habe geübt! Diesmal hängt bei mir nichts mehr.',
    'I’ve been practising! Nothing of mine is hanging this time.',
  ],
  ben: [
    'Neue Brücke, neue Gambits. Diesmal falle ich nicht selbst hinein.',
    'New bridge, new gambits. This time I won’t fall into them myself.',
  ],
  mira: [
    'Ich hatte Zeit. Viel Zeit. Meine Festung hat jetzt eine zweite Mauer.',
    'I had time. Lots of time. My fortress has a second wall now.',
  ],
  kai: ['Der Blitz schlägt zweimal ein. Bist du bereit?', 'Lightning strikes twice. Are you ready?'],
  vera: [
    'Ich bin den Weg noch einmal gegangen – langsamer, genauer.',
    'I walked the road once more – slower, more precisely.',
  ],
  schatten: ['Ich kenne deine Züge. Jetzt kenne ich ein paar mehr.', 'I know your moves. Now I know a few more.'],
};
function rvState() {
  const S = HJ.s || {};
  S.riv = S.riv || {};
  return S.riv;
}
function rvWins(id) {
  const o = ((HJ.s || {}).opp || {})[id];
  return o ? (typeof o.w == 'number' ? o.w : o.w ? 1 : 0) : 0;
}
function rvBonus(id) {
  return RV_STEP * (rvState()[id]?.on || 0);
}
// Angenommen und noch nicht gewonnen
function rvLive(id) {
  const r = rvState()[id];
  return !!r && r.lv < RV_MAX && (r.on || 0) > r.lv;
}
/* Offene Herausforderungen, die am längsten wartende zuerst */
function rvDue() {
  const R = rvState(),
    now = Date.now();
  for (const id of RV_IDS)
    if (!R[id] && rvWins(id) > 0 && !hjLocked(id)) {
      const last = HJ.s.opp[id].last;
      R[id] = { lv: 0, next: (last > 0 && last < now ? last : now) + RV_WAIT * RV_DAY };
    }
  return RV_IDS.filter(id => {
    const r = R[id];
    return r && r.lv < RV_MAX && now >= r.next && !rvLive(id) && !hjLocked(id);
  }).sort((a, b) => R[a].next - R[b].next);
}
function rvAsks(id) {
  return rvDue().includes(id) && rvState()[id].no !== hjToday();
}
/* Während einer Partie gilt der Bonus vom Start, sonst der angenommene. Eine Partie der Geschichte bleibt ohne Bonus. */
{
  const b0 = hjBoost;
  hjBoost = function (id) {
    const b = b0.apply(this, arguments);
    try {
      return b + (view === 'spiel' && mode === 'play' && !SPV.sel && RV.id === id ? RV.b : rvBonus(id));
    } catch (e) {
      stErr(e);
    }
    return b;
  };
}
{
  const s0 = setMode;
  setMode = function (m, fresh, practice) {
    const start = m === 'play' && view === 'spiel' && fresh,
      resume = start && SPV.res;
    if (start)
      try {
        const id = SP.c,
          R = resume ? SP.resume : null,
          story = HJ.s?.duel?.bot === id && !HJ.s.duel.rv;
        RV.id = id;
        RV.b = R
          ? Number.isFinite(R.rvb)
            ? R.rvb
            : R.rv
              ? RV_STEP * ((rvState()[id]?.lv || 0) + 1)
              : 0
          : story
            ? 0
            : rvBonus(id);
        RV.active = (R ? R.rv : !story && !practice && rvLive(id)) ? id : null;
      } catch (e) {
        stErr(e);
      }
    const r = s0.apply(this, arguments);
    if (start && !resume && RV.active && RV_SAY[RV.active])
      try {
        SP.say = stT(RV_SAY[RV.active]);
        draw();
      } catch (e) {
        stErr(e);
      }
    return r;
  };
}
{
  const ce = coEnd;
  coEnd = function () {
    const r = ce.apply(this, arguments);
    try {
      rvAfter();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
function rvAfter() {
  const id = RV.active;
  if (!id || view !== 'spiel' || !game || curChar().id !== id) return;
  const res = hjEloRes();
  if (!res) return;
  RV.active = null;
  if (res !== (side === 'w' ? '1-0' : '0-1')) return;
  const r = rvState()[id],
    n = curChar().n;
  r.lv++;
  r.next = Date.now() + RV_WAIT * RV_DAY;
  HJ.s.xp = (HJ.s.xp || 0) + 25;
  hjSave();
  try {
    hjToast(
      r.lv < RV_MAX
        ? stT([
            'Rivale geschlagen! {n} übt weiter und kommt in 7 Tagen zurück.',
            'Rival beaten! {n} keeps practising and returns in 7 days.',
          ]).replace('{n}', n)
        : stT(['{n} ist endgültig geschlagen – Respekt!', '{n} is beaten for good – respect!']).replace('{n}', n),
      25,
    );
  } catch (e) {
    stErr(e);
  }
  try {
    renderChars();
  } catch (e) {
    stErr(e);
  }
}
/* Die Figur fragt dort, wo du bist: bei der Gegnerwahl oder in der Zeile auf „Heute“. „Jetzt nicht“ gilt bis morgen. */
function rvHTML(id, main) {
  const c = spOpp(id),
    r = rvState()[id],
    now = c.elo - rvBonus(id),
    n = x => Number(x).toLocaleString(LANG || 'de');
  return `<section class="rvAsk" data-rv="${esc(id)}" aria-label="${esc(T('rv.back', { n: c.n }))}"><q class="rvSay">${esc(T('rv.say'))}</q><p>${esc(T('rv.elo', { a: n(now + RV_STEP * (r.lv + 1)), b: n(now) }))}</p>
 <div class="spbtns"><button type="button" class="btn${main ? ' pri' : ''}" data-rvyes>${esc(T('rv.yes'))}</button><button type="button" class="btn" data-rvno>${esc(T('rv.no'))}</button></div></section>`;
}
function rvBind(el, after) {
  const id = el.querySelector('[data-rv]').dataset.rv,
    answer = yes => {
      const r = rvState()[id];
      if (yes) {
        r.on = r.lv + 1;
        delete r.no;
      } else r.no = hjToday();
      hjSave();
      after(yes);
    };
  el.querySelector('[data-rvyes]').onclick = () => answer(true);
  el.querySelector('[data-rvno]').onclick = () => answer(false);
}
// Angenommen: Einrichtung öffnen, der Fokus liegt auf dem Start.
function rvReady(id) {
  if (view !== 'spiel') goTab('spielen');
  SPV.ask = null;
  if (SPV.d?.c === id) spRender();
  else spSetup(id);
  setTimeout(() => $('spsetup').querySelector('[data-sp=go]')?.focus(), 0);
  const c = spOpp(id);
  spSay(T('rv.done', { n: c.n, e: Number(c.elo).toLocaleString(LANG || 'de') }));
}
function rvChallenge(id) {
  if (!spOpp(id)) return;
  if (view !== 'spiel') goTab('spielen');
  SPV.ask = rvDue().includes(id) ? id : null;
  spSetup(id);
}
// Zurück zur gewohnten Stärke. Gewonnene Revanchen bleiben gezählt.
function rvNormal(id) {
  const r = rvState()[id];
  if (!r) return;
  r.on = 0;
  r.no = hjToday();
  hjSave();
  spRender();
  $('spsetup').querySelector('[data-rvgo],[data-sp=go]')?.focus();
}
/* Rivalen erscheinen unter „Spielen → Bots“ in der rechten Spalte (spSide, 48-spielauswahl.js) */
{
  const r0 = renderChars;
  renderChars = function () {
    const r = r0.apply(this, arguments);
    try {
      rvCard();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
function rvCard() {
  spSide();
}
