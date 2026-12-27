/* ================= Fehlstellung auf dem Bildschirm (Wunsch von René, 26.12.2026) =================
   Der Bildschirm zeigt immer die richtige Stellung. Steht auf dem Brett etwas anderes, liegt darüber:
   rot die falsche Figur, dort wo sie gerade steht, golden das Feld, auf das eine Figur gehört, und ein Pfeil vom einen zum anderen. */
const efName = (p, f) => (/p/i.test(p) || p === '?' ? '' : de(p.toUpperCase())) + f;
/* felder: Nummern der Felder, die nicht stimmen. ist: das Brett, so gedreht wie die Partie. soll: was je Feld stehen darf.
   Jede falsche Figur bekommt das nächste freie Ziel, auf das sie passt. Eine fremde Figur zu viel bleibt ohne Ziel. */
function efPaare(felder, ist, soll) {
  const falsch = felder.filter(i => ist[i] !== '.'),
    ziele = new Set(felder.filter(i => soll[i][0] !== '.')),
    weit = (a, b) => Math.hypot((a % 8) - (b % 8), (a >> 3) - (b >> 3)),
    paare = [];
  for (const [a, b] of falsch
    .flatMap(a => [...ziele].filter(b => b !== a && (ist[a] === '?' || soll[b].includes(ist[a]))).map(b => [a, b]))
    .sort((x, y) => weit(...x) - weit(...y)))
    if (ziele.has(b) && !paare.some(x => x[0] === a)) {
      paare.push([a, b]);
      ziele.delete(b);
    }
  return { falsch, ziele: felder.filter(i => soll[i][0] !== '.'), paare };
}
function efMalen() {
  const F = EB.fehl,
    // Im Rahmen von Chessground: Er rundet seine Größe, und die Randbeschriftung bleibt draußen.
    rahmen = $('board').querySelector('cg-container');
  let el = $('ebFehl');
  if (!F || !rahmen) return el?.remove();
  if (!el) {
    el = document.createElement('div');
    el.id = el.className = 'ebFehl';
    el.ariaHidden = 'true';
  }
  if (el.parentNode !== rahmen) rahmen.append(el);
  const dreh = i => ($('board').__cgFlip ? 63 - i : i),
    // Steht die Figur auf dem Bildschirm schon da, genügt der Rahmen.
    figur = (i, p) =>
      p === '?' || p === F.bild[i] ? '' : `<i class="pc ${p < 'a' ? 'w' : 'b'} p${p.toLowerCase()}"></i>`,
    feld = (i, art, p) => `<span class="${art}" data-ef="${bgFeld(i)}">${figur(i, p)}</span>`,
    mitte = i => [(dreh(i) % 8) + 0.5, (dreh(i) >> 3) + 0.5];
  const pfeile = F.paare.map(([a, b]) => {
    const [x1, y1] = mitte(a),
      [x2, y2] = mitte(b),
      l = Math.hypot(x2 - x1, y2 - y1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2 - ((x2 - x1) / l) * 0.4}" y2="${y2 - ((y2 - y1) / l) * 0.4}" marker-end="url(#efSpitze)"/>`;
  });
  el.innerHTML =
    F.ziele.map(i => feld(i, 'efHin', F.soll[i][0])).join('') +
    F.falsch.map(i => feld(i, F.ziele.includes(i) ? 'efWeg efKlein' : 'efWeg', F.ist[i])).join('') +
    `<svg viewBox="0 0 8 8"><defs><marker id="efSpitze" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>${pfeile.join('')}</svg>`;
  for (const e of el.querySelectorAll('[data-ef]')) {
    const i = dreh(ebFeldNr(e.dataset.ef));
    e.style.setProperty('--ui-left', (i % 8) * 12.5 + '%');
    e.style.setProperty('--ui-top', (i >> 3) * 12.5 + '%');
  }
}
