/* ================= Stimme am Brett aus und an, Satz noch einmal hören =================
   Wunsch von René, 31.12.2026 (#354): Mitten in der Partie nur noch Text, bei jedem Trainer, Bot und Gegner. Die Zeile steht unter „Mehr“
   und stellt dieselbe Einstellung um wie „Stimmen“ in den persönlichen Einstellungen. Ein Tipp auf eine Sprechblase lässt die Person
   ihren Satz noch einmal sprechen, auch bei ausgeschalteter Stimme, denn dann hat man sie darum gebeten. Ohne Aufnahme bleibt es beim Text. */
// In Partien gegen Menschen spricht niemand, dort gibt es nichts abzustellen.
stDa = () => {
  if (!vlCoachCan() || ['match', 'lichess'].includes(mode)) return '';
  const an = vlCoachOn(),
    t = T(an ? 'vl.aus' : 'vl.an');
  return `<button type="button" class="kr" data-kr="stimme" aria-label="${esc(t)}" title="${esc(t)}">${icon(an ? 'soundOff' : 'sound')}</button>`;
};
function stUm() {
  const voices = vlCoachOn() ? '0' : '1';
  window.__NC.ui = { ...window.__NC.ui, voices };
  // Wer gerade spricht, hört sofort auf. Eine Geschichte liest weiter vor, die hat man selbst gestartet.
  if (voices === '0' && !VL.k) vlStop();
  api('/api/ui', { method: 'PUT', body: JSON.stringify({ voices }) }).catch(stErr);
  krPaint();
}
for (const row of [$('spKreise'), $('zkreise')])
  row.addEventListener('click', e => {
    if (e.target.closest('[data-kr="stimme"]')) stUm();
  });
// Die angetippte Sprechblase, wenn dort jemand sprechen kann. Neben der Blase blättert ein Tipp weiter durch die Züge (tapZone).
// Knöpfe, Züge zum Antippen und zugeklappte Teile behalten ihre Aufgabe.
stBlase = e =>
  !vlCoachCan() ||
  !e.target.closest?.('.cotx,.obtx') ||
  e.target.closest('button,a,input,textarea,select,summary,label,[role=button],[tabindex],[data-m]')
    ? null
    : e.target.closest(VLB_BLASEN + VLB_CARD);
document.addEventListener('click', e => {
  const el = stBlase(e);
  // Wer Text markiert, will ihn nicht hören. Läuft gerade eine Geschichte, redet niemand dazwischen.
  if (!el || VL.k || el.querySelector('[data-typing]') || String(getSelection())) return;
  const ids = vlFind(vlWho(el.dataset.voice), vlRead(el));
  if (!ids.length) return;
  VLB.q = [];
  VL.say = null;
  vlSpeak(ids, vlRolle(el));
});
