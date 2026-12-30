/* ================= Zugliste mit Abzweigungen =================
   Oben steht, was gespielt wurde. Der bessere Zug, eine zweite Antwort des Gegners und eigene Versuche zweigen darunter ab, immer
   nur eine Ebene tief. Jeder Zug ist antippbar, bewertete Züge tragen Zeichen und Farbe aus ZGT (00-art.js).
   Eine Zeile ist {id, ms:[{u, san, c, q}], ab}: ms sind alle Züge ab der ersten gezeigten Stellung, ab so viele davon stehen schon in
   der Zeile darüber. an ist {id, i}: der i-te Zug dieser Zeile steht auf dem Brett. */
function zlZahl(fen, i) {
  const f = fen.split(' '),
    n = i + (f[1] === 'b' ? 1 : 0);
  return (+f[5] || 1) + Math.floor(n / 2) + (n % 2 ? '…' : '.');
}
function zlHtml(fen, zeilen, an) {
  // Der gemeinsame Anfang steht nur in der obersten Zeile, dort leuchtet er dann auch.
  const jetzt = zeilen.find(z => z.id === an.id)?.ms[an.i - 1]?.u,
    vorn = z => z.ms.slice(0, an.i).every((m, i) => m.u === zeilen.find(y => y.id === an.id).ms[i].u),
    hier = jetzt && zeilen.find(z => z.ms.length >= an.i && z.ab < an.i && vorn(z)),
    // Wie im Schachbuch: Die Zahl steht vor Weiß und am Anfang einer Zeile, nicht vor jedem Zug.
    zug = (z, m, i) =>
      `<button type="button" data-ln="${z.id}" data-sk="${i + 1}"${zgStil(m.q)}${hier === z && an.i === i + 1 ? ' class="on" aria-current="step"' : ''}>${m.c === 'w' || i === z.ab ? `<i>${zlZahl(fen, i)}</i> ` : ''}${esc(de(m.san))}${zgHtml(m.q)}${uwHtml(m.uw)}</button>`;
  return `<div class="tsl">${zeilen
    .filter(z => z.ab < z.ms.length)
    .map(
      (z, k) =>
        `<div class="tslz${k ? ' ast' : ''}">${z.ms.map((m, i) => (i < z.ab ? '' : zug(z, m, i))).join(' ')}</div>`,
    )
    .join('')}</div>`;
}
function zlBind(el, go) {
  el.querySelectorAll('[data-sk]').forEach(
    b =>
      (b.onclick = e => {
        e.stopPropagation();
        go(b.dataset.ln, +b.dataset.sk);
      }),
  );
}
// Züge ab einer Stellung. Bricht beim ersten Zug ab, der nicht geht.
function zlZuege(fen, us) {
  const g = new Chess(fen),
    out = [];
  for (const u of us) {
    const m = WEG_ZUG.test(u || '') && mvUci(g, u);
    if (!m) break;
    out.push({ u, san: m.san, c: m.color });
  }
  return out;
}
// ab: so viele Züge hat eine Zeile mit einer der Zeilen darüber gemeinsam. Bleibt nichts Eigenes übrig, wird sie nicht gezeigt.
function zlZeilen(roh) {
  const gleich = (a, b) => {
    let n = 0;
    while (n < a.length && a[n].u === b[n]?.u) n++;
    return n;
  };
  return roh.map((z, k) => ({ ...z, ab: Math.max(0, ...roh.slice(0, k).map(o => gleich(z.ms, o.ms))) }));
}

/* ---- Aufgaben: „Deine Fehler“ und Taktik ---- */
// Wie schwer der Zug aus der Partie wog, gemessen wie in der Partieanalyse. loss zählt halbe Prozentpunkte der Gewinnchance.
const zlFehler = x => (x.t === 'mate' ? '??' : !x.loss ? '?' : x.loss >= 15 ? '??' : x.loss >= 10 ? '?' : '?!');
function tacZeilen() {
  const x = TC.p.own,
    vor = TC.vh[0],
    zeile = (id, us) => ({ id, ms: [vor, ...zlZuege(TC.startFen, us)] }),
    // Die ganze Folge, die der Trainer erklärt, auch wenn erst ein Teil davon gespielt ist.
    da = TC.vh.slice(1).map(m => m.u),
    weg = zeile('weg', TC.weg?.line.length > da.length ? TC.weg.line : da),
    wenn = TC.weg?.steps.findLast(s => s.art === 'wenn'),
    roh = [weg];
  if (x?.mine && x.mine !== weg.ms[1]?.u) {
    const spiel = zeile('spiel', TC.weg?.steps.find(s => s.art === 'problem')?.us || [x.mine, x.reply]);
    if (spiel.ms[1]) {
      spiel.ms[1].q = zlFehler(x);
      spiel.ms[1].uw = x.why;
      if (weg.ms[1]) weg.ms[1].q = '!';
      roh.unshift(spiel);
    }
  }
  if (wenn) roh.push(zeile('wenn', wenn.us));
  TC.eigen?.forEach((p, i) => roh.push(zeile('eigen' + i, p.us)));
  return zlZeilen(roh);
}
// Die Züge der Zeile, durch die man gerade blättert.
const tacZuege = () => TC.ln?.ms || TC.vh;
// Zu einem Zug springen, egal in welcher Zeile.
function tacZu(id, i) {
  tacStop();
  const z = tacZeilen().find(z => z.id === id);
  if (!z) return;
  if (id !== 'weg') {
    TC.ln = z;
    return tacView(i);
  }
  TC.ln = null;
  const k = i > TC.vh.length ? TC.weg.steps.findIndex(s => s.k === i - 2) : -1;
  if (k >= 0) wegGeh(k);
  else tacView(i);
}
// Zu welchem Schritt der Erklärung gehört der Zug in dieser Zeile?
function tacSchritt(i) {
  const st = TC.weg?.steps || [];
  if (TC.ln?.id === 'spiel') return i > 1 ? st.findIndex(s => s.art === 'problem') : -1;
  if (TC.ln?.id === 'wenn')
    return i === 2 ? st.findIndex(s => s.k === 0) : st.findIndex(s => s.art === 'wenn' && s.us.length === i - 1);
  return -1;
}
// Was der Trainer zu einem Zug außerhalb der Lösung sagt. Leer: Es reicht, den Zug zu nennen.
function tacZeilenText(i) {
  const k = tacSchritt(i);
  if (k >= 0) return wegText(TC.weg.steps[k]);
  const p = TC.eigen?.[TC.ln.id.slice(5)];
  return p && i === TC.ln.ms.length ? p.msg : '';
}

/* ---- Partieanalyse ----
   Z.ast ist der Fehler, zu dem die Liste gehört. Sie bleibt stehen, solange man durch ihre Züge geht. */
const ZL_WEIT = 4;
const zgArt = k => ZGT_ART[kind(k)] || '';
const zAstWeg = k => (Z.weg?.von === k ? Z.weg : isErr(k) && !isBook(k) ? zWegBau(k) : null);
const zAstVor = () => Math.max(0, Z.ast - 1);
function zZeilen() {
  const ab = zAstVor(),
    fen = GV.fens[ab],
    lead = GV.uci.slice(ab, Z.ast),
    spiel = zlZuege(fen, GV.uci.slice(ab, Z.ast + ZL_WEIT)),
    zeile = (id, us) => ({ id, ms: zlZuege(fen, [...lead, ...us]) }),
    weg = zAstWeg(Z.ast),
    roh = [{ id: 'spiel', ms: spiel }];
  spiel.forEach((m, i) => {
    m.q = zgArt(ab + i);
    m.uw = mkZug(ab + i);
  });
  if (weg) {
    const z = zeile('weg', weg.line),
      steps = weg.alle || weg.steps,
      wenn = steps.findLast(s => s.art === 'wenn');
    if (z.ms[lead.length]) z.ms[lead.length].q = '!';
    roh.push(z);
    if (wenn) roh.push(zeile('wenn', wenn.us));
    // Der Trainer zeigt die stärkste Antwort auf den Fehler. Kam in der Partie eine andere, zweigt sie ab.
    const folge = steps.find(s => s.art === 'problem');
    if (folge) roh.splice(1, 0, zeile('folge', folge.us));
  }
  if (Z.eigen) roh.push({ id: 'eigen', ms: zlZuege(fen, [...GV.uci.slice(ab, Z.eigen.von), ...Z.eigen.us]) });
  return zlZeilen(roh);
}
// Welcher Zug der Liste gerade auf dem Brett steht.
function zZeileAn() {
  const ab = zAstVor();
  if (ZV) return { id: 'eigen', i: ZV.base - ab + ZV.g.history().length };
  // Nach der Übung steht das Ende der Lösung auf dem Brett.
  if (!Z.weg && Z.mode === 'puzzle') {
    const n = zAstWeg(Z.ast)?.L.gs.findIndex(g => g.fen() === P.fen) ?? -1;
    return { id: 'weg', i: n < 0 ? 0 : Z.ast - ab + n };
  }
  if (!Z.weg) return { id: 'spiel', i: Z.i - ab };
  const s = Z.weg.steps[Z.weg.i];
  return {
    id: s.art === 'spiel' ? 'spiel' : s.art === 'problem' ? 'folge' : s.art === 'wenn' ? 'wenn' : 'weg',
    i: Z.ast - ab + s.us.length,
  };
}
function zZugliste() {
  if (Z.ast == null || !GV.loaded) return;
  const el = $('ztext');
  el.insertAdjacentHTML('beforeend', zlHtml(GV.fens[zAstVor()], zZeilen(), zZeileAn()));
  zlBind(el, zZeileZu);
}
function zZeileZu(id, i) {
  const ab = zAstVor(),
    n = i - (Z.ast - ab),
    k = Z.ast;
  if (id === 'spiel') return Z.mode === 'puzzle' ? zSpielWeg(n) : goPos(ab + i);
  if (id === 'eigen') {
    const us = Z.eigen.us.slice(0, ab + i - Z.eigen.von),
      g = new Chess(GV.fens[Z.eigen.von]);
    us.forEach(u => mvUci(g, u));
    Z.weg = null;
    ZV = { base: Z.eigen.von, g, sel: null, ev: null, busy: false };
    return zVarEval();
  }
  ZV = null;
  const weg = zAstWeg(k);
  weg.von = Z.erklaert = k;
  weg.steps = weg.alle ||= weg.steps;
  weg.i = Math.max(
    0,
    weg.steps.findIndex(s =>
      id === 'folge'
        ? s.art === 'problem'
        : id === 'wenn' && n > 1
          ? s.art === 'wenn' && s.us.length === n
          : s.k === n - 1,
    ),
  );
  Z.weg = weg;
  Z.sel = null;
  renderZen();
}
// In der Übung läuft die Partie wie eine Erklärung Zug für Zug, danach geht es mit der Übung weiter.
function zSpielWeg(n) {
  const k = Z.ast,
    steps = [];
  for (let j = 0; j <= ZL_WEIT && k + j <= GV.san.length; j++) {
    const m = k + j - 1,
      zug = m < 0 ? '' : sanNum(GV.fens[m], [GV.san[m]]);
    steps.push({
      fen: GV.fens[k],
      us: GV.uci.slice(k, k + j),
      x: [j === 1 ? T('audit.game', { move: zug }) : zug],
      art: 'spiel',
    });
  }
  Z.weg = { steps, i: Math.max(0, n) };
  Z.sel = null;
  renderZen();
}
// Einen zurückgenommenen eigenen Zug wieder vor.
function zEigenVor() {
  const u = Z.eigen?.us[ZV.g.history().length];
  if (u && mvUci(ZV.g, u)) zVarEval();
}
