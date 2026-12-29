/* ================= Tagesrätsel, „Löse meine Stellung“, Saison-Kapitel ================= */
const SO = { daily: null, inbox: null, tasks: null, teachers: null };
async function soLoad() {
  if (!window.__SERVER || typeof api != 'function') return;
  await Promise.all([
    api('/api/daily')
      .then(j => (SO.daily = j))
      .catch(() => {}),
    api('/api/inbox')
      .then(j => (SO.inbox = j))
      .catch(() => {}),
    dzLoad().catch(() => {}),
  ]);
  if (view === 'heute') tdListPaint();
}
function soFmt(ms) {
  const s = Math.round(ms / 1000);
  return s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min';
}
/* Rätsel im Taktik-Bildschirm starten */
function soPlay(p) {
  TC.own = null;
  TC.inject = p;
  ls.set('ot-lsub', 'taktik');
  if (view == 'taktik') tacNext();
  else guard(() => setView('taktik'));
}
function soReview() {
  const D = SO.daily;
  if (!D || !D.p) return;
  soPlay(
    Object.assign({}, D.p, {
      review: 1,
      themes_de: [HJ_DE() ? 'Tagesrätsel – nochmal ansehen' : 'Daily puzzle – review', ...(D.p.themes_de || [])],
    }),
  );
}
function soDaily() {
  const D = SO.daily;
  if (!D || !D.p) return;
  soPlay(
    Object.assign({}, D.p, {
      daily: D.date,
      themes_de: [HJ_DE() ? 'Tagesrätsel' : 'Daily puzzle', ...(D.p.themes_de || [])],
    }),
  );
}
/* Nach dem Lösen: Ergebnis melden */
async function soDone(ok) {
  const p = TC.p;
  if (!p || p.sent || p.review) return;
  p.sent = 1;
  if (p.task && ok) dzTat(t => t.id === p.task);
  if (p.daily) {
    const ms = TC.t0 ? Date.now() - TC.t0 : 0;
    try {
      // Der Tag geht mit: Kommt das Ergebnis erst morgen an, zählt es nicht für das nächste Rätsel.
      const r = (await nrPost('/api/daily', { ok, ms, help: !!(TC.help || TC.hinted), date: p.daily })) || {};
      if (!r.already)
        hjToast(
          ok
            ? (HJ_DE() ? `Tagesrätsel gelöst in ${soFmt(ms)}!` : `Daily puzzle solved in ${soFmt(ms)}!`) +
                (r.streak > 1 ? ' 🔥 ' + r.streak : '')
            : HJ_DE()
              ? 'Tagesrätsel nicht gelöst – morgen gibt’s ein neues.'
              : 'Daily puzzle missed – a new one tomorrow.',
          ok ? 15 : 0,
        );
      if (ok) {
        HJ.s.xp += 15;
        try {
          if (!r.already) hjAcc('daily');
        } catch (x) {}
      }
      hjSave();
    } catch (e) {
      stErr(e);
    }
    soLoad();
  }
  if (p.share) {
    try {
      await nrPost('/api/inbox/' + p.share + '/result', { ok });
    } catch (e) {
      stErr(e);
    }
    soLoad();
  }
}
/* Rangliste und Rätsel von Freunden stehen auf „Heute“ in der aufgeklappten Zeile (40b-heute-liste.js). */
function soBoardHTML(L) {
  return `<ol class="hjrank">${L.map((r, i) => `<li class="${r.me ? 'me' : ''}"><div class="hjrl"><span class="hjrk">${i + 1}</span><span class="hjrn"><b>${esc(r.name)}</b>${r.streak ? `<small>${icon('flame')} ${r.streak}</small>` : ''}</span><span class="hjrx">${r.ok ? soFmt(r.ms) : icon('x')}${r.help ? `<small>${esc(T('today.help'))}</small>` : ''}</span></div></li>`).join('')}</ol><p class="hint">${esc(stT(['Gewertet wird der erste Versuch des Tages. Schneller ist besser, ohne Hilfe vor mit Hilfe.', 'Only the first attempt counts. Faster is better; without help ranks above with help.']))}</p>`;
}
function soInboxHTML() {
  const I = SO.inbox || {},
    d = ts => new Date(ts * 1000).toLocaleDateString(LANG || 'de'),
    head = t => `<h4>${esc(t)}</h4>`;
  const mine = (I.in || [])
    .map(
      x =>
        `<div class="opg">${icon(x.res == null ? 'puzzle' : x.res ? 'check' : 'x')}<span>${esc(x.fromName)}${x.note ? ` – „${esc(x.note)}“` : ''}</span><small>${esc(d(x.ts))}</small>${x.res == null ? `<button type="button" class="btn" data-sop="${esc(x.id)}">${esc(stT(['Lösen', 'Solve']))}</button>` : ''}</div>`,
    )
    .join('');
  const sent = (I.sent || [])
    .map(x => {
      const r = x.res || {};
      return `<div class="opg">${icon('mail')}<span>${(x.toNames || []).map(n => esc(n) + (r[n] === true ? ' ✓' : r[n] === false ? ' ✗' : ' …')).join(', ')}</span><small>${esc(d(x.ts))}</small></div>`;
    })
    .join('');
  return (
    head(stT(['Für dich', 'For you'])) +
    (mine || `<p class="hint">${esc(stT(['Noch keine Rätsel für dich.', 'No puzzles for you yet.']))}</p>`) +
    (sent ? head(stT(['Von dir verschickt', 'Sent by you'])) + sent : '') +
    `<p class="hint">${esc(T('today.sendhint'))}</p>`
  );
}
const soLoesen = x =>
  tdRun(() =>
    soPlay({
      id: null,
      fen: x.fen,
      moves: x.moves,
      rating: '',
      themes_de: [(HJ_DE() ? 'Von ' : 'From ') + x.fromName],
      share: x.id,
    }),
  );
// Aus der Benachrichtigung: Ein einzelnes Rätsel öffnet sich gleich, bei mehreren sucht man es sich aus.
async function soPost() {
  goTab('heute');
  await soLoad();
  const offen = (SO.inbox?.in || []).filter(x => x.res == null);
  if (offen.length === 1) soLoesen(offen[0]);
  else tdShow('inbox');
}
function soInboxBind(el) {
  el.querySelectorAll('[data-sop]').forEach(
    b =>
      (b.onclick = () => {
        const x = (SO.inbox?.in || []).find(y => String(y.id) === b.dataset.sop);
        if (x) soLoesen(x);
      }),
  );
}
/* ---------- Saison-Kapitel: Winter ---------- */
const HJ_SEASON = () => [11, 0, 1].includes(new Date().getMonth());
const HJ_WLBL = () => {
  const d = new Date(),
    y = d.getMonth() == 11 ? d.getFullYear() : d.getFullYear() - 1;
  return 'Winter ' + y + '/' + String((y + 1) % 100).padStart(2, '0');
};
CHARS.push({
  id: 'frost',
  e: '❄️',
  n: 'Frostine',
  elo: 1100,
  d: 'Die Eisläuferin vom gefrorenen See. Spielt kühl, geduldig und verzeiht keinen Fehler.',
  ow: ['Damengambit', 'London-System'],
  ob: ['Caro-Kann', 'Slawisch'],
  bl: 0.08,
  ms: 600,
  hid: true,
});
HJ_PORT.push('frost');
{
  const st = document.createElement('style');
  st.textContent =
    'html:not(.av-frost) [data-av="frost"]{background-image:none!important;color:inherit!important;font-size:revert!important}';
  document.head.appendChild(st);
}
WM_T.winter = {
  ico: '❄️',
  col: [ART.sky88, ART.sky40],
  de: ['Eisläufer', 'Frostine auf dem gefrorenen See besiegt.', ''],
  en: ['Ice Skater', 'Beat Frostine on the frozen lake.', ''],
};
const HSIDE = GESCHICHTEN.saison.map(c => ({ ...hjKapitel(c), side: true, act: 'Saison', act_en: 'Season' }));
HSIDE.forEach(c =>
  c.steps.forEach(s => {
    s.ch = c.id;
    HSTEPS.push(s);
  }),
);
function hjSideActive(c) {
  const L = c ? [c] : hjSideOpen();
  for (const x of L) {
    if (x.nar ? !narOpen(x) : !HJ_SEASON()) continue;
    for (const s of x.steps) if (!HJ.s.done[s.k]) return s;
  }
  return null;
}
function hjSideAll() {
  return hjSideOpen()
    .map(c => hjSideActive(c))
    .filter(Boolean);
}
