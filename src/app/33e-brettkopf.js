/* ================= Kopf am Brett =================
   Jede Brettansicht hat denselben Kopf in einer Zeile: links der Pfeil zurück, in der Mitte Titel und Stand, rechts der Fokusknopf
   (docs/design.md, „Rückweg am Brett“). Wohin der Pfeil führt, steht in title und für Vorleseprogramme im Knopf.
   Es gibt immer nur einen Titel: #otitle und #oprogtx ziehen in den sichtbaren Kopf um und beim Verlassen zurück. */
function bdBack(button, label) {
  button.classList.add('btn', 'bdBack');
  button.title = label;
  button.innerHTML = icon('chevron', 'tdLeft') + '<span class="vh">' + esc(label) + '</span>';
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
bdBack($('spsetx'), trRaw('Zur Übersicht'));
bdBack($('spback'), trRaw('Zur Spielauswahl'));
