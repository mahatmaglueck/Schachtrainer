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
// „Gegen einen Gegner spielen“, sobald 73d-gegner.js da ist
let ggDa = () => '';
// Am elektronischen Brett, sobald 71j-brettuebung.js da ist: nächste Aufgabe mit wenig Umbau, Warten aufs Nachstellen
let ubNaechste = () => {},
  ubHol = url => api(url),
  ubHinten = () => false;
// „Brett zeigen“, sobald 73h-modi.js da ist
let moDa = () => '';
// „Zusammen am Brett“, sobald 73g-gleichesbrett.js da ist
let gbKreis = () => '';
// Stimme aus und an, sobald 71k-stimme.js da ist
let stDa = () => '',
  stBlase = () => null;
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
      : '') +
      ggDa() +
      moDa() +
      bgKnopf() +
      gbKreis() +
      stDa(),
  );
  krSetzen($('krVornZ'), ggDa() + bgKnopf() + stDa());
  // Partie gegen Freunde: „Neue Partie“ öffnet dieselbe Seite wie „Freund herausfordern“ (spSetup).
  const freund = mode === 'match',
    neu = T('mt.new');
  krSetzen(
    $('krSpiele'),
    c
      ? krPartien(c).join('')
      : freund
        ? `<button type="button" class="kr" data-kr="neu" aria-label="${esc(neu)}" title="${esc(neu)}">${icon('plus')}</button>`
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
  if (mode === 'duo') zzWahl(false);
  else mtPanel('');
  krFokus($('prepa'));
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
  if (k === 'neu') return spSetup('freunde');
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
  delete b.dataset.ic;
  delete b.dataset.wort;
  b.removeAttribute('aria-label');
  b.removeAttribute('title');
}

/* Goldener Knopf und Kreise teilen sich immer eine Reihe, und sein Text bleibt einzeilig (Wunsch von René, 27.12.2026). Passt er nicht
   neben zwei Kreise, ist er ein goldener Kreis mit Zeichen. Der erste Tipp klappt ihn zur vollen Schrift auf, der zweite geht los. */
// Das offene Menü folgt erst, wenn die Knöpfe endgültig verteilt sind. Beim Messen ist es kurz leer und ginge sonst von selbst zu.
function krPlatz(row) {
  krVerteilen(row);
  if (KM.row === row) kmListe(row).length ? kmMalen() : kmZu();
}
function krVerteilen(row, knapp) {
  krOrdnen(row, knapp);
  const gold = [...row.querySelectorAll('.pri')].find(b => b.getClientRects().length && b.textContent.trim());
  row.querySelectorAll('.krGolden').forEach(b => b !== gold && b.classList.remove('krGolden'));
  row.classList.remove('krEng');
  if (!gold) {
    row.classList.remove('krVoll');
    return krMitte(row);
  }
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
    breit = B.reduce((n, b) => n + b.getBoundingClientRect().width, 0) + luecke * (B.length - 1);
  // Neben dem Umschalter muss rechts so viel Platz sein, dass er in der Mitte bleiben kann. Sonst wird der goldene Knopf zum Kreis.
  const paar = row.querySelector('.krPaar')?.getBoundingClientRect().width,
    rechts =
      paar &&
      B.filter(b => b.matches('.krGolden,.krMehr')).reduce((n, b) => n + b.getBoundingClientRect().width + luecke, 0);
  row.classList.remove('krMass');
  const zuBreit = B.length > 1 && (breit > innen + 1 || (!!paar && paar + 2 * rechts > innen + 1)),
    // Erst weicht der mittlere Knopf ins Menü, dann wird der goldene zum Kreis.
    vorher = B.length;
  if (zuBreit && !knapp) {
    krOrdnen(row, true);
    if (kmAlle(row).filter(b => !b.classList.contains('krIm')).length + 1 < vorher) {
      row.classList.toggle('krVoll', offen);
      return krVerteilen(row, true);
    }
  }
  const eng = zuBreit;
  row.classList.toggle('krEng', eng);
  row.classList.toggle('krVoll', eng && offen);
  krMitte(row);
}
/* „Ziehen | Erklären“ steht in beiden Stellungen am selben Ort: in der Mitte, auch wenn links kein Tipp steht (René, 28.12.2026).
   Reicht der Platz rechts nicht, rückt der Umschalter nur so weit wie nötig nach links, wieder in beiden Stellungen gleich. */
function krMitte(row) {
  const paar = row.querySelector('.krPaar');
  row.classList.toggle('krMittig', !!paar);
  if (!paar) return;
  paar.style.marginInlineStart = '0px';
  const B = [...row.querySelectorAll('button')].filter(b => !b.closest('.krPaar,#bdTool') && b.getClientRects().length),
    stil = getComputedStyle(row),
    luecke = parseFloat(stil.columnGap) || 0,
    innen = row.clientWidth - parseFloat(stil.paddingLeft) - parseFloat(stil.paddingRight),
    weit = b => (b.matches('.krText') && !row.classList.contains('krEng') ? b.scrollWidth : 44) + luecke,
    istRechts = b => b.matches('.krText,.krMehr'),
    rechts = B.filter(istRechts).reduce((n, b) => n + weit(b), 0),
    links = B.filter(b => !istRechts(b)).reduce((n, b) => n + weit(b), 0),
    breit = paar.getBoundingClientRect().width,
    x = Math.max(44 + luecke, links, Math.min((innen - breit) / 2, innen - rechts - breit));
  paar.style.marginInlineStart = Math.round(x - links) + 'px';
}
for (const row of [$('spKreise'), $('zkreise')]) {
  const was = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] },
    neu = () => {
      krPlatz(row);
      wache.takeRecords();
    },
    wache = new MutationObserver(neu);
  wache.observe(row, was);
  // Nach dem Partieende blendet eine Klasse am body die Werkzeuge der Partie aus.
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
