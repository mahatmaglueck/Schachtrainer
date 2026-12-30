/* ================= Partien indexieren (Wunsch von René, 30.12.2026) =================
   Die erste Kachel unter „Partien“ im Profil zeigt, wie viel Prozent der eigenen Partien im Index stehen (58d-index.js).
   Dahinter liegt „Alle Partien“, oben mit dem Stand und dem Knopf „Weiter indexieren“. Er nimmt sich alle übrigen Partien vor,
   auch sehr alte, die von selbst niemand nachrechnet (17c-pruefen.js). Es läuft weiter, solange die App offen ist, und wartet,
   sobald jemand am Brett nachdenkt.
   Gezählt wird auf dem Server (Analyser.php, indexed): n im Index, m alle eigenen Partien, die sich lesen lassen. */
const IXL = { an: false, halt: false, msg: '' };
function ixlStand() {
  const d = TV.data?.ix;
  if (d) return d;
  const L = (TV.data?.games || []).filter(g => g.my_color && !g.bad);
  return { n: L.filter(g => g.summary?.why?.ix === IX_V).length, m: L.length };
}
// Abgerundet: 100 % steht erst da, wenn wirklich keine fehlt.
const ixlProzent = ({ n, m }) => (m ? Math.floor((100 * n) / m) : 0);
function ixlKachel(n) {
  const s = ixlStand();
  if (!n) return { ...prAll(''), r: T('pr.none.yet') };
  return s.m ? { ...prAll(''), art: { ic: 'archive', n: ixlProzent(s) + ' %' }, r: T('ix.kurz') } : prAll(n);
}
function ixlMalen() {
  const el = $('pvix'),
    s = ixlStand(),
    fertig = s.n >= s.m;
  if (!el) return;
  el.classList.toggle('hide', !s.m);
  // Nur ein goldener Knopf je Seite: Solange etwas offen ist, der hier.
  $('pvgo').classList.toggle('pri', !s.m || fertig);
  if (!s.m) return;
  const hier = document.activeElement?.id === 'ixlGo';
  el.innerHTML =
    `<div class="pvhead"><h3 class="pvt">${icon('archive')}<span>${esc(T('ix.titel'))}</span></h3><b class="ixlP">${ixlProzent(s)} %</b></div>` +
    `<span class="bar" aria-hidden="true"><i data-ui="width" style="--ui-width:${ixlProzent(s)}%"></i></span>` +
    `<p class="hint" role="status">${esc(fertig ? T('ix.fertig') : IXL.msg || T('ix.kachel', s) + (IXL.an ? ' · ' + T('ix.laeuft') : ''))}</p>` +
    (fertig
      ? ''
      : `<div class="pvbtns"><button type="button" class="btn${IXL.an ? '' : ' pri'}" id="ixlGo">${esc(T(IXL.an ? 'ix.halt' : 'ix.weiter'))}</button></div>`);
  if (fertig) return;
  $('ixlGo').onclick = () => (IXL.an ? ixlHalt() : ixlLos());
  if (hier) $('ixlGo').focus({ preventScroll: true });
}
function ixlHalt() {
  IXL.halt = true;
  IXL.an = false;
  ixlMalen();
}
// Jeder Tipp auf „Weiter“ beginnt einen eigenen Lauf. Ein angehaltener merkt es und hört auf.
async function ixlLos() {
  const lauf = (IXL.lauf = {}),
    aus = () => IXL.halt || IXL.lauf !== lauf,
    lass = new Set(),
    ruhe = async () => {
      // Rechnet gerade eine andere Partie, etwa nach „Jetzt prüfen“, kommt die zuerst.
      while ((!prfRuhig() || PRF.jetzt || PRF.wahl.length) && !aus()) await prfZeit(500);
    };
  Object.assign(IXL, { an: true, halt: false, msg: '' });
  ixlMalen();
  let server = !!TV.data?.srv?.sf,
    fehlt = 0;
  try {
    if (server) await tvUciBackfill();
    while (!aus()) {
      const s = await api('/api/analyse/index');
      if (aus()) break;
      if (TV.data) TV.data.ix = { n: s.n, m: s.m };
      ixlMalen();
      const offen = s.open.filter(x => !lass.has(x.id)),
        bereit = offen.filter(x => x.an);
      fehlt = s.open.length;
      if (!offen.length) break;
      await ruhe();
      if (bereit.length) {
        // Schon bewertet: Einordnen dauert je Partie nur einen Augenblick.
        for (const x of bereit) {
          if (aus()) break;
          if (!(await prfUrsache(x.id))) lass.add(x.id);
          else if (TV.data?.ix) TV.data.ix.n++;
          ixlMalen();
          await prfZeit(50);
        }
        continue;
      }
      // Noch nicht bewertet: zuerst der Server, sonst rechnet dieses Gerät.
      if (server) {
        const r = await api('/api/analyse/step', { method: 'POST' }).catch(() => null);
        if (r?.done) continue;
        server = false;
      }
      if (aus()) break;
      if (!(await sfInit())) throw new Error('Rechnen geht hier nicht');
      const id = offen[0].id;
      if ((await prfEine(id, { stop: aus, warte: prfWarte })) === false) lass.add(id);
    }
  } catch (e) {
    stErr(e, 'Indexieren');
    IXL.msg = T('li.fail');
  }
  if (IXL.lauf !== lauf) return;
  // Was sich nicht auswerten lässt, bleibt stehen und wird genannt.
  if (!IXL.msg && !IXL.halt && fehlt) IXL.msg = T('ix.rest', { n: fehlt });
  IXL.an = false;
  TV.sk = null;
  ixlMalen();
}
