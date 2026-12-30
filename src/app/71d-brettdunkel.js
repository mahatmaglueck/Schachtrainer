/* ================= Dunkler Bildschirm beim Spielen auf dem Brett (Wunsch von René, 26.12.2026) =================
   Ganz aus darf das Display nicht sein, sonst friert der Browser die Seite ein und das Brett ist weg. Deshalb wird es schwarz:
   Auf OLED-Displays leuchtet dann fast nichts. Zu lesen ist nur, wer am Zug ist, was auf dem Brett zu tun ist und die Uhr.
   Ein Tipp macht es wieder hell, das Ende der Partie auch.
   Der Weg dorthin ist der Knopf oben rechts: erster Klick Zen, zweiter Klick dunkel, dann ein Tipp zurück zur normalen Ansicht. */
const ED = { takt: 0, seit: 0 };
// Das Zeichen der App (img/app.svg). Bei einer Fehlstellung wird es rot und trägt ein Ausrufezeichen.
const ED_LOGO =
  '<svg class="edLogo" viewBox="-2 0 30 28" aria-hidden="true"><path d="' +
  APP_SPRINGER +
  '"/><g><circle cx="21.5" cy="20.5" r="6"/><path d="M21.5 17.2v3.8M21.5 23.7v.01"/></g></svg>';
// Beim Üben bleibt es hell: Dort steht auf dem Bildschirm, was gefragt ist.
const edSpiel = () => {
  const S = ebSpiel();
  return S?.uebung ? null : S;
};
const edAn = () => !!$('ebDunkel');
// Macht der nächste Klick oben rechts dunkel? Nur, solange das Brett in einer Partie mitspielt. Wer Zen abgeschaltet hat, kommt direkt hin.
function edBereit() {
  return (ZEN.on || !zenAllowed()) && BG.zustand === 'an' && !!edSpiel();
}
function edOben() {
  if (!zenAllowed()) $('zentop').classList.toggle('hide', !edBereit());
  zenLabel();
}
function edAuf() {
  if (edAn() || !edSpiel()) return;
  const el = document.createElement('button');
  el.type = 'button';
  el.id = 'ebDunkel';
  el.innerHTML = '<span>' + ED_LOGO + '<b></b><i></i><small></small></span>';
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
  zenOff();
  $('zentop').focus({ preventScroll: true });
}
function edMalen() {
  const el = $('ebDunkel');
  if (!el) return;
  const S = edSpiel();
  if (!S || (BG.zustand !== 'an' && BG.zustand !== 'sucht' && !BG.versucht())) return edZu();
  const sag = (wo, t) => {
      const x = el.querySelector(wo);
      if (x.textContent !== t) x.textContent = t;
    },
    uhr =
      mode === 'play' && ckOn()
        ? ckFmt(ckLeft(side)) + ' · ' + ckFmt(ckLeft(side === 'w' ? 'b' : 'w'))
        : mode === 'duo' && ZZ.tc !== 'off'
          ? ['w', 'b'].map(c => ckFmt(zzRest(c))).join(' · ')
          : '';
  sag(
    'b',
    EB.text || (S.beide ? zzStand() : S.g.turn() === S.ich ? stT(['Du bist am Zug', 'Your move']) : T('ed.warte')),
  );
  sag('i', uhr);
  // Steht eine Figur falsch, sieht man das rote Logo auch aus dem Augenwinkel. Ein halb gespielter Zug ist kein Fehler.
  el.classList.toggle('falsch', !!EB.fehl && !EB.fehl.offen);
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
  edOben();
  edMalen();
});
