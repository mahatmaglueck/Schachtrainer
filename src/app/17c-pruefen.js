/* ===== Partien prüfen, ohne dass jemand darauf wartet (Wunsch von René, 30.12.2026) =====
   Prüft der Server von selbst, bleiben dem Browser nur Partien mit eigener Startstellung (Vorgabe, Schach960). Sonst nimmt er sich eine Partie nach der anderen vor, neueste zuerst,
   solange die App offen ist und niemand am Brett nachdenkt. „Jetzt prüfen“ in der Partienliste geht immer vor.
   Gespeichert wird jede Stellung. Das Analysebrett zeigt die Fehler danach sofort. */
const PRF = { jetzt: null, wahl: [], liste: [], aus: new Set(), ohne: new Set(), wecker: null };
const PRF_START = 30e3, // die Seite erst in Ruhe laden lassen
  PRF_PAUSE = 15e3, // Luft zwischen zwei Partien
  PRF_RUHE = 10 * 60e3; // nichts zu tun
const PRF_MS = 200;
function prfRuhig() {
  return !document.hidden && !TVA.run && !GV.busy && !wachDenken();
}
const prfZeit = ms => new Promise(r => setTimeout(r, ms));
/* Was in der Zeile der Liste steht, solange die Partie dran ist */
function prfStand(id) {
  if (PRF.jetzt?.id === id) return T('pf.laeuft', { p: Math.round(PRF.jetzt.p * 100) });
  return PRF.wahl.includes(id) ? T('pf.dran') : '';
}
function prfZeigen(ganz) {
  if (!ganz) {
    const e = document.querySelector(`#glrows [data-id="${PRF.jetzt?.id}"] .gl-bs`);
    if (e) e.textContent = prfStand(PRF.jetzt.id);
    return;
  }
  // Ein offenes Menü in der Liste bleibt stehen.
  if (document.querySelector('#glrows .gl-menu,#glrows .gl-conf')) {
    clearTimeout(PRF.spaeter);
    PRF.spaeter = setTimeout(() => prfZeigen(true), 2000);
    return;
  }
  const id = document.activeElement?.closest?.('#glrows [data-id]')?.dataset.id;
  renderList();
  if (id)
    document.querySelector(`#glrows [data-id="${id}"] .tgb button:not(:disabled)`)?.focus({ preventScroll: true });
}
/* Eine Partie bewerten und speichern: true = fertig, false = geht nicht, null = unterbrochen */
async function prfEine(id, { warte, stop = () => false } = {}) {
  if (PRF.jetzt) PRF.jetzt.stop = true;
  const lauf = (PRF.jetzt = { id, p: 0, auto: !!warte, stop: false });
  const halt = () => lauf.stop || stop();
  prfZeigen(true);
  try {
    const g = await api('/api/games/' + id);
    let summary = g.summary?.err ? null : g.summary;
    const mitUrsache = (s, an) => {
      const why = s && ixPartie(g.pgn, an, g.my_color, g.puzzles?.why, g.puzzles?.lob);
      return why ? { ...s, why } : s;
    };
    if (!g.analysis?.an) {
      const r =
        g.pgn && g.my_color
          ? await tvWerten(g.pgn, g.my_color, {
              ms: PRF_MS,
              max: 300,
              tief: 600,
              stop: halt,
              warte: warte && (() => warte(lauf)),
              schritt: p => {
                lauf.p = p;
                prfZeigen();
              },
            })
          : null;
      if (halt()) return null;
      if (!r?.analysis) return false;
      const body = { analysis: r.analysis };
      body.summary = summary = mitUrsache(summary || r.summary, r.analysis.an);
      // auto: Was inzwischen jemand selbst analysiert hat, bleibt.
      if (!g.analysis) body.auto = true;
      await api('/api/games/' + id, { method: 'PUT', body: JSON.stringify(body) });
    }
    for (const x of [L.rows.find(x => x.id === id), TV.data?.games?.find(x => x.id === id)])
      if (x) {
        Object.assign(x, { summary, ready: true });
        delete x.bad;
      }
    TV.sk = null;
    return true;
  } catch (e) {
    stErr(e, 'Partie prüfen');
    return false;
  } finally {
    if (PRF.jetzt === lauf) PRF.jetzt = null;
    prfZeigen(true);
  }
}
/* „Jetzt prüfen“: kommt als Nächstes dran, auch wenn gerade eine andere läuft. */
function prfJetzt(id) {
  if (prfStand(id)) return;
  if (PRF.jetzt?.auto) PRF.jetzt.stop = true;
  PRF.wahl.push(id);
  prfZeigen(true);
  PRF.wecker?.();
}
/* Während einer Partie im Hintergrund: Setzt sich jemand ans Brett, wartet sie dort, wo sie ist. */
async function prfWarte(lauf) {
  while (!prfRuhig() && !lauf.stop) await prfZeit(1500);
}
/* Ältere Partien sind schon bewertet, nur die Ursachen und Merkmale fehlen noch (58b-ursache.js, 58d-index.js). Das rechnet das Brett allein aus. */
async function prfUrsachen(ids) {
  for (const id of ids) {
    if (!prfRuhig() || PRF.wahl.length) return;
    PRF.ohne.add(id);
    if (await prfUrsache(id)) await prfZeit(200);
  }
}
// true: steht jetzt im Index
async function prfUrsache(id) {
  const g = await api('/api/games/' + id);
  if (!g.summary || g.summary.err || !g.analysis?.an) return false;
  if (g.summary.why?.ix === IX_V) return true;
  const why = ixPartie(g.pgn, g.analysis.an, g.my_color, g.puzzles?.why, g.puzzles?.lob);
  if (!why) return false;
  const summary = { ...g.summary, why };
  await api('/api/games/' + id, { method: 'PUT', body: JSON.stringify({ summary }) });
  const x = TV.data?.games?.find(x => x.id === id);
  if (x) x.summary = summary;
  return true;
}
async function prfAuto() {
  // „Weiter indexieren“ nimmt sich ohnehin alle vor (58f-indexieren.js).
  if (!prfRuhig() || IXL.an) return PRF_PAUSE;
  if (!PRF.liste.length) {
    let nochmal = false;
    try {
      const w = await api('/api/analyse/waiting');
      // Ältere Partien ohne Zugfolge kann der Server noch nicht lesen, die rechnet der Browser aus.
      const ohne = (w.why || []).filter(id => !PRF.ohne.has(id));
      nochmal = ohne.length > 0;
      await prfUrsachen(ohne);
      PRF.liste = (w.alive ? (await tvUciBackfill()) || [] : (w.games || []).map(g => g.id)).filter(
        id => !PRF.aus.has(id),
      );
    } catch (e) {
      return PRF_RUHE;
    }
    if (!PRF.liste.length) return nochmal ? PRF_PAUSE : PRF_RUHE;
  }
  if (!(await sfInit())) return Infinity;
  const id = PRF.liste[0];
  // Bei zwei offenen Fenstern rechnet nur eines.
  const eins = navigator.locks
    ? f => navigator.locks.request('st-pruefen', { ifAvailable: true }, l => (l ? f() : null))
    : f => f();
  const ok = await eins(() => prfEine(id, { warte: prfWarte }));
  if (ok !== null) PRF.liste.shift();
  if (ok === false) PRF.aus.add(id);
  return PRF_PAUSE;
}
async function prfLauf() {
  let ms = PRF_START;
  for (;;) {
    if (!PRF.wahl.length)
      await new Promise(r => {
        PRF.wecker = r;
        if (ms !== Infinity) setTimeout(r, ms);
      });
    PRF.wecker = null;
    if (PRF.wahl.length) {
      const id = PRF.wahl.shift();
      PRF.liste = PRF.liste.filter(x => x !== id);
      if ((await prfEine(id)) === false) $('glmsg').textContent = T('li.fail');
    } else ms = await prfAuto();
  }
}
if (window.__SERVER) prfLauf();
