/* ================= Zwei Modi: Brett und Display (Grundregel von René, 30.12.2026, Ticket 304) =================
   Modus Brett: Gespielt wird auf dem elektronischen Brett. Das Gerät ist nur das Gespräch mit dem Trainer. Nach dem Verbinden
   ist die Stellung kurz zu sehen, danach steht dort sein Satz. Unter „Mehr“ kommt das Brett zurück („Brett zeigen“, mit Haken).
   Steht eine Figur falsch, kommt es von selbst, bis alles stimmt.
   Modus Display: Spiel und Gespräch auf einem Bildschirm. Was der Trainer sagt oder fragt, steht unter dem Brett, und die Seite
   rollt von selbst dorthin. Das Brett bleibt frei (Korrektur von René, 30.12.2026, seit 1.95.29).
   Gesperrt ist das Brett auf dem Bildschirm nur, solange ein elektronisches Brett mitspielt. Ist es dann trotzdem zu sehen
   und der Trainer übernimmt, liegt sein Text darüber.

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
  vor: 0,
  hin: '',
  sagt: '',
};
const MO_KURZ = 2500;
const MO_WERT = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const moId = () => (mode === 'duo' ? 'duo-' + ZZ.id : mode === 'mini' ? 'mini-' + MGS.rid : game);

/* ---------- Wo gilt was? ---------- */
// In diesen Minispielen steht alles auf dem echten Brett oder leuchtet dort. Mauern, Ziele je Figur und das Spielfeld beim Knobeln
// zeigt nur der Bildschirm, dort bleibt das Brett zu sehen.
const moMini = () => !!MGS.g && !KN[MGS.id] && !MGS.g.na?.wall?.size && !MGS.g.na?.home?.length;
// Hier spricht der Trainer: beim gemeinsamen Lernen einer Eröffnung, in Partien gegen Bots und in Minispielen.
const moFuehrt = () =>
  mode === 'mini'
    ? view === 'mini' && !MGS.res && !MGS.zwei?.fern?.zu && !MGS.zwei?.fern?.fremd && coOnL() && moMini()
    : view === 'spiel' &&
      !SPV.sel &&
      (mode === 'duo'
        ? zzLive() && (ZZ.lern ? coOnL() || ZZ.lern.st === 'tell' : !!ZZ.fen && coOnL())
        : mode === 'play' && coachOn());
// Am Brett sitzt auch, wessen Nachbar das Brett verbunden hat (73g-gleichesbrett.js).
const moNeben = () => mode === 'duo' && gbDa() && !gbMeldet();
const moAmBrett = () => !!ebSpiel() && (moNeben() || BG.zustand === 'an' || (MO.war && BG.versucht()));
// Das Brett steht, wie es soll. Ein halb gespielter Zug ist kein Fehler.
const moSteht = () => moNeben() || (EB.da && EB.id === ebSpiel()?.id && !(EB.fehl && !EB.fehl.offen));
// g: das Gespräch statt des Bretts, d: über dem Brett, u: unter dem Brett, sonst steht alles in seiner gewohnten Blase.
function moArt() {
  if (mode === 'mini' && !(moFuehrt() && moAmBrett())) return view === 'mini' && MO.f && !ZEN.on ? 'u' : '';
  if (mode === 'learn') return MO.f && !ZEN.on ? 'u' : '';
  if (!moFuehrt() || ZEN.on || pendingPromo) return '';
  const am = moAmBrett();
  if (am) {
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
  if (MO.f || emStand()) return am ? 'd' : 'u';
  return am && mode === 'play' && CO.wait && !CO.arrows.length && !CO.chat ? 'd' : '';
}

/* ---------- Kurze Frage zum letzten Zug ----------
   Beim Lernen etwa nach jedem dritten Zug, in Botpartien nur im Modus Brett und viel seltener. Sie hat immer genau eine richtige
   Antwort: Angegriffen ist, was die gezogene Figur schlagen könnte. Beim Aufsagen und beim Geheimauftrag fragt niemand. */
function moFrage() {
  // In Minispielen fragt 43f-minipruefen.js.
  if (mode === 'mini') return mpFrage();
  if (mode === 'learn') return moAnsehen();
  if (!moFuehrt()) return (MO.f = null);
  // Eine Stellung ausspielen: 73n-ausspielen.js
  if (mode === 'duo' && !ZZ.lern) return apFrage();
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
    if (weit < 3 || !/see|guide/.test(L.st) || L.fertig || n >= L.halb || !zzDarf() || gbFragt()) return;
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
/* „Ansehen“ allein: dieselbe Frage zum gezeigten Zug, etwa nach jedem dritten. Nur beim Weitergehen um einen Zug, nicht beim Springen,
   und nicht am Ende des Abschnitts, dort steht schon, wie es weitergeht. Wer sie liegen lässt, geht einfach weiter. */
function moAnsehen() {
  const id = line,
    vor = MO.id === id ? MO.vor : ply;
  if (MO.id !== id) Object.assign(MO, { id, letzt: 0, f: null });
  MO.vor = ply;
  MO.letzt = Math.min(MO.letzt, ply);
  if (MO.f && MO.f.ply !== ply) MO.f = null;
  const weit = ply - MO.letzt;
  if (MO.f || ply !== vor + 1 || weit < 3 || ply >= olLimit() || !coOnL() || ZEN.on || !['auto', 'man'].includes(view))
    return;
  const g = new Chess();
  let m = null;
  for (const u of line.uci.slice(0, ply)) m = mvUci(g, u);
  if (!m || m.piece === 'k' || g.in_check()) return;
  const F = moQuiz(g, m, trRaw(m.color === 'w' ? 'Weiß' : 'Schwarz'));
  if (!F || (!F.was && weit < 5)) return;
  MO.letzt = ply;
  MO.f = { ...F, ply };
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
  F.fertig?.(i === F.gut);
  if (F.nein) return void (F.sagt = i === F.gut ? T('mo.ja', { f: F.was }) : F.nein);
  F.sagt = T((i === F.gut ? 'mo.ja' : 'mo.nein') + (F.was ? '' : '0'), { f: F.was });
}
function moAntwort(i) {
  const F = MO.f;
  moSagt(F, i);
  // Nur am eigenen Gerät ist klar, wer geantwortet hat. Minispiele und Ausspielen zählen ihre Fragen selbst.
  if (!F.fertig && (mode !== 'duo' || ZZ.fern))
    ixNotiz('frage', i === F.gut, { id: 'angriff', fen: F.fen, my: mode === 'duo' ? ZZ.ich : side });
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
    // „Erklär es mir“ geht vor (73i-erklaeren.js).
    X = emSatz(art),
    S = X ? { t: '', b: [] } : moSatz(),
    // Zu zweit spricht der Trainer der Person, der es gilt (73k-zweitrainer.js).
    r =
      mode !== 'duo' || F?.c
        ? { c: coach(), wen: F?.wen }
        : X || F || !S.t
          ? zcSpricht((X && emStand()?.wer) || ZZ.g.turn())
          : zcBlase(vwCur(), ZZ.lern?.wort),
    c = r.c,
    neckt = art === 'g' && !X && !F && mode === 'duo' && ZZ.lern ? zcNeckt(zzZahl(), vwCur()) : null,
    dran =
      mode === 'duo'
        ? zzStand() + klRest()
        : mode === 'mini' && art === 'g'
          ? $('otext').querySelector('.obst:not(.gbSagt)')?.textContent || ''
          : mode === 'mini' || mode === 'learn' || game.turn() === side
            ? stT(['Du bist am Zug', 'Your move'])
            : T('ed.warte'),
    brett = art === 'g' ? EB.text || $('otext').querySelector('.zzSagt')?.textContent || '' : '',
    knopf = (attr, t, gold) => `<button type="button" class="btn${gold ? ' pri' : ''}" ${attr}>${esc(t)}</button>`;
  let gross = S.t,
    klein = esc(brett),
    tasten = S.b.map((b, i) => knopf(`data-mob="${i}"`, b.textContent, b.matches('.pri'))).join('');
  if (X) {
    const sie = s => esc(lehrSie(s, c.id));
    gross = sie(X.t);
    klein = [klein, ...X.klein.map(sie)].filter(Boolean).join('<br>');
    tasten = X.b.map(([t, gold], i) => knopf(`data-moem="${i}"`, t, gold)).join('');
  } else if (F) {
    const fertig = F.ab != null;
    gross = esc(fertig ? F.sagt : F.t);
    if (fertig && art === 'g') klein = [klein, S.t].filter(Boolean).join('<br><br>');
    tasten = fertig
      ? art !== 'g' && mode !== 'learn'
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
  const u = art === 'g' && !F && (!X || X.zug) && mode === 'duo' ? ZZ.lern?.pfeil : '';
  if (u)
    klein = [klein, `<b class="moZug">${esc(zlSan(u) + ' (' + u.slice(0, 2) + ' → ' + u.slice(2, 4) + ')')}</b>`]
      .filter(Boolean)
      .join('<br><br>');
  else if (art === 'g' && !F && !X && !klein && mode === 'duo' && hintSq && !ZZ.lern?.wort)
    klein = esc(T('lesson.square', { sq: hintSq }));
  // Auch die Frage nach dem gemeinsamen Brett steht sonst nur in der Karte unter dem Brett.
  if (art === 'g' && mode === 'mini' && gbKarteDa() && gbSagt()) {
    klein = [klein, esc(gbSagt())].filter(Boolean).join('<br><br>');
    if (gbFragt()) tasten = gbKnoepfe();
  }
  // Im Gespräch fehlt die Karte unter dem Brett. Der Stand und die gewürfelte Figur gehören dazu.
  const punkte = art === 'g' && mode === 'mini' ? $('otext').querySelector('.naScore')?.textContent : '',
    wurf = art === 'g' && mode === 'mini' && MGS.die ? mgDie(MGS.die) : '';
  if (punkte) klein = [klein, esc(punkte)].filter(Boolean).join('<br><br>');
  if (neckt) klein = [klein, `<b>${esc(neckt.c.n)}</b>: ${esc(neckt.t)}`].filter(Boolean).join('<br><br>');
  const oben = gross || esc(dran),
    stand = X
      ? [X.stand && lehrSie(X.stand, c.id), art === 'g' && $('oside').textContent].filter(Boolean).map(esc).join(' · ')
      : art === 'g'
        ? [gross && dran, mode !== 'play' && $('oside').textContent].filter(Boolean).map(esc).join(' · ')
        : '';
  const bild = `<span class="coav" aria-hidden="true"${hjAv(c.id)}></span>`,
    blase = art === 'u';
  return (
    (blase ? `<div class="cobub mini wait">${bild}<div class="cotx">` : bild) +
    `<b>${zcName(r)}</b>` +
    `<p class="moT${oben.length > 110 ? ' lang' : ''}"${blase ? ' data-auf' : ''}>${oben}</p>` +
    wurf +
    (klein ? `<p class="moN">${klein}</p>` : '') +
    (X?.feld
      ? `<textarea class="moText" rows="2" maxlength="${EM_LANG}" aria-label="${esc(X.feld)}" placeholder="${esc(X.feld)}"></textarea>`
      : '') +
    (tasten ? `<div class="moB${blase ? ' cobtns' : ''}">${tasten}</div>` : '') +
    (stand ? `<small>${stand}</small>` : '') +
    (blase ? '</div></div>' : '')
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
  // Zieht jemand trotz der Frage und liegt daneben, muss auch das zu lesen sein.
  // Beim Ansehen allein verrieten die Pfeile die Antwort. Danach kommen sie zurück, und die Erklärung steht unter der Antwort.
  const an = art === 'u' && mode === 'learn',
    stumm = K.contains('moU');
  K.toggle('moO', an && MO.f?.ab == null);
  K.toggle('moU', art === 'u' && !ZZ.lern?.wort && !(an && MO.f?.ab != null));
  // Die Erklärung war bis zur Antwort verdeckt. Jetzt ist sie zu sehen, also wird sie auch vorgelesen.
  if (stumm && an && MO.f?.ab != null) vlBoard();
  // Neben einer offenen Frage neckt sich niemand (73k-zweitrainer.js).
  K.toggle('zcRuhe', !!MO.f && MO.f.ab == null);
  $('board').inert = art === 'g' || art === 'd';
  if (!art) {
    MO.auge = false;
    if (war) {
      el.classList.add('hide');
      el.innerHTML = el.__h = el.dataset.art = '';
      $('nav').style.marginBottom = '';
    }
    moHin(art);
    return moKnopfNeu();
  }
  const wort = T('mo.brett'),
    h =
      (art === 'd'
        ? `<button type="button" class="kr moAuge" data-moauge aria-pressed="${MO.auge}" aria-label="${esc(wort)}" title="${esc(wort)}">${icon('eye')}</button>`
        : '') + `<div class="moI" aria-live="polite">${moHtml(art)}</div>`;
  el.dataset.art = art;
  // Unter dem Brett steht er da, wo seine Blase sonst auch steht.
  if (art === 'u') {
    if (el.nextElementSibling !== $('ocob')) $('ocob').before(el);
  } else if (el.parentElement === $('ocard')) $('board').closest('.bbox').after(el);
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
  moHin(art);
  if (war !== art && art !== 'u') {
    const r = el.getBoundingClientRect();
    if (r.top < 0) el.scrollIntoView({ block: 'start' });
  }
  moKnopfNeu();
}
/* Berichtigt oder fragt der Trainer unter dem Brett, kommt seine Blase ins Bild, einmal je Satz und nur, wenn sie nicht schon
   ganz zu sehen ist. */
function moHin(art) {
  const da =
      art === 'g' || art === 'd'
        ? null
        : mode === 'duo' && ZZ.lern?.wort
          ? $('otext').querySelector('.cobub') || $('otext')
          : art === 'u'
            ? $('moG').querySelector('.cobub')
            : [$('cobub'), $('otext').querySelector('.cobub')].find(
                e => e?.classList.contains('crit') && e.getClientRects().length,
              ),
    b = da?.getClientRects().length ? da.querySelector('.cotx') || da : null;
  // Solange er noch schreibt, ist der Satz nicht ganz da. In seiner Blase der Partie zählt deshalb, was gesagt wurde.
  if (b?.dataset.typing && da !== $('cobub')) return;
  // Liegt gerade eine Seite darüber, ist der Satz nur verdeckt. Danach zählt er nicht als neu.
  if (!b && SEITEN.stack.length) return;
  const t = !b ? '' : da === $('cobub') ? MO.sagt : b.textContent;
  if (MO.hin === t) return;
  MO.hin = t;
  if (t) moRolle(da);
}
/* Das Brett bleibt dabei ganz zu sehen, denn der nächste Zug kommt ja dort. Klebt es oben fest, ist das von selbst so. Auf sehr
   kleinen Geräten rollt die Seite deshalb nur so weit wie möglich. Nur wenn die Partie auf eine Antwort wartet, geht die Blase vor. */
// Hat jemand eine Figur gewählt oder am Finger, rollt nichts. Sonst läge unter dem zweiten Tipp ein anderes Feld.
const moHand = () =>
  [$('board'), $('zboard')].some(
    e => e?.getClientRects().length && (e.__cgCfg?.selected || e.__cg?.state.draggable.current),
  );
function moRolle(da) {
  const b = da.querySelector('.cotx') || da,
    n = (MO.rolle = {}),
    // Passt die Blase nicht ganz zwischen Brett und Leiste, steht wenigstens ihr Anfang da.
    hin = () => {
      if (moHand()) return;
      const c = getComputedStyle(da),
        oben = parseFloat(c.scrollMarginTop),
        unten = innerHeight - parseFloat(c.scrollMarginBottom),
        lang = da.offsetHeight > unten - oben,
        behavior = REDUCED ? 'auto' : 'smooth',
        box = (da.closest('#zen') ? $('zboard') : $('board')).closest('.bbox,.zbbox'),
        klebt = [box, box.parentElement].some(e => getComputedStyle(e).position === 'sticky'),
        r = da.getBoundingClientRect(),
        rest = Math.max(0, box.getBoundingClientRect().top);
      if (!klebt && !(mode === 'play' && CO.wait) && (lang ? r.top - oben : r.bottom - unten) > rest)
        window.scrollBy({ top: rest, behavior });
      else da.scrollIntoView({ block: lang ? 'start' : 'nearest', behavior });
    },
    fertig = () => {
      if (MO.rolle !== n || !b.isConnected) return;
      if (b.dataset.typing) setTimeout(fertig, 100);
      else hin();
    };
  hin();
  // Beim Schreiben wächst die Blase. Danach muss sie immer noch ganz zu sehen sein.
  if (!NOMO) setTimeout(fertig, 100);
}
// Über dem Brett. Im Gespräch gehören die Namen und die Pfeile darunter dazu, damit die Knöpfe stehen bleiben, wo sie sind.
function moLegen() {
  const el = $('moG'),
    art = el.dataset.art;
  if (!art) return;
  if (art === 'u') return el.removeAttribute('style');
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
    v0 = setView,
    n0 = boardNo;
  draw = function () {
    const r = d0.apply(this, arguments);
    moMalen();
    return r;
  };
  coSay = function (t) {
    MO.sagt = String(t || '');
    const r = s0.apply(this, arguments);
    moMalen();
    return r;
  };
  ebSagen = function () {
    const r = e0.apply(this, arguments);
    moMalen();
    return r;
  };
  // Ein falscher Zug an irgendeinem Brett: Was der Trainer dazu sagt, steht gleich danach unter dem Brett.
  boardNo = function (el) {
    n0.apply(this, arguments);
    setTimeout(() => {
      const da = [$('otext').querySelector('.cobub'), $('zcob'), $('otext')].find(e => e?.getClientRects().length);
      if (da && el.getClientRects().length && !moArt()) moRolle(da);
    }, 60);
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
