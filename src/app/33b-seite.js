/* ================= Seite mit Rückweg =================
   Ersetzt Fenster überall, wo gelesen, geübt oder bearbeitet wird (docs/design.md, „Fenster“).
   Die Seite steht im selben Rahmen wie alle Bereiche: Navigation bleibt, die Ansicht darunter bleibt unverändert stehen.
   Seiten lassen sich stapeln (Profil → Eröffnungen). Zurück und Escape führen genau dorthin, woher man kam.
   Ein Wechsel des Bereichs schließt alle. Schnittstelle wie hjModal: [data-x] schließt, .ced-b trägt den Inhalt, w.__close(). */
const SEITEN = { stack: [] };
// Der Rahmen um das Element im Fokus hilft nur mit der Tastatur. Safari zeigt ihn nach einem Tipp mal ja, mal nein, deshalb gilt er bis zur nächsten Taste nicht.
for (const ev of ['pointerdown', 'keydown'])
  document.addEventListener(ev, () => document.documentElement.classList.toggle('tippt', ev === 'pointerdown'), true);
// Der eine Zurück-Knopf der App (René, 27.12.2026): nur der Pfeil, überall gleich. Wohin er führt, steht in title und für Vorleser im Namen.
// Am Brett füllt bdBack (33e-brettkopf.js) denselben Knopf.
const pgZu = () => trRaw('Zurück'),
  pgZiel = ziel => (ziel.startsWith(pgZu()) ? ziel : pgZu() + ': ' + ziel),
  pgIn = () => icon('chevron', 'tdLeft') + `<span class="vh">${esc(pgZu())}</span>`;
function pgBack(attr, ziel) {
  const name = ziel ? esc(pgZiel(ziel)) : '';
  return `<button type="button" class="btn pgBack" ${attr}${name ? ` title="${name}" aria-label="${name}"` : ''}>${pgIn()}</button>`;
}
function hjPage(id, title, body, onDone, back, opener = document.activeElement) {
  let w = $(id);
  if (w?.__done) w.__close();
  if (!w) {
    w = document.createElement('section');
    w.id = id;
    document.querySelector('main').append(w);
  }
  w.className = 'pg hide';
  w.setAttribute('aria-labelledby', id + '-t');
  w.innerHTML = `${pgBack('data-x="1"', back)}<h2 class="pgH${title ? '' : ' hide'}" id="${id}-t">${title}</h2><div class="ced-b">${body}</div>`;
  return pgBind(w, opener, onDone);
}
/* Auch für feste Seiten im Gerüst (#impw, #ced). dismiss ist ihr Zurück-Knopf. */
function pgBind(w, opener, onDone, dismiss = w.querySelector('[data-x]')) {
  if (w.__done) return w;
  const under = SEITEN.stack.at(-1),
    y = window.scrollY,
    click = dismiss.onclick;
  // Ein offenes Fenster (Gegnersuche) wartet unsichtbar, bis die Seite geschlossen ist.
  const wait = under ? [] : [...document.querySelectorAll('.cedw:not(.hide)')],
    inert = wait.length ? [...document.querySelectorAll('[inert]')] : [];
  wait.forEach(x => x.classList.add('pgWait'));
  inert.forEach(x => {
    x.inert = false;
  });
  if (wait.length) document.body.classList.remove('modal-on');
  under?.classList.add('pgUnder');
  document.querySelector('main').append(w);
  w.classList.remove('hide', 'pgUnder');
  SEITEN.stack.push(w);
  document.body.classList.add('pgOn');
  let quiet = false;
  const mo = new MutationObserver(() => {
    if (w.classList.contains('hide')) done();
  });
  function done() {
    if (!w.__done) return;
    w.__done = null;
    mo.disconnect();
    dismiss.onclick = click;
    SEITEN.stack = SEITEN.stack.filter(x => x !== w);
    SEITEN.stack.at(-1)?.classList.remove('pgUnder');
    if (!SEITEN.stack.length) document.body.classList.remove('pgOn');
    wait.forEach(x => x.classList.remove('pgWait'));
    if (quiet) wait.forEach(x => x.__close?.());
    else if (wait.length) {
      inert.forEach(x => {
        x.inert = true;
      });
      document.body.classList.add('modal-on');
    }
    if (onDone) onDone(quiet);
    if (quiet) return;
    window.scrollTo(0, y);
    // Wurde die Reihe darunter neu gezeichnet, ist es dieselbe Kachel an derselben Stelle.
    const td = opener?.dataset?.td,
      ziel = opener?.isConnected ? opener : td && document.querySelector(`[data-td="${CSS.escape(td)}"]`);
    if (ziel && ziel !== document.body) ziel.focus?.({ preventScroll: true });
  }
  w.__done = done;
  w.__close = () => {
    w.classList.add('hide');
    done();
  };
  w.__drop = () => {
    quiet = true;
    w.classList.add('hide');
    done();
  };
  mo.observe(w, { attributes: true, attributeFilter: ['class'] });
  dismiss.onclick = w.__close;
  window.scrollTo(0, 0);
  dismiss.focus({ preventScroll: true });
  return w;
}
// Bereichswechsel: alles schließen, ohne Fokus und Scrollstand des alten Bereichs wiederherzustellen.
function pgClear() {
  while (SEITEN.stack.length) SEITEN.stack.at(-1).__drop();
}
document.addEventListener('keydown', e => {
  const w = SEITEN.stack.at(-1);
  if (e.key !== 'Escape' || !w || document.body.classList.contains('modal-on') || e.defaultPrevented) return;
  e.preventDefault();
  w.__close();
});
