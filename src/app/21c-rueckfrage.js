/* ================= Rückfrage nach einem groben Patzer =================
   Idee von René, #268: Bevor der Trainer erklärt, fragt er einmal kurz nach. Aus der Antwort und dem Zug wird die Ursache
   (58b-ursache.js). Zeigt das Brett sicher, was passiert ist, fragt er genau danach, sonst nach der Rechentiefe.
   Gefragt wird nur bei ?? unter den Momenten (21b-momente.js), je Zug einmal, und nur solange die Partie frisch ist: Nach einigen Tagen
   weiß niemand mehr, wie weit er gerechnet hat. Zeitnot und „Fehler nach Fehler“ erkennt der Trainer selbst.
   P.res.frag nennt die Züge, bei denen die Frage übersprungen wurde. */
const RF_TAGE = 3,
  RF_GENAU = ['nein', 'spaet', 'ja'],
  RF_TIEFE = ['bauch', 'z1', 'z2', 'z3'],
  RF_BILD = { anfang: 'sprout', nein: 'x', spaet: 'clock', ja: 'check', bauch: 'wuerfel' };
function rfFrisch() {
  const g = GV.srvId && (TV.data?.games || []).find(x => +x.id === +GV.srvId),
    d = /^(\d{4})\.(\d\d)\.(\d\d)$/.exec(GV.headers?.UTCDate || GV.headers?.Date || ''),
    at = g?.played_at ? g.played_at * 1000 : d ? new Date(+d[1], d[2] - 1, +d[3]).getTime() : 0;
  return !!at && Math.abs(Date.now() - at) < (RF_TAGE + 1) * 86400000;
}
// Ist zu diesem Zug noch eine Frage offen?
function rfOffen(k) {
  if (lbOffen(k)) return true;
  if (!['blun', 'mmate'].includes(kind(k)) || GV.cls[k]?.unsure || !myMove(k)) return false;
  if (P.res?.why?.[k] || P.res?.frag?.includes(k) || !rfFrisch()) return false;
  return momente().includes(k) && !['zeit', 'nach'].includes(uwZug(k)?.c);
}
const rfDran = k =>
  !!Z.open && !ZV && !Z.weg && !Z.summary && Z.mode === 'analysis' && Z.st === 'view' && k != null && rfOffen(k);

/* ---- Was ist passiert? ----
   lauf: die nachgerechnete Antwort des Gegners. Genannt wird nur, was diese Zugfolge wirklich gewinnt. */
function rfDoppel(lauf) {
  const r = lauf.ms[0],
    g = lauf.gs[1],
    ich = r.color === 'w' ? 'b' : 'w',
    wert = s => (g.get(s).type === 'k' ? 99 : THINK_VAL[g.get(s).type]),
    geholt = lauf.ms.filter((m, i) => i && i % 2 === 0 && m.from === r.to && m.captured).map(m => m.to),
    ziele = studyFind(g, (p, s) => p.color === ich && p.type !== 'p' && studyHits(g, r.to, s)),
    lohnt = ziele.filter(s => wert(s) > THINK_VAL[r.promotion || r.piece] || !thinkDefended(g, s));
  if (lohnt.length > 1 && geholt.some(s => lohnt.includes(s))) return 'gabel';
  if (!'qrb'.includes(r.promotion || r.piece)) return '';
  for (const s of ziele) {
    const dahinter = studyFind(
      g,
      (p, q) => p.color === ich && p.type !== 'p' && !studyHits(g, r.to, q) && studyHits(g, r.to, q, s),
    )[0];
    if (!dahinter || !(geholt.includes(s) || geholt.includes(dahinter))) continue;
    return wert(s) > wert(dahinter) ? 'spiess' : wert(s) < wert(dahinter) ? 'fessel' : '';
  }
  return '';
}
function rfArt(k) {
  if (szStark(k)) return lbFrage(k);
  if (kind(k) === 'mmate') return 'mattaus';
  const nach = GV.an[k + 1],
    fen = GV.fens[k + 1],
    mein = mvUci(new Chess(GV.fens[k]), GV.uci[k]);
  if (!nach?.best || !mein) return 'tiefe';
  if (isMateFor(nach, mein.color === 'w' ? 'b' : 'w')) return 'matt';
  const lauf = wegLauf(fen, nach.pv?.[0] === nach.best ? nach.pv : [nach.best]),
    r = lauf.ms[0];
  if (!r) return 'tiefe';
  if (r.captured) {
    if (mein.captured && mein.captured !== 'p' && r.to === mein.to) return 'tausch';
    return openSee(new Chess(fen), r.to) >= (r.captured === 'p' ? 1 : 2) ? r.captured : 'tiefe';
  }
  return (lauf.net >= 2 && rfDoppel(lauf)) || 'tiefe';
}
// Antwort und Zug ergeben die Ursache. e: was der Trainer selbst über den Zug weiß (uwZug)
function rfUrsache(e, art, a) {
  if (a === 'nein') return 'miss';
  if (a === 'spaet') return 'rush';
  if (a === 'ja') return art === 'tausch' ? 'wert' : 'calc';
  if (a === 'bauch') return e.c === 'plan' || (!e.z && !e.x) ? 'plan' : 'rush';
  const n = +a[1];
  if (!e.z) return 'wert';
  return n < e.z ? 'calc' : n === 1 ? 'miss' : 'wert';
}
function rfAntwort(k, art, a, e = uwZug(k) || {}) {
  if (art.startsWith('lob.')) return lbAntwort(k, a);
  const c = rfUrsache(e, art, a),
    z = e.z;
  // Wer zu kurz gerechnet hat, hat diese Tiefe übersehen (10d-rechentiefe.js).
  if (/^z\d$/.test(a) && z && +a[1] < z) {
    rtMerken(z, false);
    hjSave();
  }
  ls.set(
    'ot-lp-cause',
    JSON.stringify({ game: GV.id, ply: k, k: ['miss', 'calc', 'rush'].includes(c) ? c : 'other', at: Date.now() }),
  );
  uwSetze(k, c);
  return c;
}
function rfWeiter(k) {
  P.res.frag = [...(P.res.frag || []).filter(x => x !== k), k];
  savePRes();
}
// Weiterklicken heißt überspringen: Die Vermutung des Trainers bleibt stehen, und die Erklärung beginnt.
function rfUeberspringen() {
  if (!rfDran(Z.k)) return false;
  rfWeiter(Z.k);
  renderZen();
  return true;
}

/* ---- Auf der Seite ---- */
const rfFrage = art => lehrSie(T('rf.q.' + art), coach().id),
  // Beim Lob steht das Schlagwort schon während der Frage da, eine Vermutung über einen Fehler nicht.
  rfStumm = k => rfDran(k) && !szStark(k);
function rfKnoepfe(art) {
  return (art === 'tiefe' ? RF_TIEFE : art.startsWith('lob.') ? LB_ANTWORT : RF_GENAU)
    .map(a => {
      const lang = T('rf.lang.' + a) === 'rf.lang.' + a ? T('rf.' + a) : T('rf.lang.' + a);
      return `<button type="button" data-rf="${a}" aria-label="${esc(lang)}" title="${esc(lang)}"><span class="kr" aria-hidden="true">${RF_BILD[a] ? icon(RF_BILD[a]) : a === 'z3' ? '3+' : a[1]}</span><small aria-hidden="true">${esc(T('rf.' + a))}</small></button>`;
    })
    .join('');
}
// Statt der Kreise unter dem Brett. an: die Art der Frage oder leer
function rfReihe(art) {
  const da = $('rfReihe');
  $('zact').classList.toggle('rfAn', !!art);
  if (!art) return da?.remove();
  const el = da || document.createElement('div');
  if (el.dataset.stand === Z.k + art + LANG) return;
  el.id = 'rfReihe';
  el.dataset.stand = Z.k + art + LANG;
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', rfFrage(art));
  el.innerHTML = rfKnoepfe(art);
  el.onclick = e => {
    const a = e.target.closest('[data-rf]')?.dataset.rf,
      k = Z.k;
    if (!a || !rfDran(k)) return;
    Z.rf = { k, c: rfAntwort(k, art, a) };
    renderZen();
    $('zgo').focus({ preventScroll: true });
  };
  if (!da) $('zact').prepend(el);
}
function rfZeig(k) {
  zKopf(k);
  $('zev').textContent = $('zsrc').textContent = '';
  $('ztext').className = 'ztext';
  $('ztext').innerHTML = `<p class="zk">${esc(rfFrage(rfArt(k)))}</p>`;
}
// Der erste Satz nach der Antwort. Er gehört zu diesem Besuch, beim nächsten Mal steht dort wieder die Einstufung.
const rfSatz = k => (Z.rf?.k === k ? T('rf.a.' + Z.rf.c + '.' + coach().id) : '');
/* Nach dem Üben derselben Stellung: dieselbe Frage in der Karte, wenn sie noch offen ist. Vorher würde sie die Lösung verraten. */
function lpAsk(el) {
  const k = P.k;
  if (!rfOffen(k)) return;
  const art = rfArt(k),
    box = document.createElement('div');
  box.className = 'rfKarte';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', rfFrage(art));
  box.innerHTML = `<p>${esc(rfFrage(art))}</p><div>${rfKnoepfe(art)}</div>`;
  box.onclick = e => {
    const a = e.target.closest('[data-rf]')?.dataset.rf;
    if (!a) return;
    const c = rfAntwort(k, art, a);
    box.innerHTML = `<p>${esc(T('rf.a.' + c + '.' + coach().id))}</p>`;
  };
  el.append(box);
}
