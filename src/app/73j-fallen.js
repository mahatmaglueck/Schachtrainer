/* ================= Falle stellen (#248) =================
   Zu zweit: Eine Person lernt eine typische Eröffnungsfalle und stellt sie, die andere soll sie erkennen. Danach tauschen beide die Rollen.
   Die Fallen sind vorher gerechnet (73j-fallen-daten.js, tools/fallen.cjs). Es ist eine Stufe der gemeinsamen Lektion (73b-zuzweitlernen.js)
   mit einer eigenen „Variante“: Schlüssel falle|id, L.l.falle = {id, b, ok}.
   Bis zum Köder (Halbzug b) zeigen Pfeile die Züge. Den Köder legt eine Person selbst aus, die andere entscheidet dann ohne Pfeil:
   Eine sichere Antwort beendet die Runde. Wer hineintappt, sieht bis zum Ende, wohin das führt, die Strafzüge findet die andere Person.
   Vorher wissen beide nur, dass eine Falle kommt. Name und Erklärung stehen erst nach der Auflösung da.
   An einem Gerät wird es weitergereicht, an zwei Geräten sieht nur eine Person die Seite. Zum Lernstand zählt es nicht. */
const FA_VOR = 'falle|',
  FA_LINIEN = new Map();
const faIst = k => String(k).startsWith(FA_VOR);
function faLinie(k) {
  if (!FA_LINIEN.has(k)) {
    const f = FALLEN.find(x => FA_VOR + x.id === k),
      g = new Chess();
    if (!f) return null;
    const uci = f.u.split(' ');
    FA_LINIEN.set(k, {
      name: k,
      uci,
      fen: [g.fen(), ...uci.map(u => (mvUci(g, u), g.fen()))],
      falle: { id: f.id, b: f.b, ok: f.ok.split(' ') },
    });
  }
  return FA_LINIEN.get(k);
}
const faName = L => T('fa.n.' + L.l.falle.id);
// Wer die Falle stellt, hängt an der Farbe.
const faFarbe = k => (faLinie(k).falle.b % 2 ? 'b' : 'w');
/* Die nächste Falle: leichte zuerst, danach die, die am längsten her ist. alt kommt nicht gleich noch einmal. */
const faWar = () => (ls.get('ot-falle') || '').split(',').filter(id => FALLEN.some(x => x.id === id));
function faNaechste(alt = '') {
  const war = faWar(),
    neu = FALLEN.map(x => x.id).filter(id => !war.includes(id));
  return FA_VOR + [...neu, ...war].find(id => FA_VOR + id !== alt);
}
// Gemerkt wird sie schon beim Anfangen. Wer mittendrin aufhört, bekam sonst jedes Mal wieder die erste (Fehlermeldung von René, 31.12.2026).
function faMerken(k) {
  const id = faLinie(k).falle.id;
  ls.set('ot-falle', [...faWar().filter(x => x !== id), id].join());
}
const faHat = (L, c = ZZ.ich) => faFarbe(L.k) === c;
const faZ = l => Math.ceil(l.uci.length / 2);
// stellt: ob die angemeldete Person die Falle stellt. Daraus ergibt sich ihre Farbe.
function faWahl(stellt) {
  const k = faNaechste(),
    c = faFarbe(k);
  return { k, st: 'trap', z: faZ(faLinie(k)), ich: stellt ? c : zzAnders(c) };
}

/* ---------- Am Brett ---------- */
function faSoll(L, i) {
  const { b, ok } = L.l.falle;
  return i === b + 1 ? [...ok, L.l.uci[i]] : [L.l.uci[i]];
}
// Pfeile gibt es bis zum Köder und danach für die Person, die hineingetappt ist.
function faPfeil(L) {
  const i = zzZahl(),
    { b } = L.l.falle;
  if (i >= L.halb || i === b || i === b + 1 || (i > b && i % 2 === b % 2)) return '';
  return ZZ.fern && !zfDran() && !gbMeldet() ? '' : L.l.uci[i];
}
// Erkannt: Auf den Köder kam eine sichere Antwort.
function faErkannt(U, l) {
  const i = l.falle.b + 1;
  return U.length > i && U[i] !== l.uci[i];
}
// Was der Trainer nach einem Zug sagt. Wer die Falle gestellt hat, bekommt am eigenen Gerät keine Frage dazu.
function faSagt(L) {
  const i = zzZahl(),
    { b } = L.l.falle;
  if (i === b + 1) return ZZ.fern && !zfDran() ? '' : T('fa.selbst', { m: de(ZZ.g.history().at(-1)) });
  return i === b + 2 ? T('fa.rein', { n: zzName(faFarbe(L.k)) }) : '';
}
function faFalsch(L, i, u) {
  return i === L.l.falle.b + 1 ? T('fa.nein', { m: zlSan(u) }) : T('fa.jetzt');
}
function faEnde(L) {
  const id = L.l.falle.id;
  return [
    faErkannt(gaZuege(), L.l) ? T('fa.e.gut', { n: zzName(zzAnders(faFarbe(L.k))) }) : T('fa.e.rein'),
    T('fa.das', { f: faName(L) }),
    T('fa.w.' + id),
  ].join(' ');
}
// Dieselbe Falle noch einmal, mit getauschten Rollen oder eine neue
function faWeiter(tausch, neu) {
  const L = ZZ.lern,
    k = neu ? faNaechste(L.k) : L.k,
    l = faLinie(k),
    // Bei einer neuen Falle stellt, wer eben gesucht hat. Welche Farbe das ist, hängt an der Falle.
    stellt = faHat(L) !== tausch,
    ich = stellt ? faFarbe(k) : zzAnders(faFarbe(k));
  if (ZZ.fern) return zfWeiter('trap', ich !== ZZ.ich, neu ? { line: k, half: l.uci.length } : {});
  zlStart(ZZ.n, ich, { k, z: faZ(l), st: 'trap', hilfe: L.hilfe, zweite: !neu && !!L.zweite !== tausch });
}
function faBand(L) {
  const F = ZZ.fern,
    zu = L.fertig && !(F && F.offen),
    tipp = !L.fertig && !L.pfeil && zlHilfe() !== 'keine' && zzDarf(),
    nach = faHat(L) || !F ? zzZahl() <= L.l.falle.b : false,
    tausch = { k: 'tausch', ic: 'wechsel', t: T('fa.tausch'), f: () => faWeiter(true) },
    neu = { k: 'falle', ic: 'mask', t: T('fa.neu'), f: () => faWeiter(true, true) },
    vorn = L.zweite ? neu : tausch;
  return [
    tipp && { k: 'tipp', ic: 'bulb', t: trRaw('Tipp'), f: zlTippen },
    ...(F ? gbTaten() : []),
    zu && (L.zweite ? tausch : neu),
    (zu || !F) && { k: 'nochmal', ic: 'neustart', t: stT(['Nochmal', 'Again']), f: () => faWeiter(false) },
    nach && { k: 'auftrag', ic: 'mask', t: T('fa.nach'), f: faSeite },
    ...zlHilfeTaten(),
    zu && !ZZ.g.game_over() && { k: 'frei', ic: 'swords', t: trRaw('Weiterspielen'), f: zlFrei },
    F && zfTatEnde(),
    zu && !gbFragt() && { ...vorn, gold: true },
  ];
}

/* ---------- Die Falle zeigen ---------- */
// An einem Gerät: erst weiterreichen, dann aufdecken. Vorher steht nichts davon auf der Seite.
function faSeite() {
  const L = ZZ.lern;
  if (!L?.l.falle) return;
  const c = faFarbe(L.k),
    s = hjPage(
      'faw',
      esc(T('zw.trap')),
      `<div id="faB"><p class="hint">${esc(T('fa.gib', { n: zzName(c) }))}</p></div><div class="cupTun"><button type="button" class="btn pri" id="faZ">${esc(T('fa.zeig'))}</button></div>`,
    ),
    zeig = () => {
      const { b, id } = L.l.falle,
        san = i => de(mvUci(new Chess(L.l.fen[i]), L.l.uci[i]).san),
        bild = (i, t) =>
          `<div class="cupMein">${tdArt({ fen: L.l.fen[i + 1], flip: c === 'b', last: L.l.uci[i] })}<span><b>${esc(t)}</b></span></div>`;
      $('faB').innerHTML =
        `<h3>${esc(faName(L))}</h3><div class="zzForm">${bild(b, T('fa.koeder', { m: san(b) }))}${bild(b + 2, T('fa.strafe', { r: san(b + 1), m: san(b + 2) }))}</div><p>${esc(T('fa.w.' + id))}</p><p class="hint">${esc(T('ga.psst', { n: zzName(zzAnders(c)) }))}</p>`;
      $('faZ').textContent = T('ga.ok');
      $('faZ').onclick = () => s.__close();
    };
  if (ZZ.fern) zeig();
  else $('faZ').onclick = zeig;
}
