/* ================= Starke Züge =================
   Idee von René, #274: Ein Lob gibt es nur, wenn der Zug wirklich schwer zu finden war. Dafür wird ein eigener bester Zug zusätzlich mit dem
   zweitbesten verglichen. an[i].zw = [Wert des gespielten Zuges, Wert des zweitbesten], Gewinnchance von −1000 bis 1000 aus Sicht des
   Ziehenden, beide aus derselben Rechnung. Die Auswertung am Server (Analyser.php), in der Engine (bots.py) und hier (szVergleich) füllt
   das Feld gleich. an[0].zw = [] heißt: Diese Auswertung hat verglichen. Ältere Auswertungen kennen nur das „!“ für eine genutzte Chance.
   !   deutlich besser als alle anderen Züge und nicht selbstverständlich
   !!  der einzige gute Zug, und er sieht erst falsch oder unscheinbar aus */
const SZ_MAX = 3, // so viele starke Züge je Partie, die besten zuerst
  SZ_AB = 10, // davor ist es meist Eröffnungswissen
  SZ_MEHR = 200, // so viel schlechter ist der zweitbeste: Er wäre ein Fehler
  SZ_NUR = 400, // für !!: Alles andere verdirbt die Stellung
  SZ_KLAR = 600; // ab hier gewinnt oder verliert fast alles

/* Selbstverständlich: der einzige legale Zug, das Schlagen der eben gezogenen Figur, ein Matt in einem Zug und alles, was auf den ersten
   Blick Material gewinnt. vor: der Zug davor */
function szKlar(fen, u, vor) {
  const g = new Chess(fen),
    m = mvUci(new Chess(fen), u);
  if (!m || g.moves().length < 2 || m.san.endsWith('#')) return true;
  if (vor && vor.slice(2, 4) === m.to) return true;
  return !!m.captured && rtWert(g, u).netto >= 1;
}
// Die gezogene Figur selbst wird angeboten. Was anderswo ohnehin hängt, ist kein Opfer.
function szOpfer(g, m) {
  const a = new Chess(g.fen());
  a.move(m.san);
  return openSee(a, m.to) - (THINK_VAL[m.captured] || 0) >= 2;
}
// Sieht erst falsch oder unscheinbar aus: Er gibt etwas her, oder er ist ein stiller Zug oder bloßer Tausch, dessen Sinn erst später kommt.
function szTarnt(fen, u, pv) {
  const g = new Chess(fen),
    w = rtWert(g, u);
  if (szOpfer(g, w.m)) return true;
  if (/[+=]/.test(w.m.san)) return false;
  return pv?.[0] === u && rtLang(wegLauf(fen, pv)) > 1;
}
function szZeichen(fen, u, vor, zw, pv) {
  if (!zw?.length || szKlar(fen, u, vor)) return '';
  const [a, b] = zw;
  if (a - b < SZ_MEHR || b >= SZ_KLAR || a <= -SZ_KLAR) return '';
  return a - b >= SZ_NUR && a >= -100 && b < 200 && szTarnt(fen, u, pv) ? 'brill' : 'great';
}
/* Die starken Züge einer Partie, die besten zuerst: [{k Halbzug, art}]. v: {fens, uci, an, my}, bester(i): War der Zug der beste?
   buch: so viele Halbzüge sind bekannte Eröffnung */
function szListe(v, bester, buch = 0) {
  const neu = !!v.an[0]?.zw,
    L = [];
  for (let k = Math.max(SZ_AB, buch); k < v.uci.length; k++) {
    if (v.fens[k].split(' ')[1] !== v.my || !v.an[k] || !v.an[k - 1] || !bester(k)) continue;
    const chance = pov(v.an[k], v.my) - pov(v.an[k - 1], v.my),
      [fen, u, vor] = [v.fens[k], v.uci[k], v.uci[k - 1]];
    let art = '';
    if (neu) art = szZeichen(fen, u, vor, v.an[k].zw, v.an[k].pv);
    else if (chance >= 0.2 && !szKlar(fen, u, vor)) art = 'great';
    if (art) L.push({ k, art, n: neu ? v.an[k].zw[0] - v.an[k].zw[1] : chance * 1000 });
  }
  return L.sort((x, y) => (y.art === 'brill') - (x.art === 'brill') || y.n - x.n).slice(0, SZ_MAX);
}
// Die Partie auf dem Analysebrett: Halbzug → Art. Einmal gerechnet, bis sie neu eingestuft wird. erst: der stärkste Zug
const SZ = { cls: null, my: '', L: {}, erst: null };
function szAlle() {
  if (SZ.cls === GV.cls && SZ.my === GV.my) return SZ.L;
  const L = szListe(GV, i => GV.cls[i]?.k === 'best', GV.op?.len);
  Object.assign(SZ, { cls: GV.cls, my: GV.my, L: Object.fromEntries(L.map(x => [x.k, x.art])), erst: L[0]?.k ?? null });
  return SZ.L;
}
const szArt = k => szAlle()[k] || '';
const szStark = k => ['great', 'brill'].includes(kind(k));
// Warum der Zug stark war, in einem Satz
function szGrund(k) {
  const me = GV.fens[k].split(' ')[1];
  if (kind(k) === 'brill') {
    const g = new Chess(GV.fens[k]);
    return T(szOpfer(g, mvUci(new Chess(g.fen()), GV.uci[k])) ? 'sz.opfer' : 'sz.still');
  }
  return T(pov(GV.an[k], me) - pov(GV.an[k - 1], me) >= 0.2 ? 'vl.strafe' : 'sz.nur');
}

/* ---- Der Vergleich mit dem zweitbesten Zug ----
   Nur was nach dem ersten Durchgang infrage kommt, und höchstens so viel, dass die Auswertung um ein Drittel länger dauert. */
function szKandidaten(fens, uci, ev, own) {
  const L = [];
  for (let i = SZ_AB; i < uci.length; i++) {
    const a = ev[i],
      v = ev[i - 1];
    if (!own(i) || !a || !v || a.src !== 'Stockfish' || uci[i].slice(2, 4) === uci[i - 1].slice(2, 4)) continue;
    const me = fens[i].split(' ')[1],
      jetzt = pov(a, me);
    if (a.best !== uci[i] || jetzt <= -0.6 || pov(v, me) >= 0.75) continue;
    L.push({ i, n: jetzt - pov(v, me) });
  }
  return L.sort((x, y) => y.n - x.n)
    .slice(0, Math.max(2, Math.floor(uci.length / 6)))
    .map(x => x.i);
}
async function szVergleich({ fens, uci, ev, own, ms, stop = () => false }) {
  if (!ev[0] || ev.some(e => e?.src === 'keine')) return;
  for (const i of szKandidaten(fens, uci, ev, own)) {
    if (stop()) return;
    const [x, y] = (await szZwei(fens[i], ms)) || [],
      me = fens[i].split(' ')[1];
    if (x?.uci === uci[i] && y) ev[i].zw = [x, y].map(e => Math.round(1000 * pov(e, me)));
  }
  ev[0].zw ||= [];
}
// Die zwei besten Züge aus einer Rechnung
function szZwei(fen, ms) {
  // Schon mitgerechnet (17d-mitrechnen.js)?
  if (MR.zwei.has(fen)) return Promise.resolve(MR.zwei.get(fen));
  SF.frei();
  const job = SF.q.then(async () => {
    if (!(await sfInit())) return null;
    const sgn = fen.split(' ')[1] === 'w' ? 1 : -1,
      L = [];
    await new Promise(ja => {
      const ende = setTimeout(() => SF.w.postMessage('stop'), ms + 4000);
      SF.onLine = l => {
        const p = l.startsWith('info') && l.includes(' pv ') && parseInfo(l);
        if (p)
          L[(+/ multipv (\d+)/.exec(l)?.[1] || 1) - 1] = {
            uci: p.pv[0],
            cp: p.t === 'cp' ? p.v * sgn : null,
            mate: p.t === 'mate' ? p.v * sgn : null,
          };
        if (!l.startsWith('bestmove')) return;
        clearTimeout(ende);
        SF.onLine = null;
        SF.w.postMessage('setoption name MultiPV value 1');
        ja();
      };
      SF.w.postMessage('setoption name MultiPV value 2');
      SF.w.postMessage('position fen ' + fen);
      SF.w.postMessage(`go depth 16 movetime ${ms}`);
    });
    if (mrPartie() && !SF.leise?.ab) mrMerke(MR.zwei, fen, L);
    return L;
  });
  SF.q = job.catch(() => {});
  return job;
}
