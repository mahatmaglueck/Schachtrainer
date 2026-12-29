'use strict';
/* Fehler nicht mehr still verschlucken: gesammelt (gleiche Meldung nur einmal, mit Zähler),
   in der Konsole und im Protokoll (⋯ → Protokoll) sichtbar */
const STERR = [];
function stErr(e, w) {
  try {
    const m = String((e && (e.message || e.reason)) || e || '?').slice(0, 200),
      o = STERR.find(x => x.m == m);
    if (o) {
      o.n++;
      return;
    }
    STERR.push({
      m,
      w: w || '',
      at: String((e && e.stack) || '')
        .split('\n')
        .slice(1, 2)
        .join('')
        .trim()
        .slice(0, 160),
      n: 1,
    });
    if (STERR.length > 60) STERR.shift();
    console.debug('[Schachtrainer]', w || '', e);
    if (typeof log == 'function' && typeof $ == 'function' && $('zlogsheet')) log('Fehler', (w ? w + ': ' : '') + m);
  } catch (x) {}
}
window.addEventListener('error', e => stErr(e.error || e.message, 'Unerwartet'));
window.addEventListener('unhandledrejection', e => stErr(e.reason, 'Promise'));
/* Hell/Dunkel wie die Nextcloud (Rahmenseite liest das Design der Hauptseite); „Standard“ = wie das Gerät */
(function () {
  try {
    if (window.parent === window) return;
    const b = window.parent.document.body;
    if (!b) return;
    const t = (b.getAttribute('data-themes') || '') + ' ' + [...b.attributes].map(a => a.name).join(' ');
    const m = /\bdark\b|theme-dark/.test(t) ? 'dark' : /\blight\b|theme-light/.test(t) ? 'light' : '';
    if (m) document.documentElement.classList.add('th-' + m);
  } catch (e) {}
})();
const DATA = __DATA__;
const $ = id => document.getElementById(id);
const G = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
  VS = '︎';
const fmt = p => (p < 1 ? String(p).replace('.', ',') : Math.round(p)) + ' %';
const ls = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : v;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
      stErr(e);
    }
  },
};
/* Persönliche Einstellungen der Nextcloud (früher das Zahnrad): beim Start übernehmen, Änderungen in der App zurückmelden */
const UIK = {
  'ot-fx': 'fx',
  'ot-sound': 'sound',
  'ot-pieces': 'pieces',
  'ot-lang': 'lang',
  'ot-zen': 'zen',
  'ot-zughilfe': 'zughilfe',
  'ot-zugtiefe': 'zugtiefe',
  'ot-zsolve': 'solve',
  'ot-hjlock': 'hjlock',
  'ot-coach': 'coach',
  'ot-coach-on': 'coachOn',
  'ot-stgall': 'stgall',
  'ot-favs': 'favs',
  'ot-arch': 'arch',
};
try {
  const u = window.__NC && window.__NC.ui;
  if (u && typeof u == 'object')
    for (const [lk, uk] of Object.entries(UIK)) if (u[uk] != null) localStorage.setItem(lk, String(u[uk]));
} catch (e) {
  stErr(e);
}
// Figurensatz vor dem ersten Zeichnen setzen (Farben und Bilder in src/figuren.css)
const LOOKS = ['geschnitzt', 'klar', 'bauernhain'];
const lookId = () => {
  const v = ls.get('ot-pieces', 'geschnitzt');
  return LOOKS.includes(v) ? v : LOOKS[0];
};
document.documentElement.dataset.pieces = lookId();
if (window.__NC) {
  const s0 = ls.set;
  let tq = {},
    tt = 0;
  // Hat sich in einem anderen Tab ein anderes Konto angemeldet, schreibt dieser Tab nichts mehr in dessen Stand.
  const mine = () => !window.__NC.uid || ls.get('ot-konto') === window.__NC.uid;
  ls.set = (k, v) => {
    if (!mine()) return;
    s0(k, v);
    if (UIK[k]) {
      tq[UIK[k]] = String(v);
      clearTimeout(tt);
      tt = setTimeout(() => {
        const b = tq;
        tq = {};
        fetch('api/ui', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(b),
        }).catch(() => {});
      }, 800);
    }
  };
}
