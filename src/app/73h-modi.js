/* ================= Zwei Modi: Brett und Display (Grundregel von René, 30.12.2026, Ticket 304) =================
   Modus Brett: Gespielt wird auf dem elektronischen Brett. Das Gerät ist nur das Gespräch mit dem Trainer. Nach dem Verbinden
   ist die Stellung kurz zu sehen, danach steht dort sein Satz. Unter „Mehr“ kommt das Brett zurück („Brett zeigen“, mit Haken).
   Steht eine Figur falsch, kommt es von selbst, bis alles stimmt.
   Modus Display: Spiel und Gespräch auf einem Bildschirm. Übernimmt der Trainer, liegt sein Text über dem Brett, und niemand zieht.

   Es gibt nur diese eine Stelle für alle Bretter. Text und Knöpfe kommen aus der Blase, die der Trainer dort ohnehin hat.
   Partien gegen Menschen und das freie Spiel zu zweit bleiben ohne Trainer, also auch ohne beide Modi. */
const MO = {
  brett: false,
  war: false,
  bereit: null,
  naechst: null,
  takt: 0,
  id: null,
  letzt: 0,
  f: null,
  auge: false,
};
const MO_KURZ = 2500;
const MO_WERT = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const moId = () => (mode === 'duo' ? 'duo-' + ZZ.id : game);

/* ---------- Wo gilt was? ---------- */
// Hier spricht der Trainer: beim gemeinsamen Lernen einer Eröffnung und in Partien gegen Bots.
const moFuehrt = () =>
  view === 'spiel' &&
  !SPV.sel &&
  (mode === 'duo' ? zzLive() && !!ZZ.lern && (coOnL() || ZZ.lern.st === 'tell') : mode === 'play' && coachOn());
// Am Brett sitzt auch, wessen Nachbar das Brett verbunden hat (73g-gleichesbrett.js).
const moNeben = () => mode === 'duo' && gbDa() && !gbMeldet();
const moAmBrett = () => !!ebSpiel() && (moNeben() || BG.zustand === 'an' || (MO.war && BG.versucht()));
// Das Brett steht, wie es soll. Ein halb gespielter Zug ist kein Fehler.
const moSteht = () => moNeben() || (EB.da && EB.id === ebSpiel()?.id && !(EB.fehl && !EB.fehl.offen));
function moArt() {
  if (!moFuehrt() || ZEN.on || pendingPromo) return '';
  if (moAmBrett()) {
    const id = moId();
    if (moSteht() && MO.bereit !== id && MO.naechst !== id) {
      clearTimeout(MO.takt);
      MO.naechst = id;
      MO.takt = setTimeout(() => {
        MO.bereit = id;
        moMalen();
      }, MO_KURZ);
    }
    if (!MO.brett && MO.bereit === id && moSteht() && !vwOk()) return 'g';
  }
  return MO.f || emStand() || (mode === 'play' && CO.wait && !CO.arrows.length && !CO.chat) ? 'd' : '';
}

/* ---------- Kurze Frage zum letzten Zug ----------
   Beim Lernen etwa nach jedem dritten Zug, in Botpartien nur im Modus Brett und viel seltener. Sie hat immer genau eine richtige
   Antwort: Angegriffen ist, was die gezogene Figur schlagen könnte. Beim Aufsagen und beim Geheimauftrag fragt niemand. */
function moFrage() {
  if (!moFuehrt()) return (MO.f = null);
  const g = mode === 'duo' ? ZZ.g : game,
    n = g.history().length,
    id = moId(),
    L = ZZ.lern;
  if (MO.id !== id) Object.assign(MO, { id, letzt: 0, f: null });
  MO.letzt = Math.min(MO.letzt, n);
  if (MO.f && MO.f.fen !== g.fen()) MO.f = null;
  if (MO.f || n < 3) return;
  const am = moAmBrett(),
    weit = n - MO.letzt;
  if (am && (!moSteht() || EB.text || (!moNeben() && EB.bis !== n))) return;
  if (mode === 'duo') {
    if (weit < 3 || !/see|guide/.test(L.st) || L.fertig || n >= L.halb || !zzDarf() || gbFrage()) return;
    if (zlHilfe() === 'keine' || L.wort) return;
  } else if (!am || weit < 8 || g.turn() !== side || thinking || CO.wait || CO.busy || ckOn() || moSatz().t) return;
  const m = g.history({ verbose: true })[n - 1];
  if (g.in_check() || m.piece === 'k') return;
  // Greift der Zug nichts an, ist das nur ab und zu eine Frage wert.
  const F = moQuiz(g, m, mode === 'duo' ? zzName(m.color) : curChar().n);
  if (!F || (!F.was && (mode === 'play' || weit < 5))) return;
  MO.letzt = n;
  MO.auge = false;
  MO.f = F;
}
// Drei Antworten, eine stimmt. n: wer gezogen hat
function moQuiz(g, m, n) {
  const foe = m.color === 'w' ? 'b' : 'w',
    alle = STUDY_SQ.filter(q => g.get(q)?.color === foe && g.get(q).type !== 'k'),
    wert = q => MO_WERT[g.get(q).type],
    fern = q => Math.hypot(q.charCodeAt(0) - m.to.charCodeAt(0), q[1] - m.to[1]),
    ja = alle.filter(q => studyHits(g, m.to, q)).sort((a, b) => wert(b) - wert(a)),
    nein = alle.filter(q => !ja.includes(q)).sort((a, b) => fern(a) - fern(b));
  if (nein.length < 2) return null;
  const zwei = [ja[0] || nein[1], nein[0]],
    wort = q => trRaw(PIECE_DE[g.get(q).type]) + ' ' + q;
  if (g.history().length % 2) zwei.reverse();
  return {
    fen: g.fen(),
    t: T('mo.q', { n, m: de(m.san) }),
    wahl: [...zwei.map(wort), T('mo.keine')],
    gut: ja.length ? zwei.indexOf(ja[0]) : 2,
    was: ja.length ? wort(ja[0]) : '',
    ab: null,
  };
}
function moSagt(F, i) {
  F.ab = i;
  F.sagt = T((i === F.gut ? 'mo.ja' : 'mo.nein') + (F.was ? '' : '0'), { f: F.was });
}
function moAntwort(i) {
  moSagt(MO.f, i);
  moMalen();
}

/* ---------- Was der Trainer gerade sagt ---------- */
function moSatz() {
  const el = mode === 'play' ? $('cobub') : $('otext').querySelector('.cobub');
  // „… schaut hin …“ ist nur ein Wartezeichen. Die Denkfrage trägt dieselbe Klasse und muss groß dastehen.
  if (!el?.getClientRects().length || (mode === 'play' && /…$/.test($('cotext').textContent))) return { t: '', b: [] };
  return mode === 'play'
    ? { t: esc($('cotext').textContent), b: CO.chat && !CO.wait ? [] : [...$('cobtns').children] }
    : { t: el.querySelector('.cotx>p')?.innerHTML || '', b: [] };
}
function moHtml(art) {
  const F = MO.f,
    c = coach(),
    // „Erklär es mir“ geht vor (73i-erklaeren.js).
    X = emSatz(art),
    S = X ? { t: '', b: [] } : moSatz(),
    dran = mode === 'duo' ? zzStand() : game.turn() === side ? stT(['Du bist am Zug', 'Your move']) : T('ed.warte'),
    brett = art === 'g' ? EB.text || $('otext').querySelector('.zzSagt')?.textContent || '' : '',
    knopf = (attr, t, gold) => `<button type="button" class="btn${gold ? ' pri' : ''}" ${attr}>${esc(t)}</button>`;
  let gross = S.t,
    klein = esc(brett),
    tasten = S.b.map((b, i) => knopf(`data-mob="${i}"`, b.textContent, b.matches('.pri'))).join('');
  if (X) {
    const sie = s => esc(lehrSie(s));
    gross = sie(X.t);
    klein = [klein, ...X.klein.map(sie)].filter(Boolean).join('<br>');
    tasten = X.b.map(([t, gold], i) => knopf(`data-moem="${i}"`, t, gold)).join('');
  } else if (F) {
    const fertig = F.ab != null;
    gross = esc(fertig ? F.sagt : F.t);
    if (fertig && art === 'g') klein = [klein, S.t].filter(Boolean).join('<br><br>');
    tasten = fertig
      ? art === 'd'
        ? knopf('data-moweiter', trRaw('Weiter'), true)
        : ''
      : F.wahl.map((t, i) => knopf(`data-mof="${i}"`, t)).join('');
  } else if (brett && (!S.t || BG.versucht())) {
    // Was der Trainer sagt, steht immer groß. Der Zug zum Nachstellen leuchtet ja schon auf dem Brett und bleibt klein.
    // Nur ohne seinen Satz oder ohne Verbindung geht das Brett vor.
    gross = klein;
    klein = S.t;
  }
  // Den Pfeil sieht man im Gespräch nicht, und nicht jedes Brett hat Lichter.
  const u = art === 'g' && !F && (!X || X.zug) && mode === 'duo' ? ZZ.lern.pfeil : '';
  if (u)
    klein = [klein, `<b class="moZug">${esc(zlSan(u) + ' (' + u.slice(0, 2) + ' → ' + u.slice(2, 4) + ')')}</b>`]
      .filter(Boolean)
      .join('<br><br>');
  else if (art === 'g' && !F && !X && !klein && mode === 'duo' && hintSq && !ZZ.lern.wort)
    klein = esc(T('lesson.square', { sq: hintSq }));
  const oben = gross || esc(dran),
    stand = X
      ? [X.stand && lehrSie(X.stand), art === 'g' && $('oside').textContent].filter(Boolean).map(esc).join(' · ')
      : art === 'g'
        ? [gross && dran, mode === 'duo' && $('oside').textContent].filter(Boolean).map(esc).join(' · ')
        : '';
  return (
    `<span class="coav" aria-hidden="true"${hjAv(c.id)}></span><b>${esc(c.n)}</b>` +
    `<p class="moT${oben.length > 110 ? ' lang' : ''}">${oben}</p>` +
    (klein ? `<p class="moN">${klein}</p>` : '') +
    (X?.feld
      ? `<textarea class="moText" rows="2" maxlength="${EM_LANG}" aria-label="${esc(X.feld)}" placeholder="${esc(X.feld)}"></textarea>`
      : '') +
    (tasten ? `<div class="moB">${tasten}</div>` : '') +
    (stand ? `<small>${stand}</small>` : '')
  );
}

/* ---------- Zeichnen ---------- */
function moMalen() {
  const el = $('moG');
  if (!el) return;
  moFrage();
  const art = moArt(),
    K = document.body.classList,
    war = el.dataset.art || '';
  K.toggle('moG', art === 'g');
  K.toggle('moD', art === 'd');
  K.toggle('moF', art === 'd' && !!(MO.f || emStand()));
  $('board').inert = !!art;
  if (!art) {
    MO.auge = false;
    if (war) {
      el.classList.add('hide');
      el.innerHTML = el.__h = el.dataset.art = '';
      $('nav').style.marginBottom = '';
    }
    return moKnopfNeu();
  }
  const wort = T('mo.brett'),
    h =
      (art === 'd'
        ? `<button type="button" class="kr moAuge" data-moauge aria-pressed="${MO.auge}" aria-label="${esc(wort)}" title="${esc(wort)}">${icon('eye')}</button>`
        : '') + `<div class="moI" aria-live="polite">${moHtml(art)}</div>`;
  el.dataset.art = art;
  el.classList.remove('hide');
  el.classList.toggle('auge', MO.auge);
  if (el.__h !== h) {
    const im = el.contains(document.activeElement);
    el.innerHTML = el.__h = h;
    const feld = el.querySelector('.moText');
    if (feld) feld.value = ZZ.lern.em.text;
    if (im) el.querySelector('.moB button,.moAuge')?.focus({ preventScroll: true });
  }
  moLegen();
  if (war !== art) {
    const r = el.getBoundingClientRect();
    if (r.top < 0) el.scrollIntoView({ block: 'start' });
  }
  moKnopfNeu();
}
// Über dem Brett. Im Gespräch gehören die Namen und die Pfeile darunter dazu, damit die Knöpfe stehen bleiben, wo sie sind.
function moLegen() {
  const el = $('moG'),
    art = el.dataset.art;
  if (!art) return;
  const box = $('board').closest('.bbox'),
    B = box.getBoundingClientRect(),
    W = box.parentElement.getBoundingClientRect(),
    nav = $('nav');
  nav.style.marginBottom = '';
  const R = [B];
  let drunter = false;
  if (art === 'g')
    for (const x of [$('lgTop'), $('lgBot'), nav]) {
      const r = x.getBoundingClientRect();
      if (r.height && r.left < B.right && r.right > B.left) {
        R.push(r);
        drunter ||= x === nav;
      }
    }
  const oben = Math.min(...R.map(r => r.top)),
    unten = Math.max(...R.map(r => r.bottom));
  let hoch = unten - oben;
  el.style.left = B.left - W.left + 'px';
  el.style.top = oben - W.top + 'px';
  el.style.width = B.width + 'px';
  el.style.minHeight = hoch + 'px';
  // Reicht der Platz über dem Brett nicht, deckt er Name und Pfeile darunter ganz zu, nie halb.
  if (art === 'd')
    for (const x of [$('lgBot'), nav]) {
      const r = x.getBoundingClientRect();
      if (r.height && r.top >= B.bottom - 1 && oben + el.offsetHeight > r.top + 1)
        el.style.minHeight = (hoch = Math.max(hoch, r.bottom - oben)) + 'px';
    }
  const zuviel = Math.ceil(el.offsetHeight - hoch);
  if (art === 'g' && zuviel > 0 && drunter) nav.style.marginBottom = zuviel + 'px';
}
// „Brett zeigen“ unter „Mehr“, mit Haken. Nur am elektronischen Brett, sonst ist es ja immer zu sehen.
moDa = () => {
  if (!moFuehrt() || !moAmBrett()) return '';
  const w = esc(T('mo.brett'));
  return `<button type="button" class="kr" data-kr="brettsicht" aria-pressed="${MO.brett}" aria-label="${w}" title="${w}">${icon('eye')}</button>`;
};
function moKnopfNeu() {
  const h = moDa();
  if (MO.knopf === h) return;
  MO.knopf = h;
  krPaint();
}
{
  const el = document.createElement('div');
  el.id = 'moG';
  el.className = 'hide';
  $('board').closest('.bbox').after(el);
  el.onclick = e => {
    const b = e.target.closest('button');
    // Beim Nachsehen führt jeder Tipp zurück zum Trainer.
    if (MO.auge || b?.hasAttribute('data-moauge')) {
      MO.auge = !MO.auge;
      return moMalen();
    }
    if (!b) return;
    const D = b.dataset;
    if (D.moem) return emSatz(el.dataset.art)?.b[+D.moem]?.[2]();
    if (D.mof) return moAntwort(+D.mof);
    if (D.mob) return moSatz().b[+D.mob]?.click();
    MO.f = null;
    draw();
  };
  el.oninput = e => {
    if (e.target.matches('.moText')) ZZ.lern.em.text = e.target.value;
  };
  $('krVorn').addEventListener('click', e => {
    if (!e.target.closest('[data-kr=brettsicht]')) return;
    MO.brett = !MO.brett;
    MO.bereit = moId();
    VW.k = null;
    draw();
  });
  new ResizeObserver(() => moLegen()).observe($('board').closest('.bbox'));
  const d0 = draw,
    s0 = coSay,
    e0 = ebSagen,
    v0 = setView;
  draw = function () {
    const r = d0.apply(this, arguments);
    moMalen();
    return r;
  };
  coSay = function () {
    const r = s0.apply(this, arguments);
    moMalen();
    return r;
  };
  ebSagen = function () {
    const r = e0.apply(this, arguments);
    moMalen();
    return r;
  };
  setView = function () {
    const r = v0.apply(this, arguments);
    moMalen();
    return r;
  };
  BG.hoeren((art, x) => {
    if (art !== 'zustand') return;
    // Neu verbunden heißt: erst kurz das Brett, dann das Gespräch.
    if (x === 'an' && !MO.war) Object.assign(MO, { brett: false, bereit: null, naechst: null });
    if (x === 'an') MO.war = true;
    else if (!BG.versucht()) MO.war = false;
    moMalen();
  });
}
