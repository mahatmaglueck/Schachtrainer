/* ================= Brett-Layout ab 700 px (Designentscheidung 09) =================
   Unter 700 px bleibt alles wie bisher. 700–959: eine Spalte, Brettkante aus verfügbarer Höhe.
   Ab 960 (wenn Brett ≥ 384 und rechts ≥ 344 passen): links nur das Brett, rechts im Seitenbereich #bside zuerst die Zugleiste,
   direkt darunter die Kreise (Wunsch von René, 30.12.2026), dann Zugrecht/Aufgabe (#ocard), Wertung und Spielzeilen, darunter #info. Dieselben Knoten werden verschoben,
   nie kopiert. Gemessen wird nur bei Ansichts-, Modus-, Größen- oder Sprachwechsel – nicht beim Zug oder Uhrtick. */
const BL = {
  ids: [
    'nav',
    'spKreise',
    'tagesziel',
    'openingLesson',
    'ocard',
    'spAlt',
    'bdTool',
    'mtTools',
    'mtchat',
    'colrow',
    'corow',
    'botTools',
    'promo',
    'msg',
    'stat',
  ],
  mode: '',
  unten: null,
  raf: 0,
};
function blActive() {
  const g = $('grid');
  return (
    !!g &&
    !g.classList.contains('hide') &&
    !document.body.classList.contains('spsel') &&
    !!document.querySelector('.bwrap .bbox')
  );
}
function blWide() {
  return window.matchMedia && matchMedia('(min-width:700px)').matches;
}
// Dieselbe Seitenbreite wie überall (--page und Seitenrand aus trainer.html)
const blInner = () => Math.min(1160, window.innerWidth - 32);
function blTwoFits() {
  const m = document.querySelector('main');
  if (!m) return false;
  const cs = getComputedStyle(m),
    w = blInner();
  return window.matchMedia('(min-width:960px)').matches && w - 24 - 344 >= 384;
}
function blPlace(two, on) {
  const box = document.querySelector('.bwrap>.bbox');
  if (!box) return;
  const bw = box.parentElement,
    act = document.activeElement;
  let side = $('bside');
  // Was zwischen Brett und Zugleiste steht, etwa die Uhr, bleibt immer beim Brett.
  if ($('nav').parentElement === bw) BL.unten = $('nav').previousElementSibling;
  if (two) {
    if (!side) {
      side = document.createElement('div');
      side.id = 'bside';
      side.className = 'bside';
    }
    if (side.parentElement !== $('grid')) $('grid').insertBefore(side, $('info'));
    BL.ids.forEach(id => {
      const e = $(id);
      if (e && e.parentElement !== side) side.appendChild(e);
    });
  } else {
    let ref = BL.unten;
    BL.ids.forEach(id => {
      const e = $(id);
      if (!e) return;
      if (e.parentElement !== bw || e.previousElementSibling !== ref) ref.after(e);
      ref = e;
    });
  }
  // Wertung nach den Aktionen (ab 700 px); auf dem Handy bleibt sie wie bisher in der Karte. Vor dem Entfernen von #bside umhängen.
  const tr = $('tacrate'),
    pr = $('preprow'),
    oc = $('ocard');
  if (tr && pr && oc) {
    if (on) {
      if (tr.previousElementSibling !== oc) oc.after(tr);
    } else if (tr.parentElement !== oc) oc.appendChild(tr);
  }
  if (!two && side) side.remove();
  if (act && act !== document.body && document.activeElement !== act && act.isConnected)
    try {
      act.focus({ preventScroll: true });
    } catch (e) {
      stErr(e);
    }
}
function blMeasure(two) {
  const box = document.querySelector('.bwrap .bbox');
  if (!box) return;
  const m = document.querySelector('main'),
    H = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
  const inner = blInner();
  const W = two ? inner - 24 - 344 : Math.min(inner, (m ? m.clientWidth : window.innerWidth) - 32);
  const Y = box.getBoundingClientRect().top + window.scrollY;
  // U: notwendige Elemente unter dem Brett im linken Stapel (zwei Spalten: höchstens die Uhr)
  let U = 0;
  for (let e = box.nextElementSibling; e; e = e.nextElementSibling) {
    if (!e.getClientRects().length) continue;
    const cs = getComputedStyle(e);
    U += e.offsetHeight + parseFloat(cs.marginTop || 0) + parseFloat(cs.marginBottom || 0) + 8;
  }
  if (!two) {
    const zh = document.querySelector('#ocard>.zhead');
    if (zh && zh.getClientRects().length) U = Math.max(0, U - zh.offsetHeight);
  }
  let k = 8 * Math.floor(Math.min(640, W, H - Y - U - 24) / 8);
  if (k < 384) k = Math.min(384, 8 * Math.floor(W / 8));
  document.body.style.setProperty('--bk', k + 'px');
}
function blLayout() {
  BL.raf = 0;
  try {
    bzLayout();
  } catch (e) {
    stErr(e, 'Analyse-Layout');
  }
  const on = blActive() && blWide(),
    two = on && blTwoFits(),
    mode = on ? (two ? '2' : '1') : '';
  document.body.classList.toggle('brett1', mode === '1');
  document.body.classList.toggle('brett2', mode === '2');
  if (mode !== BL.mode) {
    blPlace(mode === '2', !!mode);
    BL.mode = mode;
  }
  if (!on) {
    document.body.style.removeProperty('--bk');
    return;
  }
  blMeasure(two);
  try {
    const b = $('board');
    if (b && b.__cg) {
      b.__cg.redrawAll();
      efMalen();
    }
  } catch (e) {
    stErr(e);
  }
  try {
    syncTopAction();
  } catch (e) {
    stErr(e);
  }
}
/* Analysebrett #zboard (Partieanalyse, Fehler-Puzzle) ab 700 px: 700–959 eine Spalte mit Aufgabe über dem Brett,
   ab 960 Erklärung (.zcard) und Aktionen (.zfoot) rechts neben dem Brett, die Detailstatistik (#gmain) darunter.
   Nur CSS-Raster (body.zen1/zen2), keine verschobenen Knoten: #zen-Selektoren bleiben gültig. */
const BZ = { mode: '' };
function bzActive() {
  const z = $('zen');
  return !!z && !z.classList.contains('hide') && z.classList.contains('inline') && !!z.getClientRects().length;
}
function bzLayout() {
  const on = bzActive() && blWide(),
    two = on && blTwoFits(),
    mode = on ? (two ? '2' : '1') : '';
  document.body.classList.toggle('zen1', mode === '1');
  document.body.classList.toggle('zen2', mode === '2');
  BZ.mode = mode;
  if (!on) {
    document.body.style.removeProperty('--zk');
    return;
  }
  const box = $('zen').querySelector('.zbbox'),
    H = (window.visualViewport && window.visualViewport.height) || window.innerHeight,
    inner = blInner();
  const W = two ? inner - 24 - 344 : Math.min(inner, window.innerWidth - 32),
    Y = box.getBoundingClientRect().top + window.scrollY;
  // U: sichtbare Elemente unter dem Brett. In zwei Spalten steht dort nichts, alles liegt rechts daneben.
  let U = 0;
  const below = two ? [] : [$('znav'), $('zact')];
  for (const e of below) {
    if (e && e.getClientRects().length) U += e.offsetHeight + 12;
  }
  let k = 8 * Math.floor(Math.min(640, W, H - Y - U - 24) / 8);
  if (k < 384) k = Math.min(384, 8 * Math.floor(W / 8));
  document.body.style.setProperty('--zk', k + 'px');
  try {
    const b = $('zboard');
    if (b && b.__cg) {
      b.__cg.redrawAll();
      efMalen();
    }
  } catch (e) {
    stErr(e);
  }
}
function blQueue() {
  if (BL.raf) return;
  BL.raf = requestAnimationFrame(() => {
    try {
      blLayout();
    } catch (e) {
      stErr(e, 'Brett-Layout');
    }
  });
}
window.addEventListener('resize', blQueue);
/* Das stehende Brett (trainer.html) scrollt mit, solange jemand darunter tippt oder ein hohes Feld offen ist. Zurück geht es
   erst, wenn das Brett ohnehin an seinem Platz zu sehen ist. Sonst spränge es über den Knopf, den man gerade antippt. */
function blFrei() {
  document.body.classList.add('brettFrei');
}
function blTippt() {
  const e = document.activeElement;
  return (
    !!e?.closest?.('.bwrap,.zen.inline') && e.matches('textarea,input:not([type=checkbox],[type=radio],[type=range])')
  );
}
function blHalt() {
  if (!document.body.classList.contains('brettFrei') || blTippt() || document.querySelector('.bdHoch')) return;
  const b = [...document.querySelectorAll('.bwrap>.bbox,#zen .zbbox')].find(e => e.offsetParent);
  if (!b || b.getBoundingClientRect().top >= 0) document.body.classList.remove('brettFrei');
}
document.addEventListener('focusin', () => blTippt() && blFrei());
document.addEventListener('focusout', () => setTimeout(blHalt));
window.addEventListener('scroll', blHalt, { passive: true });
try {
  window.visualViewport && window.visualViewport.addEventListener('resize', blQueue);
} catch (e) {
  stErr(e);
}
{
  const v0 = setView0;
  setView0 = function () {
    const r = v0.apply(this, arguments);
    bdCheck();
    blQueue();
    return r;
  };
}
{
  const s0 = setMode;
  setMode = function () {
    const r = s0.apply(this, arguments);
    bdCheck();
    blQueue();
    return r;
  };
}
// Eine andere Aufgabe schließt das Feld der vorigen.
{
  const d0 = draw;
  draw = function () {
    const r = d0.apply(this, arguments);
    bdCheck();
    blHalt();
    return r;
  };
}
{
  const p0 = renderPuzzle;
  renderPuzzle = function () {
    const r = p0.apply(this, arguments);
    bdCheck();
    return r;
  };
}
{
  const e0 = extEnter;
  extEnter = function () {
    const r = e0.apply(this, arguments);
    bdCheck();
    blQueue();
    return r;
  };
}
try {
  new MutationObserver(blQueue).observe($('zen'), { attributes: true, attributeFilter: ['class'] });
} catch (e) {
  stErr(e);
}
// Neue Aufgabe oder Lösung ändert die Höhe der Karte über dem Brett: in einer Spalte neu messen (kein Uhrtick, kein Zug ohne Textwechsel).
try {
  let h0 = 0;
  new ResizeObserver(() => {
    const c = document.querySelector('#zen .zcard');
    if (!c || !document.body.classList.contains('zen1')) return;
    const h = c.offsetHeight;
    if (Math.abs(h - h0) > 4) {
      h0 = h;
      blQueue();
    }
  }).observe(document.querySelector('#zen .zcard'));
} catch (e) {
  stErr(e);
}
blQueue();
