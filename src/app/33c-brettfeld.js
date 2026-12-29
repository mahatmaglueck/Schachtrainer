/* ================= Feld am Brett =================
   Tipp, Chat, Notiz und kleine Auswahlen stehen direkt unter der Werkzeugzeile statt in einem Fenster (docs/design.md, „Fenster“).
   Das Brett bleibt sichtbar und bedienbar. Immer nur ein Feld ist offen. Ein zweiter Druck auf dasselbe Werkzeug,
   Escape im Feld oder das Kreuz schließen es und geben den Fokus zurück. Eine neue Aufgabe, ein anderer Modus oder eine andere
   Ansicht schließen es ebenfalls, dann erhält onDone true. Gehört der Inhalt zu einer Stellung, liefert watch sie: Der nächste Zug schließt das Feld.
   Schnittstelle wie hjModal: [data-x] schließt, .ced-b trägt den Inhalt, w.__close(). */
const BD = { open: null, at: null };
const bdZen = () => !!$('zen')?.getClientRects().length;
const bdNow = () => [view, mode, mode === 'tactic' ? TC.p : null, bdZen() ? P.k : null, BD.watch?.()];
const bdBoard = () => (bdZen() ? P.fen + P.state : extG()?.fen() + (mode === 'tactic' ? TC.state : ''));
function bdPanel(id, title, body, onDone, watch) {
  const old = document.activeElement,
    opener = old && old !== document.body && !old.closest('#bdTool') ? old : null;
  BD.open?.__close();
  const stale = $(id);
  if (stale && !stale.__done) stale.remove();
  // Das Feld steht unter der ganzen Reihe, nie zwischen ihren Knöpfen.
  const box = $('bdTool'),
    nach = $(bdZen() ? 'zkreise' : 'spKreise');
  if (box.previousElementSibling !== nach) nach.after(box);
  box.innerHTML = `<section class="bdIn" id="${id}" aria-labelledby="${id}-t"><div class="bdH"><b id="${id}-t" tabindex="-1">${title}</b><button type="button" class="btn" data-x="1" aria-label="${esc(HJT('close'))}">${icon('x')}</button></div><div class="ced-b">${body}</div></section>`;
  const w = box.firstElementChild,
    // Aus dem Menü „Mehr“ geöffnet: Offen ist der Knopf, für den die Zeile steht.
    tool = KM.druck?.closest('.mtBar') ? KM.druck : opener?.closest('.mtBar') ? opener : null;
  box.classList.remove('hide');
  BD.open = w;
  BD.watch = watch;
  BD.at = bdNow();
  BD.von = window.scrollY;
  tool?.setAttribute('aria-expanded', 'true');
  w.__done = quiet => {
    if (!w.__done) return;
    w.__done = null;
    const ruhig = Math.abs(window.scrollY - BD.auf) < 2;
    tool?.removeAttribute('aria-expanded');
    if (BD.open === w) {
      BD.open = BD.watch = null;
      box.classList.add('hide');
      box.replaceChildren();
      if (bdZen()) $('spKreise').after(box);
    }
    if (onDone) onDone(quiet);
    // Hat nur das Feld die Seite verschoben, steht sie danach wieder wie vorher.
    if (!quiet && !BD.open && ruhig) window.scrollTo(0, BD.von);
    if (!quiet && opener?.isConnected && !BD.open && document.activeElement === document.body)
      opener.focus({ preventScroll: true });
  };
  w.__close = () => w.__done?.(false);
  w.querySelector('[data-x]').onclick = w.__close;
  w.onkeydown = e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      w.__close();
    }
  };
  $(id + '-t').focus({ preventScroll: true });
  bdShow();
  return w;
}
// Nur so weit rollen, dass das Feld über der Navigation steht. Auch, wenn eine Antwort es wachsen lässt.
// Ist es höher als der Platz unter dem stehenden Brett, scrollt das Brett solange mit.
function bdShow() {
  const w = BD.open,
    b = w && [$('board'), $('zboard')].find(e => e?.offsetParent);
  if (b && w.offsetHeight > innerHeight - b.offsetHeight - 110) {
    w.classList.add('bdHoch');
    blFrei();
  }
  BD.open?.scrollIntoView?.({ block: 'nearest' });
  BD.auf = window.scrollY;
}
// Dasselbe Werkzeug noch einmal: schließen statt neu öffnen.
function bdToggle(id) {
  if (BD.open?.id !== id) return false;
  BD.open.__close();
  return true;
}
function bdCheck() {
  if (BD.open && bdNow().some((x, i) => x !== BD.at[i])) BD.open.__done(true);
}
/* Umwandlung auf dem Brett: vier Figuren am Zielfeld, ohne Vorauswahl und ohne Empfehlung.
   Wer woanders hintippt, wählt neu. Ändert sich die Stellung, verschwindet die Auswahl. */
function bdPromo(to, color, choose) {
  BD.open?.__close();
  const el = $(bdZen() ? 'zboard' : 'board'),
    f = to.charCodeAt(0) - 97,
    x = el.__cgFlip ? 7 - f : f,
    low = (to[1] === '8') === !!el.__cgFlip;
  const board = el.contains(document.activeElement),
    w = document.createElement('div'),
    names = { q: ['queen', 'Dame'], r: ['rook', 'Turm'], b: ['bishop', 'Läufer'], n: ['knight', 'Springer'] },
    col = color === 'w' ? 'white' : 'black';
  w.id = 'lessonPromotion';
  w.className = 'bdPro' + (low ? ' low' : '');
  w.tabIndex = -1;
  w.setAttribute('role', 'group');
  w.setAttribute('aria-label', trRaw('Umwandlung'));
  w.style.setProperty('--pro-x', x);
  w.innerHTML =
    Object.entries(names)
      .map(
        ([k, [cls, name]]) =>
          `<button type="button" class="cofpc" data-promote="${k}" title="${esc(trRaw(name))}" aria-label="${esc(trRaw(name))}"><span class="cg-wrap cofpw"><piece class="${cls} ${col}"></piece></span></button>`,
      )
      .join('') +
    `<button type="button" class="cofpc bdProX" data-x="1" aria-label="${esc(HJT('close'))}">${icon('x')}</button>`;
  el.append(w);
  BD.open = w;
  BD.watch = bdBoard;
  BD.at = bdNow();
  w.__done = quiet => {
    if (!w.__done) return;
    const back = board && w.contains(document.activeElement);
    w.__done = null;
    BD.open = BD.watch = null;
    w.remove();
    if (back && !quiet) el.focus({ preventScroll: true });
  };
  w.__close = () => w.__done?.(false);
  for (const b of w.querySelectorAll('[data-promote]'))
    b.onclick = () => {
      if (!w.__done) return;
      w.__close();
      choose(b.dataset.promote);
    };
  w.querySelector('[data-x]').onclick = w.__close;
  w.onkeydown = e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      w.__close();
      return;
    }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const all = [...w.querySelectorAll('button')],
      i = all.indexOf(document.activeElement);
    all[i < 0 ? 0 : (i + (low ? -step : step) + all.length) % all.length].focus();
  };
  w.focus({ preventScroll: true });
  w.scrollIntoView?.({ block: 'nearest' });
  return w;
}
function bdPromoEnd() {
  if (BD.open?.id === 'lessonPromotion') BD.open.__close();
}
