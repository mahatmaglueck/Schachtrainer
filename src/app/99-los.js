/* ================= Los geht es =================
   Letzte Datei des ersten Teils (src/build.py). „Heute“ steht sofort, der zweite Teil des Programms kommt gleich danach
   (00-nachladen.js). Führt ein Link woandershin, wartet der Start auf ihn. */
/* Beim Öffnen immer „Heute“ – außer ein Link führt woandershin */
const losAnsicht =
  /(match|go)=/.test(location.hash) &&
  ['man', 'game', 'spiel', 'gegner', 'taktik', 'endspiel', 'coach', 'held'].includes(ls.get('ot-view', 'auto'))
    ? ls.get('ot-view', 'auto')
    : 'heute';
const losStart = () => {
  setView(losAnsicht);
  // Alles da: Das Ladebild (trainer.html) macht Platz.
  $('ladeBild')?.remove();
  document.body.classList.remove('laedt');
};
function losLink() {
  if (location.hash.startsWith('#review=')) {
    const parts = /^#review=([a-f0-9]{48})&ply=(\d{1,6})$/.exec(location.hash);
    if (parts) rnOpen(null, parts[1], +parts[2]);
    else rnError();
  }
  {
    const m = /match=(\d+)/.exec(location.hash);
    if (m) setTimeout(() => mtOpen(+m[1]), 300);
  }
  {
    const m = /go=([a-z]+)/.exec(location.hash);
    if (m)
      setTimeout(() => {
        try {
          const g = m[1];
          if (g == 'imp') {
            goPartien();
          } else if (g == 'acc') {
            goPartien();
            gTab('acc');
          } else if (['sync', 'exp'].includes(g)) {
            if (view != 'game') setView('game');
            setTimeout(() => $(g == 'sync' ? 'zsync' : 'zexp').click(), 200);
          } else if (g == 'expo') $('zexpo').click();
          else if (g == 'reset') {
            try {
              stgResetAsk();
            } catch (e) {
              stErr(e);
            }
          } else if (g == 'inbox') {
            goTab('heute');
            (async () => {
              await soLoad();
              tdShow('inbox');
            })();
          } else if (g == 'daily') {
            (async () => {
              await soLoad();
              soDaily();
            })();
          } else if (g == 'log') {
            if (view != 'game') setView('game');
            setTimeout(logOpen, 200);
          } else bellGo(g);
          history.replaceState(null, '', location.pathname + location.search);
        } catch (e) {
          stErr(e);
        }
      }, 400);
  }
  // Zurück von der Anmeldung bei Lichess (69-lichess.js)
  liReturn().catch(stErr);
  lgResume();
}
if (losAnsicht === 'heute' && !location.hash) {
  losStart();
  mehr()
    .then(() => {
      // Bilder von Übungen, die bis eben nur ein Zeichen waren
      if (MEHR.bild && view === 'heute') tdRender();
      losLink();
    })
    .catch(stErr);
} else
  mehr().then(() => {
    losStart();
    losLink();
  }, stErr);
