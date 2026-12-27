/* ================= Was im Spiel gesagt wurde, bleibt stehen =================
   Wunsch von René, 27.12.2026: Keine Sprechblase verschwindet von selbst. Sagt der Gegner oder der Trainer etwas Neues
   oder nichts mehr, rutscht das Bisherige in #spAlt darunter, das Neueste oben, mit der Zugnummer. Weg geht es nur über
   sein ✕. Gilt in Partien gegen Bots und in den Minispielen. Der Chat mit Freunden hat seinen eigenen Verlauf (12-talkchat.js). */
const SV = { key: null, L: [], jetzt: {}, co: null, flug: '', n: 0, bild: '' };
const SV_MAX = 40;
// Welche Partie läuft, bei welchem Zug sie steht und was gerade zu lesen ist. Ohne Partie null.
function svLage() {
  if (view === 'spiel' && mode === 'play' && game && !SPV.sel && chosen())
    return { key: game, zug: Math.ceil(game.history().length / 2), c: curChar(), foe: SP.say, co: SV.co };
  if (mode === 'mini' && MG[MGS.id] && !MG[MGS.id].na?.solo)
    return {
      key: 'mini' + MGS.rid,
      zug: MGS.mine || 0,
      c: mgChar(),
      foe: MGS.say,
      co: MGS.co && { t: lehrSie(MGS.co), k: MGS.kind, c: coach() },
    };
  return null;
}
function svRein(x) {
  SV.L.unshift(x);
  SV.L.length = Math.min(SV.L.length, SV_MAX);
}
function svRolle(rolle, x, zug) {
  const alt = SV.jetzt[rolle];
  if ((alt?.t || '') === (x?.t || '')) return;
  if (alt && !alt.zu) svRein(alt);
  SV.jetzt[rolle] = x?.t
    ? { r: rolle, t: x.t, k: x.k || '', id: x.c.id, e: x.c.e, name: x.c.n, z: zug, n: ++SV.n }
    : null;
}
function svSchau() {
  const s = svLage();
  if (s) {
    if (s.key !== SV.key)
      Object.assign(SV, { key: s.key, L: (s.key === game && game.__alt) || [], jetzt: {}, flug: '' });
    svRolle('foe', s.foe && { t: s.foe, c: s.c }, s.zug);
    svRolle('co', s.co, s.zug);
    SV.L.sort((a, b) => b.n - a.n);
  }
  svMalen(!!s);
}
function svMalen(da) {
  const el = $('spAlt'),
    L = da ? SV.L : [],
    bild = L.map(x => x.n).join();
  el.classList.toggle('hide', !L.length);
  if (bild === SV.bild) return;
  SV.bild = bild;
  el.innerHTML = L.map(x => {
    const co = x.r === 'co';
    return `<div class="${co ? 'cobub' : 'obub'} mini ${x.k === 'praise' ? 'praise' : ''}" id="sv${x.n}"><span class="${co ? 'coav' : 'obav'}"${hjAv(x.id)}>${esc(x.e)}</span><div class="${co ? 'cotx' : 'obtx'}"><button type="button" class="sayx" data-sayx="alt" aria-label="${esc(trRaw('Schließen'))}">${icon('x')}</button><b>${esc(x.name)}${x.z ? ` <small>${esc(T('mt.card.move', { n: x.z }))}</small>` : ''}</b><p>${esc(x.t)}</p></div></div>`;
  }).join('');
}
// Beim Speichern der Partie kommt alles mit, auch was gerade noch oben steht.
const svSichern = () =>
  SV.key !== game
    ? []
    : [...Object.values(SV.jetzt).filter(x => x && !x.zu), ...SV.L].sort((a, b) => b.n - a.n).slice(0, SV_MAX);
const svLesen = L =>
  (Array.isArray(L) ? L : [])
    .filter(x => x && typeof x.t === 'string' && x.t && ['foe', 'co'].includes(x.r))
    .slice(0, SV_MAX)
    .map(x => ({
      r: x.r,
      t: x.t.slice(0, 600),
      k: x.k === 'praise' ? 'praise' : '',
      id: String(x.id || ''),
      e: String(x.e || ''),
      name: String(x.name || ''),
      z: +x.z || 0,
    }))
    .reverse()
    .map(x => ({ ...x, n: ++SV.n }))
    .reverse();
{
  const c0 = coSay;
  coSay = function (t, kind, btns, o) {
    const r = c0.apply(this, arguments),
      da = t && !$('cobub').classList.contains('hide'),
      s = svLage();
    // „überlegt …“ ist keine Rede. Gespräche mit der KI führt der Trainer selbst weiter (coChatRender).
    SV.co =
      da && !o?.force && !(/think/.test(kind) && /…$/.test(t))
        ? { t, k: /praise/.test(kind) ? 'praise' : '', c: o?.by || coach() }
        : null;
    // Sein kurzer Ausruf auf dem Brett verblasst. Sagt er danach nichts mehr, steht er wenigstens hier.
    if (s && s.key === SV.key && SV.flug && !t)
      svRein({ r: 'co', t: SV.flug, k: 'praise', id: coach().id, e: coach().e, name: coach().n, z: s.zug, n: ++SV.n });
    if (t && !/think/.test(kind)) SV.flug = '';
    if (!t) SV.flug = '';
    if (s && s.key === SV.key) svSchau();
    return r;
  };
  const d0 = draw;
  draw = function () {
    const r = d0.apply(this, arguments);
    try {
      svSchau();
    } catch (e) {
      stErr(e, 'Sprechverlauf');
    }
    return r;
  };
}
// ✕: Was geschlossen wird, kommt nicht in den Verlauf. Läuft vor dem Schließen selbst.
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest?.('[data-sayx]');
    if (!b) return;
    const art = b.dataset.sayx,
      zu = r => SV.jetzt[r] && (SV.jetzt[r].zu = true);
    if (art === 'coach') zu('co');
    else if (art === 'gegner') zu('foe');
    else if (art === 'blase' && b.closest('#otext')) zu(b.closest('.obub') ? 'foe' : 'co');
    else if (art === 'alt') {
      const x = b.closest('[id]'),
        i = SV.L.findIndex(y => 'sv' + y.n === x.id);
      SV.L.splice(i, 1);
      svMalen(true);
      // Der Fokus bleibt in der Reihe, sonst springt er an den Seitenanfang.
      (
        $('spAlt').children[Math.min(i, SV.L.length - 1)]?.querySelector('.sayx') || document.querySelector('.krMehr')
      )?.focus({
        preventScroll: true,
      });
    }
  },
  true,
);
