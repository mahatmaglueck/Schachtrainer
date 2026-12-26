/* ================= Dunkler Bildschirm beim Spielen auf dem Brett (Wunsch von René, 26.12.2026) =================
   Ganz aus darf das Display nicht sein, sonst friert der Browser die Seite ein und das Brett ist weg. Deshalb wird es schwarz:
   Auf OLED-Displays leuchtet dann fast nichts. Zu lesen ist nur, wer am Zug ist, was auf dem Brett zu tun ist und die Uhr.
   Ein Tipp macht es wieder hell, das Ende der Partie auch. */
const ED = { takt: 0, seit: 0 };
const edAn = () => !!$('ebDunkel');
// Den Knopf gibt es nur, solange das Brett in einer Partie mitspielt.
const edKnopf = () => {
  const t = T('ed.an');
  return BG.zustand === 'an' && ebSpiel()
    ? `<button type="button" class="kr" data-kr="dunkel" aria-label="${esc(t)}" title="${esc(t)}">${icon('moon')}</button>`
    : '';
};
function edAuf() {
  if (edAn() || !ebSpiel()) return;
  const el = document.createElement('button');
  el.type = 'button';
  el.id = 'ebDunkel';
  el.innerHTML = '<span><b></b><i></i><small></small></span>';
  el.onclick = () => edZu();
  document.body.append(el);
  el.focus({ preventScroll: true });
  // Im Vollbild verschwinden auch die Leisten von Nextcloud und Android. Geht das nicht, bleibt wenigstens die App dunkel.
  el.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  ED.seit = Date.now();
  ED.takt = setInterval(edMalen, 1000);
  edMalen();
}
function edZu() {
  const el = $('ebDunkel');
  if (!el) return;
  clearInterval(ED.takt);
  if (document.fullscreenElement === el) document.exitFullscreen().catch(() => {});
  el.remove();
  $('spKreise').querySelector('[data-kr=dunkel]')?.focus({ preventScroll: true });
}
function edMalen() {
  const el = $('ebDunkel');
  if (!el) return;
  const S = ebSpiel();
  if (!S || (BG.zustand !== 'an' && BG.zustand !== 'sucht' && !BG.versucht())) return edZu();
  const sag = (wo, t) => {
      const x = el.querySelector(wo);
      if (x.textContent !== t) x.textContent = t;
    },
    uhr = mode === 'play' && ckOn() ? ckFmt(ckLeft(side)) + ' · ' + ckFmt(ckLeft(side === 'w' ? 'b' : 'w')) : '';
  sag('b', EB.text || (S.g.turn() === S.ich ? stT(['Du bist am Zug', 'Your move']) : T('ed.warte')));
  sag('i', uhr);
  sag('small', T('ed.hell'));
  // Jede Minute an eine andere Stelle, damit sich nichts einbrennt
  el.dataset.platz = Math.floor((Date.now() - ED.seit) / 60000) % 4;
}
// Mit der Zurück-Geste verlässt man das Vollbild. Dann soll es auch wieder hell sein.
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && edAn()) edZu();
});
document.addEventListener(
  'keydown',
  e => {
    if (e.key === 'Escape' && edAn()) {
      e.stopPropagation();
      edZu();
    }
  },
  true,
);
BG.hoeren(art => {
  if (art !== 'zustand') return;
  krPaint();
  edMalen();
});
