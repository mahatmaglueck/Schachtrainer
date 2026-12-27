/* ================= Kreise unter jedem Brett (Wunsch von René, 26.12.2026) =================
   Eine Reihe direkt unter dem Brett, an allen Brettern gleich (#spKreise, in der Analyse #zkreise): Kreise mit Zeichen,
   dazu höchstens ein goldener Knopf mit Text, der sagt, wohin es weitergeht (krKnopf). In Botpartien sieht sie so aus:
   Statt „Du spielst Weiß“, das man am Brett sieht: zuerst der Trainer, dann das elektronische Brett, dann die
   Werkzeuge der laufenden Partie (#playrow: Ende, Tipp, Teilen, Notizen) und beim Wischen die bisherigen Partien gegen diesen Gegner, die neueste zuerst. 1, ½ und 0 sind das Ergebnis aus deiner Sicht,
   die kleine Lupe zeigt, dass die Partie schon ausgewertet ist. Ein Tipp öffnet sie in der Analyse. */
const KR_MAX = 12;
function krPartien(c) {
  return (SP.gegen?.[c.bot ? c.n + '-Bot' : c.n] || []).slice(0, KR_MAX).map(g => {
    const e =
        g.result === '1/2-1/2'
          ? 'd'
          : g.result === '1-0' || g.result === '0-1'
            ? (g.result === '1-0') === (g.my_color === 'w')
              ? 'w'
              : 'l'
            : '',
      wort = [spResTx(g.result, g.my_color), spWhen(g.played_at), g.summary && T('kr.done')]
        .filter(Boolean)
        .join(' · ');
    return `<button type="button" class="kr krG ${e}" data-kr="${+g.id}" aria-label="${esc(wort)}" title="${esc(wort)}"><span aria-hidden="true">${{ w: '1', d: '½', l: '0' }[e] || '·'}</span>${g.summary ? `<span class="krA" aria-hidden="true">${icon('search')}</span>` : ''}</button>`;
  });
}
// Den Trainerkreis gibt es, wo man ihn abschalten kann: in Botpartien und in der Vorbereitung auf einen Gegner.
// Beim Lernen führt er immer, und gegen echte Gegner hilft er nicht.
// Sprechblase des Trainers um einen Text, der schon da steht: #zcob in der Analyse, #ocob bei den Lernkarten.
function blasePaint(id, an, c, mood) {
  const el = $(id);
  el.classList.toggle('an', an);
  if (!an) return;
  el.querySelector('.cotx>b').textContent = c.n;
  const bild = `url('${hjPic('p-' + c.id)}')`;
  krSetzen(
    el.firstElementChild,
    `<span class="krBild" data-ui="background-image" style="--ui-background-image:${esc((mood ? `url('${HJ_IMG}p-${c.id}-${mood}.jpg'),` : '') + bild)}" aria-hidden="true"></span>`,
  );
}
function krPaint() {
  if (mode !== 'study') blasePaint('ocob', false);
  const el = $('spKreise'),
    c = view === 'spiel' && mode === 'play' && chosen() ? curChar() : null,
    t = coach(),
    wort = CO.on ? T('kr.co', { n: t.n }) : T('kr.off');
  el.classList.toggle('bot', !!c);
  el.ariaLabel = T('kr.t');
  krSetzen(
    $('krVorn'),
    (c || (view === 'gegner' && mode === 'prep')
      ? `<button type="button" class="kr krCo${CO.on ? ' on' : ''}" data-kr="co" aria-pressed="${!!CO.on}" aria-label="${esc(wort)}" title="${esc(wort)}"><span class="krBild" data-ui="background-image" style="--ui-background-image:url('${esc(hjPic('p-' + t.id))}')" aria-hidden="true"></span><span class="bgOk" aria-hidden="true">${icon('check')}</span></button>`
      : '') + bgKnopf(),
  );
  krSetzen($('krVornZ'), bgKnopf());
  // Partie gegen Freunde: „Neue Partie“ und deine anderen Partien stecken hinter dem Pluszeichen (mtNeu).
  const freund = mode === 'match',
    neu = T('mt.new');
  $('so-friends').classList.toggle('mtZu', freund && !MT.neu);
  $('krSuche').classList.toggle('hide', !freund || !MT.neu);
  krSetzen(
    $('krSpiele'),
    c
      ? krPartien(c).join('')
      : freund
        ? `<button type="button" class="kr" data-kr="neu" aria-expanded="${!!MT.neu}" aria-controls="so-friends" aria-label="${esc(neu)}" title="${esc(neu)}">${icon('plus')}</button>`
        : '',
  );
}
function krSetzen(el, h) {
  if (el.__h === h) return;
  const f = el.contains(document.activeElement) ? document.activeElement.dataset.kr : '';
  el.innerHTML = el.__h = h;
  if (f) el.querySelector(`[data-kr="${f}"]`)?.focus({ preventScroll: true });
}
/* Eine kurze Wahl (.krWahl), etwa Remis oder Aufgeben, legt sich über die Kreise. ✕ und Escape bringen sie zurück. */
const krZuKnopf = () =>
  `<button type="button" class="btn krZu" data-krzu aria-label="${esc(trRaw('Schließen'))}" title="${esc(trRaw('Schließen'))}">${icon('x')}</button>`;
function krWahlFokus() {
  document.querySelector('.krWahl:not(.hide)>button:not(:disabled,.hide)')?.focus({ preventScroll: true });
}
function krWahlZu() {
  const match = !$('mtEnde').classList.contains('hide');
  if (match) mtPanel('');
  else {
    game.__panel = '';
    botToolbar();
  }
  $(match ? 'prepa' : 'botEnd').focus({ preventScroll: true });
}
$('spKreise').addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !e.target.closest('.krWahl')) return;
  e.preventDefault();
  e.stopPropagation();
  krWahlZu();
});
$('spKreise').onclick = e => {
  if (e.target.closest('[data-krzu]')) return krWahlZu();
  const k = (e.target.closest('[data-kr]') || e.target.closest('.krPaar')?.firstElementChild)?.dataset.kr;
  // Derselbe Schalter wie bisher: an → aus, aus → Trainer wählen.
  if (k === 'co') return $('coon').click();
  if (k === 'neu') return mtNeu();
  if (ksTipp(k, e.target.closest('button'))) return;
  if (!+k) return;
  pvAnalyse(+k);
  // Zurück geht es in die laufende Partie. Ist noch kein Zug gespielt, gibt es sie noch nicht.
  pvBackTo(() => {
    goTab('spielen');
    if (spRaw()) spResume();
  });
};

/* Aus einem Textknopf wird ein Kreis, wenn es für sein Wort ein Zeichen gibt. Der goldene Hauptknopf behält seinen Text. */
const KR_ZEICHEN = () => ({
  bulb: ['Tipp', 'Hint', trRaw('Tipp'), stT(['Tipp', 'Hint']), T('open.help'), T('lesson.piece')],
  eye: ['Lösung', trRaw('Lösung'), stT(['Lösung', 'Solution']), T('learn.showsol')],
  neustart: [
    'Neu starten',
    'Nochmal',
    trRaw('Neu starten'),
    stT(['Neu starten', 'Restart']),
    stT(['Nochmal', 'Again']),
  ],
  undo: [trRaw('Zurücknehmen')],
  message: ['Trainer fragen', trRaw('Trainer fragen')],
  flag: ['Aufgeben', trRaw('Aufgeben'), T('mt.resign'), T('lg.abort')],
  handshake: [T('mx.offer'), T('mx.offered')],
  link: [T('mt.copy')],
  search: [T('pr.analyse')],
});
function krKnopf(id, wort, gold) {
  const b = $(id),
    ic = !gold && wort && Object.entries(KR_ZEICHEN()).find(([, L]) => L.includes(wort))?.[0];
  b.classList.toggle('krText', !ic);
  if (ic) return toolCaption(id, ic, wort);
  b.textContent = wort;
  b.removeAttribute('aria-label');
  b.removeAttribute('title');
}

/* Goldener Knopf und Kreise teilen sich immer eine Reihe, und sein Text bleibt einzeilig (Wunsch von René, 27.12.2026). Passt er nicht
   neben zwei Kreise, ist er ein goldener Kreis mit Zeichen. Der erste Tipp klappt ihn zur vollen Schrift auf, der zweite geht los. */
function krPlatz(row) {
  const gold = [...row.querySelectorAll('.pri')].find(b => b.getClientRects().length && b.textContent.trim());
  row.querySelectorAll('.krGolden').forEach(b => b !== gold && b.classList.remove('krGolden'));
  row.classList.remove('krEng');
  if (!gold) return row.classList.remove('krVoll');
  const wort = gold.textContent.trim();
  if (row.__wort !== wort) row.classList.remove('krVoll');
  row.__wort = wort;
  gold.classList.add('krGolden');
  if (!gold.querySelector('.krZei'))
    gold.insertAdjacentHTML('beforeend', `<span class="krZei" aria-hidden="true">${icon('forward')}</span>`);
  const offen = row.classList.contains('krVoll');
  row.classList.remove('krVoll');
  row.classList.add('krMass');
  const B = [...row.querySelectorAll('button')].filter(b => !b.closest('#bdTool') && b.getClientRects().length),
    luecke = parseFloat(getComputedStyle(row).columnGap) || 0,
    innen = row.clientWidth - 2 * (parseFloat(getComputedStyle(row).paddingLeft) || 0),
    breit = B.reduce((n, b) => n + b.getBoundingClientRect().width, 0) + luecke * (B.length - 1),
    // Lässt der Text wenigstens zwei Kreise frei, bleibt er stehen und die Kreise werden gewischt. So kostet „Weiter“ nie zwei Tipps.
    lang = gold.getBoundingClientRect().width > innen - 2 * (44 + luecke);
  row.classList.remove('krMass');
  const eng = B.length > 1 && lang && breit > innen + 1;
  // Wird ein verdeckter Kreis angesprungen, rückt er neben den goldenen Knopf statt darunter.
  row.style.scrollPaddingRight = (eng ? 44 : gold.offsetWidth) + luecke + 'px';
  row.classList.toggle('krEng', eng);
  row.classList.toggle('krVoll', eng && offen);
}
for (const row of [$('spKreise'), $('zkreise')]) {
  const was = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] },
    neu = () => {
      krPlatz(row);
      wache.takeRecords();
    },
    wache = new MutationObserver(neu);
  wache.observe(row, was);
  // Das ⋯ am Handy blendet die Kreise über eine Klasse am body ein.
  new MutationObserver(neu).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (window.ResizeObserver) new ResizeObserver(neu).observe(row);
  row.addEventListener(
    'click',
    e => {
      if (!e.target.closest('.krGolden') || !row.classList.contains('krEng')) return;
      // Der zweite Tipp geht los, danach stehen die Kreise wieder da.
      if (row.classList.contains('krVoll')) return void setTimeout(() => row.classList.remove('krVoll'));
      e.stopPropagation();
      row.classList.add('krVoll');
    },
    true,
  );
  document.addEventListener('pointerdown', e => {
    if (row.classList.contains('krVoll') && !row.contains(e.target)) row.classList.remove('krVoll');
  });
}

/* ⋯ in der Zugleiste, nur am Handy: Kreise zeigen oder wegschieben. Das Gerät merkt sich die Wahl, jedes Brett folgt ihr. */
function krAuf(auf, still) {
  if (!auf && !still && MT.neu) mtNeu(false);
  document.body.classList.toggle('krAuf', auf);
  document.body.classList.toggle('krRaus', auf && !still);
  document.querySelectorAll('.krMehr').forEach(b => {
    b.setAttribute('aria-expanded', String(auf));
    b.ariaLabel = b.title = T('kr.mehr');
  });
  if (!still) ls.set('ot-kreise', auf ? '1' : '0');
}
/* Wer noch nie ein Brett offen hatte, sieht das Band einmal aufgeklappt (Wunsch von René, 27.12.2026). Verlässt er das Brett, ist es
   zu und ⋯ kennt er dann. Wer selbst auf ⋯ tippt, hat entschieden. */
const KR_ERST = { offen: ls.get('ot-kreise', null) == null, brett: false };
krAuf(KR_ERST.offen || ls.get('ot-kreise', '0') === '1', true);
function krErst() {
  if (!KR_ERST.offen) return;
  if (ls.get('ot-kreise', null) != null) return (KR_ERST.offen = false);
  // Verlassen entscheidet die Ansicht: Zwischen zwei Brettern ist die Reihe kurz leer und damit unsichtbar.
  if (!['heute', 'training', 'held', 'coach'].includes(view)) {
    if ([$('spKreise'), $('zkreise')].some(e => e.getClientRects().length)) KR_ERST.brett = true;
  } else if (KR_ERST.brett) {
    KR_ERST.offen = false;
    krAuf(false);
  }
}
document
  .querySelectorAll('.krMehr')
  .forEach(b => (b.onclick = () => krAuf(!document.body.classList.contains('krAuf'))));
{
  const v0 = setView,
    p0 = krPaint;
  setView = function () {
    const r = v0.apply(this, arguments);
    krErst();
    return r;
  };
  krPaint = function () {
    p0.apply(this, arguments);
    krErst();
  };
}
