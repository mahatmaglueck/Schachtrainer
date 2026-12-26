/* ================= Kreise unter dem Brett (Wunsch von René, 26.12.2026) =================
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
function krPaint() {
  const el = $('spKreise'),
    c = view === 'spiel' && mode === 'play' && chosen() ? curChar() : null;
  if (!el) return;
  el.classList.toggle('hide', !c);
  if (!c) return krLeiste(false);
  el.ariaLabel = T('kr.t');
  const t = coach(),
    wort = CO.on ? T('kr.co', { n: t.n }) : T('kr.off');
  krSetzen(
    $('krVorn'),
    `<button type="button" class="kr krCo${CO.on ? ' on' : ''}" data-kr="co" aria-pressed="${!!CO.on}" aria-label="${esc(wort)}" title="${esc(wort)}"><span class="krBild" data-ui="background-image" style="--ui-background-image:url('${esc(hjPic('p-' + t.id))}')" aria-hidden="true"></span><span class="bgOk" aria-hidden="true">${icon('check')}</span></button>` +
      bgKnopf('kr', 'menue'),
  );
  krSetzen($('krSpiele'), krPartien(c).join(''));
}
function krSetzen(el, h) {
  if (el.__h === h) return;
  const f = el.contains(document.activeElement) ? document.activeElement.dataset.kr : '';
  el.innerHTML = el.__h = h;
  if (f) el.querySelector(`[data-kr="${f}"]`)?.focus({ preventScroll: true });
}
// Die Werkzeuge der laufenden Partie wandern samt ihren Handlern in die Reihe und danach an ihren alten Platz zurück.
function krLeiste(active) {
  const row = $('playrow'),
    ziel = $('spKreise');
  if (active) {
    if (row.parentElement !== ziel) ziel.insertBefore(row, $('krSpiele'));
  } else if (row.parentElement === ziel) $('botTools').before(row);
}
$('spKreise').onclick = e => {
  const k = e.target.closest('[data-kr]')?.dataset.kr;
  // Derselbe Schalter wie bisher: an → aus, aus → Trainer wählen.
  if (k === 'co') return $('coon').click();
  if (!+k) return;
  pvAnalyse(+k);
  // Zurück geht es in die laufende Partie. Ist noch kein Zug gespielt, gibt es sie noch nicht.
  pvBackTo(() => {
    goTab('spielen');
    if (spRaw()) spResume();
  });
};
