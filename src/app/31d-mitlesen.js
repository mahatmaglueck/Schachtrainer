/* ================= Mitlesen (Wunsch von René, 26.12.2026) =================
   Das Titelbild einer Szene bleibt oben stehen (.mitB), der Text gleitet langsam dahinter weg.
   Still läuft er knapp unter dem üblichen Lesetempo, damit niemand hinterherhetzt. Beim Vorlesen folgt er der Stimme.
   Wer selbst scrollt, übernimmt: Still bleibt es dann stehen, beim Vorlesen geht es mit dem nächsten Absatz wieder mit.
   Wer im System weniger Bewegung eingestellt hat, bekommt keine. */
const ML = { k: '', el: null, still: false, folgt: false, ab: 0, pos: 0, zeit: 0, raf: 0 };
const ML_ZEICHEN = 11,
  ML_ANFANG = 3500,
  ML_RUHE = matchMedia('(prefers-reduced-motion: reduce)');
// k: Szene. Neu gezeichnet bleibt es bei dem, was der Leser zuletzt wollte.
function mlStart(k, el) {
  if (ML.k !== k) Object.assign(ML, { k, still: true, folgt: false, ab: performance.now() + ML_ANFANG });
  ML.el = el;
  mlLos();
}
function mlLos() {
  if (ML.raf || ML_RUHE.matches || !(ML.still || ML.folgt)) return;
  ML.pos = window.scrollY;
  ML.zeit = performance.now();
  ML.raf = requestAnimationFrame(mlBild);
}
const mlSpricht = () => VL.k && VL.au && !VL.au.paused;
// Unterkante des stehenden Bilds und Oberkante dessen, was unten fest steht: Dazwischen liest man.
function mlFenster() {
  const b = ML.el.querySelector('.mitB') || document.querySelector('#hview .mitB'),
    unten = [...ML.el.querySelectorAll('.hjbtns'), $('sw')]
      .map(e => e?.getBoundingClientRect())
      .filter(r => r?.height && r.top > window.innerHeight / 2);
  return {
    oben: b ? Math.max(0, b.getBoundingClientRect().bottom) : 0,
    unten: Math.min(window.innerHeight, ...unten.map(r => r.top)),
  };
}
function mlBild(jetzt) {
  ML.raf = 0;
  if (!ML.el?.isConnected || !ML.el.getClientRects().length) {
    ML.k = '';
    return;
  }
  const dt = Math.min(0.1, (jetzt - ML.zeit) / 1000);
  ML.zeit = jetzt;
  // Jemand anderes hat gescrollt, etwa die App selbst: von dort weiter.
  if (Math.abs(window.scrollY - ML.pos) > 2) ML.pos = window.scrollY;
  let y = ML.pos;
  if (mlSpricht()) {
    const p = ML.el.querySelector('.vlOn');
    if (p && ML.folgt) {
      const r = p.getBoundingClientRect(),
        teil = VL.au.duration > 0 ? VL.au.currentTime / VL.au.duration : 0,
        fehlt = r.top - mlFenster().oben - 28 + teil * r.height;
      y += Math.max(-420 * dt, Math.min(420 * dt, fehlt * (1 - Math.exp(-1.6 * dt))));
    }
  } else if (ML.still && jetzt > ML.ab && !document.hidden && !document.body.classList.contains('modal-on')) {
    const { oben, unten } = mlFenster(),
      L = [...ML.el.querySelectorAll('.hjp,.cobub')],
      p = L.find(e => e.getBoundingClientRect().bottom > oben + 4);
    // Ist der Rest ganz zu sehen, gibt es nichts mehr nachzuschieben.
    if (!p || L.at(-1).getBoundingClientRect().bottom <= unten) ML.still = false;
    else y += dt * Math.max(4, Math.min(22, (p.offsetHeight * ML_ZEICHEN) / Math.max(20, p.textContent.length)));
  }
  if (y !== ML.pos) {
    ML.pos = Math.max(0, y);
    window.scrollTo(0, ML.pos);
  }
  if (ML.still || ML.folgt) ML.raf = requestAnimationFrame(mlBild);
}
// Ein neuer Absatz wird vorgelesen.
function mlFolgen(p) {
  ML.still = false;
  if (!ML.el?.contains(p)) return p.scrollIntoView({ block: 'nearest' });
  ML.folgt = true;
  if (!ML_RUHE.matches) return mlLos();
  // Ohne Bewegung: nur weiterspringen, wenn der Absatz nicht ganz zu sehen ist.
  const r = p.getBoundingClientRect(),
    f = mlFenster();
  if (r.top < f.oben || r.bottom > f.unten) window.scrollBy(0, r.top - f.oben - 12);
}
function mlHand() {
  ML.still = ML.folgt = false;
}
// Tipp auf einen Absatz ohne Aufnahme: anhalten und weitergleiten lassen
function mlTipp() {
  ML.still = !ML.still;
  ML.ab = 0;
  mlLos();
}
for (const t of ['wheel', 'touchmove']) window.addEventListener(t, mlHand, { passive: true });
window.addEventListener('keydown', e => {
  if (
    ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key) &&
    !e.target.closest('button,input,textarea,a')
  )
    mlHand();
});
