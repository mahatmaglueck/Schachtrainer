/* ---------- Gustavs Narrenkalender: kuriose Tage als Mini-Kapitel ----------
   Alle Blätter liegen fertig im Code. Jedes geht an seinem Tag auf und bleibt NAR_DAYS (7) Tage offen – oder so viele,
   wie das Blatt in `days` angibt; danach wieder im nächsten Jahr. Story-Absätze dürfen ein Text oder eine Liste sein.
   Große Blätter (big) haben eine eigene Gastfigur. Duelle können eine Bedingung haben (cond), die beim Partieende geprüft wird. */
CHARS.push(
  {
    id: 'paul',
    e: '🧶',
    n: 'Pullunder-Paul',
    elo: 900,
    d: 'Holzfäller aus den Bergen im dicksten Pullover der Welt. Spielt gemütlich und solide.',
    ow: ['London-System', 'Italienisch'],
    ob: ['Caro-Kann', 'Slawisch'],
    bl: 0.12,
    ms: 500,
    hid: true,
  },
  {
    id: 'kasi',
    e: '🤹',
    n: 'Gaukler Kasimir',
    elo: 1000,
    d: 'Jongliert mit Läufern und spielt nur Eröffnungen, die in keinem Buch stehen.',
    ow: ['Grob (1.g4)', 'Polnisch (1.b4)', 'Van-Geet (1.Sc3)'],
    ob: ['Owen-Verteidigung', 'Nimzowitsch-Verteidigung', 'Albin-Gegengambit'],
    bl: 0.1,
    ms: 500,
    hid: true,
  },
  {
    id: 'kapt',
    e: '🏴‍☠️',
    n: 'Käpt’n Krummbein',
    elo: 1150,
    d: 'Pirat mit Holzbein. Entert jedes Brett mit Gambits.',
    ow: ['Königsgambit', 'Wiener Partie'],
    ob: ['Albin-Gegengambit', 'Benko-Gambit'],
    bl: 0.09,
    ms: 600,
    hid: true,
  },
);
HJ_PORT.push('paul', 'kasi', 'kapt');
{
  const st = document.createElement('style');
  st.textContent = ['paul', 'kasi', 'kapt']
    .map(
      id =>
        `html:not(.av-${id}) [data-av="${id}"]{background-image:none!important;color:inherit!important;font-size:revert!important}`,
    )
    .join('');
  document.head.appendChild(st);
}
const NAR_DAYS = 7;
// Beginn: [Monat, Tag] oder [Monat, Wochentag (0 = Sonntag), der wievielte]
const narTag = (y, [m, d, n]) => {
  const t = new Date(y, m - 1, n ? 1 : d);
  if (n) t.setDate(1 + ((d - t.getDay() + 7) % 7) + (n - 1) * 7);
  return t;
};
const HNAR = GESCHICHTEN.narrenkalender.map(c => ({ ...hjKapitel(c), d: y => narTag(y, c.d) }));
HNAR.push(...hjPacks());
HNAR.forEach(c => {
  c.side = true;
  c.nar = true;
  c.act = 'Narrenkalender';
  c.act_en = 'Fool’s calendar';
  if (!c.boss) {
    const d = c.steps.find(s => s.task.type == 'duel');
    c.boss = d && d.task.bot;
  }
  HSIDE.push(c);
  c.steps.forEach(s => {
    s.ch = c.id;
    HSTEPS.push(s);
  });
});
function narDays(c) {
  return c && c.days > 0 ? c.days : NAR_DAYS;
}
/* Kalendertage statt Millisekunden: bleibt über Sommerzeit und Jahreswechsel richtig */
function narAdd(d, n) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() + n);
  return x;
}
function narStart(c, now) {
  now = now || new Date();
  const y = now.getFullYear();
  for (const yy of [y, y - 1]) {
    const s = c.d(yy);
    s.setHours(0, 0, 0, 0);
    if (now >= s && now < narAdd(s, narDays(c))) return s;
  }
  return null;
}
/* Vorschau „Bald verfügbar“: doppelte Laufzeit vor dem Start (S − 2·D bis S − 1) */
function narSoon(c, now) {
  now = now || new Date();
  const y = now.getFullYear();
  for (const yy of [y, y + 1]) {
    const s = c.d(yy);
    s.setHours(0, 0, 0, 0);
    if (now < s && now >= narAdd(s, -2 * narDays(c))) return s;
  }
  return null;
}
/* Verbleibende offene Tage einschließlich heute (1 = nur heute) */
function narLeft(c, now) {
  now = now || new Date();
  const s = narStart(c, now);
  if (!s) return narDays(c);
  const end = narAdd(s, narDays(c));
  let n = 0;
  for (let d = narAdd(now, 0); d < end; d = narAdd(d, 1)) n++;
  return n;
}
function narTest() {
  return ls.get('ot-nartest', '');
}
function narOpen(c) {
  return narOpenAt(c);
}
/* narOpen wird auch als filter-Callback benutzt (zweites Argument = Index), deshalb Datum nur hier */
function narOpenAt(c, now) {
  return narTest() == c.id || !!narStart(c, now);
}
function narNext(c) {
  const now = new Date(),
    y = now.getFullYear();
  let s = c.d(y);
  s.setHours(0, 0, 0, 0);
  if (s < now && !narStart(c)) s = c.d(y + 1);
  return narStart(c) || s;
}
function narFmt(d) {
  try {
    return d.toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'long' });
  } catch (e) {
    return d.getDate() + '.' + (d.getMonth() + 1) + '.';
  }
}
function narHave(c) {
  return !!(HJ.s.nar || {})[c.id];
}
function hjSideOpen() {
  return HSIDE.filter(c => (c.nar ? narOpen(c) : HJ_SEASON()));
}
function hjSideLbl(c) {
  if (!c.nar) return HJ_WLBL();
  const s = narStart(c) || narNext(c);
  return narFmt(s);
}
function narCondOk(c) {
  try {
    const h = game.history({ verbose: true }),
      my = h.filter(m => m.color == side);
    if (c.caps && my.filter(m => m.captured).length < c.caps) return false;
    if (c.ncaps && my.filter(m => m.captured && m.piece == 'n').length < c.ncaps) return false;
    if (c.castle) {
      const i = my.findIndex(m => m.flags.includes('k') || m.flags.includes('q'));
      if (i < 0 || i >= c.castle) return false;
    }
    if (c.kingRest) {
      const i = my.findIndex(m => m.piece == 'k' && !m.flags.includes('k') && !m.flags.includes('q'));
      if (i >= 0 && i < c.kingRest) return false;
    }
    // out: bis zu diesem eigenen Zug sind beide Springer und beide Läufer unterwegs
    if (c.out) {
      const home = side == 'w' ? ['b1', 'g1', 'c1', 'f1'] : ['b8', 'g8', 'c8', 'f8'];
      if (
        home.some(q => {
          const i = my.findIndex(m => m.from == q && 'nb'.includes(m.piece));
          return i < 0 || i >= c.out;
        })
      )
        return false;
    }
    if (c.promo && my.filter(m => m.promotion).length < c.promo) return false;
    if (c.minMoves && my.length < c.minMoves) return false;
    if (c.maxMoves && my.length > c.maxMoves) return false;
    return true;
  } catch (e) {
    stErr(e);
    return true;
  }
}
/* Sticker-Album */
function narAlbum(done) {
  const tiles = HNAR.map(c => {
    const op = narOpen(c),
      hv = narHave(c),
      d = narStart(c) || narNext(c);
    return `<button class="nart${hv ? ' have' : ''}${op ? ' open' : ''}" data-narch="${c.id}"${op || hv ? '' : ' disabled'}><span class="narico" data-ui="background" style="--ui-background:linear-gradient(160deg,${c.g[0]},${c.g[1]})">${c.ico}${c.big ? '<i>★</i>' : ''}</span><b>${esc(HL(c, 't'))}</b><small>${esc(narFmt(d))}</small><small class="narst">${hv ? '✓ ' + esc(stT(['gesammelt', 'collected'])) : op ? esc(stT(['jetzt offen', 'open now'])) : '🔒'}</small></button>`;
  }).join('');
  const w = hjPage(
    'narw',
    icon('cal') + ' ' + esc(stT(['Gustavs Narrenkalender', 'Gustav’s fool’s calendar'])),
    `<p class="hint">${esc(stT(['An kuriosen Tagen reißt Gustav ein Blatt ab. Jedes Blatt ist nur ein paar Tage offen – sammle alle Sticker!', 'On curious days Gustav tears off a sheet. Each sheet is only open for a few days – collect all the stickers!']))}</p><div class="nargrid">${tiles}</div>${window.__NC?.manage ? `<p class="hint"><a href="${esc(window.__NC.manage)}#stp-packs" target="_top">${esc(T('story.more'))}</a></p>` : ''}`,
    typeof done === 'function' ? done : null,
  );
  w.querySelectorAll('[data-narch]').forEach(
    b =>
      (b.onclick = () => {
        if (b.disabled) return;
        w.__close();
        HJ.open = b.dataset.narch;
        HJ.read = null;
        if (view != 'held') goTab('held');
        setTimeout(() => {
          hjRender();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 60);
      }),
  );
}
{
  const st = document.createElement('style');
  st.textContent = `.narpad{display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--art-white)!important;color:var(--art-grey17);border:2px solid var(--art-red44);border-top-width:10px}.narday{font-size:var(--fs-xl);font-weight:var(--fw-x);line-height:1}.narmon{font-size:var(--fs-xs);text-transform:uppercase;color:var(--art-red44)}.narnow .narpad{animation:stgpulse 1.6s ease-in-out infinite}.tvmt .narpad.tvmav{border-radius:var(--r-s);border-width:2px;border-top-width:8px;width:40px;height:44px;flex:0 0 40px}.tvmt .narpad .narday{font-size:var(--fs-l)}.tvmt .narpad .narmon{font-size:var(--fs-xs)}.narev.narnow{box-shadow:0 0 0 2px var(--art-amber54) inset}
.nargrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2)}.nart{display:flex;flex-direction:column;align-items:center;gap:calc(var(--sp-1) * 0.75);padding:var(--sp-2) var(--sp-1);border-radius:var(--r-m);border:1px solid var(--line);background:var(--card);text-align:center;cursor:pointer;color:inherit}.nart b{font-size:var(--fs-xs);line-height:1.2}.nart small{font-size:var(--fs-xs);color:var(--mute)}.nart[disabled]{cursor:default}.nart:not(.have) .narico{filter:grayscale(1);opacity:.45}.nart.open .narico{filter:none;opacity:1;animation:stgpulse 1.6s ease-in-out infinite}.nart.have{border-color:var(--art-amber54)}.narico{position:relative;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:var(--fs-2xl)}.narico i{position:absolute;right:-2px;top:-4px;font-style:normal;font-size:var(--fs-s);color:var(--art-amber54)}.nart .narst{font-weight:var(--fw-b)}`;
  document.head.appendChild(st);
}
