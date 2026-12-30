/* ================= Mehr: ein Menü unter jedem Brett =================
   Wunsch von René, 27.12.2026: Unter dem Brett stehen höchstens drei Knöpfe, jeder mit einem Wort darunter, dazu der goldene, wenn es
   weitergeht. Links die Hilfe, in der Mitte das Wichtigste der Seite, ganz rechts immer „Mehr“ mit allem anderen als Liste.
   Die Knöpfe bleiben, wo sie im Gerüst stehen, und behalten ihre Aufgabe. krOrdnen entscheidet nur, welche zu sehen sind (.krIm = im Menü).
   Eine Zeile im Menü drückt ihren Knopf. So kann im Menü nie etwas stehen, das es nicht gibt, und nichts geht verloren. */
// unter: Über dem Menü liegt gerade eine eigene Auswahl (73d-gegner.js).
const KM = { row: null, h: '', druck: null, unter: '' };
const KM_HILFE = ['bulb', 'eye'];
// Die Mitte: das Erste, was es auf der Seite gibt. Teilen, Notizen, Aufgeben und alles Seltene gehören ins Menü.
const KM_MITTE = ['undo', 'skip', 'chart', 'neustart', 'forward', 'message', 'sparkle', 'swords'];
const KM_ENDE = ['handshake', 'flag'];
const kmZeichen = b => b.dataset.ic || b.querySelector('[data-symbol]')?.dataset.symbol || '';
const kmWort = b =>
  (kmZeichen(b) === 'skip' ? trRaw('Überspringen') : b.dataset.wort || b.ariaLabel || b.textContent).trim();
const kmKnopf = row => row.querySelector('[data-krmehr]');
function kmAlle(row) {
  // Ganze Gruppen blendet auch das Aussehen aus, etwa die Werkzeuge der Botpartie nach dem Ende.
  const weg = [...row.children].filter(e => e.classList.contains('hide') || getComputedStyle(e).display === 'none'),
    zu = b => weg.some(e => e !== b && e.contains(b)) || b.classList.contains('hide');
  return [...row.querySelectorAll('button')].filter(
    b => !b.hasAttribute('data-krmehr') && !b.closest('.krWahl,#bdTool') && !zu(b),
  );
}
function krOrdnen(row, eng) {
  const alle = kmAlle(row),
    gold = alle.find(b => b.matches('.pri')),
    frei = alle.filter(b => b !== gold && !b.closest('#krVorn,#krVornZ,#krSpiele .krG')),
    hilfe = frei.find(b => KM_HILFE.includes(kmZeichen(b))),
    paar = frei.filter(b => b.closest('.krPaar')),
    // Bietet der Gegner Remis an oder wartet eine Rückfrage auf Antwort (auch die zum gemeinsamen Brett), steht der Knopf dafür offen da.
    ruf = frei.find(
      b =>
        b.dataset.kr === 'brettnein' ||
        ((b.id === 'prepa' || (b.id === 'prepb' && mode === 'lichess')) && b.classList.contains('mtDot')),
    ),
    mitte = KM_MITTE.filter(ic => ic !== 'swords' || !gold || gold.dataset.kr === 'ueben')
      .map(ic => frei.find(b => kmZeichen(b) === ic && !b.disabled) || frei.find(b => kmZeichen(b) === ic))
      .filter(Boolean),
    text = frei.filter(b => b.classList.contains('krText') && !gold),
    platz = paar.length || !gold ? 2 : 1,
    da = [ruf, hilfe, ...(paar.length ? [paar] : []), ...text, ...mitte].filter(Boolean).slice(0, platz);
  // In einer Partie ohne Chat bliebe sonst nur „Mehr“ übrig.
  if (!da.length && !gold) da.push(...frei.filter(b => kmZeichen(b) === 'edit').slice(0, 1));
  if (eng && da.length && !hilfe && !ruf && !paar.length) da.length = 0;
  const offen = new Set([gold, ...da.flat()].filter(Boolean));
  let rest = alle.filter(b => !offen.has(b));
  // Für eine einzige Sache braucht es kein Menü. Nur das elektronische Brett bleibt immer an seinem Platz im Menü.
  if (rest.length === 1 && da.length < platz && !eng && !rest[0].closest('#krVorn,#krVornZ')) {
    offen.add(rest[0]);
    rest = [];
  }
  for (const b of alle) {
    b.classList.toggle('krIm', !offen.has(b));
    if (offen.has(b) && b.getAttribute('data-kurz') !== kmWort(b)) b.setAttribute('data-kurz', kmWort(b));
  }
  // Ein goldener Kreis heißt „Weiter“, sein ganzer Text erscheint beim ersten Tipp. Das erste Wort beginnt am Rand, wenn es lang ist.
  if (gold?.classList.contains('krText')) gold.dataset.kurz = trRaw('Weiter');
  const erster = alle.find(b => offen.has(b) && !b.matches('.pri,.krSeg,.krText'));
  // Ohne „Mehr“ steht der letzte Knopf ganz rechts. Sein langes Wort endet dann am Rand.
  const letzter = rest.length ? null : alle.findLast(b => offen.has(b) && !b.matches('.pri,.krSeg,.krText'));
  for (const b of alle) {
    const lang = b.dataset.kurz?.length > 9;
    b.classList.toggle('krLinks', b === erster && lang);
    b.classList.toggle('krRechts', b === letzter && b !== erster && lang);
  }
  row.querySelectorAll('.krPaar').forEach(p => p.classList.toggle('krIm', !paar.some(b => offen.has(b))));
  const m = kmKnopf(row);
  m.classList.toggle('hide', !rest.length);
  m.classList.toggle('krAllein', !offen.size);
  m.classList.toggle(
    'krPunkt',
    rest.some(b => b.classList.contains('mtDot') || b.querySelector('.mtunread')),
  );
  if (m.dataset.kurz !== T('kr.mehr')) m.dataset.kurz = m.ariaLabel = m.title = T('kr.mehr');
}
/* Eine Zeile: Zeichen, Wort, dahinter ein Haken, wenn etwas an ist. Aufgeben ist rot und steht ganz unten. */
function kmZeile(b, i) {
  const co = b.dataset.kr === 'co',
    an = b.hasAttribute('data-bgan') ? (b.classList.contains('on') ? 'true' : null) : b.getAttribute('aria-pressed'),
    zeichen = b.querySelector('.krBild,.krFarbe,svg')?.outerHTML || '',
    zahl = b.querySelector('.hintCount,.krZahl')?.textContent || '',
    // „… schaut zu. Antippen schaltet aus.“: Im Menü sagt der Haken den zweiten Satz.
    wort = co ? T('kr.co', { n: coach().n }).split(/[.。]/)[0] : (b.ariaLabel || b.textContent).trim(),
    punkt = b.classList.contains('mtDot') || b.querySelector('.mtunread');
  return `<button type="button" class="krZeile${kmZeichen(b) === 'flag' ? ' ende' : ''}${punkt ? ' krPunkt' : ''}" role="${an == null ? 'menuitem' : 'menuitemcheckbox'}"${an == null ? '' : ` aria-checked="${an}"`} tabindex="-1" data-km="${i}"${b.disabled ? ' disabled' : ''}><span class="krZz" aria-hidden="true">${zeichen}</span><span>${esc(wort)}</span>${zahl && !wort.includes(zahl) ? `<small aria-hidden="true">${zahl}</small>` : ''}${an === 'true' ? icon('check') : ''}</button>`;
}
const kmListe = row => kmAlle(row).filter(b => b.classList.contains('krIm'));
function kmMalen() {
  if (KM.unter) return;
  const el = $('krMenue'),
    L = kmListe(KM.row),
    zeile = b => kmZeile(b, L.indexOf(b)),
    partien = L.filter(b => b.matches('.krG')),
    geraet = L.filter(b => b.closest('#krVorn,#krVornZ')),
    ende = L.filter(b => KM_ENDE.includes(kmZeichen(b))),
    seite = L.filter(b => ![...partien, ...geraet, ...ende].includes(b)),
    // Aufgeben steht unter dem Remis.
    letzte = KM_ENDE.flatMap(ic => ende.filter(b => kmZeichen(b) === ic));
  const h = [
    seite.map(zeile).join(''),
    partien.length
      ? `<div class="krFrueher"><b>${esc(T('kr.gegen', { n: curChar().n }))}</b><div>${partien
          .map(b =>
            b.outerHTML
              .replace(/ data-kr="\d+"/, ` data-km="${L.indexOf(b)}" role="menuitem" tabindex="-1"`)
              .replace(/ data-kurz="[^"]*"/, '')
              .replace(' krIm', ''),
          )
          .join('')}</div></div>`
      : '',
    geraet.map(zeile).join(''),
    letzte.map(zeile).join(''),
  ]
    .filter(Boolean)
    .map(x => `<div role="group">${x}</div>`)
    .join('');
  if (KM.h === h) return;
  const i = el.contains(document.activeElement) ? document.activeElement.dataset.km : null;
  el.innerHTML = KM.h = h;
  kmLegen();
  if (i != null)
    (el.querySelector(`[data-km="${i}"]`) || el.querySelector('[data-km]'))?.focus({ preventScroll: true });
}
// Rechts unter „Mehr“. Ist darunter zu wenig Platz, öffnet sich das Menü nach oben.
function kmLegen() {
  const el = $('krMenue'),
    r = kmKnopf(KM.row).getBoundingClientRect(),
    unten = innerHeight - r.bottom - 32,
    oben = r.top - 16;
  el.style.maxHeight = '';
  const auf = el.scrollHeight > unten && oben > unten;
  // Am Handy käme beim Tippen die Tastatur davor. Dann steht die Auswahl oben im sichtbaren Teil.
  const v = window.visualViewport;
  if (KM.unter === 'gg name' && innerWidth < 700 && v) {
    el.style.right = '8px';
    el.style.top = v.offsetTop + 8 + 'px';
    el.style.bottom = 'auto';
    el.style.maxHeight = Math.max(120, v.height - 16) + 'px';
    return;
  }
  el.style.right = Math.max(8, document.documentElement.clientWidth - r.right) + 'px';
  el.style.maxHeight = Math.max(120, auf ? oben : unten) + 'px';
  el.style.top = auf ? 'auto' : r.bottom + 24 + 'px';
  el.style.bottom = auf ? innerHeight - r.top + 8 + 'px' : 'auto';
}
function kmAuf(row) {
  // Ein ausgeklappter goldener Knopf klappt zuerst zu. Sonst täte er es beim nächsten Tipp, und der ginge im Menü ins Leere.
  row.classList.remove('krVoll');
  krPlatz(row);
  KM.row = row;
  KM.h = '';
  const el = $('krMenue');
  el.ariaLabel = T('kr.mehr');
  el.classList.remove('hide');
  kmKnopf(row).setAttribute('aria-expanded', 'true');
  kmMalen();
  el.querySelector('[data-km]:not(:disabled)')?.focus({ preventScroll: true });
}
function kmZu(fokus) {
  if (!KM.row) return;
  const m = kmKnopf(KM.row),
    drin = $('krMenue').contains(document.activeElement);
  KM.row = null;
  KM.unter = '';
  $('krMenue').setAttribute('role', 'menu');
  $('krMenue').classList.add('hide');
  $('krMenue').replaceChildren();
  m.setAttribute('aria-expanded', 'false');
  if (fokus || drin) m.focus({ preventScroll: true });
}
// Steckt ein Knopf im Menü, bekommt „Mehr“ an seiner Stelle den Fokus.
function krFokus(b) {
  const row = b?.closest('#spKreise,#zkreise');
  // Frisch gemalte Knöpfe sind noch nicht verteilt. Der Fokus ginge sonst verloren, sobald einer im Menü verschwindet.
  if (row) krPlatz(row);
  (b?.classList.contains('krIm') && row ? kmKnopf(row) : b)?.focus({ preventScroll: true });
}
document.body.insertAdjacentHTML('beforeend', '<div id="krMenue" class="krMenue hide" role="menu"></div>');
for (const row of [$('spKreise'), $('zkreise')]) {
  row.insertAdjacentHTML(
    'beforeend',
    `<button type="button" class="kr krMehr hide" data-krmehr aria-haspopup="menu" aria-expanded="false" aria-controls="krMenue">${icon('mehr')}</button>`,
  );
  kmKnopf(row).onclick = e => {
    e.stopPropagation();
    KM.row === row ? kmZu(true) : kmAuf(row);
  };
}
$('krMenue').onclick = e => {
  if (KM.unter) {
    e.stopPropagation();
    return ggTipp(e);
  }
  const z = e.target.closest('[data-km]');
  if (!z || !KM.row) return;
  e.stopPropagation();
  const b = kmListe(KM.row)[+z.dataset.km];
  if (!b) return;
  if (b.dataset.kr === 'gg') return ggAuf();
  // Das verbundene Brett klappt im Menü auf: Lichter testen, Protokoll, Trennen.
  if (!b.matches('[data-bgan].on')) kmZu(true);
  KM.druck = b;
  try {
    b.click();
  } finally {
    KM.druck = null;
  }
};
$('krMenue').onkeydown = e => {
  if (KM.unter && ggTaste(e)) return e.stopPropagation();
  if (e.key === 'Escape' || e.key === 'Tab') {
    if (e.key === 'Escape') e.preventDefault();
    e.stopPropagation();
    return kmZu(true);
  }
  const L = [...$('krMenue').querySelectorAll(':is([data-km],[data-gg],[data-ggto],#ggN):not(:disabled)')],
    i = L.indexOf(document.activeElement),
    j = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key];
  if (j == null || !L.length) return;
  e.preventDefault();
  e.stopPropagation();
  L.at(j % L.length).focus();
};
document.addEventListener('pointerdown', e => {
  if (KM.row && !e.target.closest('#krMenue,[data-krmehr]')) kmZu();
});
// Die Tastatur am Handy ändert die Größe auch, dabei bleibt das Eingabefeld offen.
addEventListener('resize', () => (KM.unter === 'gg name' ? kmLegen() : kmZu()));
window.visualViewport?.addEventListener('resize', () => KM.unter === 'gg name' && kmLegen());
addEventListener('scroll', e => KM.row && !$('krMenue').contains(e.target) && kmLegen(), true);
