/* ================= Kopf am Brett =================
   Jede Brettansicht hat denselben Kopf in einer Zeile: links der Pfeil zurück wie auf jeder Seite, in der Mitte Titel und Stand, rechts der Fokusknopf
   (docs/design.md, „Rückweg am Brett“). Wohin er führt, steht in title und für Vorleseprogramme im Namen.
   Es gibt immer nur einen Titel: #otitle und #oprogtx ziehen in den sichtbaren Kopf um und beim Verlassen zurück. */
function bdBack(button, label) {
  button.classList.add('btn', 'bdBack');
  button.title = label;
  button.setAttribute('aria-label', pgZiel(label));
  button.innerHTML = pgIn();
}
function bdHeadClear() {
  const title = $('bdTitle');
  if (!title) return;
  document.querySelector('.bwrap .otop').prepend($('otitle'));
  // Zusatzmenü der eigenständigen Fassung, sonst ginge es mit dem Kopf verloren.
  if ($('zmore')) document.querySelector('.bwrap .otop').append($('zmore'));
  document.querySelector('.bwrap .zeval').append($('oprogtx'));
  document.querySelector('#zen .ztop').append($('ztitletx'));
  $('zeval').append($('zevaltx'));
  title.remove();
}
function bdHead(back) {
  if ($('bdTitle')?.previousElementSibling === back) return;
  bdHeadClear();
  const title = document.createElement('div');
  title.id = 'bdTitle';
  title.append(...(view === 'game' ? [$('ztitletx'), $('zevaltx')] : [$('otitle'), $('oprogtx')]));
  back.after(title);
}
bdBack($('spback'), trRaw('Zur Spielauswahl'));
/* Nichts zweimal sagen: Steht der Name der Aufgabe schon im Titel oder beginnt der Trainer mit der Farbe am Zug, entfällt die Zeile. */
function bdDoppelt() {
  const l = $('trainingLabel'),
    farbe = $('oside').textContent.trim(),
    sagt = $('otext').querySelector('.cotx p,[data-say]')?.textContent.trim() || '';
  if (l?.textContent && $('otitle').textContent.startsWith(l.textContent)) l.textContent = '';
  if (farbe && sagt.startsWith(farbe)) $('oside').textContent = '';
}
{
  const d0 = draw;
  draw = function () {
    const r = d0.apply(this, arguments);
    bdDoppelt();
    return r;
  };
}
