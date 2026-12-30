/* ================= Zwei Handys, ein elektronisches Brett (Idee von René, 30.12.2026, #302) =================
   Ein Brett verbindet sich nur mit einem Gerät, und das iPhone kann es im Browser gar nicht. Sitzen beide davor, meldet deshalb das
   verbundene Gerät die Züge beider Farben, das andere ist über die Nextcloud dabei (73c-zuzweitfern.js). Beide müssen das bestätigen.
   d.table: [ich, die andere Person], 0 nein, 1 ja, 2 ja und mein Gerät ist verbunden.
   Jeder behält am eigenen Gerät seinen Trainer. Verzieht sich die andere Person am Brett, steht hier nichts dazu. Ihr Gerät erfährt es
   und hilft ihr dort. Tipps leuchten am gemeinsamen Brett nicht, sonst sähe sie der andere mit.
   F.gast = {f: {Halbzug: Fehlversuche}, m: letzter falscher Zug}, was dieses Gerät über die andere Person meldet und sonst nirgends zeigt. */
const gbStand = (F = ZZ.fern) => F?.d?.table || [0, 0];
const gbDa = () => !!ZZ.fern && !ZZ.fern.zu && gbStand().every(Boolean);
// Dieses Gerät meldet beide Farben.
const gbMeldet = () => gbDa() && gbStand()[0] === 2;
const gbFrage = () => !!ZZ.fern && !ZZ.fern.zu && gbStand()[1] > 0 && !gbStand()[0];
function gbSagt() {
  const F = ZZ.fern;
  if (!F || F.zu) return '';
  if (gbFrage()) return T('zf.b.frage', { n: ZZ.n });
  return F.brett ? T(gbMeldet() ? 'zf.b.ich' : 'zf.b.da', { n: ZZ.n }) : '';
}
async function gbSetze(how) {
  const F = ZZ.fern;
  if (F.wahl) return;
  F.wahl = true;
  try {
    const d = await zfRuf(F.id, '/table', { how });
    F.wahl = false;
    if (ZZ.fern === F && !F.zu) gbNeu(F, d);
  } catch (e) {
    stErr(e);
    F.wahl = false;
  }
  if (ZZ.fern === F) zfTakt(0);
}
/* Hat sich geändert, ob beide am selben Brett sitzen? brett: Der Satz dazu steht da, bis jemand zieht. */
function gbNeu(F, d) {
  const war = String(gbStand(F));
  F.rev = d.rev;
  F.d = { ...F.d, table: d.table };
  if (String(gbStand(F)) === war) return false;
  F.brett = gbDa();
  if (!zfZiel()) draw();
  return true;
}
const gbTaten = () => {
  const [ich, gast] = gbStand();
  if (gbFrage())
    return [
      { k: 'brettja', gold: true, t: T('zf.b.ja'), f: () => gbSetze(BG.zustand === 'an' ? 2 : 1) },
      { k: 'brettnein', ic: 'x', t: T('zf.b.nein'), f: () => gbSetze(0) },
    ];
  if (ich) return [{ k: 'brett', ic: 'users', t: T(gast ? 'zf.b.aus' : 'zf.b.wartet'), f: () => gbSetze(0) }];
  return BG.zustand === 'an' ? [{ k: 'brett', ic: 'users', t: T('zf.b.an'), f: () => gbSetze(2) }] : [];
};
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
