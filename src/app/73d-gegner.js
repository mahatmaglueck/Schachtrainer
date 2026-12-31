/* ================= Gegen einen Gegner spielen (Wunsch von René, 30.12.2026) =================
   Eine Zeile im Menü „Mehr“ an jedem Brett, dessen Aufgabe sich zu zweit spielen lässt. Sie legt eine kleine Auswahl über das Menü:
   E-Brett (beide an einem Brett), Name (jemanden aus der Nextcloud einladen) und Zurück.
   Was gespielt wird, sagt ggZiel: Eine Eröffnung lernen beide gemeinsam (73b), aus der Grundstellung wird es eine Partie,
   jede andere Stellung spielen beide gegeneinander aus. Eine ausgespielte Stellung ist eine Übung: keine Wertung, nichts unter „Partien“.
   Minispiele gegen eine Figur behalten ihre eigenen Regeln (73o-minizuzweit.js).
   Nichts davon gibt es, wo schon ein Mensch gegenübersitzt, in Prüfungen, gegen die Uhr und bei Minispielen für eine Person. */
// noch: öffnet die nachgespielte Partie noch einmal
const GG = { ziel: null, brett: null, lauf: 0, tm: null, noch: null };
const GG_NIE = ['match', 'lichess', 'duo'];

// Nur, was es auf dem Brett noch gibt: Der Server nimmt keine Rochade ohne König und Turm am Platz und kein en passant ohne Bauern.
function ggFen(fen) {
  const [brett, dran, r, ep] = cgFull(fen).split(' '),
    P = parse(brett),
    da = [
      ['K', 'e1', 'h1', 'K', 'R'],
      ['Q', 'e1', 'a1', 'K', 'R'],
      ['k', 'e8', 'h8', 'k', 'r'],
      ['q', 'e8', 'a8', 'k', 'r'],
    ].filter(([x, k, t, K, R]) => r.includes(x) && P[k] === K && P[t] === R);
  // En passant nur, wenn dahinter wirklich der Bauer steht
  const [spalte, reihe] = ep || '-',
    nah = dran === 'w' ? ['6', '5', 'p'] : ['3', '4', 'P'],
    schlag = reihe === nah[0] && !P[ep] && P[spalte + nah[1]] === nah[2];
  return [brett, dran, da.map(x => x[0]).join('') || '-', schlag ? ep : '-', '0', '1'].join(' ');
}
// Beide Könige da, niemand steht im Schach, der nicht am Zug ist, und es geht noch weiter
function ggSpielbar(fen) {
  const [brett, dran] = fen.split(' ');
  if ((brett.match(/K/g) || []).length !== 1 || (brett.match(/k/g) || []).length !== 1) return false;
  if (/[pP]/.test(brett.split('/')[0] + brett.split('/')[7])) return false;
  const g = new Chess(),
    um = new Chess();
  if (!g.load(fen) || !um.load([brett, dran === 'w' ? 'b' : 'w', '-', '-', '0', '1'].join(' '))) return false;
  return !um.in_check() && !g.game_over();
}
const ggGrund = fen => fen.split(' ')[0] === new Chess().fen().split(' ')[0];
function ggZiel() {
  if (GG_NIE.includes(mode) || timedEnd || epRun || (mode === 'study' && STUDY?.kind && exDef(STUDY.kind))) return null;
  if (mode === 'mini') return MGS.g && !MGS.zwei && !MG[MGS.id].na?.solo ? { art: 'mini', ich: 'w', id: MGS.id } : null;
  const zen = bzActive(),
    ich = (zen ? Z.flip : flip) ? 'b' : 'w';
  if (!zen && ['auto', 'man'].includes(view) && DATA.some(d => d.lines.includes(line)))
    return { art: 'lernen', ich: side, k: zlSchluessel(line), st: mode === 'learn' ? 'see' : 'guide', z: ggZuege() };
  if (mode === 'gm' && msAusGm()) return { art: 'meister', ich: GMR.side };
  let fen = '';
  // Ist die Aufgabe schon zu Ende gespielt, geht es noch einmal von ihrem Anfang los.
  for (const lies of [() => (zen ? zVarStartFen() : curFullFen()), () => ggAnfang(zen)]) {
    const f = lies();
    if (f && ggSpielbar(ggFen(f))) {
      fen = ggFen(f);
      break;
    }
  }
  // Ohne Aufgabe steht dort nur die Grundstellung.
  if (!fen || (mode === 'tactic' && ggGrund(fen))) return null;
  return ggGrund(fen) ? { art: 'partie', ich } : { art: 'stellung', ich, fen };
}
function ggZuege() {
  const L = ST_LEARNING.sections(line, 'w'),
    z = olActive()?.count || zlVorgabe().z;
  return L.filter(n => n <= z).pop() || L[0];
}
function ggAnfang(zen) {
  if (zen || mode === 'game') return '';
  const g = mode === 'play' ? game : EXTM.includes(mode) ? extG() : null;
  if (!g) return '';
  // Die Züge zurück stehen nur in der Partie selbst, deshalb wird sie kurz zurückgenommen und gleich wieder vorgespielt.
  const zurueck = [];
  for (let m = g.undo(); m; m = g.undo()) zurueck.push(m);
  const fen = g.fen();
  for (const m of zurueck.reverse()) g.move({ from: m.from, to: m.to, promotion: m.promotion });
  return fen;
}
const ggKnopf = () =>
  GG.brett
    ? `<button type="button" class="kr" data-kr="gg" aria-haspopup="menu" aria-label="${esc(T('gg.t'))}" title="${esc(T('gg.t'))}">${icon('users')}</button>`
    : '';
// Beim Malen der Kreise zählt nur, ob es etwas gibt. Womit es losgeht, entscheidet erst der Tipp.
ggDa = () => {
  try {
    GG.brett = !!ggZiel();
  } catch (e) {
    stErr(e);
    GG.brett = false;
  }
  return ggKnopf();
};

/* ---------- Die Auswahl über dem Menü ---------- */
function ggAuf() {
  GG.ziel = ggZiel();
  if (!GG.ziel) return kmZu(true);
  KM.unter = 'gg';
  const zeile = (k, ic, t) =>
    `<button type="button" class="krZeile" role="menuitem" tabindex="-1" data-gg="${k}"><span class="krZz" aria-hidden="true">${k === 'zurueck' ? icon(ic, 'tdLeft') : icon(ic)}</span><span>${esc(t)}</span></button>`;
  $('krMenue').ariaLabel = T('gg.t');
  $('krMenue').innerHTML =
    `<div role="group">${zeile('brett', 'bluetooth', T('gg.brett'))}<div id="ggWer">${zeile('name', 'user', T('gg.name'))}</div></div><div role="group">${zeile('zurueck', 'chevron', trRaw('Zurück'))}</div>`;
  kmLegen();
  $('krMenue').querySelector('[data-gg]').focus({ preventScroll: true });
}
function ggZurueck() {
  clearTimeout(GG.tm);
  GG.lauf++;
  KM.unter = KM.h = '';
  $('krMenue').ariaLabel = T('kr.mehr');
  $('krMenue').setAttribute('role', 'menu');
  kmMalen();
  const L = kmListe(KM.row);
  $('krMenue')
    .querySelector(`[data-km="${L.findIndex(b => b.dataset.kr === 'gg')}"]`)
    ?.focus({ preventScroll: true });
}
// „Name“ wird an seiner Stelle zum Eingabefeld. Darunter stehen die Leute, die passen, und immer auch das Spiel am selben Gerät.
function ggName() {
  KM.unter = 'gg name';
  $('krMenue').setAttribute('role', 'dialog');
  $('ggWer').innerHTML =
    `<label class="krZeile ggFeld"><span class="krZz" aria-hidden="true">${icon('user')}</span><input type="text" id="ggN" maxlength="120" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(T('gg.wer'))}" placeholder="${esc(T('gg.wer'))}"></label><div id="ggL"></div><p class="hint" id="ggM" role="status"></p>`;
  $('krMenue').querySelector('[data-gg=zurueck]').tabIndex = 0;
  $('ggN').oninput = () => {
    clearTimeout(GG.tm);
    GG.lauf++;
    ggLeute([]);
    GG.tm = setTimeout(ggSuche, 300);
  };
  kmLegen();
  $('ggN').focus({ preventScroll: true });
}
const ggFremd = q => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(q);
function ggLeute(L, wort = '') {
  const q = $('ggN').value.trim(),
    zeile = (attr, vorn, t, dazu) =>
      `<button type="button" class="krZeile" ${attr}><span class="krZz" aria-hidden="true">${vorn}</span><span>${esc(t)}</span>${dazu ? `<small>${esc(dazu)}</small>` : ''}</button>`;
  GG.leute = L;
  $('ggL').innerHTML =
    L.map((x, i) => zeile(`data-ggto="${i}"`, hmFace(x.id), x.name, T('gg.lad'))).join('') +
    (q && !q.includes('@') ? zeile('data-gg="hier"', icon('users'), q, T('zf.hier')) : '');
  $('ggM').textContent = wort;
  kmLegen();
}
async function ggSuche() {
  const q = $('ggN')?.value.trim(),
    n = ++GG.lauf;
  if (!q || q.length < 2 || !mtOK()) return;
  let L = [],
    wort = '';
  try {
    L = (await api('/api/players?q=' + encodeURIComponent(q))).filter(x => x.id !== window.__NC?.uid);
    if (!L.length) wort = T(ggFremd(q) ? 'gg.fremd' : 'mt.nobody');
  } catch (e) {
    stErr(e);
    wort = T('rn.fail');
  }
  if (n === GG.lauf && $('ggN')) ggLeute(L, wort);
  return L;
}

/* ---------- Los ---------- */
// Zurück am Brett führt wieder zu der Aufgabe, von der man kam.
function ggHeim() {
  const heim = ggHeimweg(),
    { at, lehre } = JR;
  // Die Partie vergisst, wo es auf der Reise zurückgeht.
  return heim && (() => (Object.assign(JR, { at, lehre }), heim()));
}
function ggHeimweg() {
  const v = view,
    m = mode;
  if (v === 'spiel') {
    if (m === 'gm' || m === 'discuss') return GG.noch;
    spSave();
    return m === 'play' && spRaw() ? spResume : null;
  }
  // Der Wechsel räumt auf und lädt Neues. Die Aufgabe von vorhin geht vor.
  if (m === 'tactic' || m === 'prep') {
    const S = m === 'prep' ? PR : TC,
      alt = { ...S },
      runde = lpFreeRound;
    return () => {
      setView(v);
      Object.assign(S, alt, { request: (S.request || 0) + 1 });
      lpFreeRound = runde;
      flip = (m === 'prep' ? side : TC.me) === 'b';
      draw();
      if (m === 'prep') {
        renderPrepInfo();
        renderTrainList();
      } else renderTac();
    };
  }
  if (bzActive()) {
    const { i, k, fen, st, u, mode: zm } = Z;
    return () => {
      setView(v);
      openZen(true);
      Object.assign(Z, { i, k, fen, st, u, mode: zm });
      renderZen();
    };
  }
  return () => {
    setView(v);
    if (['learn', 'drill', 'play'].includes(m) && mode !== m) setMode(m);
  };
}
function ggHier(z, n) {
  if (z.art === 'mini') return mzStart(n);
  n = n.trim() || T('zz.gast');
  const heim = ggHeim(),
    x = z.art === 'meister' && msAusGm(true),
    los = () => {
      if (z.art === 'partie') zzStart(n, z.ich, 'off');
      else if (z.art === 'meister') msStart(n, z.ich, x);
      else if (z.art === 'lernen') zlStart(n, z.ich, { k: z.k, z: z.z, st: z.st });
      else zzStellung(n, z.ich, z.fen);
      ZZ.heim = heim;
      spSync();
    };
  if (z.art === 'partie') zzPlatz(los);
  else los();
}
async function ggEinladen(z, wer) {
  try {
    if (z.art === 'partie') return await mtCreate({ id: wer.id }, z.ich);
    const d = await zfLaden(
      {
        to: { uid: wer.id },
        meister: z.art === 'meister' && msAusGm(true),
        k: z.k,
        z: z.z,
        st: z.st,
        fen: z.fen,
        mini: z.art === 'mini' && z.id,
      },
      z.ich,
    );
    zfMerk(d);
    zfSeite(d);
  } catch (e) {
    stErr(e);
    hjToast(T('rn.fail'), '', true);
  }
}
function ggTipp(e) {
  const b = e.target.closest('[data-gg],[data-ggto]');
  if (!b) return;
  const z = GG.ziel,
    k = b.dataset.gg;
  if (k === 'zurueck') return ggZurueck();
  if (k === 'name') return ggName();
  const n = $('ggN')?.value || ls.get('ot-duo-n', ''),
    wer = GG.leute?.[b.dataset.ggto];
  kmZu(true);
  if (k === 'hier') {
    ls.set('ot-duo-n', n.trim());
    ggHier(z, n);
  } else if (k === 'brett') {
    if (BG.zustand === 'an') ggHier(z, n);
    else bgStart(() => ggHier(z, n));
  } else if (wer) ggEinladen(z, wer);
}
function ggTaste(e) {
  const feld = e.target.id === 'ggN';
  if (e.key === 'Escape') {
    e.preventDefault();
    ggZurueck();
    return true;
  }
  if (feld && e.key === 'Enter') {
    e.preventDefault();
    clearTimeout(GG.tm);
    // Passt der Name genau zu einer Person, geht die Einladung gleich hinaus. Sonst wählt man aus der Liste.
    ggSuche().then(L => {
      const q = $('ggN')?.value.trim().toLowerCase(),
        i = L?.findIndex(x => [x.name, x.id].some(t => t.toLowerCase() === q) || (L.length === 1 && q?.includes('@')));
      if (i >= 0) $('ggL').querySelector(`[data-ggto="${i}"]`)?.click();
    });
    return true;
  }
  // Im Feld gehören die Tasten dem Text, und Tab führt wie gewohnt weiter.
  return KM.unter === 'gg name' && (feld || e.key === 'Tab') && !['ArrowDown', 'ArrowUp'].includes(e.key);
}

/* Einhängen: Am Analysebrett blättert man, ohne dass die Kreise neu gemalt werden. */
function ggAnalyse() {
  krSetzen($('krVornZ'), ggDa() + bgKnopf() + stDa());
}
{
  const g0 = gmPlay,
    r0 = rnOpen;
  gmPlay = function () {
    GG.noch = () => g0.apply(this, arguments);
    return g0.apply(this, arguments);
  };
  rnOpen = function () {
    GG.noch = () => r0.apply(this, arguments);
    return r0.apply(this, arguments);
  };
}
{
  const z0 = renderZen,
    p0 = renderPlain,
    r0 = renderPuzzle;
  renderZen = function () {
    const r = z0.apply(this, arguments);
    ggAnalyse();
    return r;
  };
  renderPlain = function () {
    const r = p0.apply(this, arguments);
    ggAnalyse();
    return r;
  };
  renderPuzzle = function () {
    const r = r0.apply(this, arguments);
    ggAnalyse();
    return r;
  };
}
