/* ================= Mitrechnen während der Partie (#300, vierter Teil) =================
   In einer Partie gegen den Computer bewertet die App jede schon gespielte Stellung leise nebenher, einmal und nie die, über die gerade
   jemand nachdenkt. Nach der Partie liegt alles bereit, und die Auswertung ist ohne Warten da.
   Während der Partie ist davon nichts zu sehen und zu hören. Gegen Menschen rechnet nichts mit, damit niemand einen Vorteil haben kann.
   Es gibt nur einen Rechner für alle (SF in 20-partie-import-engine.js). Braucht ihn der Gegner oder der Trainer, hört das leise Rechnen
   sofort auf und fängt später neu an. Auch deren Ergebnisse werden gemerkt, so rechnet nichts doppelt.
   Das Gerät wird nicht mehr belastet als sonst nach der Partie: dieselben Stellungen, dieselbe Zeit, nur verteilt. */
const MR = { an: false, da: new Map(), zwei: new Map() },
  MR_MS = 350, // wie analyse()
  MR_TIEF = 1200, // wie die Nachprüfung auffälliger Züge (anRecheck)
  MR_ZWEI = 700, // wie der Vergleich mit dem zweitbesten Zug (szVergleich)
  MR_LUFT = 120,
  MR_MAX = 600;
const mrKopie = e => ({ ...e, pv: [...(e.pv || [])] });
function mrMerke(M, k, x) {
  M.delete(k);
  M.set(k, x);
  if (M.size > MR_MAX) M.delete(M.keys().next().value);
}
// Reicht das gemerkte Ergebnis für diese Frage? Ist die Tiefe erreicht, hätte mehr Zeit nichts geändert.
SF.da = (fen, ms, tief) => {
  const x = MR.da.get(fen);
  return x && x.tief >= tief && (x.ms >= ms || x.e.depth >= tief) ? mrKopie(x.e) : null;
};
SF.merk = (fen, ms, tief, e) => {
  const alt = MR.da.get(fen);
  if (SF.leise?.ab || e.src !== 'Stockfish' || !mrPartie() || (alt && alt.ms > ms)) return;
  mrMerke(MR.da, fen, { ms, tief, e: mrKopie(e) });
};
// Jemand braucht den Rechner. Was leise lief, wird verworfen.
SF.frei = () => {
  if (!SF.leise || SF.leise.ab) return;
  SF.leise.ab = true;
  SF.w?.postMessage('stop');
};
// Nur gegen den Computer. Zu zweit, online und auf Lichess ist mode ein anderer.
const mrPartie = () => mode === 'play' && view === 'spiel' && !!game;
const mrDarf = g0 => mrPartie() && game === g0 && !document.hidden && SF.ok !== false;
// Die gespielten Stellungen, ohne die, über die gerade nachgedacht wird
function mrStand(g0) {
  const H = g0.history({ verbose: true }),
    vor = new Chess(g0.fen()),
    g = new Chess(mrStart(g0)),
    fens = [g.fen()];
  for (const m of H) {
    g.move(m);
    fens.push(g.fen());
  }
  const ende = PG.over || vor.game_over();
  return { fens, uci: H.map(m => m.from + m.to + (m.promotion || '')), ende, n: ende ? fens.length : fens.length - 1 };
}
const mrStart = g0 => g0.header()?.FEN || new Chess().fen();
const mrRegel = fen => !new Chess(fen).moves().length;
/* Was als Nächstes zu rechnen ist: jede Stellung einmal, dann auffällige eigene Züge genauer, zuletzt der Vergleich bei starken Zügen.
   Leer, wenn alles bereitliegt. */
function mrNaechste({ fens, uci, n, ende }) {
  const fen = fens.slice(0, n).find(f => !SF.da(f, MR_MS, 16) && !mrRegel(f));
  if (fen) return () => evalPos(fen, MR_MS);
  const ev = fens.slice(0, n).map(f => SF.da(f, 0, 16)),
    own = i => fens[i].split(' ')[1] === side;
  for (let i = 0; i + 1 < n; i++) {
    if (!own(i) || !ev[i] || !ev[i + 1] || ev[i].best === uci[i]) continue;
    const c = side,
      drop = pov(ev[i], c) - pov(ev[i + 1], c);
    if (drop < 0.1 && !(isMateFor(ev[i], c) && !isMateFor(ev[i + 1], c))) continue;
    const f = [fens[i], fens[i + 1]].find(f => !SF.da(f, MR_TIEF, 16));
    if (f) return () => evalPos(f, MR_TIEF);
  }
  // Welche Züge zu vergleichen sind, steht erst am Ende fest.
  if (!ende) return null;
  const k = szKandidaten(fens, uci, ev, own).find(i => !MR.zwei.has(fens[i]));
  return k === undefined ? null : () => szZwei(fens[k], MR_ZWEI);
}
// Rechnet, bis nichts mehr offen ist oder jemand anderes dran ist. true: Alles liegt bereit.
async function mrLauf(g0 = game) {
  if (MR.an || !mrDarf(g0) || !(await sfInit())) return false;
  MR.an = true;
  try {
    for (;;) {
      await prfZeit(MR_LUFT);
      if (!mrDarf(g0)) return false;
      if (SF.onLine) continue;
      const x = mrNaechste(mrStand(g0));
      if (!x) return true;
      const p = x();
      SF.leise = { ab: false };
      await p;
      SF.leise = null;
    }
  } catch (e) {
    stErr(e, 'Mitrechnen');
    return false;
  } finally {
    SF.leise = null;
    MR.an = false;
  }
}
{
  const am = afterMove;
  afterMove = function () {
    const r = am.apply(this, arguments);
    if (mrPartie()) mrLauf();
    return r;
  };
}
/* Die Partie ist zu Ende und gespeichert: noch offene Stellungen rechnen und das Ergebnis gleich ablegen. Wer die Karte vorher verlässt,
   verliert nichts, dann übernimmt die Prüfung im Hintergrund (17c-pruefen.js). */
async function mrAblegen(g0, archive) {
  const id = archive?.saved?.id;
  while (MR.an && game === g0) await prfZeit(200);
  if (id && (await mrLauf(g0))) prfJetzt(id);
}
{
  const sa = srvArchiveTrainer;
  srvArchiveTrainer = async function (pgn, color, archive) {
    const g0 = game,
      r = await sa.apply(this, arguments);
    mrAblegen(g0, archive);
    return r;
  };
}
