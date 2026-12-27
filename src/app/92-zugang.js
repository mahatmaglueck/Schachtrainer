/* ================= Vorleser und Tastatur =================
   Vier Dinge, die sonst nur sieht, wer hinschaut: was am Brett gezogen wurde, was der Trainer sagt wo man nach einem Knopfdruck gelandet ist
   und dass ein Gesicht zum Profil führt.
   Geprüft in tests/zugang-browser.cjs, die Namen aller Knöpfe und der Kontrast in tests/zugang.cjs. */
const ZG = { el: document.createElement('div'), t: 0, last: '' };
ZG.el.id = 'ansage';
ZG.el.className = 'vh';
ZG.el.setAttribute('aria-live', 'polite');
document.body.append(ZG.el);
function ansage(text) {
  if (!text) return;
  const p = document.createElement('p');
  p.textContent = text;
  ZG.el.append(p);
  while (ZG.el.childElementCount > 5) ZG.el.firstChild.remove();
}
// Nach jedem Zug, solange das Brett den Fokus hat (cgRender in 03-brett.js)
function zugAnsage(el, vorher, [a, b], schach) {
  const wer = c =>
    cgPieceTx({
      color: c === c.toUpperCase() ? 'white' : 'black',
      role: { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' }[c.toLowerCase()],
    });
  const p = el.__cgB[b],
    weg = vorher?.[b];
  if (!p) return;
  let t = T('zg.zug', { p: wer(p), a, b });
  if (weg && (weg === weg.toUpperCase()) !== (p === p.toUpperCase())) t += ', ' + T('zg.schlag', { p: wer(weg) });
  ansage(t + (schach ? ', ' + T('zg.schach') : ''));
}
/* Sprechblase und Meldung unter dem Brett: Beide werden oft neu gezeichnet, gesagt wird nur ein neuer Text. */
{
  const sagen = () => {
    const t = ['otext', 'msg']
      .map($)
      .filter(zgDa)
      .map(e => e.innerText.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' ')
      .slice(0, 500);
    if (t === ZG.last) return;
    ZG.last = t;
    ansage(t);
  };
  const o = new MutationObserver(() => {
    clearTimeout(ZG.t);
    ZG.t = setTimeout(sagen, 300);
  });
  for (const id of ['otext', 'msg']) o.observe($(id), { childList: true, characterData: true, subtree: true });
}
/* Verschwindet der gedrückte Knopf mit seiner Seite, stünde der Fokus wieder ganz am Anfang. Er geht deshalb auf denselben Knopf der neu
   gezeichneten Seite, sonst mit der Tastatur auf das Brett und zuletzt auf die Überschrift. */
// Ältere Browser kennen checkVisibility nicht, dort zählt, ob das Element Platz einnimmt.
const zgDa = e =>
  !!e?.isConnected && (e.checkVisibility?.({ visibilityProperty: true }) ?? e.getClientRects().length > 0);
let zgTipp = 0;
function fokusHalten(von, name, n) {
  if (n !== zgTipp) return;
  const a = document.activeElement;
  if ((zgDa(von) && !von.disabled) || (a && a !== document.body && zgDa(a))) return;
  const gleich =
    (von.id && $(von.id)) ||
    [...document.querySelectorAll(von.localName)].find(e => e.className === von.className && e.textContent === name);
  // Ein Pfeil am Ende einer Reihe schaltet sich ab: Dann ist der Pfeil daneben dran.
  let ziel = zgDa(von)
    ? [...von.parentElement.children].find(e => e !== von && e.localName === 'button' && !e.disabled && zgDa(e))
    : zgDa(gleich) && !gleich.disabled
      ? gleich
      : null;
  const main = document.querySelector('main');
  if (!ziel && !document.documentElement.classList.contains('tippt'))
    ziel = [...main.querySelectorAll('.cgb[tabindex="0"]')].find(zgDa);
  if (!ziel) {
    ziel = [...main.querySelectorAll('h1,h2,h3')].find(zgDa);
    if (ziel && !ziel.hasAttribute('tabindex')) ziel.tabIndex = -1;
  }
  ziel?.focus({ preventScroll: true });
}
document.addEventListener(
  'click',
  e => {
    const von = e.target.closest?.('button,summary,a[href],[role=button]');
    if (!von) return;
    const name = von.textContent,
      n = ++zgTipp;
    for (const ms of [80, 450, 1500]) setTimeout(() => fokusHalten(von, name, n), ms);
  },
  true,
);
// Escape schließt ein Fenster, und das weiß selbst, wohin der Fokus zurückgeht. Auf langsamen Geräten käme der Tipp davor sonst dazwischen.
document.addEventListener('keydown', e => e.key === 'Escape' && zgTipp++, true);
/* Ein Gesicht führt überall zum Profil (38-held-trainerseite.js), also auch mit der Tastatur. In einem Knopf ist es nur Bild. */
{
  const name = key => {
    try {
      return (key === 'held' ? hjName() : prOther(key)?.n) || '';
    } catch {
      return '';
    }
  };
  const los = () => {
    for (const e of document.querySelectorAll('[data-cp]')) {
      if (e.closest('button,a,summary,.prHead,.fxsc,#hjtoast,[aria-hidden=true]')) continue;
      // Der Name kostet etwas Rechnen, deshalb nur bei einem neuen Gesicht
      if (e.__zg === e.dataset.cp) continue;
      e.__zg = e.dataset.cp;
      const n = name(e.dataset.cp);
      e.setAttribute('role', 'button');
      e.setAttribute('aria-label', T('pr.title') + (n ? ': ' + n : ''));
      e.tabIndex = 0;
    }
  };
  new MutationObserver(los).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-cp'],
  });
  document.addEventListener('keydown', e => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.matches?.('[data-cp][role=button]')) return;
    e.preventDefault();
    e.target.click();
  });
}
