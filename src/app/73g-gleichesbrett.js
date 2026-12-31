/* ================= Zwei Handys, ein elektronisches Brett (Idee von René, 30.12.2026, #302) =================
   Ein Brett verbindet sich nur mit einem Gerät, und das iPhone kann es im Browser gar nicht. Sitzen beide davor, meldet deshalb das
   verbundene Gerät die Züge beider Farben, das andere ist über die Nextcloud dabei (73c-zuzweitfern.js). Beide müssen das bestätigen.
   d.table: [ich, die andere Person], 0 nein, 1 ja, 2 ja und mein Gerät ist verbunden.
   Jeder behält am eigenen Gerät seinen Trainer. Verzieht sich die andere Person am Brett, steht hier nichts dazu. Ihr Gerät erfährt es
   und hilft ihr dort. Tipps leuchten am gemeinsamen Brett nicht, sonst sähe sie der andere mit.
   F.gast = {f: {Halbzug: Fehlversuche}, m: letzter falscher Zug}, was dieses Gerät über die andere Person meldet und sonst nirgends zeigt. */
/* Seit 1.95.59 gilt es auch in Partien gegen Freunde (Matches::table) und in Minispielen an zwei Geräten (#349). gbOrt ist die Übung oder Partie,
   um die es gerade geht. Verbindet sich ein Brett, fragt die App von selbst, für jede Übung und Partie nur einmal (ot-brettfrage). */
const GB_MERK = 30;
const gbOrt = () =>
  mode === 'match'
    ? MT.d?.status === 'active' && MT.d.table
      ? MT
      : null
    : mode === 'mini'
      ? MGS.zwei?.fern || null
      : ZZ.fern;
const gbName = () => (mode === 'match' ? MT.d.oppName : mode === 'mini' ? gbOrt().d.with.name : ZZ.n);
const gbStand = (F = gbOrt()) => F?.d?.table || [0, 0];
const gbDa = () => !!gbOrt() && !gbOrt().zu && gbStand().every(Boolean);
// Dieses Gerät meldet beide Farben.
const gbMeldet = () => gbDa() && gbStand()[0] === 2;
const gbFrage = () => !!gbOrt() && !gbOrt().zu && gbStand()[1] > 0 && !gbStand()[0];
const gbKenn = () => (mode === 'match' ? 'm' : 'p') + gbOrt().d.id;
const gbGefragt = () => (ls.get('ot-brettfrage') || '').split(',').filter(Boolean);
const gbVorbei = () =>
  ls.set('ot-brettfrage', [...gbGefragt().filter(k => k !== gbKenn()), gbKenn()].slice(-GB_MERK).join());
// Hier ist das Brett verbunden, und noch niemand hat etwas dazu gesagt.
const gbSelbst = () =>
  BG.zustand === 'an' &&
  !!gbOrt() &&
  !gbOrt().zu &&
  !!gbOrt().d &&
  !gbStand().some(Boolean) &&
  !gbGefragt().includes(gbKenn());
// Eine der beiden Fragen steht da.
const gbFragt = () => gbFrage() || gbSelbst();
function gbSagt() {
  const F = gbOrt();
  if (!F || F.zu) return '';
  if (gbFragt()) return T(gbFrage() ? 'zf.b.frage' : 'zf.b.selbst', { n: gbName() });
  return F.brett ? T(gbMeldet() ? 'zf.b.ich' : 'zf.b.da', { n: gbName() }) : '';
}
async function gbSetze(how) {
  const F = gbOrt(),
    m = mode;
  if (!F || F.wahl) return;
  gbVorbei();
  F.wahl = true;
  try {
    const d =
      m === 'match'
        ? await api('/api/matches/' + F.d.id + '/table', { method: 'POST', body: JSON.stringify({ how }) })
        : await zfRuf(F.d.id, '/table', { how });
    F.wahl = false;
    if (mode === m && gbOrt() === F && F.d.id === d.id && !F.zu) gbNeu(F, d);
  } catch (e) {
    stErr(e);
    F.wahl = false;
  }
  if (mode !== m || gbOrt() !== F) return;
  if (m === 'match') mtPoll();
  else if (m === 'mini') mzTakt(F, 0);
  else zfTakt(0);
}
/* Hat sich geändert, ob beide am selben Brett sitzen? brett: Der Satz dazu steht da, bis jemand zieht. */
function gbNeu(F, d) {
  const war = String(gbStand(F));
  if (mode === 'match') mtSet(d);
  else {
    F.rev = d.rev;
    F.d = { ...F.d, table: d.table };
  }
  if (String(gbStand(F)) === war) return false;
  F.brett = gbDa();
  if (mode !== 'duo' || !zfZiel()) draw();
  return true;
}
function gbNein() {
  gbVorbei();
  draw();
}
const gbTaten = () => {
  const [ich, gast] = gbStand();
  if (gbFragt())
    return [
      { k: 'brettja', gold: true, t: T('zf.b.ja'), f: () => gbSetze(BG.zustand === 'an' ? 2 : 1) },
      { k: 'brettnein', ic: 'x', t: T('zf.b.nein'), f: gbSelbst() ? gbNein : () => gbSetze(0) },
    ];
  if (ich) return [{ k: 'brett', ic: 'users', t: T(gast ? 'zf.b.aus' : 'zf.b.wartet'), f: () => gbSetze(0) }];
  return BG.zustand === 'an' ? [{ k: 'brett', ic: 'users', t: T('zf.b.an'), f: () => gbSetze(2) }] : [];
};
/* ---------- Partie gegen Freunde und Minispiel ----------
   Dort gibt es keine Reihe wie beim gemeinsamen Üben: Die Frage steht mit ihren Antworten in der Karte unter dem Brett,
   später schaltet ein Kreis neben dem elektronischen Brett es an und aus. */
const gbKarteDa = () => (mode === 'match' || mode === 'mini') && !!gbOrt() && !gbOrt().zu;
function gbKarte() {
  if (!gbKarteDa() || (mode === 'mini' && MGS.res)) return;
  const t = gbSagt();
  if (!t) return;
  const el = document.createElement('div');
  el.className = 'gbKarte';
  el.innerHTML =
    `<p class="obst me" role="status">${esc(t)}</p>` +
    (gbFragt()
      ? `<div class="cupTun">${gbTaten()
          .map(x => `<button type="button" class="btn${x.gold ? ' pri' : ''}" data-gb="${x.k}">${esc(x.t)}</button>`)
          .join('')}</div>`
      : '');
  el.onclick = e => {
    const k = e.target.closest('[data-gb]')?.dataset.gb;
    if (k)
      gbTaten()
        .find(x => x.k === k)
        ?.f();
  };
  $('otext').prepend(el);
}
gbKreis = () => {
  const x = gbKarteDa() && !gbFragt() && gbTaten()[0];
  return x
    ? `<button type="button" class="kr${gbStand()[0] ? ' on' : ''}" data-kr="tisch" aria-pressed="${!!gbStand()[0]}" aria-label="${esc(x.t)}" title="${esc(x.t)}">${icon(x.ic)}</button>`
    : '';
};
$('spKreise').addEventListener('click', e => {
  if (e.target.closest('[data-kr="tisch"]')) gbTaten()[0]?.f();
});
{
  const c0 = mtCard;
  mtCard = function () {
    c0();
    gbKarte();
  };
}
// Das andere Gerät fragt am gemeinsamen Brett öfter nach.
MT.takt = () => (gbDa() && !gbMeldet() ? ZF_TISCH : 0);
// Kommt das Brett dazu, während beide schon spielen, steht die Frage gleich da.
BG.hoeren(art => {
  if (art === 'zustand' && ['duo', 'match', 'mini'].includes(mode) && gbOrt() && !gbOrt().zu) draw();
});
/* Ein Zug vom gemeinsamen Brett. Der eigene geht den gewohnten Weg. */
function gbZug(u) {
  if (ZZ.g.turn() === ZZ.ich) return zzZug(u);
  const L = ZZ.lern,
    F = ZZ.fern,
    i = zzZahl();
  if (!L) return zfFrei(u);
  if (L.fertig) return;
  if (msOffen(L)) {
    // Was die andere Person rät, bekommt ihr Gerät. Hier leuchtet danach nur der gespielte Zug.
    F.gast.g[i] = L.raten[i] = u;
    if (!msGleich(L, i)) {
      Object.assign(L, { pfeil: zlPfeil(L), wort: '' });
      return zlAb();
    }
  }
  // Ob die andere Person einen Geheimauftrag hat, weiß dieses Gerät nicht. Es nimmt jede Abweichung an, die einer sein kann.
  const geheim =
      L.st === 'secret' && !L.ga
        ? gaListe(L)
            .filter(x => x[0] === i)
            .map(x => x[1])
        : [],
    zug = [...zlSoll(), ...geheim].find(x => x.slice(0, 4) === u.slice(0, 4));
  if (!zug) {
    if (!zlZeigt(L)) {
      F.gast.f[i] = (F.gast.f[i] || 0) + 1;
      F.gast.m = u;
      zlNotiz();
    }
    // Die Figur steht noch falsch. Bis sie zurück ist, zählt nichts davon.
    EB.sperre = BG.stellung;
    EB.da = false;
    return draw();
  }
  mvUci(ZZ.g, zug);
  Object.assign(L, { versuch: 0, wort: '' });
  hintSq = null;
  VW.k = null;
  zfSenden(zug);
  if (!zfZiel()) draw();
}
/* Am anderen Gerät: Was am Brett danebenging, zählt hier, und der eigene Trainer sagt etwas dazu. */
function gbGemeldet(d) {
  const L = ZZ.lern,
    i = zzZahl(),
    f = d.note?.f || {},
    neu = L && !L.fertig && zfDran() && d.moves.length === i && d.note.m ? (f[i] || 0) - (L.fehl[i] || 0) : 0;
  if (!L) return false;
  for (const k in f) L.fehl[k] = Math.max(L.fehl[k] || 0, f[k]);
  if (neu < 1) return false;
  L.fehl[i]--;
  L.versuch += neu - 1;
  zlFalsch(L, i, d.note.m);
  return true;
}
