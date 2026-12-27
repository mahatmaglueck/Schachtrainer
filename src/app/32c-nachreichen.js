/* ================= Nachreichen =================
   Was ohne Netz oder während eines Updates nicht ankam, geht von selbst raus, sobald der Server wieder antwortet: gelöste Rätsel (ot-post:<Konto>),
   Spielstand, Lernstand und fertige Partien. Der Server zählt jedes Rätsel nur einmal, doppelt geschickt schadet also nicht. */
const NR = { t: 0, n: 0, los: null, st: new Set() };
// Ohne Statuscode kam keine Antwort. Ab 500 hat der Server gerade ein Problem oder ein Update läuft.
const nrNetz = e => !e?.status || e.status >= 500;
const nrKey = () => 'ot-post:' + encodeURIComponent(window.__NC?.uid || '');
function nrList() {
  try {
    const l = JSON.parse(ls.get(nrKey(), '[]'));
    return Array.isArray(l) ? l : [];
  } catch (e) {
    return [];
  }
}
/* Ergebnis melden. Ohne Verbindung wird es gemerkt, die Antwort ist dann null. */
async function nrPost(path, body) {
  try {
    return await api(path, { method: 'POST', body: JSON.stringify(body) });
  } catch (e) {
    if (!nrNetz(e)) throw e;
    ls.set(nrKey(), JSON.stringify([...nrList(), { path, body }].slice(-50)));
    nrWarte();
    return null;
  }
}
// Nächster Versuch: erst nach 15 Sekunden, dann immer seltener, höchstens alle fünf Minuten
function nrWarte() {
  NR.t ||= setTimeout(nrLos, Math.min(300000, 15000 * 2 ** NR.n++));
}
function nrLos() {
  return (NR.los ||= nrSenden()
    .catch(stErr)
    .finally(() => (NR.los = null)));
}
async function nrSenden() {
  if (!window.__SERVER || typeof api != 'function') return;
  clearTimeout(NR.t);
  NR.t = 0;
  const post = nrList();
  for (const x of post) {
    try {
      await api(x.path, { method: 'POST', body: JSON.stringify(x.body) });
    } catch (e) {
      if (nrNetz(e)) return nrWarte();
      stErr(e);
    }
    const k = JSON.stringify(x);
    ls.set(nrKey(), JSON.stringify(nrList().filter(y => JSON.stringify(y) !== k)));
  }
  if (post.length) soLoad();
  // Jeder dieser Wege meldet sich bei einem neuen Fehler selbst wieder an.
  if (ls.get('ot-hero-offen', '0') === '1' && HJ.synced && !hjSaveT) await hjSend();
  for (const k of [...NR.st]) await stSend(k);
  if (typeof srvRetry === 'function') await srvRetry(true);
  if (!NR.t) NR.n = 0;
}
window.addEventListener('online', nrLos);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && NR.t) nrLos();
});
setTimeout(nrLos, 4000);
