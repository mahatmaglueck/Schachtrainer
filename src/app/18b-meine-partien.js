/* ===== Profil → Partien: der einzige Ort für Spielkonten, Import und Partienliste =====
   Öffnet über die Karte „Alle Partien“ im Profil (#pview in #tview). Andere Bereiche verweisen nur hierher (data-pvgo, goPartien).
   Die Liste (#gld) und die Abruflogik stammen aus server_list.js (srvPv…), ohne Server bleibt der PGN-Weg. */
// open: Die Analyse wurde aus der Liste oder aus einem Profil geöffnet, dorthin führt ihr Zurück-Pfeil.
function goPartien() {
  PV.on = true;
  if (view !== 'coach') setView('coach');
  pgClear();
  prTab('games');
  window.scrollTo(0, 0);
  $('pvh')?.focus({ preventScroll: true });
}
function pvApply() {
  const tv = $('tview');
  if (!tv) return;
  tv.classList.toggle('pvon', PV.on);
  tv.dataset.prtab = PV.on ? 'games' : 'over';
  $('pview').classList.toggle('hide', !PV.on);
  if (PV.on) pvRender();
}
function pvBack() {
  prTab('over');
  // Der Stand des Index kann sich inzwischen geändert haben.
  prMine();
  window.scrollTo(0, PRT.y || 0);
  $('prMine').querySelector('[data-td=all]')?.focus({ preventScroll: true });
}
function pvRender() {
  ixlMalen();
  if (typeof srvPvRender === 'function') {
    srvPvRender();
    return;
  }
  $('pvnames').innerHTML =
    `<p class="hint">${esc(stT(['Ohne deine Nextcloud kannst du eine PGN-Datei ohne Konto öffnen.', 'Without your server you can open a PGN file without an account.']))}</p>`;
  $('pvgo').classList.add('hide');
  $('pvacct').classList.add('hide');
}
$('pvacct').onclick = () => gTab('acc');
$('pvpgn').onclick = () => gTab('pgn');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pvgo]');
  if (b) {
    e.preventDefault();
    goPartien();
  }
});
/* Der Reiter „Profil“ führt immer zur Profil-Übersicht zurück */
document.querySelector('#sw [data-v="trainer"]')?.addEventListener(
  'click',
  () => {
    PV.on = false;
    PRT.me = 'over';
    PRT.y = 0;
    setTimeout(() => prTab('over'), 0);
  },
  true,
);
