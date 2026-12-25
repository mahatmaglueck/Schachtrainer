/* ================= Die Fenster =================
   Neue Partie (#ngw, 12-uhr-analysebrett-zen.js), Person wählen, Bestätigen, Teilen, dazu einmal „Woher kommst du?“ (31a-willkommen.js). Mehr gibt es nicht (docs/design.md, „Fenster“).
   Alle: Escape und Kreuz schließen, der Fokus bleibt im Fenster und kehrt danach zurück. */

/* Bestätigen. Liefert true oder false. Der Fokus steht immer auf „Abbrechen“.
   o: text, yes, no, icon, danger (nicht umkehrbar), yes:false nur Hinweis.
   run: Aufgabe, die gelingen muss, bevor das Fenster schließt. Scheitert sie, steht fail im Fenster und man kann es erneut versuchen.
   done: läuft nach dem Schließen im selben Zug. */
function askBox(title, o = {}) {
  return new Promise(resolve => {
    let ok = false,
      running = false;
    const w = hjModal(
      'askw',
      (o.icon ? icon(o.icon) + ' ' : '') + esc(title),
      (o.text ? '<p>' + esc(o.text) + '</p>' : '') +
        '<div class="askBtns"><button type="button" class="btn' +
        (o.back ? ' pri' : '') +
        '" data-no>' +
        esc(o.no || (o.yes === false ? T('tour.back') : trRaw('Abbrechen'))) +
        '</button>' +
        (o.yes === false
          ? ''
          : '<button type="button" class="btn ' +
            (o.danger ? 'danger' : 'pri') +
            '" data-yes>' +
            esc(o.yes) +
            '</button>') +
        '</div><p class="hint" role="alert"></p>',
      () => {
        if (!running) resolve(ok);
      },
    );
    const no = w.querySelector('[data-no]'),
      yes = w.querySelector('[data-yes]'),
      error = w.querySelector('[role=alert]');
    const finish = () => {
      running = false;
      ok = true;
      if (w.contains(yes) && w.__done) w.__close();
      resolve(true);
      o.done?.();
    };
    // back: Der linke Knopf führt selbst irgendwohin. Kreuz, Escape und daneben tippen schließen nur.
    no.onclick = () => {
      if (!w.__done) return;
      w.__close();
      o.back?.();
    };
    no.focus({ preventScroll: true });
    if (!yes) return;
    yes.onclick = () => {
      if (yes.disabled || !w.__done) return;
      yes.disabled = true;
      if (!o.run) return finish();
      running = true;
      error.textContent = '';
      Promise.resolve()
        .then(o.run)
        .then(finish, e => {
          stErr(e);
          running = false;
          if (!w.contains(yes) || !w.__done) return resolve(false);
          yes.disabled = false;
          error.textContent = o.fail || T('rn.fail');
        });
    };
  });
}

/* Teilen: Rätsel, Aufgabe, Stellung. Der Aufrufer füllt den Inhalt. */
function shareBox(title, body = '') {
  return hjModal('sow', icon('link') + ' ' + esc(title), body);
}

/* Person wählen: Gegner, Trainer oder Spieler suchen. nodes sind feste Bausteine aus dem Gerüst.
   Sie ziehen für die Dauer der Auswahl um und kehren an ihren Platz zurück. */
function personBox(kind, title, nodes, onDone) {
  const homes = nodes.map(n => [n, n.parentElement]);
  const w = hjModal('personw', esc(title), '', () => {
    homes.forEach(([n, home]) => home.prepend(n));
    onDone?.();
  });
  w.dataset.kind = kind;
  w.querySelector('.ced-b').append(...nodes);
  return w;
}
const personOpen = kind => {
  const w = $('personw');
  return !!w?.__done && w.dataset.kind === kind;
};

// Verschwindet der gedrückte Knopf, liegt der Fokus nirgends mehr. Escape gehört dann trotzdem dem obersten Fenster.
document.addEventListener(
  'keydown',
  e => {
    if (e.key !== 'Escape' || e.defaultPrevented || document.activeElement !== document.body) return;
    const open = [...document.querySelectorAll('.cedw:not(.hide,.pgWait)')].filter(w => w.__done),
      top = open.find(w => w.id === 'askw') || open.at(-1);
    if (!top) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    top.__close();
  },
  true,
);
