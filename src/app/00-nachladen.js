/* ================= Zweiter Teil des Programms =================
   „Heute“ braucht nur einen Teil des Programms. Den Rest (SPAET in src/build.py) und die Stellungen der Lernkarten holt der
   Browser, sobald „Heute“ steht. Wer vorher schon tippt, wartet einen Augenblick: Der Tipp wird gemerkt und danach ausgeführt.
   In der eigenständigen Fassung steckt beides in einer Datei, dann ist sofort alles da. */
const MEHR = { da: false, p: null, fertig: null, n: 0, bild: false };
// Der Ort des ersten Teils. Den Namen des zweiten kennt die Seite aus dem Bau (data-mehr).
const mehrOrt = document.currentScript;
function mehr() {
  return (MEHR.p ||= new Promise(ja => {
    MEHR.fertig = ja;
    if (MEHR.da) return ja();
    // Steht der zweite Teil schon fest in der Seite, meldet er sich selbst (mehrDa).
    if (mehrOrt?.dataset.mehr) mehrHolen();
  }));
}
// Wie mehr(), stößt das Laden aber nicht selbst an: für alles, was beim Start noch warten kann, bis „Heute“ steht.
function mehrDanach(f) {
  const los = () => {
    try {
      f();
    } catch (e) {
      stErr(e);
    }
  };
  if (MEHR.da) los();
  else document.addEventListener('st-mehr', los, { once: true });
}
function mehrHolen() {
  const s = document.createElement('script');
  s.nonce = mehrOrt.nonce;
  s.src = mehrOrt.src.replace(/st-app\.js.*$/, 'st-mehr.js?v=' + mehrOrt.dataset.mehr + (MEHR.n ? '&n=' + MEHR.n : ''));
  s.onerror = () => {
    s.remove();
    MEHR.n++;
    // Ohne Netz geht es weiter, sobald es wieder da ist. Wartet schon jemand, erfährt er davon.
    if (document.body.classList.contains('wartet')) hjToast(T('sp.offline'));
    setTimeout(mehrHolen, Math.min(15000, 1000 * 2 ** MEHR.n));
  };
  document.head.append(s);
}
/* Erste Zeile des zweiten Teils: Gehört er zum selben Bau wie der erste? Nach einem Update liegt auf dem Server schon der neue.
   Dann lädt sich die Seite einmal neu. Bleibt es dabei, geht es ohne Neuladen weiter. */
function mehrPasst(bau) {
  if (bau === '__BAU__') return;
  try {
    if (sessionStorage.getItem('ot-bau') === bau) return;
    sessionStorage.setItem('ot-bau', bau);
  } catch (e) {
    return;
  }
  location.reload();
  throw Error('Neue Version, die Seite lädt neu');
}
// Letzte Zeile des zweiten Teils
function mehrDa(karten, regeln) {
  Object.assign(LP_GS, regeln);
  for (const id in karten) karten[id].forEach((k, i) => Object.assign(LP_DECK[id][i], k));
  MEHR.da = true;
  mehr();
  MEHR.fertig();
  document.dispatchEvent(new Event('st-mehr'));
}
// Vorher gibt es nur „Heute“ zu lesen. Links und Textfelder gehen sofort, alles andere nach dem Laden.
window.addEventListener(
  'click',
  e => {
    if (MEHR.da || !e.target.closest) return;
    const z = e.target.closest('button,summary,select,[role=button],[data-td],[data-v]');
    if (!z || e.target.closest('a[href]')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    document.body.classList.add('wartet');
    mehr().then(() => {
      document.body.classList.remove('wartet');
      // „Heute“ kann inzwischen neu gezeichnet sein. Dann gilt derselbe Knopf an seinem neuen Platz.
      const w = z.isConnected
        ? z
        : (z.id && $(z.id)) || (z.dataset.td && document.querySelector(`[data-td="${CSS.escape(z.dataset.td)}"]`));
      w?.click();
    });
  },
  true,
);
