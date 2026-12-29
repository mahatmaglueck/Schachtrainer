/* ================= Zughilfe nach Spielstärke =================
   Wunsch von René, 28.12.2026: Wer stärker wird, soll die möglichen Felder selbst sehen. Vier Stufen:
   0 unter 800 alle Punkte · 1 ab 800 Punkte erst nach drei Sekunden · 2 ab 1200 keine Punkte · 3 ab 1600 dazu keine Hinweise ohne Nachfrage.
   Zustand: HJ.s.zh = {lv: Stufe, z: angepeilte Stufe, n: wie oft in Folge, k: letzte Messung, at: wann, neu: noch nicht angesagt}.
   Gewechselt wird erst, wenn die Elo dreimal hintereinander zur selben Stufe gehört. Die Wahl in den Einstellungen geht vor.
   Zu zweit an einem Gerät sehen beide alle Punkte, denn vom Gast kennt die App keine Stärke.
   Im Duell mit Freunden gilt die niedrigere Stufe von beiden, sie steht beim Start fest (Matches.php). */
const ZH_AB = [800, 1200, 1600],
  ZH_WARTE = 3000;
const zhWahl = () => {
  const v = ls.get('ot-zughilfe', 'auto');
  return ['an', 'aus'].includes(v) ? v : 'auto';
};
const zhEigen = () => Math.max(0, Math.min(3, Math.round(+HJ.s?.zh?.lv) || 0));
// Wer hier gerade lernt, wie eine Figur zieht, sieht ihre Felder immer.
const zhLernt = () => {
  const lp = mode === 'tactic' && TC.p?.lp;
  return !!lp && (!!lp.travel || !!lp.capture || (lp.id <= 6 && !lp.privateCard));
};
function zhStufe() {
  const w = zhWahl();
  if (w === 'aus') return Math.max(2, zhEigen());
  if (mode === 'duo') return 0;
  if (mode === 'match' && MT.d) return Math.max(0, Math.min(3, +MT.d.zh || 0));
  if (w === 'an' || mode === 'mini' || zhLernt()) return 0;
  return zhEigen();
}
/* Punkte am Brett zeigen, verbergen oder später zeigen. Mit der Tastatur bleiben sie immer da: Das ist Bedienung, keine Hilfe. */
function zhBrett(el, o) {
  const lv = o.punkte || el.__kbTaste ? 0 : zhStufe(),
    k = o.sel ? el.__cgFen + o.sel : '';
  if (lv === 1 && k && k === el.__zhK) return;
  clearTimeout(el.__zhT);
  el.__zhK = lv === 1 ? k : '';
  el.classList.toggle('zhAus', lv > 0);
  if (lv === 1 && k) el.__zhT = setTimeout(() => el.classList.remove('zhAus'), ZH_WARTE);
}
const zhZiel = e => ZH_AB.filter(x => e >= x).length;
/* Eine Messung je gewerteter Partie. Wer nur bei Lichess oder Chess.com spielt, bekommt eine am Tag. */
function zhMessen() {
  const s = HJ.s;
  if (!s) return;
  const e = hjEloShown();
  if (e == null) return;
  const z = s.zh && !Array.isArray(s.zh) ? s.zh : (s.zh = { lv: 0 }),
    k = hjEloTeile().some(t => t[0] !== 'Schachtrainer') ? (s.eloN || 0) + '|' + hjToday() : String(s.eloN || 0);
  if (z.k === k) return;
  const ziel = zhZiel(e);
  z.n = ziel === zhEigen() ? 0 : ziel === z.z ? (z.n || 0) + 1 : 1;
  z.z = ziel;
  z.k = k;
  if (z.n >= 3) {
    z.lv = ziel;
    z.n = 0;
    z.neu = 1;
  }
  z.at = Date.now();
  hjSave();
}
// Den Wechsel sagt der Trainer einmal, dort wo man ihn sieht. Mit eigener Wahl in den Einstellungen ändert sich nichts.
function zhAnsage() {
  const z = HJ.s?.zh;
  if (!z?.neu) return '';
  delete z.neu;
  z.at = Date.now();
  hjSave();
  return zhWahl() === 'auto' ? T('zh.' + zhEigen()) : '';
}
