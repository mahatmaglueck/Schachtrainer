/* ================= Als Team zählen (#250) =================
   Eine Stufe der gemeinsamen Lektion (73b-zuzweitlernen.js), nach „Auswendig“ und nach denselben Regeln. Nur zählt hier nicht jeder für sich:
   Wie viele Züge schaffen beide zusammen am Stück, ohne Fehler und ohne Tipp? Danach beginnt die Zahl von vorn.
   Der Rekord gilt je Eröffnung und steht fest, sobald die Variante zu Ende ist. Auf eine Wertung hat er keinen Einfluss.
   An einem Gerät liegt er dort, je Name der anderen Person. An zwei Geräten zählt der Server (Pairs.php) und gibt beiden dasselbe:
   d.team = [gerade am Stück, längste Strecke in diesem Durchgang, Rekord]. ZZ.fern.rek ist der Rekord von vor dem Durchgang. */
const tmAlle = () => {
  try {
    return JSON.parse(ls.get('ot-duo-team')) || {};
  } catch (e) {
    return {};
  }
};
const tmName = L => ZZ.n + '|' + L.k;
function tmStand(L) {
  const n = zzZahl(),
    weg = i => !!L.fehl[i] || L.tipps.has(i);
  if (ZZ.fern) {
    const [a = 0, b = 0, r = 0] = ZZ.fern.d.team || [];
    // Den eigenen Fehler sieht man gleich, die andere Person erst mit dem Zug.
    return [weg(n) ? 0 : a, b, r];
  }
  let a = 0,
    b = 0;
  for (let i = 0; i < n; i++) b = Math.max(b, (a = weg(i) ? 0 : a + 1));
  return [weg(n) ? 0 : a, b, tmAlle()[tmName(L)] || 0];
}
// Neben der Stufe: während der Übung die Zahl von gerade, am Ende die längste Strecke
function tmSeite(L) {
  const [a, b, r] = tmStand(L);
  return [T('zw.team.n', { n: L.fertig ? b : a }), r && T('zw.team.r', { n: r })].filter(Boolean).join(' · ');
}
function tmEnde(L) {
  // Der eigene letzte Zug ist noch unterwegs. Was dabei herauskam, sagt gleich der Server (zfStand).
  if (ZZ.fern?.offen) return '';
  const [, n, r] = tmStand(L),
    neu = n > (ZZ.fern ? ZZ.fern.rek : r);
  if (neu && !ZZ.fern) ls.set('ot-duo-team', JSON.stringify({ ...tmAlle(), [tmName(L)]: n }));
  if (!n) return T('zw.e.tipp');
  return T(n >= L.halb ? 'zw.e.teamalle' : neu ? 'zw.e.teamneu' : 'zw.e.team', { n, r: Math.max(n, r) });
}
