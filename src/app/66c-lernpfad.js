/* ================= Lernpfad: von der Eröffnung bis ins Endspiel =================
   Je Repertoire-Eröffnung vier Schritte, die zusammengehören: die Züge, die Taktik, die daraus entsteht, der Plan fürs Mittelspiel
   und das Endspiel, das dazu passt. Der Stand kommt aus dem, was ohnehin gespeichert ist (Abschnitte, Karten, Endspiele).
   Die Seite „Eröffnungen“ ist der einzige Ort dafür (René, 27.12.2026): Jede klappt ihre vier Schritte auf, darunter Bauernstrukturen und Katalog.
   Neu ist nur HJ.s.lw = {Struktur:Tag}: Plan gelesen, dazu der Abruf nach Tagen (lqOpen in 66b). Reihenfolge wie REP. */
const LW = [
  { skill: 16, bs: 'iso', eg: 'kpk' },
  { skill: 38, bs: 'hole', eg: 'lucena' },
  { skill: 18, bs: 'block', eg: 'philidor' },
  { skill: 25, bs: 'hang', eg: 'kpkd' },
];
const LW_CARDS = 3;
function lwSteps(rep) {
  const r = REP[rep],
    x = LW[rep],
    e = lmGet()[r.line.name],
    parts = ST_LEARNING.sections(r.line, r.side),
    cards = Object.values(lpLoad().cards);
  const known = parts.filter(n => (ST_LEARNING.state(e, r.line, r.side, n).days || []).length).length;
  // Zählt nur, was selbst gelöst wurde. Eine gezeigte Lösung hat noch keinen Termin verdient.
  const tac = Math.min(LW_CARDS, cards.filter(c => c?.id === x.skill && c.day && !c.shown).length);
  const end = ENDG.find(g => g.id === x.eg),
    solved = egRes()[x.eg]?.help === false;
  return [
    {
      k: 'open',
      h: T('theme.opening'),
      t: trRaw(r.line.name),
      n: known,
      m: parts.length,
      art: tdTaskArt({ action: 'opening', lesson: { rep, side: r.side, count: parts[0] } }),
      go: () =>
        olStart(
          olSpec(rep) || { rep, count: parts[parts.length - 1], stage: 'recall', review: true, mentor: coach().id },
        ),
    },
    {
      k: 'tac',
      h: T('sub.tactics'),
      t: T(LP_SKILLS[x.skill - 1].label),
      n: tac,
      m: LW_CARDS,
      art: artSkill(x.skill),
      go: () => lpFree(x.skill, true),
    },
    {
      k: 'plan',
      h: T('tv.net.mid'),
      t: T('bs.' + x.bs),
      n: (HJ.s.lw?.[x.bs] ? 1 : 0) + (HJ.s.lq?.[x.bs]?.ok ? 1 : 0),
      m: 2,
      wait: !!HJ.s.lw?.[x.bs] && !HJ.s.lq?.[x.bs]?.ok && !lqDue(x.bs),
      art: { ...bsArt(x.bs), flip: r.side === 'b' },
      go: (back = T('tab.train')) =>
        (lqDue(x.bs) ? lqOpen : bsOpen)(x.bs, { back, done: quiet => quiet || lwPaint([rep, 2]) }),
    },
    {
      k: 'end',
      h: T('theme.endgame'),
      t: trRaw(end.t),
      n: solved ? 1 : 0,
      m: 1,
      art: biEnd(end.fen),
      go: () => tdGo({ action: 'end', eg: x.eg }),
    },
  ].map(s => ({ ...s, rep, done: s.n >= s.m }));
}
const lwWhy = s => T('lw.' + s.rep + '.' + s.k);
// Ein gelesener Plan wartet bis morgen, solange geht es mit dem nächsten Schritt weiter.
const lwOpenStep = s => !s.done && !s.wait;
// Der nächste Schritt nach einer gelernten Eröffnung. Nur, was die Stufe des Spielers schon freigibt.
function lwAdvice() {
  for (let rep = 0; rep < REP.length; rep++) {
    const steps = lwSteps(rep),
      s = steps[0].done && steps.find(lwOpenStep);
    if (s && stgCur() >= (s.k === 'end' ? 4 : 2)) return s;
  }
  return null;
}
const lwDone = rep => lwSteps(rep).filter(s => s.done).length;
const lwCard = () => {
  const n = REP.reduce((s, _, i) => s + lwDone(i), 0);
  return {
    id: 'lernpfad',
    art: { ic: 'sunrise' },
    t: T('sub.openings'),
    r: n ? T('path.count', { n, m: REP.length * 4 }) : T('lw.sub'),
    k: n ? '' : T('kz.path'),
    go: () => lwPage(),
  };
};
// offen: diese Eröffnung steht schon aufgeklappt da.
function lwPage(offen = -1, back = trFrom()) {
  const lines = DATA.reduce((n, d) => n + d.lines.length, 0),
    w = hjPage(
      'lwW',
      esc(T('sub.openings')),
      `<p class="hint">${esc(T('lw.why'))}</p><ul class="lwList" id="lwBox"></ul><p class="trMore"><button type="button" class="pvlink" id="lwBs">${esc(T('bs.t'))} ${icon('chevron', 'tdRight')}</button></p><p class="trMore"><button type="button" class="pvlink" id="lwKat">${esc(trRaw('Katalog') + ' · ' + lines)} ${icon('chevron', 'tdRight')}</button></p><p class="trMore"><button type="button" class="pvlink" id="lwDuo">${esc(T('lw.duo'))} ${icon('chevron', 'tdRight')}</button></p><p class="trMore"><button type="button" class="pvlink" id="lwStudie">${esc(trRaw('Lichess-Studie kopieren'))} ${icon('copy')}</button></p>`,
      null,
      back,
    );
  lwPaint(null, offen);
  w.querySelector('#lwBs').onclick = () => bsPage();
  // Steht eine Eröffnung aufgeklappt da, ist sie schon gewählt.
  w.querySelector('#lwDuo').onclick = () => {
    const r = w.querySelector('[data-lw][open]')?.dataset.lw;
    if (r) ls.set('ot-duo-l', zlSchluessel(REP[r].line));
    zzSeite(undefined, 'lernen');
  };
  w.querySelector('#lwStudie').onclick = pgnStudie;
  w.querySelector('#lwKat').onclick = () => {
    pgClear();
    TR.back = { td: 'lernpfad', y: 0, lw: -1 };
    guard(() => setView('man'));
  };
}
// Vier Schritte mit Grund. Golden ist nur der nächste, alle anderen bleiben frei wählbar.
function lwStepsHTML(rep) {
  const steps = lwSteps(rep),
    next = steps.find(lwOpenStep);
  return `${steps.some(s => !s.done) ? '' : `<p class="lwAll">${icon('check')} ${esc(T('lw.all'))}</p>`}<ol class="miList lwSteps">${steps.map((s, i) => `<li${s === next ? ' aria-current="step"' : ''}>${tdArt(s.art)}<div><small>${i + 1} · ${esc(s.h)}</small><h3>${s.done ? icon('check') : ''}${esc(s.t)}</h3><p>${esc(lwWhy(s))}</p>${s.wait ? `<small>${esc(T('lq.wait'))}</small>` : s.m > 1 ? `<small>${esc(T('path.count', { n: s.n, m: s.m }))}</small>` : ''}</div><button type="button" class="btn${s === next ? ' pri' : ''}" data-lws="${i}" aria-label="${esc(T(s.done ? 'train.repeat' : s === next ? 'profile.next' : 'lw.start') + ': ' + s.t)}">${esc(T(s.done ? 'train.repeat' : s === next ? 'profile.next' : 'lw.start'))}</button></li>`).join('')}</ol>`;
}
// Nach dem Plan steht die Seite noch darunter: neu zeichnen und den Fokus zurückgeben. focus: [Eröffnung, Schritt]
function lwPaint(focus, offen = [...($('lwBox')?.children || [])].findIndex(li => li.firstElementChild.open)) {
  const box = $('lwW')?.__done && $('lwBox');
  if (!box) return;
  box.innerHTML = REP.map((r, i) => {
    const n = lwDone(i);
    return `<li><details name="lwEine" data-lw="${i}"${i === offen ? ' open' : ''}><summary>${tdArt(lwSteps(i)[0].art)}<div><h3>${esc(trRaw(r.line.name))}</h3><small>${esc(trRaw(r.side === 'b' ? 'Schwarz' : 'Weiß') + ' · ' + T('path.count', { n, m: 4 }))}</small><span class="miBar" aria-hidden="true"><i data-ui="width" style="--ui-width:${n * 25}%"></i></span></div></summary>${lwStepsHTML(i)}</details></li>`;
  }).join('');
  box
    .querySelectorAll('[data-lws]')
    .forEach(b => (b.onclick = () => lwGo(lwSteps(+b.closest('details').dataset.lw)[+b.dataset.lws])));
  if (focus) box.querySelector(`[data-lw="${focus[0]}"] [data-lws="${focus[1]}"]`)?.focus({ preventScroll: true });
}
function lwGo(s) {
  // Der Plan ist eine Seite über dem Weg, alles andere ein Brett. Von dort führt „Zurück“ zur selben Eröffnung.
  if (s.k === 'plan') return s.go(T('sub.openings'));
  pgClear();
  TR.back = { td: 'lernpfad', y: 0, lw: s.rep };
  trainingLaunch({ go: () => s.go() });
}
// Plan gelesen
function lwRead(k) {
  const lw = (HJ.s.lw ||= {});
  if (!lw[k]) {
    lw[k] = hjToday();
    hjSave();
  }
}
// Zwei Geräte: Gelesenes beider zählt, bei den Strukturen der höhere Zähler.
function lwMerge(a, b) {
  for (const k of ['lw', 'bs', 'lq']) {
    if (!a[k] && !b[k]) continue;
    const out = { ...b[k], ...a[k] };
    if (k === 'lq')
      for (const [s, x] of Object.entries(b.lq || {})) if ((x?.day || '') > (out[s]?.day || '')) out[s] = x;
    if (k === 'bs') for (const [s, x] of Object.entries(b.bs || {})) if ((x?.n || 0) > (out[s]?.n || 0)) out[s] = x;
    a[k] = b[k] = out;
  }
}
